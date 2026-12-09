/* ============================================================================
   МОДУЛЬ 5: БОССЫ КАМПАНИИ, ПЕРЕРАБОТКА И МАГАЗИНЧИК МАКА (js/5-bosses.js)
   ============================================================================ */

Object.assign(Game, {
  spawnBoss() {
    const locIdx = ((this.wave - 1) % 4) + 1;
    const overtimeLvl = Math.max(0, this.wave - 4);
    const cfg = CONFIG.bosses[locIdx] || CONFIG.bosses[4];

    // Нелинейный рост HP боссов в Переработке: 1 + L*0.55 + L^2*0.15
    const hpMult = 1 + overtimeLvl * CONFIG.bosses.overtimeHpLinear + (overtimeLvl * overtimeLvl) * CONFIG.bosses.overtimeHpQuad;
    const scaledHp = Math.round(cfg.hp * hpMult);
    this.bossDmgMult = 1 + overtimeLvl * CONFIG.bosses.overtimeDmgMultStep;
    this.bossMinionGoldDrops = 0;
    this.bossMinionTimer = 0;

    this.boss = {
      uid: this.nextUid++,
      type: cfg.type,
      name: cfg.name,
      x: cfg.x, y: cfg.y,
      r: cfg.r, s: cfg.s,
      hp: scaledHp, maxHp: scaledHp, displayHp: scaledHp,
      hitFlash: 0, swingFx: 0,
      state: 'chase',
      timer: cfg.timer,
      nextSkill: 1,
      shoutTimer: 0,
      kickerCd: cfg.kickerCd || 95,
      guardTimer: cfg.guardTimer || 360,
      strafeDir: 1,
      fanFlip: false,
      grabCd: cfg.grabCd || 85,
      handDist: 0,
      grabAng: Math.PI / 2,
      faceAng: Math.PI / 2,
      targetAng: Math.PI / 2
    };
    this.showBanner('БОСС: ' + this.boss.name);
  },

  updateBoss() {
    if (!this.boss) return false;
    const B = this.boss;
    if (B.hitFlash > 0) B.hitFlash--;
    if (B.swingFx > 0) B.swingFx--;
    B.displayHp = (B.displayHp === undefined ? B.hp : B.displayHp + (B.hp - B.displayHp) * 0.15);

    // Свита Босса в режиме «Переработка» (Ур. 5+)
    if (this.wave >= 5 && B.state !== 'ak_ult') {
      this.bossMinionTimer = (this.bossMinionTimer || 0) + 1;
      if (this.bossMinionTimer >= CONFIG.bosses.overtimeMinionInterval) {
        this.bossMinionTimer = 0;
        const overtimeLvl = Math.max(0, this.wave - 4);
        const maxMinions = Math.min(10, 4 + overtimeLvl);
        if (this.z.length < maxMinions) {
          const pool = ['reg', 'run', 'spit'];
          for (let m = 0; m < 2; m++) {
            const mType = pool[Math.floor(Math.random() * pool.length)];
            this.spawnZombie(mType, true);
          }
        }
      }
    }

    let playerDied = false;
    if (B.type === 'nekich') playerDied = this.updateNekich(B);
    else if (B.type === 'colossus') playerDied = this.updateColossus(B);
    else if (B.type === 'zomboslav') playerDied = this.updateZomboslav(B);
    else if (B.type === 'tyomik') playerDied = this.updateTyomik(B);

    if (playerDied) return true;

    this.z = this.z.filter(z => z.hp > 0);
    if (this.boss && this.boss.hp <= 0) {
      this.onBossKilled();
      return true;
    }
    return false;
  },

  // БОСС 1: НЕКИЧ
  updateNekich(B) {
    const bMult = this.bossDmgMult || 1;
    if (B.state === 'chase') {
      B.untargetable = false;
      const a = Math.atan2(this.y - B.y, this.x - B.x);
      B.x += Math.cos(a) * B.s; B.y += Math.sin(a) * B.s;
      if (!this.inv && this.buffHookah === 0 && Math.hypot(B.x - this.x, B.y - this.y) < B.r + 10) {
        this.takeDamage(Math.round(16 * bMult)); if (this.hp <= 0) { over(this.k); return true; }
      }
      B.timer--;
      if (B.timer <= 0) {
        if (B.nextSkill === 1) {
          B.state = 'pinball_prep'; B.timer = 60;
          B.targetAng = Math.atan2(this.y - B.y, this.x - B.x);
          B.nextSkill = 2;
        } else {
          B.state = 'quake_air'; B.timer = 68;
          B.untargetable = true;
          B.tx = this.x; B.ty = this.y;
          B.nextSkill = 1;
        }
      }
    } else if (B.state === 'pinball_prep') {
      B.timer--;
      if (B.timer > 18) B.targetAng = Math.atan2(this.y - B.y, this.x - B.x);
      if (B.timer <= 0) {
        B.state = 'pinball_dash';
        B.bounces = 3;
        B.dashSpd = 5.8;
        B.bouncePause = 0;
        B.vx = Math.cos(B.targetAng) * B.dashSpd;
        B.vy = Math.sin(B.targetAng) * B.dashSpd;
      }
    } else if (B.state === 'pinball_dash') {
      if (B.bouncePause > 0) {
        B.bouncePause--;
      } else {
        B.x += B.vx; B.y += B.vy;
        if (this.t % 2 === 0) {
          this.ghosts.push({ x: B.x, y: B.y, r: B.r, col: 'rgba(234,88,12,0.45)', life: 12, maxLife: 12 });
        }
        if (Math.hypot(B.x - this.x, B.y - this.y) < B.r + 10) {
          if (!this.inv && this.buffHookah === 0) {
            this.takeDamage(Math.round(22 * bMult)); this.shake = 8;
            const hitA = Math.atan2(B.vy, B.vx);
            this.x = Math.max(18, Math.min(W - 18, this.x + Math.cos(hitA) * 36));
            this.y = Math.max(66, Math.min(H - 26, this.y + Math.sin(hitA) * 36));
            if (this.hp <= 0) { over(this.k); return true; }
          }
          B.state = 'chase'; B.timer = 125;
        } else {
          let hitLeft = false, hitRight = false, hitTop = false, hitBot = false;
          if (B.x < B.r + 10) { B.x = B.r + 10; hitLeft = true; }
          else if (B.x > W - B.r - 10) { B.x = W - B.r - 10; hitRight = true; }
          if (B.y < B.r + 56) { B.y = B.r + 56; hitTop = true; }
          else if (B.y > H - B.r - 18) { B.y = H - B.r - 18; hitBot = true; }

          if (hitLeft || hitRight || hitTop || hitBot) {
            B.bounces--;
            this.shake = 4.5;
            if (B.bounces < 0) {
              B.state = 'chase'; B.timer = 125;
            } else {
              B.dashSpd = Math.min(7.0, B.dashSpd + 0.6);
              const aimA = Math.atan2(this.y - B.y, this.x - B.x);
              B.vx = Math.cos(aimA) * B.dashSpd;
              B.vy = Math.sin(aimA) * B.dashSpd;
              const minInward = B.dashSpd * 0.32;
              if (hitLeft && B.vx < minInward) B.vx = minInward;
              if (hitRight && B.vx > -minInward) B.vx = -minInward;
              if (hitTop && B.vy < minInward) B.vy = minInward;
              if (hitBot && B.vy > -minInward) B.vy = -minInward;
              const norm = Math.hypot(B.vx, B.vy) || 1;
              B.vx = (B.vx / norm) * B.dashSpd;
              B.vy = (B.vy / norm) * B.dashSpd;
              B.targetAng = Math.atan2(B.vy, B.vx);
              B.bouncePause = 8;
            }
          }
        }
      }
    } else if (B.state === 'quake_air') {
      if (B.timer > 32) {
        const d = Math.hypot(this.x - B.tx, this.y - B.ty);
        if (d > 2) { B.tx += ((this.x - B.tx) / d) * 1.25; B.ty += ((this.y - B.ty) / d) * 1.25; }
      }
      B.timer--;
      if (B.timer <= 0) {
        B.x = B.tx; B.y = B.ty; B.untargetable = false;
        this.shake = 9;
        this.addDecal(B.x, B.y, 'rgba(15,12,24,0.45)', 24);
        if (!this.inv && this.buffHookah === 0 && Math.hypot(this.x - B.x, this.y - B.y) < 24) {
          this.takeDamage(Math.round(20 * bMult)); if (this.hp <= 0) { over(this.k); return true; }
        }
        this.shockwaves.push({ x: B.x, y: B.y, r: 18, maxR: 86, speed: 2.0, type: 'boss_quake', hitPlayer: false });
        B.state = 'chase'; B.timer = 130;
      }
    }
    return false;
  },

  // БОСС 2: КОЛОСС
  updateColossus(B) {
    const bMult = this.bossDmgMult || 1;
    if (B.shoutTimer > 0) B.shoutTimer--;
    if (B.slashFx > 0) B.slashFx--;

    if (B.state === 'chase') {
      B.untargetable = false;
      const a = Math.atan2(this.y - B.y, this.x - B.x);
      B.x += Math.cos(a) * B.s;
      B.y += Math.sin(a) * B.s;
      if (!this.inv && this.buffHookah === 0 && Math.hypot(B.x - this.x, B.y - this.y) < B.r + 10) {
        this.takeDamage(Math.round(16 * bMult)); if (this.hp <= 0) { over(this.k); return true; }
      }
      B.timer--;
      if (B.timer <= 0) {
        if (B.nextSkill === 1) {
          for (let i = 0; i < 18; i++) {
            const pa = Math.random() * Math.PI * 2;
            const spd = 0.6 + Math.random() * 2.4;
            this.particles.push({ x: B.x, y: B.y, vx: Math.cos(pa) * spd, vy: Math.sin(pa) * spd, r: 13, life: 42, col: 'rgba(85,95,115,0.75)' });
          }
          B.state = 'stealth_vanish'; B.timer = 42;
          B.untargetable = true;
          B.slashesLeft = 2;
          B.nextSkill = 2;
        } else {
          B.state = 'tagil_cry'; B.timer = 36;
          B.shoutTimer = 110;
          this.shake = 8;
          this.showBanner('🔥 СИЛА ТАГИЛА! 🔥');
          const activeRunners = this.z.filter(z => z.type === 'run' && z.hp > 0).length;
          const toSpawn = Math.max(0, Math.min(6, 8 - activeRunners));
          for (let i = 0; i < toSpawn; i++) {
            const rx = i % 2 === 0 ? (24 + Math.random() * 352) : (i % 4 === 1 ? -14 : W + 14);
            const ry = i % 2 === 0 ? 44 : (75 + Math.random() * 160);
            this.spawnZombie('run', true, rx, ry);
          }
          B.nextSkill = 1;
        }
      }
    } else if (B.state === 'stealth_vanish') {
      B.timer--;
      if (B.timer <= 0) {
        const toCenter = Math.atan2(340 - this.y, 200 - this.x);
        const sideA = toCenter + (Math.random() - 0.5) * 1.4;
        B.x = Math.max(32, Math.min(W - 32, this.x + Math.cos(sideA) * 120));
        B.y = Math.max(74, Math.min(H - 38, this.y + Math.sin(sideA) * 120));
        this.prepareIaidoSlash(B);
      }
    } else if (B.state === 'stealth_ambush') {
      B.timer--;
      if (B.timer <= 0) {
        const sx = B.x, sy = B.y, ex = B.slashEndX, ey = B.slashEndY;
        this.slashTrails.push({ x1: sx, y1: sy, x2: ex, y2: ey, life: 20, maxLife: 20 });
        B.x = ex; B.y = ey;
        B.slashFx = 20;
        this.shake = 7;

        const ldx = ex - sx, ldy = ey - sy;
        const len2 = ldx * ldx + ldy * ldy || 1;
        const proj = Math.max(0, Math.min(1, ((this.x - sx) * ldx + (this.y - sy) * ldy) / len2));
        const closestX = sx + proj * ldx, closestY = sy + proj * ldy;
        if (!this.inv && this.buffHookah === 0 && Math.hypot(this.x - closestX, this.y - closestY) < 22) {
          this.takeDamage(Math.round(20 * bMult));
          if (this.hp <= 0) { over(this.k); return true; }
        }

        B.slashesLeft--;
        if (B.slashesLeft > 0) {
          this.prepareIaidoSlash(B);
        } else {
          B.state = 'chase'; B.timer = 130;
        }
      }
    } else if (B.state === 'tagil_cry') {
      B.timer--;
      if (B.timer <= 0) {
        B.state = 'tagil_dashes';
        B.dashesLeft = 3;
        this.prepareColossusStraightDash(B);
      }
    } else if (B.state === 'tagil_dashes') {
      if (B.dashPause > 0) {
        B.dashPause--;
        if (B.dashPause > 6) {
          B.dashAng = Math.atan2(this.y - B.y, this.x - B.x);
        }
        if (B.dashPause === 0) {
          const dashSpd = 5.0;
          B.vx = Math.cos(B.dashAng) * dashSpd;
          B.vy = Math.sin(B.dashAng) * dashSpd;
          B.dashTick = 24;
        }
      } else {
        B.dashTick--;
        B.x += B.vx; B.y += B.vy;
        if (this.t % 2 === 0) {
          this.ghosts.push({ x: B.x, y: B.y, r: 13, col: 'rgba(255,24,68,0.5)', life: 14, maxLife: 14 });
        }
        if (B.x < 22) { B.x = 22; B.vx *= -1; }
        else if (B.x > W - 22) { B.x = W - 22; B.vx *= -1; }
        if (B.y < 66) { B.y = 66; B.vy *= -1; }
        else if (B.y > H - 26) { B.y = H - 26; B.vy *= -1; }

        if (!this.inv && this.buffHookah === 0 && Math.hypot(this.x - B.x, this.y - B.y) < B.r + 12) {
          this.takeDamage(Math.round(18 * bMult)); this.shake = 6;
          if (this.hp <= 0) { over(this.k); return true; }
        }
        if (B.dashTick <= 0) {
          B.dashesLeft--;
          if (B.dashesLeft > 0) {
            this.prepareColossusStraightDash(B);
          } else {
            B.state = 'chase'; B.timer = 135;
          }
        }
      }
    }
    return false;
  },

  // БОСС 3: ЗОМБИСЛАВ
  updateZomboslav(B) {
    const bMult = this.bossDmgMult || 1;
    const zCfg = CONFIG.bosses[3];

    if (B.state !== 'ak_move' && !this.inv && this.buffHookah === 0 && Math.hypot(B.x - this.x, B.y - this.y) < B.r + 10) {
      this.takeDamage(Math.round(16 * bMult)); if (this.hp <= 0) { over(this.k); return true; }
    }

    if (B.state === 'chase') {
      B.guardTimer = (B.guardTimer || 0) + 1;
      if (B.guardTimer >= (zCfg.guardInterval || 660)) {
        B.guardTimer = 0;
        const activeGuards = this.z.filter(z => z.type === 'tank' && z.guardBoss && z.hp > 0).length;
        if (activeGuards < 1) {
          const a = Math.atan2(this.y - B.y, this.x - B.x);
          const sx = Math.max(26, Math.min(W - 26, B.x + Math.cos(a) * 44));
          const sy = Math.max(70, Math.min(H - 30, B.y + Math.sin(a) * 44));
          this.spawnZombie('tank', true, sx, sy, true, 1);
          this.addPopup(B.x, B.y - 24, '🛡️ ТАНК-ЩИТ!', '#ffcc33');
        }
      }
    }

    if (B.state !== 'ak_ult' && B.state !== 'ak_move') {
      const a = Math.atan2(this.y - B.y, this.x - B.x);
      const d = Math.hypot(this.x - B.x, this.y - B.y);
      let radial = 0;
      if (d > 155) radial = 0.65;
      else if (d < 105) radial = -0.60;
      const strafeA = a + (B.strafeDir || 1) * Math.PI * 0.48;
      const vx = (Math.cos(strafeA) + Math.cos(a) * radial);
      const vy = (Math.sin(strafeA) + Math.sin(a) * radial);
      const vLen = Math.hypot(vx, vy) || 1;
      B.x += (vx / vLen) * B.s;
      B.y += (vy / vLen) * B.s;
      if (B.x < 26 || B.x > W - 26 || B.y < 70 || B.y > H - 34) {
        B.strafeDir = -(B.strafeDir || 1);
        B.x = Math.max(24, Math.min(W - 24, B.x));
        B.y = Math.max(68, Math.min(H - 32, B.y));
      }

      if (this.carpetBombs.length === 0) {
        B.kickerCd = (B.kickerCd || 95) - 1;
        if (B.kickerCd <= 0) {
          B.kickerCd = zCfg.kickerCd || 95;
          B.fanFlip = !B.fanFlip;
          const ba = Math.atan2(this.y - B.y, this.x - B.x);
          const angles = [-0.76, -0.38, 0, 0.38, 0.76];
          const curveVal = (B.fanFlip ? 1 : -1) * 0.0085;
          for (const off of angles) {
            this.bb.push({
              x: B.x, y: B.y,
              vx: Math.cos(ba + off) * 2.75,
              vy: Math.sin(ba + off) * 2.75,
              curve: curveVal,
              r: 4.8, type: 'kicker'
            });
          }
        }
      }
    }

    if (B.state === 'chase') {
      if (this.carpetBombs.length === 0) {
        B.timer--;
        if (B.timer <= 0) {
          if (B.nextSkill === 1) {
            this.launchTacticalCarpetBombing();
            B.timer = 155;
            B.nextSkill = 2;
          } else {
            this.fires = [];
            B.state = 'ak_move';
            B.nextSkill = 1;
          }
        }
      }
    } else if (B.state === 'ak_move') {
      const dx = 200 - B.x, dy = 300 - B.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        B.x += (dx / dist) * 5.2;
        B.y += (dy / dist) * 5.2;
      } else {
        B.x = 200; B.y = 300;
        this.fires = [];
        B.state = 'ak_ult';
        B.timer = zCfg.akDuration || 180;
        B.akAngle = 0;
        this.shake = 7;
      }
    } else if (B.state === 'ak_ult') {
      B.timer--;
      const akDur = zCfg.akDuration || 180;
      const elapsed = akDur - B.timer;
      const phase = Math.floor(elapsed / 60);
      const dir = (phase % 2 === 0) ? 1 : -1;
      B.akAngle += 0.020 * dir + Math.sin(elapsed * 0.12) * 0.012;
      if (B.timer % (zCfg.akFireRate || 10) === 0) {
        this.shake = Math.max(this.shake, 2.0);
        const bulletCurve = 0.0065 * dir;
        for (let arm = 0; arm < 3; arm++) {
          const a = B.akAngle + arm * (Math.PI * 2 / 3);
          this.bb.push({
            x: B.x + Math.cos(a) * 8,
            y: B.y + Math.sin(a) * 8,
            vx: Math.cos(a) * 2.85,
            vy: Math.sin(a) * 2.85,
            curve: bulletCurve,
            r: 5.0,
            type: 'ak'
          });
        }
      }
      if (B.timer <= 0) {
        B.state = 'chase';
        B.timer = 155;
      }
    }
    return false;
  },

  // БОСС 4: ТЁМИК (с читаемым Ледяным вихрем по прямым траекториям с телеграфом)
  updateTyomik(B) {
    const bMult = this.bossDmgMult || 1;
    if (B.state === 'chase') {
      B.faceAng = Math.atan2(this.y - B.y, this.x - B.x);
      B.untargetable = false;
      B.x += Math.cos(B.faceAng) * B.s;
      B.y += Math.sin(B.faceAng) * B.s;
      if (!this.inv && this.buffHookah === 0 && Math.hypot(B.x - this.x, B.y - this.y) < B.r + 10) {
        this.takeDamage(Math.round(16 * bMult)); if (this.hp <= 0) { over(this.k); return true; }
      }

      if (B.grabCd > 0) B.grabCd--;
      const distToPlayer = Math.hypot(this.x - B.x, this.y - B.y);
      if (B.grabCd <= 0 && distToPlayer >= 65 && distToPlayer <= 190 && this.buffHookah === 0) {
        B.state = 'grab_prep';
        B.grabTimer = 24;
        B.maxGrabTimer = 24;
        B.grabAng = B.faceAng;
        B.handDist = 14;
        this.addPopup(B.x, B.y - 24, '🥊 ЗАХВАТ!', '#ffcc33');
      } else {
        B.timer--;
        if (B.timer <= 0) {
          if (B.nextSkill === 1) {
            B.state = 'tornado_prep';
            B.timer = 55;
            B.targetAng = Math.atan2(this.y - B.y, this.x - B.x);
            B.nextSkill = 2;
            this.addPopup(B.x, B.y - 24, '🌪️ ЛЕДЯНОЙ ВИХРЬ!', '#4dc3ff');
          } else {
            B.state = 'burrowed'; B.timer = 135;
            B.untargetable = true;
            B.volleysLeft = 2;
            B.nextSkill = 1;
          }
        }
      }

    } else if (B.state === 'grab_prep') {
      B.grabTimer--;
      if (B.grabTimer > 8) {
        B.grabAng = Math.atan2(this.y - B.y, this.x - B.x);
        B.faceAng = B.grabAng;
      }
      if (B.grabTimer <= 0) {
        B.state = 'grab_extend';
        B.handDist = 18;
        B.maxHandDist = 190;
      }

    } else if (B.state === 'grab_extend') {
      B.handDist += 16;
      const gx = B.x + Math.cos(B.grabAng) * B.handDist;
      const gy = B.y + Math.sin(B.grabAng) * B.handDist;

      if (this.buffHookah === 0 && Math.hypot(this.x - gx, this.y - gy) < 19) {
        B.state = 'grab_pull';
        B.pullTimer = 15;
        B.maxPullTimer = 15;
        this.isGrabbed = true;
        this.kbVx = 0; this.kbVy = 0;
        this.shake = 5;
        this.addPopup(this.x, this.y - 22, 'ПОЙМАН!', '#ff3860');
      } else if (B.handDist >= B.maxHandDist || gx < 14 || gx > W - 14 || gy < 58 || gy > H - 18) {
        B.state = 'grab_retract';
      }

    } else if (B.state === 'grab_retract') {
      B.handDist -= 18;
      if (B.handDist <= 14) {
        B.handDist = 0;
        B.grabCd = 180;
        B.state = 'chase';
      }

    } else if (B.state === 'grab_pull') {
      B.pullTimer--;
      const targetX = Math.max(22, Math.min(W - 22, B.x + Math.cos(B.grabAng) * 26));
      const targetY = Math.max(68, Math.min(H - 28, B.y + Math.sin(B.grabAng) * 26));
      this.x += (targetX - this.x) * 0.34;
      this.y += (targetY - this.y) * 0.34;
      B.handDist = Math.hypot(this.x - B.x, this.y - B.y);

      if (B.pullTimer <= 0) {
        this.isGrabbed = false;
        B.handDist = 0;
        B.swingFx = 16;
        this.shake = 10;
        this.addPopup(this.x, this.y - 24, '💥 СИЛОВОЙ ПРИЁМ!', '#ff3860');
        if (this.buffHookah === 0) {
          this.takeDamage(Math.round(20 * bMult));
          if (this.hp <= 0) { over(this.k); return true; }
        }
        this.kbVx = Math.cos(B.grabAng) * 8.2;
        this.kbVy = Math.sin(B.grabAng) * 8.2;
        this.inv = 52;
        B.grabCd = 195;
        B.state = 'chase';
      }

    } else if (B.state === 'tornado_prep') {
      // Наглядная подготовка к Ледяному вихрю с фиксацией прицельного луча за 16 кадров до рывка
      B.timer--;
      B.spin = (B.spin || 0) + 0.25;
      if (B.timer > 16) {
        B.targetAng = Math.atan2(this.y - B.y, this.x - B.x);
        B.faceAng = B.targetAng;
      }
      if (B.timer <= 0) {
        B.state = 'tornado_spin';
        B.bounces = 2; // 3 чётких ледяных проката (старт + 2 отскока от бортов)
        B.dashSpd = 5.4;
        B.bouncePause = 0;
        B.puckTick = 0;
        B.vx = Math.cos(B.targetAng) * B.dashSpd;
        B.vy = Math.sin(B.targetAng) * B.dashSpd;
      }

    } else if (B.state === 'tornado_spin') {
      B.spin = (B.spin || 0) + 0.44;

      if (B.bouncePause > 0) {
        // Короткая фиксация у борта с отрисовкой стрелки следующего проката
        B.bouncePause--;
        if (B.bouncePause > 5) {
          let vx = this.x - B.x, vy = this.y - B.y;
          const d = Math.hypot(vx, vy) || 1;
          vx /= d; vy /= d;
          const minInward = 0.32;
          if (B.x <= B.r + 14 && vx < minInward) vx = minInward;
          if (B.x >= W - B.r - 14 && vx > -minInward) vx = -minInward;
          if (B.y <= B.r + 60 && vy < minInward) vy = minInward;
          if (B.y >= H - B.r - 22 && vy > -minInward) vy = -minInward;
          B.targetAng = Math.atan2(vy, vx);
          B.faceAng = B.targetAng;
        }
        if (B.bouncePause === 0) {
          B.dashSpd = Math.min(6.4, B.dashSpd + 0.45);
          B.vx = Math.cos(B.targetAng) * B.dashSpd;
          B.vy = Math.sin(B.targetAng) * B.dashSpd;
        }
      } else {
        B.x += B.vx;
        B.y += B.vy;
        B.puckTick = (B.puckTick || 0) + 1;

        if (this.t % 2 === 0) {
          this.ghosts.push({ x: B.x, y: B.y, r: B.r, col: 'rgba(77,195,255,0.42)', life: 12, maxLife: 12 });
        }

        if (B.puckTick % 20 === 0) {
          for (let p = 0; p < 4; p++) {
            const pa = B.spin + p * (Math.PI / 2);
            this.bb.push({
              x: B.x, y: B.y,
              vx: Math.cos(pa) * 3.8,
              vy: Math.sin(pa) * 3.8,
              r: 5, type: 'puck'
            });
          }
        }

        if (Math.hypot(B.x - this.x, B.y - this.y) < B.r + 14) {
          if (!this.inv && this.buffHookah === 0) {
            this.takeDamage(Math.round(20 * bMult)); this.shake = 7;
            const hitA = Math.atan2(B.vy, B.vx);
            this.x = Math.max(18, Math.min(W - 18, this.x + Math.cos(hitA) * 36));
            this.y = Math.max(66, Math.min(H - 26, this.y + Math.sin(hitA) * 36));
            if (this.hp <= 0) { over(this.k); return true; }
          }
        }

        let hitWall = false;
        if (B.x < B.r + 12) { B.x = B.r + 12; hitWall = true; }
        else if (B.x > W - B.r - 12) { B.x = W - B.r - 12; hitWall = true; }
        if (B.y < B.r + 58) { B.y = B.r + 58; hitWall = true; }
        else if (B.y > H - B.r - 20) { B.y = H - B.r - 20; hitWall = true; }

        if (hitWall) {
          B.bounces--;
          this.shake = 4.5;
          if (B.bounces < 0) {
            B.state = 'chase';
            B.timer = 135;
          } else {
            B.bouncePause = 16;
            B.targetAng = Math.atan2(this.y - B.y, this.x - B.x);
          }
        }
      }

    } else if (B.state === 'burrowed') {
      B.faceAng = Math.atan2(this.y - B.y, this.x - B.x);
      B.x += Math.cos(B.faceAng) * 1.15;
      B.y += Math.sin(B.faceAng) * 1.15;
      B.timer--;
      if ((B.timer === 120 || B.timer === 60) && B.volleysLeft > 0) {
        B.volleysLeft--;
        this.spikes.push({ x: this.x, y: this.y, r: 24, phase: 'warn', timer: 45, maxTimer: 45 });
        for (let i = 0; i < 4; i++) {
          const ang = (i * Math.PI / 2) + 0.35;
          const dist = 75 + Math.random() * 30;
          const sx = Math.max(30, Math.min(W - 30, this.x + Math.cos(ang) * dist));
          const sy = Math.max(72, Math.min(H - 36, this.y + Math.sin(ang) * dist));
          this.spikes.push({ x: sx, y: sy, r: 24, phase: 'warn', timer: 45, maxTimer: 45 });
        }
      }
      if (B.timer <= 0) {
        B.untargetable = false;
        this.shake = 6;
        for (let p = 0; p < 10; p++) {
          const pa = Math.random() * Math.PI * 2;
          this.particles.push({ x: B.x, y: B.y, vx: Math.cos(pa) * 2.2, vy: Math.sin(pa) * 2.2, r: 4, life: 25, col: '#8c694a' });
        }
        B.state = 'chase'; B.timer = 140;
      }
    }
    return false;
  },

  prepareIaidoSlash(B) {
    B.state = 'stealth_ambush';
    B.timer = 30;
    B.maxAmbushTimer = 30;
    B.untargetable = false;
    B.slashAng = Math.atan2(this.y - B.y, this.x - B.x);
    const ca = Math.cos(B.slashAng), sa = Math.sin(B.slashAng);
    let maxDist = 245;
    if (ca > 0.001) maxDist = Math.min(maxDist, (W - 26 - B.x) / ca);
    else if (ca < -0.001) maxDist = Math.min(maxDist, (26 - B.x) / ca);
    if (sa > 0.001) maxDist = Math.min(maxDist, (H - 30 - B.y) / sa);
    else if (sa < -0.001) maxDist = Math.min(maxDist, (68 - B.y) / sa);
    maxDist = Math.max(40, maxDist);
    B.slashEndX = B.x + ca * maxDist;
    B.slashEndY = B.y + sa * maxDist;
  },

  prepareColossusStraightDash(B) {
    B.dashPause = 16;
    B.dashAng = Math.atan2(this.y - B.y, this.x - B.x);
  },

  launchTacticalCarpetBombing() {
    const moveA = this.isMoving ? this.moveAngle : this.aimAngle;
    const centerX = Math.max(65, Math.min(W - 65, this.x + Math.cos(moveA) * 45));
    const centerY = Math.max(105, Math.min(H - 75, this.y + Math.sin(moveA) * 45));
    const perpA = moveA + Math.PI / 2;
    for (let i = -2; i <= 2; i++) {
      const bx = Math.max(28, Math.min(W - 28, centerX + Math.cos(perpA) * i * 68));
      const by = Math.max(72, Math.min(H - 32, centerY + Math.sin(perpA) * i * 68));
      const t = 52 + Math.abs(i) * 6;
      this.carpetBombs.push({ x: bx, y: by, timer: t, maxTimer: t });
    }
    this.addPopup(this.x, this.y - 28, '⚠ КОВРОВАЯ БОМБАРДИРОВКА!', '#ff3860');
  },

  onBossKilled() {
    this.k += 10;
    this.isGrabbed = false;
    this.kbVx = 0; this.kbVy = 0;
    const bx = this.boss ? this.boss.x : 200;
    const by = this.boss ? this.boss.y : 300;
    for (let p = 0; p < 24; p++) {
      const pa = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 4;
      this.particles.push({ x: bx, y: by, vx: Math.cos(pa) * spd, vy: Math.sin(pa) * spd, r: 4, life: 32, col: p % 2 === 0 ? '#ffcc33' : '#ff3860' });
    }

    this.boss = null;
    this.z = [];
    this.spikes = [];
    this.bb = [];
    this.fires = [];
    this.puddles = [];
    this.shockwaves = [];
    this.ghosts = [];
    this.slashTrails = [];
    this.carpetBombs = [];

    const totalGold = CONFIG.economy.baseBossGold + this.wave * CONFIG.economy.perWaveBossGold;
    const numCoins = 9;
    const basePiece = Math.floor(totalGold / numCoins);
    let remainder = totalGold % numCoins;

    for (let i = 0; i < numCoins; i++) {
      const val = basePiece + (remainder > 0 ? 1 : 0);
      if (remainder > 0) remainder--;
      const ang = (i / numCoins) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const dist = 14 + Math.random() * 24;
      this.spawnCoin(bx + Math.cos(ang) * dist, by + Math.sin(ang) * dist, val, false);
    }

    this.spawnCig(bx, by);
    this.addPopup(bx, by - 24, `🎉 БОСС ПОВЕРЖЕН! +${totalGold} 💰`, '#ffcc33', 75);
    saveRecords(this.k, this.wave);

    this.bossVictoryTimer = CONFIG.economy.bossVictoryTimer;
  },

  /* ---------- МАГАЗИНЧИК МАКА (#shopModal) ---------- */
  openShopModal() {
    this.draw();
    this.isPaused = true;
    resetInput();
    this.renderShop();
    show('shopModal');
  },

  getItemPrice(item) {
    if (item.id === 'shavuha') {
      return item.basePrice + this.shavuhaCount * item.stepPrice;
    }
    const curLvl = this.upgradesTaken[item.id] || 0;
    if (curLvl >= item.max) return null;
    return item.prices[curLvl];
  },

  renderShop() {
    const nextWave = this.wave + 1;
    const nextLocIdx = ((nextWave - 1) % 4) + 1;
    $('shopSubTitle').textContent = nextWave <= 4
      ? `СЛЕДУЮЩИЙ ОТДЕЛ: ${nextWave}. ${DEPT_NAMES[nextLocIdx]}`
      : `ПЕРЕРАБОТКА · УР. ${nextWave} (${DEPT_NAMES[nextLocIdx]})`;

    $('shopGold').textContent = `💰 ${this.gold}`;
    $('shopHp').textContent = `❤️ ${Math.round(this.hp)} / ${this.maxHp}`;

    const dmgPct = Math.round(this.dmgMult * this.waveDmgBonus * 100);
    const firePct = Math.round(this.fireMult * this.waveFireBonus * 100);
    const spdPct = Math.round(this.speedMult * 100);
    const resPct = Math.round(this.resist * 100);
    $('shopStatsLine').textContent = `Урон: ${dmgPct}% · Огонь: ${firePct}% · Скор: ${spdPct}% · Броня: ${resPct}%`;

    const listEl = $('shopList');
    const prevScroll = listEl.scrollTop;
    listEl.innerHTML = '';

    SHOP_ITEMS.forEach(item => {
      const isShavuha = item.id === 'shavuha';
      const curLvl = this.upgradesTaken[item.id] || 0;
      const isMax = !isShavuha && curLvl >= item.max;
      const price = this.getItemPrice(item);
      const hpFull = isShavuha && Math.round(this.hp) >= this.maxHp;
      const canBuy = !isMax && !hpFull && price !== null && this.gold >= price;

      const row = document.createElement('div');
      row.className = 'shop-item' + (isMax ? ' maxed' : '');

      const lvlLabel = isShavuha
        ? `Куплено: ${this.shavuhaCount}`
        : `Ур. ${curLvl}/${item.max}`;

      let btnText = isMax ? 'МАКС.' : `${price} 💰`;
      if (hpFull) btnText = 'ПОЛН. HP';

      row.innerHTML = `
        <div class="shop-info">
          <span class="shop-tag">${item.tag}</span>
          <h3 class="shop-title">${item.title} <span class="shop-lvl">${lvlLabel}</span></h3>
          <p class="shop-desc">${item.desc}</p>
        </div>
        <button class="shop-buy-btn" ${canBuy ? '' : 'disabled'}>${btnText}</button>
      `;

      const btn = row.querySelector('.shop-buy-btn');
      if (canBuy) {
        btn.onclick = () => this.buyShopItem(item.id);
      }
      listEl.appendChild(row);
    });

    listEl.scrollTop = prevScroll;
  },

  buyShopItem(id) {
    const item = SHOP_ITEMS.find(i => i.id === id);
    if (!item) return;

    const price = this.getItemPrice(item);
    if (price === null || this.gold < price) return;

    if (id === 'shavuha') {
      if (Math.round(this.hp) >= this.maxHp) return;
      this.gold -= price;
      this.shavuhaCount++;
      this.hp = this.maxHp;
      this.displayHp = this.maxHp;
      this.renderShop();
      return;
    }

    const curLvl = this.upgradesTaken[id] || 0;
    if (curLvl >= item.max) return;

    this.gold -= price;
    this.upgradesTaken[id] = curLvl + 1;

    if (id === 'cone') this.coneStreams = Math.min(2, this.upgradesTaken[id]);
    else if (id === 'pierce') this.pierceCount = this.upgradesTaken[id];
    else if (id === 'shrapnel') this.shrapnelLvl = this.upgradesTaken[id];
    else if (id === 'ricochet') this.ricochetLvl = Math.min(1, this.upgradesTaken[id]);
    else if (id === 'knock') this.hasKnockback = true;
    else if (id === 'caliber') {
      this.dmgMult = +(this.dmgMult + 0.20).toFixed(2);
      this.fireMult = +(this.fireMult + 0.08).toFixed(2);
    } else if (id === 'sport') {
      this.maxHp += 20;
      this.hp = Math.min(this.maxHp, this.hp + 20);
      this.displayHp = this.hp;
      this.speedMult = +(this.speedMult + 0.08).toFixed(2);
      this.resist = Math.min(CONFIG.player.maxResist, +(this.resist + 0.06).toFixed(2));
    } else if (id === 'thorns') {
      this.thornsLvl = this.upgradesTaken[id];
      this.resist = Math.min(CONFIG.player.maxResist, +(this.resist + 0.08).toFixed(2));
    } else if (id === 'magnet') {
      this.magnetLvl = this.upgradesTaken[id];
    }

    this.renderShop();
  },

  startNextWaveFromShop() {
    resetInput();
    this.wave++;
    this.setupWaveParams();
    saveRecords(this.k, this.wave);

    this.bossDelay = 0;
    this.peaceTimer = 120;
    this.showBanner('ПЕРЕДЫШКА · 2 СЕК');
    this.isPaused = false;
    lastTime = performance.now();
    accumulator = 0;
    show(null);
  }
});