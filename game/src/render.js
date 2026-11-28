// All of the drawing. The world is painted with canvas shapes — feathered
// tail fans, a red barn, glowing ovens, hanging pans, dawn pines — so the
// screenshots carry the story without a single image file.
import { VIEW_W, VIEW_H, HUD_H } from './config.js';
import { ovenIsHot } from './farmer.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ---------- scenery ----------

export function drawBackground(ctx, stage, time) {
  if (stage.sky === 'kitchen') drawKitchenFloor(ctx, stage, time);
  else if (stage.sky === 'forest') drawForestFloor(ctx, stage, time);
  else drawFarmFloor(ctx, stage, time);
}

function drawFarmFloor(ctx, stage, time) {
  const sky = ctx.createLinearGradient(0, HUD_H, 0, VIEW_H);
  sky.addColorStop(0, '#f7c873');
  sky.addColorStop(0.35, '#e9a558');
  sky.addColorStop(1, '#b7d977');
  ctx.fillStyle = sky;
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  // rising sun and its glow, top right
  ctx.fillStyle = 'rgba(255,236,170,0.5)';
  ellipse(ctx, 1120, 150, 90, 90);
  ctx.fillStyle = '#ffdf8e';
  ellipse(ctx, 1120, 150, 52, 52);
  // mowed stripes on the grass
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(70,90,20,0.06)';
    ctx.fillRect(i * 160, HUD_H, 160, VIEW_H - HUD_H);
  }
  // dirt path from the start pen to the gate
  ctx.strokeStyle = 'rgba(176,132,74,0.55)';
  ctx.lineWidth = 34;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(110, 570);
  ctx.bezierCurveTo(430, 470, 760, 420, 1190, 170);
  ctx.stroke();
  for (const p of stage.pumpkins) drawPumpkin(ctx, p.x, p.y, p.s);
}

function drawKitchenFloor(ctx, stage, time) {
  ctx.fillStyle = '#8a4b2a';
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  // checkerboard tiles
  for (let y = 0; y < 11; y++) {
    for (let x = 0; x < 20; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#e8d3ac' : '#c99a63';
      ctx.fillRect(x * 64, HUD_H + y * 60, 64, 60);
    }
  }
  ctx.fillStyle = 'rgba(90,40,10,0.16)';
  ctx.fillRect(0, HUD_H, VIEW_W, 26);
  // wall band with hanging pans and a menu board
  ctx.fillStyle = '#6d3418';
  ctx.fillRect(0, HUD_H, VIEW_W, 58);
  for (let i = 0; i < 6; i++) {
    const x = 150 + i * 90;
    ctx.fillStyle = '#3d3d44';
    ellipse(ctx, x, HUD_H + 34, 15, 15);
    ctx.fillStyle = '#565660';
    ctx.fillRect(x - 2, HUD_H + 6, 4, 14);
  }
  ctx.fillStyle = '#2e2015';
  roundRect(ctx, 880, HUD_H + 6, 300, 46, 6); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TODAY: ROAST TURKEY — SOLD OUT?', 1030, HUD_H + 36);
  for (const p of stage.pumpkins) drawPumpkin(ctx, p.x, p.y, p.s * 0.8);
}

function drawForestFloor(ctx, stage, time) {
  const grad = ctx.createLinearGradient(0, HUD_H, 0, VIEW_H);
  grad.addColorStop(0, '#ffe3a1');
  grad.addColorStop(0.4, '#a8c686');
  grad.addColorStop(1, '#5d8a4a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  // dawn light rays through the trees
  ctx.fillStyle = 'rgba(255,244,190,0.20)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(180 + i * 260, HUD_H);
    ctx.lineTo(300 + i * 260, HUD_H);
    ctx.lineTo(460 + i * 260, VIEW_H);
    ctx.lineTo(240 + i * 260, VIEW_H);
    ctx.closePath();
    ctx.fill();
  }
  // winding escape path
  ctx.strokeStyle = 'rgba(196,158,96,0.7)';
  ctx.lineWidth = 40;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(90, 140);
  ctx.bezierCurveTo(420, 260, 700, 420, 1210, 370);
  ctx.stroke();
  // distant pine silhouettes along the top
  for (let i = 0; i < 9; i++) drawPine(ctx, 60 + i * 140, HUD_H + 44, 0.55, 'rgba(38,74,38,0.5)');
}

