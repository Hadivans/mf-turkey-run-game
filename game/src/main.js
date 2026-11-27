// Gobble Dash — the great turkey escape.
// A side-scrolling runner: a turkey flees the farmer across an autumn farm,
// jumping hay bales, fences and glowing ovens, sliding under flying carving
// knives, gobbling corn, and racing 1500 m to the Wild Woods.
// Keyboard + mouse. No network, no assets: everything is drawn in code.
import { drawTurkey, drawFarmer, drawOven, drawKnife, drawCorn, drawFeather, drawHay, drawFence } from './art.js';
import { Sound } from './sound.js';

const W = 1280;
const H = 720;
const GROUND = 600;
const TURKEY_X = 220;
const WIN_DISTANCE = 1500;
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot') || '';
const SEED = Number(params.get('seed') || '7');

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const sound = new Sound();

function fit() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', fit);
fit();

const game = {
  state: 'title', // title | play | over | escaped
  paused: false,
  time: 0,
  frame: 0,
  rng: mulberry32(SEED),
  speed: 6.5,
  distance: 0,
  score: 0,
  lives: 3,
  corn: 0,
  feathers: 0,
  farmerOffset: 240,
  shake: 0,
  invuln: 0,
  slideT: 0,
  py: GROUND, // turkey feet y
  vy: 0,
  onGround: true,
  obstacles: [],
  pickups: [],
  particles: [],
  leaves: [],
  spawnT: 50,
  best: Number(localStorage.getItem('gobble-best') || 0),
  frozen: false,
  flash: 0,
};

function resetWorld(seed) {
  game.rng = mulberry32(seed);
  game.speed = 6.5;
  game.distance = 0;
  game.score = 0;
  game.lives = 3;
  game.corn = 0;
  game.feathers = 0;
  game.farmerOffset = 240;
  game.shake = 0;
  game.invuln = 0;
  game.slideT = 0;
  game.py = GROUND;
  game.vy = 0;
  game.onGround = true;
  game.obstacles = [];
  game.pickups = [];
  game.particles = [];
  game.spawnT = 55;
  game.flash = 0;
  game.leaves = [];
  for (let i = 0; i < 26; i++) {
    game.leaves.push({ x: game.rng() * W, y: game.rng() * H, s: 2 + game.rng() * 3, v: 0.4 + game.rng() * 0.8, ph: game.rng() * 6 });
  }
}

function startGame() {
  resetWorld(SHOT ? SEED : (Date.now() % 2147483647));
  game.state = 'play';
  game.paused = false;
  sound.ensure();
  sound.gobble();
  setStatus('Running! Jump with Space, slide with Down.');
}

function setStatus(text) { if (statusEl) statusEl.textContent = text; }

function spawnObstacle() {
  const r = game.rng();
  const x = W + 80;
  let type = 'hay';
  if (r < 0.3) type = 'hay';
  else if (r < 0.52) type = 'fence';
  else if (r < 0.76) type = 'oven';
  else type = 'knife';
  game.obstacles.push({ type, x, hit: false });
  // Corn trail after some obstacles
  if (game.rng() < 0.55) {
    const n = 2 + Math.floor(game.rng() * 3);
    for (let i = 0; i < n; i++) {
      game.pickups.push({
        type: 'corn', x: x + 90 + i * 42,
        y: game.rng() < 0.4 ? GROUND - 130 : GROUND - 70,
      });
    }
  }
  if (game.rng() < 0.16) {
    game.pickups.push({ type: 'feather', x: x + 170, y: GROUND - 120 });
  }
}

function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    game.particles.push({
      x, y,
      vx: (game.rng() - 0.5) * 7, vy: -2 - game.rng() * 5,
      life: 30 + game.rng() * 25, color,
      s: 2 + game.rng() * 4,
    });
  }
}

function stumble() {
  if (game.invuln > 0) return;
  game.lives -= 1;
  game.invuln = 90;
  game.farmerOffset = Math.max(30, game.farmerOffset - 75);
  game.shake = 14;
  game.flash = 10;
  burst(TURKEY_X, game.py - 40, '#e8a33d', 18);
  sound.crash();
  sound.gobble();
  if (game.lives <= 0 || game.farmerOffset <= 40) endRun(false);
}

