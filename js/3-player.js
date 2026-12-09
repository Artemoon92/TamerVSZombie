/* ============================================================================
   МОДУЛЬ 3: ИГРОК, ПРИЦЕЛ, СТРЕЛЬБА, МОНЕТЫ И БОНУСЫ (js/3-player.js)
   ============================================================================ */

Object.assign(Game, {
  updateTimers() {
    if (this.bonusSplash && this.bonusSplash.timer > 0) {
      this.bonusSplash.timer--;
      return true;
    }

    this.t++;
    if (this.inv > 0) this.inv--;
    if (this.hurtFlash > 0) this.hurtFlash--;
    if (this.recoil > 0) this.recoil *= 0.72;
    if (this.muzzleFlash > 0) this.muzzleFlash--;
    if (this.banner && this.banner.timer > 0) this.banner.timer--;
    if (this.buffCoffee > 0) this.buffCoffee--;
    if (this.buffHookah > 0) this.buffHookah--;
    if (this.slowTime > 0) this.slowTime--;
    if (this.spawnDelay > 0) this.spawnDelay--;
    if (this.tiguanPullTimer > 0) this.tiguanPullTimer--;

    this.displayHp += (this.hp - this.displayHp) * 0.16;

    if (this.isGrabbed && (!this.boss || this.boss.type !== 'tyomik' || this.boss.state !== 'grab_pull')) {
      this.isGrabbed = false;
    }

    if (this.peaceTimer > 0) {
      this.peaceTimer--;
      if (this.peaceTimer === 0) {
        if (this.wave <= 4) {
          this.showBanner(LEVEL_NAMES[this.wave] || `УРОВЕНЬ ${this.wave}`);
          this.addPopup(this.x, this.y - 28, 'ОПЫТ: +8% УРОН, +4% СКОРОСТР.', '#ffcc33', 90);
        } else {
          this.showBanner(`ПЕРЕРАБОТКА · УР. ${this.wave} (${DEPT_NAMES[this.locIdx]})`);
          this.addPopup(this.x, this.y - 28, `🔥 ПЕРЕРАБОТКА: УРОВЕНЬ ${this.wave}!`, '#ff3860', 95);
        }
        this.spawnDelay = 80;
      }
    }
    return false;
  },

  // 1. Движение Тамерлана
  updatePlayerMovement() {
    const prevX = this.x, prevY = this.y;

    if (Math.hypot(this.kbVx, this.kbVy) > 0.15) {
      this.x += this.kbVx;
      this.y += this.kbVy;
      this.kbVx *= 0.84;
      this.kbVy *= 0.84;
    } else {
      this.kbVx = 0; this.kbVy = 0;
    }

    const kx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
    const ky = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    let dx = 0, dy = 0;

    if (!this.isGrabbed) {
      if (kx !== 0 || ky !== 0) {
        dx = kx; dy = ky;
      } else if (touchX !== null && touchY !== null) {
        const tdx = touchX - this.x, tdy = touchY - this.y;
        if (Math.hypot(tdx, tdy) > 7) { dx = tdx; dy = tdy; }
      }
    }

    this.isMoving = (dx !== 0 || dy !== 0);
    let curSpeed = this.baseSpeed * this.speedMult;
    if (this.buffCoffee > 0) curSpeed *= CONFIG.bonuses.coffeeSpeedMult;
    if (this.slowTime > 0) curSpeed *= 0.72;

    if (this.isMoving) {
      const d = Math.hypot(dx, dy);
      if (d > 0.001) {
        this.moveAngle = Math.atan2(dy, dx);
        this.x += (dx / d) * curSpeed;
        this.y += (dy / d) * curSpeed;
      }
      if (this.t % 7 === 0) {
        this.particles.push({
          x: this.x - Math.cos(this.moveAngle) * 8 + (Math.random() - 0.5) * 6,
          y: this.y + 9,
          vx: -Math.cos(this.moveAngle) * 0.4, vy: -0.2,
          r: 2.2, life: 14, col: 'rgba(255,255,255,0.18)'
        });
      }
    }

    this.x = Math.max(18, Math.min(W - 18, this.x));
    this.y = Math.max(66, Math.min(H - 26, this.y));
    this.vx = this.x - prevX;
    this.vy = this.y - prevY;
  },

  // 2. Умный реверс (Smart Reverse)
  getActiveEnemies() {
    const allEnemies = [];
    for (let i = 0; i < this.z.length; i++) {
      if (this.z[i].hp > 0) allEnemies.push(this.z[i]);
    }
    if (this.boss && !this.boss.untargetable && this.boss.hp > 0) {
      allEnemies.push(this.boss);
    }
    return allEnemies;
  },

  updateSmartAim(allEnemies) {
    let targetEnemy = null;
    if (!this.isMoving) {
      let minD = 9999;
      for (const e of allEnemies) {
        const dist = Math.hypot(e.x - this.x, e.y - this.y);
        if (dist < minD) { minD = dist; targetEnemy = e; }
      }
      if (targetEnemy) this.targetAimAngle = Math.atan2(targetEnemy.y - this.y, targetEnemy.x - this.x);
    } else {
      let closeFront = null, dFront = 9999;
      let closeRear = null, dRear = 9999;

      for (const e of allEnemies) {
        const dist = Math.hypot(e.x - this.x, e.y - this.y);
        if (dist > 220) continue;
        const a = Math.atan2(e.y - this.y, e.x - this.x);
        let diff = a - this.moveAngle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;

        if (Math.abs(diff) <= Math.PI / 2) {
          if (dist < dFront) { dFront = dist; closeFront = e; }
        } else {
          if (dist < dRear) { dRear = dist; closeRear = e; }
        }
      }

      if (closeFront && !closeRear) targetEnemy = closeFront;
      else if (!closeFront && closeRear) targetEnemy = closeRear;
      else if (closeFront && closeRear) targetEnemy = (dRear < dFront) ? closeRear : closeFront;
      else this.targetAimAngle = this.moveAngle;

      if (targetEnemy) {
        this.targetAimAngle = Math.atan2(targetEnemy.y - this.y, targetEnemy.x - this.x);
      }
    }
    this.aimAngle = lerpAngle(this.aimAngle, this.targetAimAngle, 0.38);

    if (this.buffCoffee > 0 && this.t % 4 === 0) {
      this.particles.push({
        x: this.x + (Math.random() - 0.5) * 12, y: this.y - 14,
        vx: (Math.random() - 0.5) * 0.4, vy: -0.8,
        r: 3.2, life: 24, col: '#ffcc33aa'
      });
    }
  },

  // 3. Стрельба Тамерлана (макс. 5 лучей: центральный 100% урона, боковые 75%)
  updatePlayerShooting(allEnemies) {
    let curFireMult = this.fireMult * this.waveFireBonus;
    if (this.buffCoffee > 0) curFireMult *= CONFIG.bonuses.coffeeFireMult;

    const fireCd = Math.max(CONFIG.player.minCooldown, Math.round(this.baseCooldown / curFireMult));
    if (this.t % fireCd === 0 && allEnemies.length > 0) {
      this.recoil = 4.2;
      this.muzzleFlash = 2;
      this.fireBullet(this.aimAngle, 1.0);
      const maxPairs = Math.min(2, this.coneStreams);
      for (let s = 1; s <= maxPairs; s++) {
        const off = s * (15 * Math.PI / 180);
        this.fireBullet(this.aimAngle + off, CONFIG.player.sideConeDmgRatio);
        this.fireBullet(this.aimAngle - off, CONFIG.player.sideConeDmgRatio);
      }
      const sideAng = this.aimAngle + Math.PI / 2 + (Math.random() - 0.5) * 0.4;
      this.shells.push({
        x: this.x + Math.cos(this.aimAngle) * 8,
        y: this.y + Math.sin(this.aimAngle) * 8,
        vx: Math.cos(sideAng) * (1.2 + Math.random() * 1.2),
        vy: Math.sin(sideAng) * (1.2 + Math.random() * 1.2) - 0.8,
        rot: Math.random() * 6, vRot: (Math.random() - 0.5) * 0.4,
        life: 95
      });
    }
  },

  fireBullet(ang, dmgScale = 1.0) {
    const dmg = this.baseDmg * this.dmgMult * this.waveDmgBonus * dmgScale;
    this.b.push({
      x: this.x + Math.cos(ang) * 12,
      y: this.y + Math.sin(ang) * 12,
      vx: Math.cos(ang) * this.bulletSpeed,
      vy: Math.sin(ang) * this.bulletSpeed,
      dmg,
      pierce: this.pierceCount,
      bounces: Math.min(1, this.ricochetLvl),
      travel: 0,
      maxTravel: 999,
      hitSet: [],
      isShrapnel: false
    });
  },

  // Получение урона и контратака «Шипованной брони»
  takeDamage(baseDmg) {
    const finalDmg = Math.max(1, Math.round(baseDmg * (1 - this.resist)));
    this.hp = Math.max(0, this.hp - finalDmg);
    this.addPopup(this.x, this.y - 16, `-${finalDmg}`, '#ff3860');
    this.inv = CONFIG.player.invFrames;
    this.hurtFlash = 16;
    this.shake = Math.max(this.shake, 5);

    if (this.thornsLvl > 0) {
      const thornDmg = this.thornsLvl >= 2 ? 12 : 6;
      this.shockwaves.push({ x: this.x, y: this.y, r: 10, maxR: 75, speed: 4.2, type: 'thorns' });
      this.addPopup(this.x, this.y - 28, '💥 КОЛЬЦО ШИПОВ!', '#2ee6b1');
      for (let s = 0; s < 12; s++) {
        const sa = (s / 12) * Math.PI * 2;
        this.particles.push({
          x: this.x + Math.cos(sa) * 12, y: this.y + Math.sin(sa) * 12,
          vx: Math.cos(sa) * 3.4, vy: Math.sin(sa) * 3.4,
          r: 3.5, life: 18, col: '#2ee6b1'
        });
      }
      for (let i = 0; i < this.z.length; i++) {
        const z = this.z[i];
        if (!z || z.hp <= 0) continue;
        const d = Math.hypot(z.x - this.x, z.y - this.y);
        if (d <= 75 + z.r) {
          z.hp -= thornDmg;
          z.hitFlash = 4;
          this.addPopup(z.x, z.y - 10, `-${thornDmg} ШИПЫ`, '#2ee6b1');
          const ka = Math.atan2(z.y - this.y, z.x - this.x);
          const push = z.type === 'tank' ? 16 : 32;
          z.x = Math.max(16, Math.min(W - 16, z.x + Math.cos(ka) * push));
          z.y = Math.max(62, Math.min(H - 22, z.y + Math.sin(ka) * push));
          if (z.hp <= 0) {
            this.rewardZombieKill(z, true, false);
          }
        }
      }
      if (this.boss && !this.boss.untargetable && this.boss.hp > 0) {
        const db = Math.hypot(this.boss.x - this.x, this.boss.y - this.y);
        if (db <= 75 + this.boss.r) {
          this.boss.hp -= thornDmg;
          this.boss.hitFlash = 4;
          this.addPopup(this.boss.x, this.boss.y - 14, `-${thornDmg} ШИПЫ`, '#2ee6b1');
        }
      }
    }
  },

  spawnCig(cx, cy) {
    this.cigs.push({
      x: Math.max(22, Math.min(W - 22, cx)),
      y: Math.max(70, Math.min(H - 36, cy)),
      life: CONFIG.bonuses.cigLife
    });
  },

  spawnCoin(cx, cy, val = 1, fromTiguan = false) {
    let targetY = cy;
    if (fromTiguan && this.tiguan) {
      targetY = cy * 0.35 + this.tiguan.y * 0.65;
    }
    const ang = Math.random() * Math.PI * 2;
    const spd = 0.8 + Math.random() * 1.8;
    const life = this.magnetLvl >= 1 ? CONFIG.economy.magnetCoinLife : CONFIG.economy.baseCoinLife;
    this.coins.push({
      x: Math.max(20, Math.min(W - 20, cx)),
      y: Math.max(66, Math.min(H - 30, targetY)),
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      val,
      life,
      maxLife: life,
      phase: Math.random() * Math.PI * 2
    });
  },

  collectCoin(c) {
    if (c.dead) return;
    let gain = c.val;
    if (this.magnetLvl >= 2) {
      this.goldBonusCarry += c.val * CONFIG.economy.magnetGoldBonus;
      if (this.goldBonusCarry >= 0.999) {
        const extra = Math.floor(this.goldBonusCarry + 0.001);
        gain += extra;
        this.goldBonusCarry = Math.max(0, this.goldBonusCarry - extra);
      }
    }
    this.gold += gain;
    this.addPopup(c.x, c.y - 12, `+${gain} 💰`, '#ffcc33');
    c.dead = true;
  },

  collectCig(c) {
    if (c.dead) return;
    const healAmt = Math.round(this.maxHp * CONFIG.bonuses.cigHealRatio);
    this.hp = Math.min(this.maxHp, this.hp + healAmt);
    this.addPopup(c.x, c.y - 14, `+${healAmt} HP`, '#2ee6b1');
    c.dead = true;
  },

  // Мгновенная зачистка и стяжка трофеев при подборе Tiguan R-Line + запуск анимации проезда
  activateTiguanStrike() {
    const laneY = Math.max(102, Math.min(H - 82, this.y));
    this.inv = Math.max(this.inv, 95); // Полная защита игрока от любого урона
    this.isGrabbed = false;
    this.shake = 8;

    // Вражеские снаряды сразу сдувает волной
    this.bb = [];

    // Все активные зомби мгновенно погибают и больше не могут укусить игрока
    for (let i = 0; i < this.z.length; i++) {
      const z = this.z[i];
      if (z && z.hp > 0) {
        z.hp = 0;
        this.rewardZombieKill(z, false, true);
        this.addPopup(z.x, z.y, 'TIGUAN R-LINE!', '#ffcc33', 85);
      }
    }
    this.z = [];

    // Босс мгновенно получает урон (25% от макс. HP)
    let bossDiedNow = false;
    if (this.boss && this.boss.hp > 0) {
      const dmg = Math.round(this.boss.maxHp * CONFIG.bonuses.tiguanBossDmgRatio);
      this.boss.hp -= dmg;
      this.boss.hitFlash = 8;
      this.addPopup(this.boss.x, this.boss.y - 18, `-${dmg} TIGUAN R-LINE!`, '#ff3860', 95);
      if (this.boss.hp <= 0) {
        bossDiedNow = true;
      }
    }

    // Все монеты и сижки на арене стремительно летят прямо к Тамерлану
    this.tiguanPullTimer = CONFIG.economy.tiguanPullTimer;

    // Запускаем фирменную анимацию полосы и 3D-модели VW Tiguan R-Line
    this.tiguan = {
      phase: 'warn',
      timer: CONFIG.bonuses.tiguanWarnTimer,
      x: -110,
      y: laneY,
      vx: CONFIG.bonuses.tiguanSpeed,
      hitBoss: true // Урон боссу уже нанесён мгновенно
    };
    this.addPopup(this.x, this.y - 18, '🚗 TIGUAN R-LINE!', '#2ee6b1', 105);

    if (bossDiedNow) {
      this.onBossKilled();
    }
  },

  // 5 & 6. Спавн бонусов на арене и анимация проезда VW Tiguan R-Line
  updateBonusSpawnerAndTiguan() {
    if (this.bossVictoryTimer === 0) {
      this.bonusTimer--;
      if (this.bonusTimer <= 0) {
        this.bonusTimer = Math.floor(Math.random() * 340) + 700;
        const bRoll = Math.random();
        const bType = bRoll < 0.40 ? 'coffee' : (bRoll < 0.75 ? 'hookah' : 'tiguan');
        this.bonuses.push({ type: bType, x: 45 + Math.random() * 310, y: 95 + Math.random() * 460, life: 600 });
      }
    }

    if (this.tiguan) {
      const T = this.tiguan;
      if (T.phase === 'warn') {
        T.timer--;
        this.shake = Math.max(this.shake, 2.5);
        if (T.timer <= 0) {
          T.phase = 'drive';
        }
      } else if (T.phase === 'drive') {
        T.x += T.vx;
        this.shake = Math.max(this.shake, 5.2);
        if (this.t % 2 === 0) {
          this.tracks.push({ x: T.x - 36, y: T.y - 18, life: 230 });
          this.tracks.push({ x: T.x - 36, y: T.y + 18, life: 230 });
          this.particles.push({
            x: T.x - 54, y: T.y + (Math.random() - 0.5) * 22,
            vx: -1.8 - Math.random(), vy: (Math.random() - 0.5) * 0.8,
            r: 4.5 + Math.random() * 3.5, life: 24, col: 'rgba(180,190,210,0.38)'
          });
        }
        // Если за время проезда успели появиться новые зомби — машина сбивает и их
        for (let i = 0; i < this.z.length; i++) {
          const z = this.z[i];
          if (z.hp > 0 && z.x <= T.x + 54) {
            z.hp = 0;
            this.rewardZombieKill(z, false, true);
            this.tiguanPullTimer = Math.max(this.tiguanPullTimer || 0, 45);
            this.addPopup(z.x, z.y, 'TIGUAN R-LINE!', '#ffcc33', 90);
          }
        }
        if (T.x > W + 210) this.tiguan = null;
      }
    }
  },

  // 12 & 13. Подбор монет, сижек, бонусов и автосбор трофеев (после Босса или при Тигуане)
  updatePickupsAndEffects() {
    const pullRad = CONFIG.economy.magnetRadii[this.magnetLvl] || 42;
    const isGlobalPull = (this.bossVictoryTimer > 0) || (this.tiguanPullTimer > 0);
    const trophySpd = CONFIG.economy.trophyPullSpeed;

    // Монеты и слитки
    for (const c of this.coins) {
      if (Math.hypot(c.vx, c.vy) > 0.05) {
        c.x = Math.max(18, Math.min(W - 18, c.x + c.vx));
        c.y = Math.max(64, Math.min(H - 26, c.y + c.vy));
        c.vx *= 0.84;
        c.vy *= 0.84;
      }
      const d = Math.hypot(c.x - this.x, c.y - this.y);
      if (isGlobalPull) {
        if (d > 0.1) {
          c.x += ((this.x - c.x) / d) * trophySpd;
          c.y += ((this.y - c.y) / d) * trophySpd;
        }
      } else {
        c.life--;
        if (d < pullRad && d > 0.1) {
          c.x += ((this.x - c.x) / d) * 3.2;
          c.y += ((this.y - c.y) / d) * 3.2;
        }
      }
      if (d < 18) {
        this.collectCoin(c);
      }
    }
    this.coins = this.coins.filter(c => !c.dead && (isGlobalPull || c.life > 0));

    // Сижки
    for (const c of this.cigs) {
      const d = Math.hypot(c.x - this.x, c.y - this.y);
      if (isGlobalPull) {
        if (d > 0.1) {
          c.x += ((this.x - c.x) / d) * trophySpd;
          c.y += ((this.y - c.y) / d) * trophySpd;
        }
      } else {
        c.life--;
        if (d < pullRad && d > 0.1) {
          c.x += ((this.x - c.x) / d) * 2.9;
          c.y += ((this.y - c.y) / d) * 2.9;
        }
      }
      if (d < 18) {
        this.collectCig(c);
      }
    }
    this.cigs = this.cigs.filter(c => !c.dead && (isGlobalPull || c.life > 0));

    // Бонусы арены
    for (const bo of this.bonuses) {
      bo.life--;
      const d = Math.hypot(bo.x - this.x, bo.y - this.y);
      if (d < 38 && d > 0.1) { bo.x += ((this.x - bo.x) / d) * 2.6; bo.y += ((this.y - bo.y) / d) * 2.6; }
      if (d < 19) {
        if (bo.type === 'coffee') {
          this.buffCoffee = CONFIG.bonuses.coffeeDuration;
          this.triggerBonusSplash('coffee');
          this.addPopup(this.x, this.y - 18, '☕ ЭКСПРЕССО (7 СЕК)!', '#ffcc33', 100);
        } else if (bo.type === 'hookah') {
          this.buffHookah = CONFIG.bonuses.hookahDuration;
          this.isGrabbed = false;
          this.triggerBonusSplash('hookah');
          this.addPopup(this.x, this.y - 18, '💨 ДВОЙНОЕ ЯБЛОКО (5 СЕК)!', '#4dc3ff', 100);
        } else if (bo.type === 'tiguan') {
          this.activateTiguanStrike();
        }
        bo.dead = true;
      }
    }
    this.bonuses = this.bonuses.filter(bo => !bo.dead && bo.life > 0);

    for (const p of this.popups) { p.y -= 0.32; p.life--; }
    this.popups = this.popups.filter(p => p.life > 0);

    for (const pt of this.particles) { pt.x += pt.vx; pt.y += pt.vy; pt.life--; }
    this.particles = this.particles.filter(pt => pt.life > 0);

    for (const sh of this.shells) {
      sh.x += sh.vx; sh.y += sh.vy;
      sh.vx *= 0.9; sh.vy *= 0.9;
      sh.rot += sh.vRot; sh.vRot *= 0.9;
      sh.life--;
    }
    this.shells = this.shells.filter(sh => sh.life > 0);

    for (const gh of this.ghosts) { gh.life--; }
    this.ghosts = this.ghosts.filter(gh => gh.life > 0);

    for (const st of this.slashTrails) { st.life--; }
    this.slashTrails = this.slashTrails.filter(st => st.life > 0);

    for (const dc of this.decals) { dc.life--; }
    this.decals = this.decals.filter(dc => dc.life > 0);

    for (const tr of this.tracks) { tr.life--; }
    this.tracks = this.tracks.filter(tr => tr.life > 0);

    // Завершение 75-кадровой фазы сбора трофеев после гибели Босса
    if (this.bossVictoryTimer > 0) {
      if (this.bossVictoryTimer === 1) {
        for (const c of this.coins) this.collectCoin(c);
        for (const sg of this.cigs) this.collectCig(sg);
        this.coins = [];
        this.cigs = [];
        this.bossVictoryTimer = 0;

        if (this.wave === 4) {
          winGame(this.k);
        } else {
          this.openShopModal();
        }
        return;
      }
      this.bossVictoryTimer--;
    }
  }
});