function drawPumpkin(ctx, x, y, s) {
  ctx.fillStyle = '#e07b24';
  ellipse(ctx, x, y, 17 * s, 13 * s);
  ctx.fillStyle = '#c96416';
  ellipse(ctx, x - 8 * s, y, 8 * s, 12 * s);
  ellipse(ctx, x + 8 * s, y, 8 * s, 12 * s);
  ctx.fillStyle = '#5d7a2a';
  ctx.fillRect(x - 2 * s, y - 16 * s, 4 * s, 6 * s);
}

function drawPine(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 10) * s;
    const top = y - (58 - i * 16) * s;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y - i * 14 * s);
    ctx.lineTo(x, top);
    ctx.lineTo(x + w / 2, y - i * 14 * s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(x - 3 * s, y - 2, 6 * s, 10 * s);
}

// ---------- stage props ----------

export function drawProps(ctx, stage, time) {
  for (const hide of stage.hides) drawHide(ctx, hide);
  for (const solid of stage.solids) drawSolid(ctx, solid, time);
  for (const oven of stage.ovens) drawOven(ctx, oven, time);
  drawGate(ctx, stage);
}

function drawHide(ctx, hide) {
  if (hide.kind === 'hay') {
    ctx.fillStyle = '#e5b93f';
    roundRect(ctx, hide.x, hide.y, hide.w, hide.h, 12); ctx.fill();
    ctx.strokeStyle = '#b98d1e';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(hide.x + 8, hide.y + 12 + i * 13);
      ctx.lineTo(hide.x + hide.w - 8, hide.y + 8 + i * 13);
      ctx.stroke();
    }
  } else if (hide.kind === 'bush') {
    ctx.fillStyle = '#3f7031';
    ellipse(ctx, hide.x + hide.w / 2, hide.y + hide.h / 2, hide.w / 2, hide.h / 2);
    ctx.fillStyle = '#548c40';
    ellipse(ctx, hide.x + hide.w * 0.3, hide.y + hide.h * 0.35, 22, 15);
    ellipse(ctx, hide.x + hide.w * 0.68, hide.y + hide.h * 0.6, 24, 16);
    ctx.fillStyle = '#c94f6d';
    ellipse(ctx, hide.x + hide.w * 0.42, hide.y + hide.h * 0.4, 4, 4);
    ellipse(ctx, hide.x + hide.w * 0.62, hide.y + hide.h * 0.3, 4, 4);
  } else {
    // crates and flour sacks
    ctx.fillStyle = hide.kind === 'sacks' ? '#efe3c8' : '#a06a35';
    roundRect(ctx, hide.x, hide.y, hide.w, hide.h, 8); ctx.fill();
    ctx.strokeStyle = hide.kind === 'sacks' ? '#c9b586' : '#6f451d';
    ctx.lineWidth = 3;
    roundRect(ctx, hide.x + 5, hide.y + 5, hide.w - 10, hide.h - 10, 6); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hide.x, hide.y); ctx.lineTo(hide.x + hide.w, hide.y + hide.h);
    ctx.moveTo(hide.x + hide.w, hide.y); ctx.lineTo(hide.x, hide.y + hide.h);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(40,26,8,0.72)';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(hide.label + ' — HIDE', hide.x + hide.w / 2, hide.y + hide.h + 15);
}