function endRun(escaped) {
  game.state = escaped ? 'escaped' : 'over';
  game.score = Math.floor(game.distance) + game.corn * 50 + game.feathers * 150;
  if (game.score > game.best) {
    game.best = game.score;
    try { localStorage.setItem('gobble-best', String(game.best)); } catch { /* private mode */ }
  }
  if (escaped) {
    sound.win();
    for (let i = 0; i < 60; i++) {
      game.particles.push({
        x: game.rng() * W, y: -20 - game.rng() * 200,
        vx: (game.rng() - 0.5) * 2, vy: 1 + game.rng() * 2.5,
        life: 200, color: ['#ffd94a', '#ff7e3d', '#3f9e4d', '#e86aa0'][i % 4],
        s: 3 + game.rng() * 4,
      });
    }
    setStatus(`Escaped! Score ${game.score}. Press R to run again.`);
  } else {
    setStatus(`Caught! Score ${game.score}. Press R to run again.`);
  }
}

function turkeyBox() {
  const sliding = game.slideT > 0;
  const top = game.py - (sliding ? 40 : 68);
  return { x0: TURKEY_X - 24, x1: TURKEY_X + 26, y0: top, y1: game.py };
}

function obstacleBox(o) {
  switch (o.type) {
    case 'hay': return { x0: o.x - 24, x1: o.x + 24, y0: GROUND - 48, y1: GROUND };
    case 'fence': return { x0: o.x - 32, x1: o.x + 32, y0: GROUND - 44, y1: GROUND };
    case 'oven': return { x0: o.x - 26, x1: o.x + 26, y0: GROUND - 102, y1: GROUND };
    case 'knife': return { x0: o.x - 52, x1: o.x + 52, y0: GROUND - 62, y1: GROUND - 48 };
    default: return { x0: o.x, x1: o.x, y0: 0, y1: 0 };
  }
}

function overlaps(a, b) {
  return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
}

function update() {
  game.frame += 1;
  game.time += 1 / 60;

  for (const l of game.leaves) {
    l.y += l.v; l.x += Math.sin(game.time + l.ph) * 0.6 - 0.4;
    if (l.y > H) { l.y = -8; l.x = game.rng() * W; }
  }
  for (const p of game.particles) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.life -= 1;
  }
  game.particles = game.particles.filter((p) => p.life > 0);

  if (game.state !== 'play' || game.paused) return;

  game.speed = Math.min(13.5, game.speed + 0.0035);
  game.distance += game.speed * 0.02;
  game.score = Math.floor(game.distance) + game.corn * 50 + game.feathers * 150;
  if (game.invuln > 0) game.invuln -= 1;
  if (game.slideT > 0) game.slideT -= 1;
  if (game.flash > 0) game.flash -= 1;
  if (game.shake > 0) game.shake -= 1;
  game.farmerOffset = Math.min(240, game.farmerOffset + 0.25);

  // Turkey physics
  if (!game.onGround) {
    game.vy += 0.9;
    game.py += game.vy;
    if (game.py >= GROUND) { game.py = GROUND; game.vy = 0; game.onGround = true; }
  }

  // Spawn
  game.spawnT -= 1;
  if (game.spawnT <= 0) {
    spawnObstacle();
    game.spawnT = Math.floor((55 + game.rng() * 40) * (6.5 / game.speed));
  }

  // Move + collide
  const tb = turkeyBox();
  for (const o of game.obstacles) {
    o.x -= game.speed;
    if (!o.hit && overlaps(tb, obstacleBox(o))) {
      o.hit = true;
      stumble();
      if (game.state !== 'play') return;
    }
  }
  game.obstacles = game.obstacles.filter((o) => o.x > -140);
  for (const p of game.pickups) {
    p.x -= game.speed;
    const dx = p.x - TURKEY_X;
    const dy = p.y - (game.py - 40);
    if (Math.abs(dx) < 34 && Math.abs(dy) < 40) {
      p.taken = true;
      if (p.type === 'corn') { game.corn += 1; sound.pickup(); burst(p.x, p.y, '#f2c230', 8); }
      else { game.feathers += 1; game.invuln = Math.max(game.invuln, 150); sound.feather(); burst(p.x, p.y, '#ffd94a', 14); }
    }
  }
  game.pickups = game.pickups.filter((p) => !p.taken && p.x > -60);

  if (game.distance >= WIN_DISTANCE) endRun(true);
}

function jump() {
  if (game.state !== 'play' || game.paused) return;
  if (game.onGround) {
    game.vy = -16.5;
    game.onGround = false;
    game.slideT = 0;
    sound.jump();
  }
}

