// Gobble & Run — The Great Gravy Escape.
// A stealth-chase escape across three places: outrun Farmer Miller, dodge
// the Harvest Kitchen's ovens and the Cook's carving knives, hide in hay,
// ferns and flour sacks, drop feather decoys, gather corn and reach the
// gate. This file owns the game state and the loop; the world, the chase,
// the input, the sound and the drawing each live in their own file.
import { VIEW_W, VIEW_H, HUD_H, PLAYER, SCORE } from './config.js';
import { buildStage, slideMove, pointInRect } from './world.js';
import { Farmer, Cook, playerInOven } from './farmer.js';
import { Input } from './input.js';
import { SoundKit } from './audio.js';
import {
  drawBackground, drawProps, drawTurkey, drawFarmer, drawCook, drawKnife, drawCorn, roundRect,
  drawAtmosphere,
} from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;

const BOUNDS = { x: 26, y: HUD_H + 22, w: VIEW_W - 52, h: VIEW_H - HUD_H - 44 };

class Game {
  constructor() {
    this.input = new Input(canvas);
    this.sound = new SoundKit();
    this.mode = 'title'; // title | play | caught | escaped
    this.time = 0;
    this.elapsed = 0;
    this.score = 0;
    this.hearts = PLAYER.startHearts;
    this.stageIndex = 0;
    this.bannerTimer = 0;
    this.popup = null;
    this.closeCallLatch = false;
    this.startStage(0, true);
  }

  startStage(index, keepRun = false) {
    this.stageIndex = index;
    this.stage = buildStage(index, seed);
    this.stage.cornLeft = this.stage.cornNeeded;
    this.player = {
      x: this.stage.start.x, y: this.stage.start.y, radius: PLAYER.radius,
      face: 1, moving: false, hidden: false, stepPhase: 0,
      dashTime: 0, dashCooldown: 0, decoyCooldown: 0, invuln: 0,
    };
    this.farmer = new Farmer(this.stage);
    this.cook = this.stage.hasCook ? new Cook(this.stage) : null;
    this.decoy = null;
    if (!keepRun) {
      // a fresh stage inside a run keeps score and hearts; a fresh run resets both in startRun()
    }
    this.bannerTimer = 3.2;
  }

  startRun() {
    this.score = 0;
    this.hearts = PLAYER.startHearts;
    this.elapsed = 0;
    this.closeCallLatch = false;
    this.popup = null;
    this.startStage(0, true);
    this.mode = 'play';
    this.sound.unlock();
    this.sound.gobble();
  }

  takeCorn(count) {
    let taken = 0;
    for (const corn of this.stage.corn) {
      if (taken >= count) break;
      if (!corn.taken) { corn.taken = true; taken++; }
    }
    this.stage.cornLeft = Math.max(0, this.stage.cornNeeded - this.stage.corn.filter((c) => c.taken).length);
  }

  hurtPlayer(source) {
    if (this.player.invuln > 0 || this.mode !== 'play') return;
    this.hearts -= 1;
    this.player.invuln = PLAYER.invulnerableSeconds;
    this.sound.hurt();
    this.popup = { text: source, timer: 1.4, color: '#ffdf6b' };
    if (this.hearts <= 0) {
      this.mode = 'caught';
      this.sound.caught();
      return;
    }
    // knocked back to the stage start, farmer sent back to patrol
    this.player.x = this.stage.start.x;
    this.player.y = this.stage.start.y;
    this.farmer.x = this.stage.farmerStart.x;
    this.farmer.y = this.stage.farmerStart.y;
    this.farmer.state = 'patrol';
    this.farmer.alert = 0;
  }

  update(dt) {
    this.time += dt;
    if (this.popup) {
      this.popup.timer -= dt;
      if (this.popup.timer <= 0) this.popup = null;
    }
    for (const click of this.input.takeClicks()) this.handleClick(click);
    if (this.mode === 'title') {
      if (this.input.wasPressed('Enter') || this.input.wasPressed('Space') || this.input.wasPressed('Pointer')) this.startRun();
    } else if (this.mode === 'caught' || this.mode === 'escaped') {
      if (this.input.wasPressed('Enter') || this.input.wasPressed('KeyR') || this.input.wasPressed('Pointer')) this.startRun();
    } else if (this.mode === 'play') {
      this.updatePlay(dt);
    }
    if (this.input.wasPressed('KeyM')) this.sound.muted = !this.sound.muted;
    this.input.endFrame();
  }