function drawSolid(ctx, s, time) {
  if (s.kind === 'barn') {
    ctx.fillStyle = '#a52f24';
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.fillStyle = '#7e1f18';
    ctx.beginPath();
    ctx.moveTo(s.x - 14, s.y); ctx.lineTo(s.x + s.w / 2, s.y - 44); ctx.lineTo(s.x + s.w + 14, s.y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#f3e2c7';
    ctx.lineWidth = 6;
    ctx.strokeRect(s.x + s.w / 2 - 30, s.y + 34, 60, s.h - 34);
    ctx.beginPath();
    ctx.moveTo(s.x + s.w / 2 - 30, s.y + 34); ctx.lineTo(s.x + s.w / 2 + 30, s.y + s.h);
    ctx.moveTo(s.x + s.w / 2 + 30, s.y + 34); ctx.lineTo(s.x + s.w / 2 - 30, s.y + s.h);
    ctx.stroke();
    ctx.fillStyle = '#f3e2c7';
    ctx.font = '700 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MILLER FARM', s.x + s.w / 2, s.y - 52);
  } else if (s.kind === 'fence' || s.kind === 'fenceV') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.fillStyle = '#6f451d';
    const vertical = s.kind === 'fenceV';
    const n = Math.floor((vertical ? s.h : s.w) / 26);
    for (let i = 0; i <= n; i++) {
      if (vertical) ctx.fillRect(s.x + 3, s.y + i * 26, s.w - 6, 7);
      else ctx.fillRect(s.x + i * 26, s.y + 3, 7, s.h - 6);
    }
  } else if (s.kind === 'counter' || s.kind === 'counterV' || s.kind === 'table') {
    ctx.fillStyle = s.kind === 'table' ? '#7a4a22' : '#5d6d7a';
    roundRect(ctx, s.x, s.y, s.w, s.h, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(ctx, s.x, s.y, s.w, 9, 6); ctx.fill();
    if (s.kind === 'table') {
      ctx.fillStyle = '#f6ead2';
      ellipse(ctx, s.x + s.w * 0.3, s.y + s.h / 2, 20, 12);
      ellipse(ctx, s.x + s.w * 0.68, s.y + s.h / 2, 20, 12);
      ctx.fillStyle = '#c94f2e';
      ellipse(ctx, s.x + s.w * 0.3, s.y + s.h / 2, 9, 6);
      ellipse(ctx, s.x + s.w * 0.68, s.y + s.h / 2, 9, 6);
    }
  } else if (s.kind === 'tree') {
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(s.x + s.w / 2 - 7, s.y + 30, 14, s.h - 30);
    drawPine(ctx, s.x + s.w / 2, s.y + 44, 1.5, '#2f6128');
    drawPine(ctx, s.x + s.w / 2, s.y + 44, 1.0, '#3c7a33');
  } else if (s.kind === 'log') {
    ctx.fillStyle = '#8a5a2b';
    roundRect(ctx, s.x, s.y, s.w, s.h, 16); ctx.fill();
    ctx.fillStyle = '#c9a06a';
    ellipse(ctx, s.x + 10, s.y + s.h / 2, 9, 13);
    ellipse(ctx, s.x + s.w - 10, s.y + s.h / 2, 9, 13);
  }
}

function drawOven(ctx, oven, time) {
  const hot = ovenIsHot(oven, time);
  ctx.fillStyle = '#3a3a40';
  roundRect(ctx, oven.x, oven.y, oven.w, oven.h, 8); ctx.fill();
  ctx.fillStyle = '#232328';
  roundRect(ctx, oven.x + 12, oven.y + 16, oven.w - 24, oven.h - 30, 6); ctx.fill();
  if (hot) {
    const flicker = 0.85 + Math.sin(time * 21 + oven.x) * 0.15;
    ctx.fillStyle = `rgba(255,${120 + Math.floor(60 * flicker)},30,0.95)`;
    ellipse(ctx, oven.x + oven.w / 2, oven.y + oven.h - 26, (oven.w / 2 - 18) * flicker, 16 * flicker);
    ctx.fillStyle = '#ffd23e';
    ellipse(ctx, oven.x + oven.w / 2, oven.y + oven.h - 22, (oven.w / 4) * flicker, 9 * flicker);
  } else {
    ctx.fillStyle = 'rgba(255,120,40,0.35)';
    ellipse(ctx, oven.x + oven.w / 2, oven.y + oven.h - 24, oven.w / 4, 8);
  }
  ctx.fillStyle = '#f3e2c7';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(hot ? 'OVEN — HOT!' : 'oven… warming', oven.x + oven.w / 2, oven.y - 8);
}