function slide() {
  if (game.state !== 'play' || game.paused) return;
  if (game.onGround && game.slideT <= 0) { game.slideT = 26; sound.slide(); }
}

// ---------- drawing ----------

function drawBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, '#2b1055');
  sky.addColorStop(0.45, '#7a2d6d');
  sky.addColorStop(0.75, '#ff7e3d');
  sky.addColorStop(1, '#ffc46b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, GROUND + 2);

  // Sun
  ctx.fillStyle = '#ffd94a';
  ctx.beginPath();
  ctx.arc(1020, 430, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 74, 0.25)';
  ctx.beginPath();
  ctx.arc(1020, 430, 84, 0, Math.PI * 2);
  ctx.fill();

  // Clouds
  ctx.fillStyle = 'rgba(255, 220, 200, 0.75)';
  const cloudOff = (game.time * 6) % 500;
  for (const [cx, cy, s] of [[220, 110, 1], [640, 70, 0.7], [980, 150, 0.85]]) {
    const x = ((cx - cloudOff) % (W + 300) + W + 300) % (W + 300) - 150;
    ctx.beginPath();
    ctx.ellipse(x, cy, 70 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 40 * s, cy + 6, 50 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far hills
  ctx.fillStyle = '#5a2a5e';
  ctx.beginPath();
  ctx.moveTo(0, GROUND);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, GROUND - 90 - Math.sin((x + game.distance * 2) * 0.004) * 26);
  ctx.lineTo(W, GROUND);
  ctx.closePath();
  ctx.fill();

  // Barn silhouette
  const barnX = 880 - ((game.distance * 14) % 1600);
  ctx.fillStyle = '#3d1a3d';
  ctx.fillRect(barnX, GROUND - 150, 130, 150);
  ctx.beginPath();
  ctx.moveTo(barnX - 8, GROUND - 150);
  ctx.lineTo(barnX + 65, GROUND - 200);
  ctx.lineTo(barnX + 138, GROUND - 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd94a';
  ctx.fillRect(barnX + 52, GROUND - 96, 26, 34);

  // Trees
  ctx.fillStyle = '#2e1a33';
  for (let i = 0; i < 5; i++) {
    const tx = ((i * 340 + 120 - game.distance * 22) % (W + 200) + W + 200) % (W + 200) - 100;
    ctx.beginPath();
    ctx.moveTo(tx, GROUND - 132);
    ctx.lineTo(tx - 34, GROUND - 58);
    ctx.lineTo(tx + 34, GROUND - 58);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(tx - 4, GROUND - 62, 8, 62);
  }

  // Ground
  const gnd = ctx.createLinearGradient(0, GROUND, 0, H);
  gnd.addColorStop(0, '#7a5230');
  gnd.addColorStop(0.12, '#5d3d24');
  gnd.addColorStop(1, '#3a2415');
  ctx.fillStyle = gnd;
  ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = '#4d8a3f';
  ctx.fillRect(0, GROUND, W, 8);

  // Scrolling fence posts + grass tufts
  ctx.fillStyle = '#6b4423';
  for (let x = -((game.distance * 40) % 90); x < W; x += 90) {
    ctx.fillRect(x, GROUND - 26, 6, 26);
  }
  ctx.fillStyle = '#3f9e4d';
  for (let x = -((game.distance * 40) % 70); x < W; x += 70) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND + 40);
    ctx.lineTo(x + 4, GROUND + 28);
    ctx.lineTo(x + 8, GROUND + 40);
    ctx.fill();
  }

  // Falling leaves
  for (const l of game.leaves) {
    ctx.fillStyle = l.s > 4 ? '#e86a2a' : '#f2b705';
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.ph + game.time);
    ctx.fillRect(-l.s / 2, -l.s / 2, l.s, l.s * 0.6);
    ctx.restore();
  }
}

function drawHeart(x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#ff4d6d' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 6);
  ctx.fill();
  ctx.restore();
}