  handleClick(click) {
    this.sound.unlock();
    if (this.mode !== 'play') this.startRun();
  }

  updatePlay(dt) {
    this.elapsed += dt;
    if (this.bannerTimer > 0) this.bannerTimer -= dt;
    const p = this.player;
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    p.decoyCooldown = Math.max(0, p.decoyCooldown - dt);
    p.invuln = Math.max(0, p.invuln - dt);

    // movement
    const axis = this.input.axis();
    const moving = axis.x !== 0 || axis.y !== 0;
    p.moving = moving;
    if (this.input.dashHeld() && p.dashCooldown <= 0 && moving) {
      p.dashTime = PLAYER.dashSeconds;
      p.dashCooldown = PLAYER.dashCooldown;
      this.sound.dash();
    }
    p.dashTime = Math.max(0, p.dashTime - dt);
    const speed = p.dashTime > 0 ? PLAYER.dashSpeed : PLAYER.walkSpeed;
    if (moving) {
      const len = Math.hypot(axis.x, axis.y);
      slideMove(p, (axis.x / len) * speed * dt, (axis.y / len) * speed * dt, this.stage.solids, BOUNDS);
      if (axis.x !== 0) p.face = axis.x > 0 ? 1 : -1;
      p.stepPhase += dt * 9;
    }

    // hiding: still, inside a hide zone, and not dashing
    p.hidden = this.stage.hides.some((h) => pointInRect(p.x, p.y, h)) && p.dashTime <= 0;

    // feather decoy
    if ((this.input.wasPressed('Space') || this.input.wasPressed('KeyE')) && p.decoyCooldown <= 0) {
      p.decoyCooldown = PLAYER.decoyCooldown;
      this.decoy = { x: p.x, y: p.y, timer: 2.6 };
      this.farmer.dropDecoy(p.x, p.y);
      this.popup = { text: 'Feather decoy!', timer: 1.1, color: '#bfe8a8' };
      this.sound.gobble();
    }
    if (this.decoy) {
      this.decoy.timer -= dt;
      if (this.decoy.timer <= 0) this.decoy = null;
    }

    // corn
    for (const corn of this.stage.corn) {
      if (!corn.taken && Math.hypot(p.x - corn.x, p.y - corn.y) < p.radius + 17) {
        corn.taken = true;
        this.stage.cornLeft -= 1;
        this.score += SCORE.corn;
        this.sound.pickup();
        this.popup = { text: `+${SCORE.corn} corn! ${this.stage.cornLeft} to go`, timer: 1.1, color: '#ffe27a' };
        if (this.stage.cornLeft === 0) {
          this.sound.gateOpen();
          this.popup = { text: 'The gate is OPEN — run!', timer: 1.8, color: '#bfe8a8' };
        }
      }
    }

    // pursuers and hazards (a staged screenshot scene holds its pose)
    const caught = this.freezePursuers ? false : this.farmer.update(dt, p, this.stage, BOUNDS, this.sound);
    if (this.cook && !this.freezePursuers) {
      this.cook.update(dt, p, this.sound);
      if (this.cook.knifeHits(p)) this.hurtPlayer('Clipped by a carving knife!');
    }
    if (playerInOven(p, this.stage, this.time)) this.hurtPlayer('Too close to the oven!');
    if (caught) {
      this.hearts = 0;
      this.mode = 'caught';
      this.sound.caught();
      return;
    }

    // close call bonus: breaking a hot chase earns a little glory
    if (this.farmer.alert > 70) this.closeCallLatch = true;
    if (this.closeCallLatch && this.farmer.alert < 8 && this.farmer.state === 'patrol') {
      this.score += SCORE.closeCall;
      this.popup = { text: `Close call! +${SCORE.closeCall}`, timer: 1.2, color: '#ffb3c8' };
      this.closeCallLatch = false;
    }

    // the gate
    const g = this.stage.gate;
    if (this.stage.cornLeft === 0 && pointInRect(p.x, p.y, g)) {
      this.score += SCORE.stageClear;
      if (this.stageIndex >= 2) {
        this.score += this.hearts * SCORE.heartBonus;
        this.mode = 'escaped';
        this.sound.win();
      } else {
        this.startStage(this.stageIndex + 1, true);
        this.sound.gobble();
      }
    }
    this.announce();
  }