function drawGate(ctx, stage) {
  const g = stage.gate;
  const open = stage.cornLeft === 0;
  ctx.fillStyle = open ? '#3f8f3a' : '#7a4a22';
  roundRect(ctx, g.x - 8, g.y - 26, g.w + 16, g.h + 30, 8); ctx.fill();
  ctx.fillStyle = open ? '#cdeeb4' : '#57402a';
  ctx.fillRect(g.x, g.y, g.w, g.h);
  if (open) {
    ctx.fillStyle = 'rgba(255,255,220,0.75)';
    ctx.fillRect(g.x + 8, g.y + 6, g.w - 16, g.h - 12);
  } else {
    ctx.strokeStyle = '#2c1c0c';
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(g.x + 6, g.y + 16 + i * 30);
      ctx.lineTo(g.x + g.w - 6, g.y + 16 + i * 30);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#fff7dd';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(open ? 'OPEN!' : 'LOCKED', g.x + g.w / 2, g.y - 32);
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText(g.label, g.x + g.w / 2, g.y + g.h + 20);
}

// ---------- characters ----------

export function drawTurkey(ctx, t, time, heroScale = 1) {
  const bob = Math.sin(time * (t.moving ? 13 : 3) + t.stepPhase) * (t.moving ? 3 : 1.4);
  const x = t.x;
  const y = t.y + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(t.face * heroScale, heroScale);
  if (t.hidden) ctx.globalAlpha = 0.45;
  if (t.invuln > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha *= 0.45;
  // tail fan
  const feathers = ['#7a4a22', '#96602c', '#5d3a1a', '#a8743a', '#7a4a22'];
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-14, -4);
    ctx.rotate(i * 0.34);
    ctx.fillStyle = feathers[i + 2];
    ellipse(ctx, -17, 0, 19, 7.5);
    ctx.fillStyle = '#3d5a80';
    ellipse(ctx, -30, 0, 5.5, 4.5);
    ctx.restore();
  }
  // body
  const bodyGrad = ctx.createLinearGradient(0, -20, 0, 20);
  bodyGrad.addColorStop(0, '#a8743a');
  bodyGrad.addColorStop(1, '#6f451d');
  ctx.fillStyle = bodyGrad;
  ellipse(ctx, 0, 2, 24, 19);
  // wing
  ctx.fillStyle = '#5d3a1a';
  ellipse(ctx, -2, 4, 14, 9);
  ctx.strokeStyle = '#c99a63';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(-2, 4, 10, 0.4, 2.4); ctx.stroke();
  // neck and head
  ctx.fillStyle = '#b8433a';
  ellipse(ctx, 19, -10, 9, 13);
  ctx.fillStyle = '#d9574a';
  ellipse(ctx, 25, -20, 10, 9);
  // wattle and beak
  ctx.fillStyle = '#e2543e';
  ellipse(ctx, 29, -12, 4, 8);
  ctx.fillStyle = '#f2a81d';
  ctx.beginPath();
  ctx.moveTo(33, -22); ctx.lineTo(45, -18); ctx.lineTo(33, -15); ctx.closePath(); ctx.fill();
  // eye, wide with freedom
  ctx.fillStyle = '#fff';
  ellipse(ctx, 27, -23, 4.4, 4.4);
  ctx.fillStyle = '#1c1410';
  ellipse(ctx, 28.5, -23, 2.2, 2.2);
  // red bandana of a turkey with a plan, worn above the eye
  ctx.fillStyle = '#c22f4e';
  ctx.fillRect(13, -31, 18, 5);
  ctx.beginPath();
  ctx.moveTo(13, -28); ctx.lineTo(3, -22); ctx.lineTo(12, -20); ctx.closePath(); ctx.fill();
  // legs
  ctx.strokeStyle = '#e08a1d';
  ctx.lineWidth = 3;
  const legSwing = t.moving ? Math.sin(time * 13 + t.stepPhase) * 7 : 0;
  ctx.beginPath();
  ctx.moveTo(-4, 18); ctx.lineTo(-4 + legSwing, 27);
  ctx.moveTo(8, 18); ctx.lineTo(8 - legSwing, 27);
  ctx.stroke();
  ctx.restore();
}

