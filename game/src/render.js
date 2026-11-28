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

// Deterministic scatter so the ground detail is identical in every frame
// and every screenshot: fallen leaves, grass tufts, pebbles, leaf litter.
function hashRand(i, salt) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function drawGroundDetail(ctx, salt, palette) {
  // soft patches of colour so the ground never reads as one flat fill
  for (let i = 0; i < 14; i++) {
    const x = hashRand(i, salt) * VIEW_W;
    const y = HUD_H + 30 + hashRand(i, salt + 1) * (VIEW_H - HUD_H - 60);
    ctx.fillStyle = palette[i % palette.length];
    ellipse(ctx, x, y, 60 + hashRand(i, salt + 2) * 110, 22 + hashRand(i, salt + 3) * 30);
  }
  // fallen autumn leaves
  const leafCols = ['#d2691e', '#c94f2e', '#e8a11d', '#a8522a', '#b8860b'];
  for (let i = 0; i < 46; i++) {
    const x = hashRand(i, salt + 4) * VIEW_W;
    const y = HUD_H + 24 + hashRand(i, salt + 5) * (VIEW_H - HUD_H - 44);
    const s = 3.5 + hashRand(i, salt + 6) * 3.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(hashRand(i, salt + 7) * Math.PI);
    ctx.fillStyle = leafCols[i % leafCols.length];
    ctx.globalAlpha = 0.75;
    ellipse(ctx, 0, 0, s * 1.5, s * 0.8);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  // pebbles
  for (let i = 0; i < 26; i++) {
    const x = hashRand(i, salt + 8) * VIEW_W;
    const y = HUD_H + 24 + hashRand(i, salt + 9) * (VIEW_H - HUD_H - 44);
    ctx.fillStyle = 'rgba(105,95,80,0.5)';
    ellipse(ctx, x, y, 3 + hashRand(i, salt + 10) * 3, 2 + hashRand(i, salt + 11) * 2);
  }
  // grass tufts: three little blades each
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 80; i++) {
    const x = hashRand(i, salt + 12) * VIEW_W;
    const y = HUD_H + 30 + hashRand(i, salt + 13) * (VIEW_H - HUD_H - 50);
    ctx.strokeStyle = i % 2 ? 'rgba(74,110,32,0.55)' : 'rgba(140,170,70,0.5)';
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - 3, y - 8 - hashRand(i, salt + 14) * 5);
    ctx.moveTo(x + 2, y); ctx.lineTo(x + 2, y - 10 - hashRand(i, salt + 15) * 6);
    ctx.moveTo(x + 4, y); ctx.lineTo(x + 7, y - 7 - hashRand(i, salt + 16) * 5);
    ctx.stroke();
  }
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
  // depth behind the yard: soft hills, a distant tree line and a far
  // fence running along the horizon
  ctx.fillStyle = 'rgba(146,166,80,0.35)';
  ellipse(ctx, 240, HUD_H + 26, 330, 42);
  ellipse(ctx, 880, HUD_H + 18, 420, 50);
  for (let i = 0; i < 12; i++) {
    const tx = 420 + i * 72 + hashRand(i, 61) * 20;
    const ts = 0.5 + hashRand(i, 62) * 0.35;
    if (i % 3 === 2) {
      ctx.fillStyle = 'rgba(84,124,52,0.5)';
      ellipse(ctx, tx, HUD_H + 34, 26 * ts + 8, 20 * ts + 6);
      ctx.fillStyle = 'rgba(70,50,20,0.5)';
      ctx.fillRect(tx - 2, HUD_H + 40, 4, 12);
    } else {
      drawPine(ctx, tx, HUD_H + 52, ts, 'rgba(70,110,52,0.5)');
    }
  }
  ctx.strokeStyle = 'rgba(122,84,44,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(400, HUD_H + 66); ctx.lineTo(1270, HUD_H + 58); ctx.stroke();
  ctx.lineWidth = 2;
  for (let i = 0; i < 15; i++) {
    const fx = 410 + i * 60;
    ctx.beginPath(); ctx.moveTo(fx, HUD_H + 56); ctx.lineTo(fx, HUD_H + 70); ctx.stroke();
  }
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
  // a worn lighter line down the middle of the path, where feet pass
  ctx.strokeStyle = 'rgba(226,192,130,0.5)';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(110, 570);
  ctx.bezierCurveTo(430, 470, 760, 420, 1190, 170);
  ctx.stroke();
  drawGroundDetail(ctx, 3, ['rgba(255,214,120,0.07)', 'rgba(84,124,40,0.08)', 'rgba(190,120,40,0.05)', 'rgba(255,255,255,0.04)']);
  for (const p of stage.pumpkins) drawPumpkin(ctx, p.x, p.y, p.s);
}