  announce() {
    const s = this.stage;
    status.textContent =
      `${s.name}. Score ${this.score}. Hearts ${this.hearts}. Corn left ${s.cornLeft}. ` +
      `Farmer alert ${Math.round(this.farmer.alert)} percent. ${p_hiddenText(this.player)}`;
  }

  draw() {
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    if (this.mode === 'title') { this.drawTitle(); return; }
    if (this.mode === 'escaped') { this.drawEscaped(); return; }
    if (this.mode === 'caught') { this.drawCaught(); return; }
    this.drawPlay();
  }

  drawPlay() {
    const stage = this.stage;
    drawBackground(ctx, stage, this.time);
    for (const corn of stage.corn) drawCorn(ctx, corn, this.time);
    drawProps(ctx, stage, this.time);
    if (this.decoy) this.drawDecoy(this.decoy);
    if (this.cook) {
      if (this.cook.telegraph) this.drawTelegraph(this.cook);
      drawCook(ctx, this.cook, this.time);
      for (const knife of this.cook.knives) drawKnife(ctx, knife);
    }
    drawFarmer(ctx, this.farmer, this.time);
    drawTurkey(ctx, this.player, this.time);
    drawAtmosphere(ctx, stage.sky === 'kitchen' ? 90 : 1120);
    if (this.player.hidden) {
      ctx.fillStyle = '#dff5c8';
      ctx.font = '800 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN', this.player.x, this.player.y - 44);
    }
    this.drawHud();
    if (this.bannerTimer > 0 && this.elapsed < 40) this.drawBanner(stage.banner);
    if (this.popup) {
      ctx.fillStyle = this.popup.color;
      ctx.font = '800 26px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(40,20,0,0.65)';
      ctx.lineWidth = 5;
      const y = 128;
      ctx.strokeText(this.popup.text, VIEW_W / 2, y);
      ctx.fillText(this.popup.text, VIEW_W / 2, y);
    }
  }

  drawDecoy(decoy) {
    ctx.save();
    ctx.translate(decoy.x, decoy.y);
    ctx.rotate(Math.sin(this.time * 6) * 0.3);
    ctx.fillStyle = '#f3e2c7';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 6, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a06a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-12, 4); ctx.lineTo(12, -5); ctx.stroke();
    ctx.restore();
  }

  drawTelegraph(cook) {
    ctx.save();
    ctx.strokeStyle = 'rgba(226,59,46,0.75)';
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    ctx.moveTo(cook.x, cook.y);
    ctx.lineTo(cook.telegraph.x, cook.telegraph.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(226,59,46,0.9)';
    ctx.font = '800 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KNIFE INCOMING!', (cook.x + cook.telegraph.x) / 2, (cook.y + cook.telegraph.y) / 2 - 12);
    ctx.restore();
  }

  drawHud() {
    ctx.fillStyle = '#2c1a0c';
    ctx.fillRect(0, 0, VIEW_W, HUD_H);
    ctx.fillStyle = '#f7c873';
    ctx.fillRect(0, HUD_H - 4, VIEW_W, 4);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff7dd';
    ctx.font = '800 21px system-ui, sans-serif';
    ctx.fillText(`SCORE ${this.score}`, 22, 40);
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(this.stage.shortName, 215, 39);
    // hearts
    for (let i = 0; i < 3; i++) this.drawHeart(330 + i * 34, 32, i < this.hearts);
    // corn counter
    ctx.fillStyle = '#ffe27a';
    ctx.font = '800 19px system-ui, sans-serif';
    ctx.fillText(`CORN ${this.stage.cornNeeded - this.stage.cornLeft}/${this.stage.cornNeeded}`, 460, 40);
    // gate distance
    const g = this.stage.gate;
    const dist = Math.round(Math.hypot(g.x - this.player.x, g.y - this.player.y) / 9);
    ctx.fillStyle = this.stage.cornLeft === 0 ? '#bfe8a8' : '#cbb693';
    ctx.fillText(this.stage.cornLeft === 0 ? `GATE OPEN · ${dist} m` : `GATE ${dist} m · LOCKED`, 640, 40);
    // alert meter
    ctx.fillStyle = '#fff7dd';
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText('ALERT', 905, 40);
    ctx.fillStyle = '#57402a';
    roundRect(ctx, 965, 20, 180, 20, 9); ctx.fill();
    ctx.fillStyle = this.farmer.alert > 60 ? '#e23b2e' : this.farmer.alert > 25 ? '#e8a11d' : '#7ab648';
    if (this.farmer.alert > 1) { roundRect(ctx, 965, 20, Math.max(14, 180 * (this.farmer.alert / 100)), 20, 9); ctx.fill(); }
    // dash and decoy readiness
    ctx.fillStyle = this.player.dashCooldown <= 0 ? '#bfe8a8' : '#8a7a5f';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(this.player.dashCooldown <= 0 ? 'DASH READY' : 'dash…', 1270, 24 + 14);
    ctx.fillStyle = this.player.decoyCooldown <= 0 ? '#bfe8a8' : '#8a7a5f';
    ctx.fillText(this.player.decoyCooldown <= 0 ? 'DECOY READY [SPACE]' : 'decoy…', 1270, 56);
    ctx.textAlign = 'left';
  }

  drawHeart(x, y, full) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = full ? '#e23b4e' : '#5a4632';
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.bezierCurveTo(-16, -4, -8, -16, 0, -7);
    ctx.bezierCurveTo(8, -16, 16, -4, 0, 10);
    ctx.fill();
    ctx.restore();
  }

  drawBanner(text) {
    ctx.fillStyle = 'rgba(44,26,12,0.82)';
    roundRect(ctx, VIEW_W / 2 - 330, VIEW_H - 74, 660, 44, 10); ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '700 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, VIEW_W / 2, VIEW_H - 46);
  }

  drawTitle() {
    const stage = buildStage(0, seed);
    stage.cornLeft = stage.cornNeeded;
    ctx.fillStyle = '#f7c873';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    drawBackground(ctx, stage, this.time);
    drawProps(ctx, stage, this.time);
    // two small birds crossing the dawn sky, top left
    ctx.strokeStyle = 'rgba(90,50,20,0.65)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (const [bx, by, bs] of [[150, 34, 1], [196, 48, 0.75], [118, 52, 0.6]]) {
      const flap = Math.sin(this.time * 6 + bx) * 3;
      ctx.beginPath();
      ctx.moveTo(bx - 9 * bs, by + flap * 0.4);
      ctx.quadraticCurveTo(bx - 3 * bs, by - 4 * bs - flap * 0.3, bx, by);
      ctx.quadraticCurveTo(bx + 3 * bs, by - 4 * bs - flap * 0.3, bx + 9 * bs, by + flap * 0.4);
      ctx.stroke();
    }
    // the farmer, smaller and further away, so the depth reads at a glance
    drawFarmer(ctx, { x: 208, y: 322, face: 1, stepPhase: this.time * 2, state: 'patrol', scale: 0.78 }, this.time);
    // hero turkey, big and centre-left: the undisputed star of the cover
    drawTurkey(ctx, { x: 415, y: 452, face: 1, moving: true, stepPhase: 0, hidden: false, invuln: 0 }, this.time, 3.3);
    drawAtmosphere(ctx, 1120);
    // drifting dust motes in the sunlight
    for (let i = 0; i < 22; i++) {
      const h1 = Math.abs(Math.sin(i * 57.3) * 24634.6) % 1;
      const h2 = Math.abs(Math.sin(i * 91.7) * 9871.3) % 1;
      const mx = (h1 * 1200 + Math.sin(this.time * 0.4 + i * 2.1) * 14 + 1280) % 1280;
      const my = 90 + h2 * 480 + Math.sin(this.time * 0.6 + i) * 8;
      ctx.fillStyle = `rgba(255,244,200,${0.25 + h2 * 0.3})`;
      ctx.beginPath(); ctx.arc(mx, my, 1.4 + h1 * 1.6, 0, Math.PI * 2); ctx.fill();
    }
    // headline panel — kept clear of the gate at the right edge (x 1172+),
    // so the gate and its TO THE WOODS label stay fully readable
    ctx.fillStyle = 'rgba(30,17,7,0.35)';
    roundRect(ctx, 596, 138, 545, 300, 18); ctx.fill();
    ctx.fillStyle = 'rgba(44,26,12,0.88)';
    roundRect(ctx, 590, 130, 545, 300, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(255,205,100,0.75)';
    ctx.lineWidth = 2.6;
    roundRect(ctx, 590, 130, 545, 300, 18); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,205,100,0.3)';
    ctx.lineWidth = 1.4;
    roundRect(ctx, 598, 138, 529, 284, 14); ctx.stroke();
    ctx.fillStyle = '#ffd23e';
    ctx.font = '900 56px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOBBLE & RUN', 862, 212);
    ctx.fillStyle = '#fff7dd';
    ctx.font = 'italic 700 26px Georgia, serif';
    ctx.fillText('The Great Gravy Escape', 862, 256);
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText('You are the turkey. Dinner is at six.', 862, 300);
    ctx.fillText('Outrun the farmer · dodge the ovens and knives', 862, 330);
    ctx.fillText('Hide in the hay · drop feather decoys · grab the corn', 862, 360);
    ctx.fillStyle = '#bfe8a8';
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillText('CLICK or press ENTER to run for it', 862, 402);
    // autumn leaves drifting down across the whole title scene
    const leafCols = ['#d2691e', '#c94f2e', '#e8a11d', '#a8522a'];
    for (let i = 0; i < 14; i++) {
      const h1 = Math.abs(Math.sin(i * 127.1) * 43758.5453) % 1;
      const h2 = Math.abs(Math.sin(i * 311.7) * 12543.2) % 1;
      const lx = (h1 * 1240 + Math.sin(this.time * 0.9 + i * 1.7) * 22 + 1280) % 1280;
      const ly = (h2 * 720 + this.time * (26 + h1 * 30)) % 740 - 10;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(this.time * (0.6 + h2) + i);
      ctx.fillStyle = leafCols[i % leafCols.length];
      ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.ellipse(0, 0, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    // foreground framing: a close fence post at the left edge and dark
    // grass along the bottom, so the scene has a near layer too
    ctx.fillStyle = 'rgba(40,22,6,0.28)';
    ctx.fillRect(30, 486, 30, 234);
    const postGrad = ctx.createLinearGradient(0, 0, 30, 0);
    postGrad.addColorStop(0, '#5d3a16');
    postGrad.addColorStop(0.5, '#7a4e22');
    postGrad.addColorStop(1, '#4a2c0e');
    ctx.fillStyle = postGrad;
    ctx.fillRect(0, 470, 30, 250);
    ctx.beginPath();
    ctx.moveTo(0, 470); ctx.lineTo(15, 452); ctx.lineTo(30, 470); ctx.closePath();
    ctx.fillStyle = '#6f451d';
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,17,5,0.6)';
    ctx.lineWidth = 2;
    for (let gy = 510; gy < 710; gy += 46) {
      ctx.beginPath(); ctx.moveTo(3, gy); ctx.lineTo(27, gy + 2); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(46,60,18,0.55)';
    for (let i = 0; i < 46; i++) {
      const h1 = Math.abs(Math.sin(i * 77.7) * 31337.1) % 1;
      const gx = h1 * 1280;
      const gh = 16 + (Math.abs(Math.sin(i * 31.3) * 17123.5) % 1) * 26;
      ctx.beginPath();
      ctx.moveTo(gx - 5, 720); ctx.lineTo(gx, 720 - gh); ctx.lineTo(gx + 5, 720);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(34,44,12,0.5)';
    ctx.beginPath(); ctx.ellipse(60, 726, 150, 26, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(1230, 728, 170, 30, 0, Math.PI, 0); ctx.fill();
    // controls strip
    ctx.fillStyle = 'rgba(44,26,12,0.86)';
    roundRect(ctx, 240, 600, 800, 52, 12); ctx.fill();
    ctx.fillStyle = '#fff7dd';
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillText('WASD / arrows move · SHIFT dash · SPACE feather decoy · M mute', VIEW_W / 2, 633);
    status.textContent = 'Gobble and Run, title screen. Press Enter to start the escape.';
  }

  drawEscaped() {
    const stage = buildStage(2, seed);
    stage.cornLeft = 0;
    ctx.fillStyle = '#ffe3a1';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    drawBackground(ctx, stage, this.time);
    drawProps(ctx, stage, this.time);
    drawTurkey(ctx, { x: 450, y: 420, face: 1, moving: true, stepPhase: 0, hidden: false, invuln: 0 }, this.time, 2.2);
    drawAtmosphere(ctx, 1120);
    ctx.fillStyle = 'rgba(30,52,22,0.88)';
    roundRect(ctx, 660, 180, 470, 280, 18); ctx.fill();
    ctx.fillStyle = '#ffe27a';
    ctx.font = '900 52px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ESCAPED!', 895, 248);
    ctx.fillStyle = '#fff7dd';
    ctx.font = '700 21px system-ui, sans-serif';
    ctx.fillText('Free range, at last.', 895, 292);
    ctx.fillText(`Final score  ${this.score}`, 895, 336);
    ctx.fillText(`Time  ${Math.floor(this.elapsed / 60)}:${String(Math.floor(this.elapsed % 60)).padStart(2, '0')}   ·   Hearts left  ${this.hearts}`, 895, 372);
    ctx.fillStyle = '#bfe8a8';
    ctx.font = '800 21px system-ui, sans-serif';
    ctx.fillText('CLICK or press R to run again', 895, 424);
    status.textContent = `Escaped! Final score ${this.score}. Press R to run again.`;
  }

  drawCaught() {
    const stage = buildStage(1, seed);
    stage.cornLeft = 3;
    ctx.fillStyle = '#8a4b2a';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    drawBackground(ctx, stage, this.time);
    drawProps(ctx, stage, this.time);
    // the turkey, gently, in a serving cloche of doom (comic, not grim)
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath();
    ctx.arc(350, 452, 95, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(255, 452, 190, 10);
    ctx.fillStyle = '#8f959f';
    ctx.fillRect(340, 344, 20, 12);
    drawTurkey(ctx, { x: 350, y: 500, face: 1, moving: false, stepPhase: 0, hidden: false, invuln: 0 }, this.time, 1.1);
    drawFarmer(ctx, { x: 545, y: 452, face: -1, stepPhase: 0, state: 'patrol' }, this.time);
    drawAtmosphere(ctx, 90);
    ctx.fillStyle = 'rgba(60,20,10,0.88)';
    roundRect(ctx, 700, 180, 480, 280, 18); ctx.fill();
    ctx.fillStyle = '#ff9d7a';
    ctx.font = '900 50px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('CAUGHT!', 940, 248);
    ctx.fillStyle = '#fff7dd';
    ctx.font = '700 21px system-ui, sans-serif';
    ctx.fillText('The centrepiece has been decided.', 940, 292);
    ctx.fillText(`Score  ${this.score}`, 940, 336);
    ctx.fillText(`Survived  ${Math.floor(this.elapsed)} seconds of freedom`, 940, 372);
    ctx.fillStyle = '#bfe8a8';
    ctx.font = '800 21px system-ui, sans-serif';
    ctx.fillText('CLICK or press R to try again', 940, 424);
    status.textContent = `Caught. Score ${this.score}. Press R to try again.`;
  }
}

function p_hiddenText(player) {
  return player.hidden ? 'The turkey is hidden.' : 'The turkey is in the open.';
}

const game = new Game();
if (params.get('shot')) stageShot(game, params.get('shot'));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt);
  game.draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