export function drawFarmer(ctx, f, time) {
  const bob = Math.sin(f.stepPhase * 2.2) * 2.4;
  ctx.save();
  ctx.translate(f.x, f.y + bob);
  ctx.scale(f.face, 1);
  // boots and overalls
  ctx.fillStyle = '#2e4a7a';
  roundRect(ctx, -13, -2, 26, 22, 5); ctx.fill();
  ctx.fillStyle = '#54382a';
  ctx.fillRect(-13, 18, 11, 7);
  ctx.fillRect(3, 18, 11, 7);
  // checked shirt
  ctx.fillStyle = '#c23b2e';
  roundRect(ctx, -15, -26, 30, 26, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(i * 9, -26); ctx.lineTo(i * 9, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-15, -18 + i * 8); ctx.lineTo(15, -18 + i * 8); ctx.stroke();
  }
  // head and straw hat
  ctx.fillStyle = '#e8b08a';
  ellipse(ctx, 1, -36, 11, 11);
  ctx.fillStyle = '#e5c15c';
  ellipse(ctx, 1, -44, 20, 5);
  roundRect(ctx, -9, -56, 20, 10, 3); ctx.fill();
  // eyes that mean business
  ctx.fillStyle = '#1c1410';
  ellipse(ctx, 5, -37, 1.8, 2.4);
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(1, -43); ctx.lineTo(9, -41); ctx.stroke();
  // arm holding a big fork (for dinner, allegedly)
  ctx.strokeStyle = '#e8b08a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(13, -16); ctx.lineTo(27, -6); ctx.stroke();
  ctx.strokeStyle = '#c8ccd4';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(27, -6); ctx.lineTo(27, -24);
  ctx.moveTo(22, -24); ctx.lineTo(32, -24);
  ctx.moveTo(22, -24); ctx.lineTo(22, -17);
  ctx.moveTo(27, -24); ctx.lineTo(27, -17);
  ctx.moveTo(32, -24); ctx.lineTo(32, -17);
  ctx.stroke();
  ctx.restore();
  if (f.state === 'chase') drawAlertMark(ctx, f.x, f.y - 74, '!', '#e23b2e');
  else if (f.state === 'search' || f.state === 'decoy') drawAlertMark(ctx, f.x, f.y - 74, '?', '#e8a11d');
}

function drawAlertMark(ctx, x, y, mark, color) {
  ctx.fillStyle = color;
  ellipse(ctx, x, y, 13, 13);
  ctx.fillStyle = '#fff';
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(mark, x, y + 7);
}

export function drawCook(ctx, cook, time) {
  ctx.save();
  ctx.translate(cook.x, cook.y);
  // apron body
  ctx.fillStyle = '#f2ede2';
  roundRect(ctx, -16, -14, 32, 36, 7); ctx.fill();
  ctx.fillStyle = '#c22f4e';
  ctx.fillRect(-16, 2, 32, 5);
  // head and tall hat
  ctx.fillStyle = '#8a5a3a';
  ellipse(ctx, 0, -26, 11, 11);
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, -10, -52, 20, 16, 4); ctx.fill();
  ellipse(ctx, 0, -52, 14, 6);
  ctx.fillStyle = '#1c1410';
  ellipse(ctx, -4, -27, 1.7, 2.2);
  ellipse(ctx, 4, -27, 1.7, 2.2);
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, -19, 5, 0.3, Math.PI - 0.3); ctx.stroke();
  // raised knife arm
  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(14, -8); ctx.lineTo(28, -22); ctx.stroke();
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath();
  ctx.moveTo(28, -22); ctx.lineTo(44, -30); ctx.lineTo(30, -14); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(40,26,8,0.75)';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE COOK', cook.x, cook.y + 40);
}

export function drawKnife(ctx, knife) {
  ctx.save();
  ctx.translate(knife.x, knife.y);
  ctx.rotate(knife.spin);
  ctx.fillStyle = '#d7dbe2';
  ctx.beginPath();
  ctx.moveTo(0, -4); ctx.lineTo(16, 0); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(-9, -2.5, 9, 5);
  ctx.restore();
}

export function drawCorn(ctx, corn, time) {
  if (corn.taken) return;
  const bob = Math.sin(time * 3 + corn.bob) * 3;
  ctx.fillStyle = 'rgba(255,230,140,0.35)';
  ellipse(ctx, corn.x, corn.y + bob, 22, 22);
  ctx.save();
  ctx.translate(corn.x, corn.y + bob);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#f7c948';
  roundRect(ctx, -8, -15, 16, 30, 8); ctx.fill();
  ctx.strokeStyle = '#d99a16';
  ctx.lineWidth = 1.6;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(i * 5, -14); ctx.lineTo(i * 5, 14); ctx.stroke();
  }
  ctx.fillStyle = '#5d8a3a';
  ctx.beginPath();
  ctx.moveTo(-6, 12); ctx.lineTo(-16, 22); ctx.lineTo(-2, 18); ctx.closePath(); ctx.fill();
  ctx.restore();
}