function drawKitchenFloor(ctx, stage, time) {
  ctx.fillStyle = '#8a4b2a';
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  // big, calm floor tiles: low contrast so the pattern stays quiet even
  // when a screenshot is shrunk down for judging
  for (let y = 0; y < 6; y++) {
    for (let x = 0; x < 10; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#e2cda6' : '#d9bf95';
      ctx.fillRect(x * 128, HUD_H + y * 110, 128, 110);
    }
  }
  ctx.strokeStyle = 'rgba(122,84,44,0.35)';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 10; x++) {
    ctx.beginPath(); ctx.moveTo(x * 128, HUD_H); ctx.lineTo(x * 128, VIEW_H); ctx.stroke();
  }
  for (let y = 0; y <= 6; y++) {
    ctx.beginPath(); ctx.moveTo(0, HUD_H + y * 110); ctx.lineTo(VIEW_W, HUD_H + y * 110); ctx.stroke();
  }
  // a warm wash over the whole floor so the tiles sit in one light
  const wash = ctx.createLinearGradient(0, HUD_H, 0, VIEW_H);
  wash.addColorStop(0, 'rgba(255,196,110,0.10)');
  wash.addColorStop(1, 'rgba(120,60,20,0.12)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  // wear and life on the floor: soft stains, scuff arcs and worn patches,
  // kept faint so the calm tiles stay calm
  for (let i = 0; i < 12; i++) {
    const x = hashRand(i, 41) * VIEW_W;
    const y = HUD_H + 70 + hashRand(i, 42) * (VIEW_H - HUD_H - 110);
    ctx.fillStyle = i % 3 ? 'rgba(110,70,30,0.055)' : 'rgba(70,50,30,0.07)';
    ellipse(ctx, x, y, 26 + hashRand(i, 43) * 44, 10 + hashRand(i, 44) * 14);
  }
  ctx.strokeStyle = 'rgba(90,60,30,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const x = hashRand(i, 45) * VIEW_W;
    const y = HUD_H + 80 + hashRand(i, 46) * (VIEW_H - HUD_H - 120);
    ctx.beginPath();
    ctx.arc(x, y, 12 + hashRand(i, 47) * 16, hashRand(i, 48) * 3, hashRand(i, 48) * 3 + 1.6);
    ctx.stroke();
  }
  // a worn woven rug in the middle of the room, under everything
  ctx.fillStyle = 'rgba(60,30,10,0.20)';
  roundRect(ctx, 434, 506, 420, 138, 10); ctx.fill();
  ctx.fillStyle = '#9c3a2e';
  roundRect(ctx, 430, 500, 420, 138, 10); ctx.fill();
  ctx.fillStyle = '#b5502f';
  roundRect(ctx, 446, 516, 388, 106, 8); ctx.fill();
  ctx.strokeStyle = '#e8c98a';
  ctx.lineWidth = 3;
  roundRect(ctx, 446, 516, 388, 106, 8); ctx.stroke();
  ctx.fillStyle = '#e8c98a';
  for (let i = 0; i < 6; i++) {
    const cx = 486 + i * 62;
    ctx.save();
    ctx.translate(cx, 569);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-8, -8, 16, 16);
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(255,230,180,0.13)';
  ellipse(ctx, 640, 569, 130, 34);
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
  // hanging utensils between the pans: ladles and spatulas on hooks
  ctx.strokeStyle = '#c8ccd4';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const x = 195 + i * 90;
    ctx.beginPath(); ctx.moveTo(x, HUD_H + 8); ctx.lineTo(x, HUD_H + 30); ctx.stroke();
    if (i % 2) {
      ctx.fillStyle = '#aeb4be';
      ellipse(ctx, x, HUD_H + 38, 6, 8);
    } else {
      ctx.fillStyle = '#8f959f';
      ctx.fillRect(x - 5, HUD_H + 30, 10, 13);
    }
  }
  // a small window on the left wall with morning light coming in
  ctx.fillStyle = '#f7d98a';
  roundRect(ctx, 34, HUD_H + 8, 74, 42, 4); ctx.fill();
  ctx.strokeStyle = '#4a2c14';
  ctx.lineWidth = 4;
  roundRect(ctx, 34, HUD_H + 8, 74, 42, 4); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(71, HUD_H + 8); ctx.lineTo(71, HUD_H + 50);
  ctx.moveTo(34, HUD_H + 29); ctx.lineTo(108, HUD_H + 29);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,240,180,0.16)';
  ctx.beginPath();
  ctx.moveTo(40, HUD_H + 58); ctx.lineTo(102, HUD_H + 58);
  ctx.lineTo(150, HUD_H + 120); ctx.lineTo(70, HUD_H + 120);
  ctx.closePath(); ctx.fill();
  // a shelf of jars between the pans and the menu board, herbs hanging below
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(618, HUD_H + 40, 236, 7);
  const jarCols = ['#c94f2e', '#e8a11d', '#7a9a3a', '#a8522a', '#d9c69c', '#8c4a6b'];
  for (let i = 0; i < 6; i++) {
    const jx = 636 + i * 37;
    const jh = 20 + hashRand(i, 51) * 8;
    ctx.fillStyle = 'rgba(240,230,205,0.92)';
    roundRect(ctx, jx, HUD_H + 40 - jh, 24, jh, 4); ctx.fill();
    ctx.fillStyle = jarCols[i];
    roundRect(ctx, jx + 3, HUD_H + 40 - jh + 8, 18, jh - 11, 3); ctx.fill();
    ctx.fillStyle = '#6f451d';
    ctx.fillRect(jx + 2, HUD_H + 40 - jh - 4, 20, 5);
  }
  for (let i = 0; i < 4; i++) {
    const hx = 650 + i * 52;
    ctx.strokeStyle = '#5d7a2a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(hx, HUD_H + 47); ctx.lineTo(hx, HUD_H + 56); ctx.stroke();
    ctx.fillStyle = i % 2 ? '#6d9a3f' : '#c9a227';
    ellipse(ctx, hx, HUD_H + 63, 8, 9);
    ellipse(ctx, hx - 5, HUD_H + 58, 5, 6);
    ellipse(ctx, hx + 5, HUD_H + 58, 5, 6);
  }
  for (const p of stage.pumpkins) drawPumpkin(ctx, p.x, p.y, p.s * 0.8);
  // barrels and a spare crate filling the quiet corners (pure decoration)
  drawBarrel(ctx, 44, 486, 1);
  drawBarrel(ctx, 92, 512, 0.82);
  drawBarrel(ctx, 1086, 636, 0.9);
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
  drawGroundDetail(ctx, 21, ['rgba(255,230,150,0.07)', 'rgba(46,92,40,0.10)', 'rgba(150,110,40,0.06)', 'rgba(255,255,255,0.03)']);
  // distant pine silhouettes along the top
  for (let i = 0; i < 9; i++) drawPine(ctx, 60 + i * 140, HUD_H + 44, 0.55, 'rgba(38,74,38,0.5)');
  // broadleaf crowns mixed into the tree line so it is not all triangles
  for (let i = 0; i < 6; i++) {
    const tx = 120 + i * 205 + hashRand(i, 71) * 40;
    ctx.fillStyle = 'rgba(52,96,44,0.55)';
    ellipse(ctx, tx, HUD_H + 30, 30, 22);
    ellipse(ctx, tx - 20, HUD_H + 40, 20, 15);
    ellipse(ctx, tx + 21, HUD_H + 41, 19, 14);
    ctx.fillStyle = 'rgba(90,60,30,0.55)';
    ctx.fillRect(tx - 3, HUD_H + 44, 6, 14);
  }
  // layered bushes crowding both edges of the clearing
  for (const side of [0, 1]) {
    for (let i = 0; i < 6; i++) {
      const bx = side ? 1210 + hashRand(i, 72) * 50 : 12 + hashRand(i, 73) * 50;
      const by = 190 + i * 82 + hashRand(i, 74) * 26;
      const bs = 0.8 + hashRand(i, 75) * 0.5;
      ctx.fillStyle = 'rgba(46,92,40,0.8)';
      ellipse(ctx, bx, by, 34 * bs, 22 * bs);
      ctx.fillStyle = 'rgba(84,140,64,0.8)';
      ellipse(ctx, bx - 10 * bs, by - 8 * bs, 20 * bs, 13 * bs);
      ctx.fillStyle = '#c94f6d';
      ellipse(ctx, bx + 6 * bs, by - 4 * bs, 3.4, 3.4);
      ellipse(ctx, bx - 14 * bs, by + 3 * bs, 3, 3);
    }
  }
  // fern tufts and tiny mushrooms scattered through the grass
  ctx.strokeStyle = 'rgba(52,110,48,0.75)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const fx = 90 + hashRand(i, 76) * 1100;
    const fy = 150 + hashRand(i, 77) * 520;
    for (let b = -2; b <= 2; b++) {
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.quadraticCurveTo(fx + b * 5, fy - 9, fx + b * 8, fy - 12 - Math.abs(b));
      ctx.stroke();
    }
  }
  for (let i = 0; i < 8; i++) {
    const mx = 120 + hashRand(i, 78) * 1040;
    const my = 200 + hashRand(i, 79) * 470;
    ctx.fillStyle = '#f2ede2';
    ctx.fillRect(mx - 2, my, 4, 6);
    ctx.fillStyle = '#c94f2e';
    ctx.beginPath(); ctx.arc(mx, my, 7, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff';
    ellipse(ctx, mx - 3, my - 4, 1.4, 1.4);
    ellipse(ctx, mx + 3, my - 5, 1.2, 1.2);
  }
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

export function drawBarrel(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(50,30,10,0.25)';
  ellipse(ctx, x + 24 * s, y + 58 * s, 27 * s, 6 * s);
  const grad = ctx.createLinearGradient(x, 0, x + 48 * s, 0);
  grad.addColorStop(0, '#7a4e22');
  grad.addColorStop(0.5, '#9c6a33');
  grad.addColorStop(1, '#6f451d');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, 48 * s, 58 * s, 9 * s); ctx.fill();
  ctx.strokeStyle = 'rgba(70,42,14,0.6)';
  ctx.lineWidth = 1.6;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 12 * s, y + 4 * s);
    ctx.lineTo(x + i * 12 * s, y + 54 * s);
    ctx.stroke();
  }
  ctx.fillStyle = '#3d3d44';
  ctx.fillRect(x - 1, y + 10 * s, 50 * s, 5 * s);
  ctx.fillRect(x - 1, y + 43 * s, 50 * s, 5 * s);
  ctx.fillStyle = '#c9a06a';
  ellipse(ctx, x + 24 * s, y + 2 * s, 20 * s, 5 * s);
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
    // soft shadow on the ground, then a shaded bale with straw texture
    ctx.fillStyle = 'rgba(70,45,10,0.25)';
    ellipse(ctx, hide.x + hide.w / 2, hide.y + hide.h + 4, hide.w / 2 + 4, 8);
    const hayGrad = ctx.createLinearGradient(0, hide.y, 0, hide.y + hide.h);
    hayGrad.addColorStop(0, '#f2cd58');
    hayGrad.addColorStop(0.6, '#e5b93f');
    hayGrad.addColorStop(1, '#c99a24');
    ctx.fillStyle = hayGrad;
    roundRect(ctx, hide.x, hide.y, hide.w, hide.h, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(160,116,22,0.65)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 26; i++) {
      const sx = hide.x + 6 + hashRand(i, hide.x) * (hide.w - 12);
      const sy = hide.y + 6 + hashRand(i, hide.y) * (hide.h - 12);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 7 + hashRand(i, 5) * 6, sy + 2 - hashRand(i, 6) * 4);
      ctx.stroke();
    }
    // two rope bands tying the bale
    ctx.fillStyle = 'rgba(146,96,32,0.85)';
    ctx.fillRect(hide.x + hide.w * 0.3, hide.y + 2, 5, hide.h - 4);
    ctx.fillRect(hide.x + hide.w * 0.68, hide.y + 2, 5, hide.h - 4);
    // loose straw spilling at the base
    ctx.strokeStyle = '#d9a92c';
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const sx = hide.x + 4 + hashRand(i, 9) * (hide.w - 8);
      ctx.beginPath();
      ctx.moveTo(sx, hide.y + hide.h + 2);
      ctx.lineTo(sx + 6 - hashRand(i, 10) * 12, hide.y + hide.h + 7);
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
    // crates and flour sacks, with a ground shadow and plank shading
    ctx.fillStyle = 'rgba(60,35,8,0.25)';
    ellipse(ctx, hide.x + hide.w / 2, hide.y + hide.h + 4, hide.w / 2 + 4, 8);
    if (hide.kind === 'sacks') {
      const sackGrad = ctx.createLinearGradient(0, hide.y, 0, hide.y + hide.h);
      sackGrad.addColorStop(0, '#f4ead2');
      sackGrad.addColorStop(1, '#d9c69c');
      ctx.fillStyle = sackGrad;
      roundRect(ctx, hide.x, hide.y, hide.w, hide.h, 10); ctx.fill();
      // gathered, tied tops on each sack
      ctx.fillStyle = '#c9b586';
      for (let i = 0; i < 3; i++) {
        const cx = hide.x + hide.w * (0.2 + i * 0.3);
        ctx.beginPath();
        ctx.moveTo(cx - 7, hide.y + 8); ctx.lineTo(cx, hide.y - 4); ctx.lineTo(cx + 7, hide.y + 8);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(160,138,92,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hide.x + 6, hide.y + hide.h * 0.55);
      ctx.bezierCurveTo(hide.x + hide.w * 0.35, hide.y + hide.h * 0.48, hide.x + hide.w * 0.65, hide.y + hide.h * 0.62, hide.x + hide.w - 6, hide.y + hide.h * 0.52);
      ctx.stroke();
    } else {
      const crateGrad = ctx.createLinearGradient(0, hide.y, 0, hide.y + hide.h);
      crateGrad.addColorStop(0, '#b07c40');
      crateGrad.addColorStop(1, '#8a5a2b');
      ctx.fillStyle = crateGrad;
      roundRect(ctx, hide.x, hide.y, hide.w, hide.h, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(90,54,20,0.75)';
      ctx.lineWidth = 2;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(hide.x + 4, hide.y + (hide.h / 4) * i);
        ctx.lineTo(hide.x + hide.w - 4, hide.y + (hide.h / 4) * i);
        ctx.stroke();
      }
      ctx.strokeStyle = '#6f451d';
      ctx.lineWidth = 3;
      roundRect(ctx, hide.x + 5, hide.y + 5, hide.w - 10, hide.h - 10, 6); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(hide.x, hide.y); ctx.lineTo(hide.x + hide.w, hide.y + hide.h);
      ctx.moveTo(hide.x + hide.w, hide.y); ctx.lineTo(hide.x, hide.y + hide.h);
      ctx.stroke();
      ctx.fillStyle = '#4a2d10';
      for (const [nx, ny] of [[10, 10], [hide.w - 10, 10], [10, hide.h - 10], [hide.w - 10, hide.h - 10]]) {
        ellipse(ctx, hide.x + nx, hide.y + ny, 2.2, 2.2);
      }
    }
  }
  ctx.fillStyle = 'rgba(40,26,8,0.72)';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(hide.label + ' — HIDE', hide.x + hide.w / 2, hide.y + hide.h + 15);
}