function drawHUD() {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 8, 30, 0.55)';
  ctx.beginPath();
  ctx.roundRect(14, 12, 330, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${game.score}`, 28, 40);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#ffd94a';
  ctx.fillText(`DIST ${Math.floor(game.distance)} m / ${WIN_DISTANCE} m   CORN ${game.corn}`, 28, 64);

  ctx.fillStyle = 'rgba(20, 8, 30, 0.55)';
  ctx.beginPath();
  ctx.roundRect(W - 190, 12, 176, 64, 12);
  ctx.fill();
  for (let i = 0; i < 3; i++) drawHeart(W - 158 + i * 34, 40, i < game.lives);
  ctx.fillStyle = '#fff';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LIVES', W - 102, 68);

  // Farmer proximity warning
  if (game.farmerOffset < 130 && game.state === 'play') {
    const blink = Math.floor(game.time * 6) % 2 === 0;
    ctx.fillStyle = blink ? '#ff4d6d' : '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('THE FARMER IS CLOSE!', W / 2, 108);
  }
  ctx.restore();
}

function drawPanel(title, lines, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 5, 25, 0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff8ec';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 330, 130, 660, 420, 20);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = 'bold 56px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, W / 2, 210);
  ctx.fillStyle = '#3a2415';
  ctx.font = '22px sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, W / 2, 268 + i * 36));
  ctx.fillStyle = '#7a5230';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Press R or CLICK to run again  ·  M mute', W / 2, 510);
  ctx.restore();
}

function render() {
  ctx.save();
  if (game.shake > 0) ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  drawBackground();

  // Pickups + obstacles
  for (const p of game.pickups) {
    if (p.type === 'corn') drawCorn(ctx, p.x, p.y, 1, game.time);
    else drawFeather(ctx, p.x, p.y, 1, game.time);
  }
  for (const o of game.obstacles) {
    if (o.type === 'hay') drawHay(ctx, o.x, GROUND, 1);
    else if (o.type === 'fence') drawFence(ctx, o.x, GROUND, 1);
    else if (o.type === 'oven') drawOven(ctx, o.x, GROUND, 1, game.time);
    else drawKnife(ctx, o.x, GROUND - 55, 1, Math.sin(game.time * 5 + o.x) * 0.35);
  }

  // Farmer (behind the turkey, distance = farmerOffset)
  const farmerX = TURKEY_X - game.farmerOffset;
  if (game.state !== 'title') {
    drawFarmer(ctx, farmerX, GROUND, 1.25, game.time * 0.55);
  }

  // Turkey (blink while invulnerable)
  if (game.state !== 'over' || Math.floor(game.time * 8) % 2 === 0) {
    if (!(game.invuln > 0 && Math.floor(game.time * 12) % 2 === 0)) {
      drawTurkey(ctx, TURKEY_X, game.py - 26, 1.15, game.time * 0.55, game.slideT > 0);
    }
  }

  // Shield shimmer
  if (game.invuln > 120 && game.state === 'play') {
    ctx.strokeStyle = 'rgba(255, 217, 74, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(TURKEY_X, game.py - 40, 52, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Particles
  for (const p of game.particles) {
    ctx.globalAlpha = Math.min(1, p.life / 40);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
  }
  ctx.globalAlpha = 1;

  if (game.flash > 0) {
    ctx.fillStyle = `rgba(255, 60, 60, ${game.flash / 40})`;
    ctx.fillRect(0, 0, W, H);
  }

  if (game.state === 'play' || game.state === 'over' || game.state === 'escaped') drawHUD();

  if (game.state === 'title') {
    ctx.fillStyle = 'rgba(20, 8, 30, 0.45)';
    ctx.fillRect(0, 0, W, H);
    drawTurkey(ctx, W / 2, 330, 2.6, game.time * 0.4, false);
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 92px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#3a2415';
    ctx.lineWidth = 10;
    ctx.strokeText('GOBBLE DASH', W / 2, 150);
    ctx.fillText('GOBBLE DASH', W / 2, 150);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('THE GREAT TURKEY ESCAPE', W / 2, 200);
    ctx.font = '22px sans-serif';
    ctx.fillText('The farmer is coming. Dodge the ovens, duck the knives,', W / 2, 480);
    ctx.fillText('gobble the corn — and run 1500 m to the Wild Woods!', W / 2, 512);
    const pulse = 0.65 + Math.sin(game.time * 4) * 0.35;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('PRESS SPACE OR CLICK TO RUN', W / 2, 580);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff';
    ctx.font = '18px sans-serif';
    ctx.fillText('SPACE / CLICK jump  ·  DOWN slide  ·  P pause  ·  M mute', W / 2, 626);
    if (game.best > 0) {
      ctx.fillStyle = '#ffd94a';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(`BEST SCORE ${game.best}`, W / 2, 662);
    }
  } else if (game.state === 'over') {
    drawPanel('CAUGHT!', [
      'The farmer got you — Thanksgiving dinner it is...',
      `Score ${game.score}  ·  Distance ${Math.floor(game.distance)} m  ·  Corn ${game.corn}`,
      `Best score ${game.best}`,
    ], '#c0392b');
  } else if (game.state === 'escaped') {
    drawPanel('ESCAPED!', [
      'You made it to the Wild Woods — no dinner today!',
      `Score ${game.score}  ·  Distance ${Math.floor(game.distance)} m  ·  Corn ${game.corn}`,
      `Best score ${game.best}`,
    ], '#3f9e4d');
  }

  if (game.paused && game.state === 'play') {
    ctx.fillStyle = 'rgba(15, 5, 25, 0.6)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', W / 2, H / 2);
    ctx.font = '20px sans-serif';
    ctx.fillText('Press P to keep running', W / 2, H / 2 + 40);
  }
  ctx.restore();
}

// ---------- shot modes (deterministic renders for screenshots) ----------

function setupShot() {
  game.frozen = true;
  game.time = 2.5;
  if (SHOT === 'play') {
    resetWorld(SEED);
    game.state = 'play';
    // Simulate ~6 seconds with a simple auto-player.
    for (let i = 0; i < 360; i++) {
      const near = game.obstacles.find((o) => o.x > TURKEY_X && o.x < TURKEY_X + 190);
      if (near) {
        if (near.type === 'knife') { if (game.onGround) game.slideT = 26; }
        else if (game.onGround) { game.vy = -16.5; game.onGround = false; }
      }
      update();
      if (game.state !== 'play') break;
    }
    game.time = 2.5;
    game.score = Math.floor(game.distance) + game.corn * 50 + game.feathers * 150;
    // Frozen frame: clear blink/shake state so the turkey is visible, and
    // pose it mid-jump for a lively action shot.
    game.invuln = 0; game.flash = 0; game.shake = 0; game.slideT = 0;
    if (game.onGround) { game.py = GROUND - 48; game.vy = -6; game.onGround = false; }
  } else if (SHOT === 'escaped') {
    resetWorld(SEED);
    game.state = 'escaped';
    game.distance = WIN_DISTANCE;
    game.corn = 14;
    game.feathers = 2;
    game.score = 1500 + 14 * 50 + 2 * 150;
    game.lives = 3;
    game.best = game.score;
    for (let i = 0; i < 50; i++) {
      game.particles.push({
        x: game.rng() * W, y: 30 + game.rng() * 320,
        vx: 0, vy: 0, life: 200,
        color: ['#ffd94a', '#ff7e3d', '#3f9e4d', '#e86aa0'][i % 4],
        s: 3 + game.rng() * 4,
      });
    }
  } else if (SHOT === 'caught') {
    resetWorld(SEED);
    game.state = 'over';
    game.distance = 612;
    game.corn = 6;
    game.feathers = 0;
    game.score = 612 + 6 * 50;
    game.lives = 0;
    game.farmerOffset = 46;
    game.best = 1240;
  } else {
    // start (title) — default
    resetWorld(SEED);
    game.state = 'title';
  }
}

// ---------- input ----------

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    e.preventDefault();
    if (game.state === 'title') startGame();
    else if (game.state === 'play') jump();
    else startGame();
  } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
    e.preventDefault();
    slide();
  } else if (e.code === 'KeyR') {
    if (game.state !== 'title') startGame();
  } else if (e.code === 'KeyP') {
    if (game.state === 'play') game.paused = !game.paused;
  } else if (e.code === 'KeyM') {
    sound.muted = !sound.muted;
  } else if (e.code === 'Enter') {
    if (game.state !== 'play') startGame();
  }
});

canvas.addEventListener('pointerdown', () => {
  sound.ensure();
  if (game.state === 'title') startGame();
  else if (game.state === 'play') jump();
  else startGame();
});

// ---------- boot ----------

resetWorld(SEED);
if (SHOT) setupShot();

let last = performance.now();
function loop(now) {
  const dt = Math.min(100, now - last);
  last = now;
  if (!game.frozen) {
    const steps = Math.max(1, Math.round(dt / (1000 / 60)));
    for (let i = 0; i < Math.min(steps, 4); i++) update();
  }
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
