// Gobble Dash — all art is drawn in code (canvas paths only, no images).
// Every creature is an original drawing for this game.

// A plump cartoon turkey, facing right. frame = run-cycle phase 0..1.
// sliding = low crouch pose. scale ~1 draws ~70px tall.
export function drawTurkey(ctx, x, y, scale, frame, sliding) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = sliding ? 0 : Math.sin(frame * Math.PI * 2) * 2;
  const legSwing = sliding ? 0 : Math.sin(frame * Math.PI * 2) * 7;

  // Tail fan (behind body)
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.beginPath();
    ctx.ellipse(-26, -16 - Math.abs(i) * -2, 7, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c47b33';
    ctx.beginPath();
    ctx.ellipse(-26, -16, 4, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.restore();
  }

  // Legs
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 14);
  ctx.lineTo(-6 + legSwing, 26 + bob * 0.3);
  ctx.moveTo(6, 14);
  ctx.lineTo(6 - legSwing, 26 + bob * 0.3);
  ctx.stroke();

  // Body
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(0, 0 + bob, 26, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(2, 4 + bob, 20, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing
  ctx.fillStyle = '#5a3a1e';
  ctx.beginPath();
  ctx.ellipse(-4, -2 + bob + (sliding ? 2 : 0), 14, 9, -0.4 + (sliding ? 0.5 : 0), 0, Math.PI * 2);
  ctx.fill();

  // Neck + head
  const headY = sliding ? -18 : -26;
  ctx.fillStyle = '#a8642f';
  ctx.fillRect(14, headY + 2 + bob, 8, 14);
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.arc(20, headY + bob, 11, 0, Math.PI * 2);
  ctx.fill();
  // Beak
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.moveTo(28, headY - 2 + bob);
  ctx.lineTo(40, headY + 2 + bob);
  ctx.lineTo(28, headY + 6 + bob);
  ctx.closePath();
  ctx.fill();
  // Wattle
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath();
  ctx.ellipse(26, headY + 10 + bob, 4, 6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(23, headY - 3 + bob, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(24, headY - 3 + bob, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The farmer: overalls, straw hat, red shirt, chasing from the left.
export function drawFarmer(ctx, x, y, scale, frame) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const swing = Math.sin(frame * Math.PI * 2) * 8;
  const bob = Math.abs(Math.sin(frame * Math.PI * 2)) * -3;

  // Legs (running)
  ctx.strokeStyle = '#2f4d7a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -34 + bob);
  ctx.lineTo(-4 + swing, 0);
  ctx.moveTo(6, -34 + bob);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();

  // Body: red shirt + blue overalls
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.roundRect(-13, -62 + bob, 28, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#2f4d7a';
  ctx.fillRect(-11, -44 + bob, 24, 12);

  // Arms pumping
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-11, -56 + bob);
  ctx.lineTo(-22, -44 + bob - swing * 0.6);
  ctx.moveTo(13, -56 + bob);
  ctx.lineTo(24, -44 + bob + swing * 0.6);
  ctx.stroke();

  // Head + straw hat
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(2, -72 + bob, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c832';
  ctx.beginPath();
  ctx.ellipse(2, -80 + bob, 17, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -84 + bob, 10, 6, 0, Math.PI, 0);
  ctx.fill();
  // Beard + angry brow
  ctx.fillStyle = '#f5f5f5';
  ctx.beginPath();
  ctx.ellipse(2, -64 + bob, 8, 5, 0, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -76 + bob);
  ctx.lineTo(0, -74 + bob);
  ctx.moveTo(8, -76 + bob);
  ctx.lineTo(4, -74 + bob);
  ctx.stroke();
  ctx.restore();
}

// A glowing farmhouse oven — tall, jump it. Drawn at ground level, height ~86.
export function drawOven(ctx, x, groundY, scale, t) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  const flick = 0.75 + Math.sin(t * 6) * 0.25;
  // Body
  ctx.fillStyle = '#4a4a52';
  ctx.beginPath();
  ctx.roundRect(-26, -86, 52, 86, 6);
  ctx.fill();
  ctx.fillStyle = '#5d5d66';
  ctx.fillRect(-26, -86, 52, 10);
  // Fire mouth
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.roundRect(-16, -46, 32, 34, 4);
  ctx.fill();
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + 80 * flick)}, 30, ${0.85 * flick + 0.15})`;
  ctx.beginPath();
  ctx.moveTo(-12, -14);
  ctx.quadraticCurveTo(-8, -34, 0, -38);
  ctx.quadraticCurveTo(8, -32, 12, -14);
  ctx.closePath();
  ctx.fill();
  // Chimney + heat shimmer lines
  ctx.fillStyle = '#3a3a42';
  ctx.fillRect(8, -102, 12, 18);
  ctx.strokeStyle = `rgba(255, 160, 60, ${0.5 * flick})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -96);
  ctx.quadraticCurveTo(-10, -108, -6, -118);
  ctx.moveTo(6, -96);
  ctx.quadraticCurveTo(10, -110, 6, -120);
  ctx.stroke();
  // Danger sign
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.moveTo(0, -76);
  ctx.lineTo(9, -62);
  ctx.lineTo(-9, -62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1c22';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, -64);
  ctx.restore();
}

// A spinning carving knife flying at head height — slide under it.
export function drawKnife(ctx, x, y, scale, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  // Blade
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(-34, -5);
  ctx.lineTo(14, -5);
  ctx.quadraticCurveTo(34, 0, 14, 5);
  ctx.lineTo(-34, 5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa5b1';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Handle
  ctx.fillStyle = '#5a3a1e';
  ctx.beginPath();
  ctx.roundRect(-52, -6, 20, 12, 4);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(-34, -6, 3, 12);
  ctx.restore();
}

// A corn cob pickup, bobbing.
export function drawCorn(ctx, x, y, scale, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3 + x) * 3);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a400';
  ctx.lineWidth = 1;
  for (let r = -1; r <= 1; r++) {
    ctx.beginPath();
    ctx.moveTo(r * 5, -12);
    ctx.lineTo(r * 5, 12);
    ctx.stroke();
  }
  ctx.fillStyle = '#3f9e4d';
  ctx.beginPath();
  ctx.moveTo(-8, 12);
  ctx.quadraticCurveTo(-16, 20, -6, 18);
  ctx.moveTo(8, 12);
  ctx.quadraticCurveTo(16, 20, 6, 18);
  ctx.fill();
  ctx.restore();
}

// A golden feather: worth more, grants a brief shield.
export function drawFeather(ctx, x, y, scale, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 4 + x) * 4);
  ctx.rotate(Math.sin(t * 2) * 0.2);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#ffd94a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 16, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.ellipse(-1, -2, 3.5, 11, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(2, -16);
  ctx.lineTo(-2, 16);
  ctx.stroke();
  ctx.restore();
}

// A hay bale to jump over.
export function drawHay(ctx, x, groundY, scale) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(0, -22, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c08d2e';
  ctx.beginPath();
  ctx.arc(0, -22, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a67c2e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -22, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -22, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// A low fence — jump it.
export function drawFence(ctx, x, groundY, scale) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(-30, -44, 8, 44);
  ctx.fillRect(22, -44, 8, 44);
  ctx.fillRect(-32, -40, 64, 7);
  ctx.fillRect(-32, -22, 64, 7);
  ctx.restore();
}