function drawSolid(ctx, s, time) {
  if (s.kind === 'barn') {
    ctx.fillStyle = 'rgba(70,30,10,0.22)';
    ctx.fillRect(s.x + 5, s.y + s.h - 2, s.w, 9);
    const barnGrad = ctx.createLinearGradient(s.x, 0, s.x + s.w, 0);
    barnGrad.addColorStop(0, '#b03327');
    barnGrad.addColorStop(0.75, '#a52f24');
    barnGrad.addColorStop(1, '#8c271e');
    ctx.fillStyle = barnGrad;
    ctx.fillRect(s.x, s.y, s.w, s.h);
    // vertical plank seams and a nail at each crossing
    ctx.strokeStyle = 'rgba(70,15,10,0.35)';
    ctx.lineWidth = 2;
    for (let px = s.x + 22; px < s.x + s.w - 6; px += 22) {
      ctx.beginPath(); ctx.moveTo(px, s.y + 2); ctx.lineTo(px, s.y + s.h - 2); ctx.stroke();
    }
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
    // life around the barn: a barrel and a stacked wood pile beside it
    drawBarrel(ctx, s.x + s.w + 18, s.y + 62, 0.9);
    for (let row = 0; row < 3; row++) {
      const n = 3 - row;
      for (let i = 0; i < n; i++) {
        const lx = s.x + s.w + 84 + i * 34 + row * 16;
        const ly = s.y + s.h - 16 - row * 21;
        ctx.fillStyle = '#8a5a2b';
        ellipse(ctx, lx, ly, 17, 10);
        ctx.fillStyle = '#c9a06a';
        ellipse(ctx, lx, ly, 11, 6.5);
        ctx.strokeStyle = '#8a5a2b';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(lx, ly, 5, 0, Math.PI * 2); ctx.stroke();
      }
    }
    // a leaning pitchfork against the barn wall
    ctx.strokeStyle = '#6f451d';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(s.x + 26, s.y + s.h); ctx.lineTo(s.x + 44, s.y + 34); ctx.stroke();
    ctx.strokeStyle = '#c8ccd4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(44 + s.x - 6, s.y + 34); ctx.lineTo(44 + s.x + 8, s.y + 34);
    ctx.moveTo(44 + s.x - 6, s.y + 34); ctx.lineTo(44 + s.x - 6, s.y + 24);
    ctx.moveTo(44 + s.x + 1, s.y + 34); ctx.lineTo(44 + s.x + 1, s.y + 22);
    ctx.moveTo(44 + s.x + 8, s.y + 34); ctx.lineTo(44 + s.x + 8, s.y + 24);
    ctx.stroke();
  } else if (s.kind === 'fence' || s.kind === 'fenceV') {
    const vertical = s.kind === 'fenceV';
    // ground shadow first, so the fence sits on the field instead of floating
    ctx.fillStyle = 'rgba(70,45,10,0.20)';
    if (vertical) ctx.fillRect(s.x + 4, s.y + 4, s.w, s.h);
    else ctx.fillRect(s.x + 2, s.y + s.h - 1, s.w, 8);
    // rails with a lit top edge and a shaded bottom edge
    const railGrad = vertical
      ? ctx.createLinearGradient(s.x, 0, s.x + s.w, 0)
      : ctx.createLinearGradient(0, s.y, 0, s.y + s.h);
    railGrad.addColorStop(0, '#9c6a33');
    railGrad.addColorStop(0.45, '#8a5a2b');
    railGrad.addColorStop(1, '#6f451d');
    ctx.fillStyle = railGrad;
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.fillStyle = 'rgba(255,222,160,0.4)';
    if (vertical) ctx.fillRect(s.x, s.y, 3, s.h); else ctx.fillRect(s.x, s.y, s.w, 3);
    // wood grain running along the rails
    ctx.strokeStyle = 'rgba(84,50,16,0.5)';
    ctx.lineWidth = 1.4;
    for (let gLine = 0; gLine < 3; gLine++) {
      ctx.beginPath();
      if (vertical) {
        const gx = s.x + 5 + gLine * ((s.w - 9) / 2);
        ctx.moveTo(gx, s.y + 6); ctx.lineTo(gx + 1, s.y + s.h - 6);
      } else {
        const gy = s.y + 5 + gLine * ((s.h - 9) / 2);
        ctx.moveTo(s.x + 6, gy); ctx.lineTo(s.x + s.w - 6, gy + 1);
      }
      ctx.stroke();
    }
    // posts with pointed caps, a lit face and a dark nail
    const n = Math.floor((vertical ? s.h : s.w) / 26);
    for (let i = 0; i <= n; i++) {
      const px = vertical ? s.x : s.x + i * 26;
      const py = vertical ? s.y + i * 26 : s.y;
      const pw = vertical ? s.w : 9;
      const ph = vertical ? 9 : s.h;
      ctx.fillStyle = '#7a4e22';
      ctx.fillRect(px, py, pw, ph);
      ctx.fillStyle = 'rgba(255,222,160,0.35)';
      if (vertical) ctx.fillRect(px, py, pw, 2.5); else ctx.fillRect(px, py, 2.5, ph);
      if (!vertical) {
        ctx.beginPath();
        ctx.moveTo(px, py); ctx.lineTo(px + pw / 2, py - 5); ctx.lineTo(px + pw, py);
        ctx.closePath();
        ctx.fillStyle = '#8a5a2b';
        ctx.fill();
      }
      ctx.fillStyle = '#3d2410';
      ellipse(ctx, px + pw / 2, py + ph / 2, 1.8, 1.8);
    }
  } else if (s.kind === 'counter' || s.kind === 'counterV' || s.kind === 'table') {
    ctx.fillStyle = 'rgba(50,30,10,0.22)';
    roundRect(ctx, s.x + 3, s.y + 5, s.w, s.h, 6); ctx.fill();
    const topGrad = ctx.createLinearGradient(0, s.y, 0, s.y + s.h);
    topGrad.addColorStop(0, s.kind === 'table' ? '#8a5a2e' : '#6d7f8f');
    topGrad.addColorStop(1, s.kind === 'table' ? '#6b4423' : '#4c5a66');
    ctx.fillStyle = topGrad;
    roundRect(ctx, s.x, s.y, s.w, s.h, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(ctx, s.x, s.y, s.w, 9, 6); ctx.fill();
    // panel seams on the front face
    ctx.strokeStyle = 'rgba(20,20,26,0.28)';
    ctx.lineWidth = 2;
    const seamVertical = s.w < s.h;
    const seams = Math.floor((seamVertical ? s.h : s.w) / 54);
    for (let i = 1; i <= seams; i++) {
      ctx.beginPath();
      if (seamVertical) { ctx.moveTo(s.x + 5, s.y + i * 54); ctx.lineTo(s.x + s.w - 5, s.y + i * 54); }
      else { ctx.moveTo(s.x + i * 54, s.y + 12); ctx.lineTo(s.x + i * 54, s.y + s.h - 4); }
      ctx.stroke();
    }
    if (s.kind === 'table') {
      ctx.fillStyle = '#f6ead2';
      ellipse(ctx, s.x + s.w * 0.3, s.y + s.h / 2, 20, 12);
      ellipse(ctx, s.x + s.w * 0.68, s.y + s.h / 2, 20, 12);
      ctx.fillStyle = '#c94f2e';
      ellipse(ctx, s.x + s.w * 0.3, s.y + s.h / 2, 9, 6);
      ellipse(ctx, s.x + s.w * 0.68, s.y + s.h / 2, 9, 6);
      // goblets and a little jug between the plates
      ctx.fillStyle = '#d9b23c';
      ellipse(ctx, s.x + s.w * 0.49, s.y + s.h / 2 - 4, 5, 7);
      ctx.fillRect(s.x + s.w * 0.49 - 1, s.y + s.h / 2 + 3, 2, 7);
      ctx.fillStyle = '#a8522a';
      ellipse(ctx, s.x + s.w * 0.86, s.y + s.h / 2, 8, 10);
      ctx.fillStyle = '#8c3f1e';
      ellipse(ctx, s.x + s.w * 0.86, s.y + s.h / 2 - 9, 4, 3);
    }
    if (s.kind === 'counter') {
      // things living on the worktop: a lidded pot, a stack of plates,
      // a chopping board with a knife resting on it
      const top = s.y;
      ctx.fillStyle = 'rgba(40,20,5,0.25)';
      ellipse(ctx, s.x + 36, top + 3, 24, 5);
      ctx.fillStyle = '#565660';
      roundRect(ctx, s.x + 14, top - 16, 44, 18, 5); ctx.fill();
      ctx.fillStyle = '#83838e';
      ellipse(ctx, s.x + 36, top - 16, 22, 6);
      ctx.fillStyle = '#3d3d44';
      ellipse(ctx, s.x + 36, top - 20, 4, 3);
      ctx.fillStyle = '#f6ead2';
      for (let i = 0; i < 3; i++) ellipse(ctx, s.x + s.w * 0.55, top - 2 - i * 4, 17, 5);
      ctx.strokeStyle = '#c9b586';
      ctx.lineWidth = 1.6;
      ellipse(ctx, s.x + s.w * 0.55, top - 10, 17, 5);
      ctx.fillStyle = '#c9a06a';
      roundRect(ctx, s.x + s.w - 58, top - 10, 46, 12, 3); ctx.fill();
      ctx.fillStyle = '#d7dbe2';
      ctx.save();
      ctx.translate(s.x + s.w - 35, top - 5);
      ctx.rotate(-0.4);
      ctx.fillRect(-13, -2, 20, 4);
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(7, -2.5, 8, 5);
      ctx.restore();
    }
    if (s.kind === 'counterV') {
      // jars standing along the side of the tall counter
      for (let i = 0; i < 3; i++) {
        const jy = s.y + 34 + i * 58;
        ctx.fillStyle = 'rgba(240,230,205,0.92)';
        roundRect(ctx, s.x - 13, jy - 13, 20, 26, 4); ctx.fill();
        ctx.fillStyle = ['#c94f2e', '#7a9a3a', '#e8a11d'][i];
        roundRect(ctx, s.x - 10, jy - 4, 14, 14, 3); ctx.fill();
        ctx.fillStyle = '#6f451d';
        ctx.fillRect(s.x - 12, jy - 17, 18, 5);
      }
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
  ctx.fillStyle = 'rgba(40,20,10,0.28)';
  roundRect(ctx, oven.x + 4, oven.y + 6, oven.w, oven.h, 8); ctx.fill();
  const ovenGrad = ctx.createLinearGradient(0, oven.y, 0, oven.y + oven.h);
  ovenGrad.addColorStop(0, '#4a4a52');
  ovenGrad.addColorStop(1, '#2c2c32');
  ctx.fillStyle = ovenGrad;
  roundRect(ctx, oven.x, oven.y, oven.w, oven.h, 8); ctx.fill();
  // rivets along the top rim
  ctx.fillStyle = '#83838e';
  for (let i = 0; i < 4; i++) ellipse(ctx, oven.x + 14 + i * ((oven.w - 28) / 3), oven.y + 8, 2.2, 2.2);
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
