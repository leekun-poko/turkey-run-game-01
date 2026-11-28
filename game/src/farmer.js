// The pursuers. The farmer patrols, chases what he sees, searches where he
// last saw it, and falls for a dropped feather decoy. The cook stays at her
// post and throws carving knives on a telegraphed line. Both are kept fair:
// every attack is announced before it can hurt.
import { FARMER, COOK } from './config.js';
import { slideMove, segmentBlockedByRect, pointInRect } from './world.js';

export class Farmer {
  constructor(stage) {
    this.x = stage.farmerStart.x;
    this.y = stage.farmerStart.y;
    this.radius = FARMER.radius;
    this.state = 'patrol'; // patrol | chase | search | decoy | stunned
    this.waypointIndex = 0;
    this.lastSeen = null;
    this.loseTimer = 0;
    this.searchTimer = 0;
    this.decoyTimer = 0;
    this.decoySpot = null;
    this.face = 1;
    this.stepPhase = 0;
    this.alert = 0; // 0..100, shown in the HUD
    this.sawPlayerThisFrame = false;
  }

  canSee(player, stage, playerHidden) {
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist > FARMER.visionRange) return false;
    if (playerHidden && dist > 58) return false;
    for (const s of stage.solids) {
      if (s.kind === 'barn' || s.kind === 'counterV' || s.kind === 'tree') {
        if (segmentBlockedByRect(this.x, this.y, player.x, player.y, s)) return false;
      }
    }
    return true;
  }

  dropDecoy(x, y) {
    this.decoySpot = { x, y };
    this.decoyTimer = FARMER.decoySeconds;
    this.state = 'decoy';
  }

  update(dt, player, stage, bounds, sound) {
    const seen = this.canSee(player, stage, player.hidden);
    this.sawPlayerThisFrame = seen;
    if (seen) {
      this.lastSeen = { x: player.x, y: player.y };
      this.loseTimer = FARMER.loseSightSeconds;
      this.alert = Math.min(100, this.alert + dt * 130);
      if (this.state !== 'chase' && this.alert > 18) {
        this.state = 'chase';
        sound.alarm();
      }
      if (this.alert > 18) this.state = 'chase';
    } else {
      this.alert = Math.max(0, this.alert - dt * 26);
      if (this.state === 'chase') {
        this.loseTimer -= dt;
        if (this.loseTimer <= 0) {
          this.state = 'search';
          this.searchTimer = FARMER.searchLookSeconds;
        }
      }
    }

    let target = null;
    let speed = FARMER.patrolSpeed;
    if (this.state === 'decoy' && this.decoySpot) {
      target = this.decoySpot;
      speed = FARMER.searchSpeed;
      this.decoyTimer -= dt;
      if (this.decoyTimer <= 0 || Math.hypot(target.x - this.x, target.y - this.y) < 26) {
        this.state = this.lastSeen ? 'search' : 'patrol';
        this.searchTimer = FARMER.searchLookSeconds;
        this.decoySpot = null;
      }
    } else if (this.state === 'chase') {
      target = seen ? { x: player.x, y: player.y } : this.lastSeen;
      speed = FARMER.chaseSpeed;
    } else if (this.state === 'search') {
      target = this.lastSeen;
      speed = FARMER.searchSpeed;
      if (!target || Math.hypot(target.x - this.x, target.y - this.y) < 24) {
        this.searchTimer -= dt;
        target = null; // stand and look around
        if (this.searchTimer <= 0) {
          this.state = 'patrol';
          this.lastSeen = null;
        }
      }
    } else {
      target = stage.waypoints[this.waypointIndex];
      if (Math.hypot(target.x - this.x, target.y - this.y) < 26) {
        this.waypointIndex = (this.waypointIndex + 1) % stage.waypoints.length;
        target = stage.waypoints[this.waypointIndex];
      }
    }

    if (target) {
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      const dist = Math.hypot(dx, dy) || 1;
      const step = Math.min(dist, speed * dt);
      slideMove(this, (dx / dist) * step, (dy / dist) * step, stage.solids, bounds);
      if (Math.abs(dx) > 4) this.face = dx > 0 ? 1 : -1;
      this.stepPhase += dt * (speed / 26);
    }
    return Math.hypot(player.x - this.x, player.y - this.y) < FARMER.catchDistance;
  }
}

export class Cook {
  constructor(stage) {
    this.x = stage.cookPost ? stage.cookPost.x : -200;
    this.y = stage.cookPost ? stage.cookPost.y : -200;
    this.cooldown = 1.2;
    this.telegraph = null; // {x, y, angle, timer}
    this.knives = []; // {x, y, vx, vy, spin}
  }

  update(dt, player, sound) {
    for (const knife of this.knives) {
      knife.x += knife.vx * dt;
      knife.y += knife.vy * dt;
      knife.spin += dt * 14;
    }
    this.knives = this.knives.filter((k) => k.x > -40 && k.x < 1320 && k.y > 40 && k.y < 760);

    if (this.telegraph) {
      this.telegraph.timer -= dt;
      this.telegraph.x = player.x;
      this.telegraph.y = player.y;
      if (this.telegraph.timer <= 0) {
        const angle = Math.atan2(this.telegraph.y - this.y, this.telegraph.x - this.x);
        this.knives.push({
          x: this.x, y: this.y,
          vx: Math.cos(angle) * COOK.knifeSpeed,
          vy: Math.sin(angle) * COOK.knifeSpeed,
          spin: 0,
        });
        sound.throwKnife();
        this.telegraph = null;
        this.cooldown = COOK.throwEvery;
      }
    } else {
      this.cooldown -= dt;
      const dist = Math.hypot(player.x - this.x, player.y - this.y);
      if (this.cooldown <= 0 && dist < COOK.range) {
        this.telegraph = { x: player.x, y: player.y, timer: COOK.telegraphSeconds };
      }
    }
  }

  knifeHits(player) {
    for (const knife of this.knives) {
      if (Math.hypot(player.x - knife.x, player.y - knife.y) < COOK.knifeRadius + player.radius - 4) return true;
    }
    return false;
  }
}

export function ovenIsHot(oven, time) {
  // Ovens breathe: a long warm-up glow, then a short fierce blast.
  const cycle = (time + oven.phase) % 3.4;
  return cycle > 2.2;
}

export function playerInOven(player, stage, time) {
  for (const oven of stage.ovens) {
    if (ovenIsHot(oven, time) && pointInRect(player.x, player.y, oven)) return true;
  }
  return false;
}
