/* ============================================================================
   МОДУЛЬ 4: СПАВН И ИИ ЗОМБИ, ДРОП МОНЕТ, ПУЛИ И ЛОВУШКИ (js/4-enemies.js)
   ============================================================================ */

Object.assign(Game, {
  spawnZombie(forceType = null, bypassCap = false, customX = null, customY = null, isGuard = false, customFlank = null) {
    const overtimeLvl = Math.max(0, this.wave - 4);
    const waveCap = this.wave <= 4
      ? (CONFIG.waves.waveCap[this.wave] || 16)
      : Math.min(CONFIG.waves.overtimeMaxCap, 16 + overtimeLvl);

    if (!bypassCap) {
      if (this.waveSpawned >= this.waveTotal) return;
      if (this.z.length >= waveCap) return;
    }

    const side = Math.floor(Math.random() * 4);
    let zx, zy;
    if (customX !== null && customY !== null) {
      zx = customX; zy = customY;
    } else if (side === 0) { zx = 24 + Math.random() * 352; zy = 42; }
    else if (side === 1) { zx = W + 16; zy = 70 + Math.random() * 530; }
    else if (side === 2) { zx = 24 + Math.random() * 352; zy = H + 16; }
    else { zx = -16; zy = 70 + Math.random() * 530; }

    let type = forceType;
    if (!type) {
      const roll = Math.random() * 100;
      if (roll < 40) type = 'reg';
      else if (roll < 65) type = 'run';
      else if (roll < 85) type = 'tank';
      else type = 'spit';

      const maxHeavy = (this.wave === 1) ? 2 : (this.wave <= 4 ? 3 : Math.min(5, 3 + Math.floor(overtimeLvl / 2)));
      if (type === 'tank') {
        const activeTanks = this.z.filter(z => z.type === 'tank' && z.hp > 0).length;
        if (activeTanks >= maxHeavy) type = Math.random() < 0.6 ? 'reg' : 'run';
      } else if (type === 'spit') {
        const activeSpits = this.z.filter(z => z.type === 'spit' && z.hp > 0).length;
        if (activeSpits >= maxHeavy) type = Math.random() < 0.6 ? 'reg' : 'run';
      }
    }

    const zCfg = CONFIG.zombies[type] || CONFIG.zombies.reg;
    const baseHp = (type === 'tank' && isGuard && zCfg.guardHp) ? zCfg.guardHp : zCfg.hp;
    // Нелинейное масштабирование HP в Переработке
    const hpMult = 1 + overtimeLvl * CONFIG.waves.overtimeHpLinear + (overtimeLvl * overtimeLvl) * CONFIG.waves.overtimeHpQuad;
    const finalHp = +(baseHp * hpMult).toFixed(2);

    const maxSpdScale = this.wave <= 4 ? CONFIG.waves.maxSpeedScaleStory : CONFIG.waves.maxSpeedScaleOvertime;
    const speedScale = 1 + Math.min(maxSpdScale, (this.wave - 1) * CONFIG.waves.speedScalePerWave);
    const finalDmg = zCfg.dmg + overtimeLvl * CONFIG.waves.overtimeDmgAddStep;

    this.z.push({
      uid: this.nextUid++,
      x: zx, y: zy, type,
      hp: finalHp, maxHp: finalHp,
      s: zCfg.s * speedScale,
      dmg: finalDmg, r: zCfg.r,
      flankDir: customFlank !== null ? customFlank : (Math.random() < 0.5 ? 1 : -1),
      shootCd: 115 + Math.floor(Math.random() * 55),
      prepTimer: 0,
      aimX: this.x, aimY: this.y,
      tackleCd: 75 + Math.floor(Math.random() * 55),
      tacklePrep: 0,
      tackleTimer: 0,
      tackleAng: 0,
      guardBoss: isGuard,
      hitFlash: 0,
      rewarded: false
    });
    if (!bypassCap) this.waveSpawned++;
  },

  rewardZombieKill(z, allowShrapnel = true, fromTiguan = false) {
    if (z.rewarded) return;
    z.rewarded = true;
    this.k++;
    this.killsSinceCig++;

    this.spawnCorpse(z);
    const bloodCol = z.type === 'spit' ? 'rgba(46,230,177,0.35)' : (z.type === 'run' ? 'rgba(210,60,40,0.32)' : 'rgba(95,145,55,0.34)');
    const partCol = z.type === 'spit' ? '#2ee6b1' : (z.type === 'run' ? '#ff5238' : '#7ab846');
    this.addDecal(z.x, z.y, bloodCol, z.r * 1.25);
    for (let p = 0; p < 7; p++) {
      const pa = Math.random() * Math.PI * 2;
      const spd = 1 + Math.random() * 2.8;
      this.emitParticle({ x: z.x, y: z.y, vx: Math.cos(pa) * spd, vy: Math.sin(pa) * spd, r: 2.2 + Math.random() * 2.2, life: 22 + Math.random() * 12, col: partCol, kind: 'blood', drag: 0.9, grav: 0.06, decal: bloodCol });
    }

    // Дроп монет: анти-абуз на боссах + стабилизация на Ур. 5+ (55% шанс для обычных и бегунов)
    const canDropGold = !this.boss || (this.bossMinionGoldDrops < CONFIG.economy.maxBossMinionDrops);
    const isFodderInOvertime = (this.wave >= 5) && (z.type === 'reg' || z.type === 'run');
    const passOvertimeRoll = !isFodderInOvertime || (Math.random() < CONFIG.economy.overtimeFodderCoinChance);

    if (canDropGold && passOvertimeRoll) {
      if (this.boss) this.bossMinionGoldDrops++;
      const coinVal = CONFIG.economy.coinValues[z.type] || 1;
      this.spawnCoin(z.x, z.y, coinVal, fromTiguan);
    }

    if (Math.random() < CONFIG.bonuses.cigDropChance || this.killsSinceCig >= CONFIG.bonuses.cigPityKills) {
      this.killsSinceCig = 0;
      this.spawnCig(z.x, z.y);
    }
    if (allowShrapnel && this.shrapnelLvl > 0) {
      this.spawnShrapnel(z.x, z.y);
    }
  },

  spawnShrapnel(sx, sy) {
    const count = this.shrapnelLvl >= 2 ? 6 : 4;
    const dmgRatio = this.shrapnelLvl >= 2 ? 0.75 : 0.50;
    const shrapDmg = this.baseDmg * this.dmgMult * this.waveDmgBonus * dmgRatio;
    const baseA = Math.random() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
      const sa = baseA + (i * Math.PI * 2 / count);
      this.b.push({
        x: sx, y: sy,
        vx: Math.cos(sa) * 5.4, vy: Math.sin(sa) * 5.4,
        dmg: shrapDmg, pierce: 0, bounces: 0,
        travel: 0, maxTravel: 115, // Осколки шрапнели бьют соседей в радиусе 115 px
        hitSet: [], isShrapnel: true
      });
    }
  },

  // 4. Спавн волны и выход Босса
  updateWaveSpawner() {
    if (this.bossVictoryTimer > 0) return;
    const overtimeLvl = Math.max(0, this.wave - 4);

    if (this.peaceTimer === 0 && this.spawnDelay === 0 && this.waveSpawned < this.waveTotal) {
      const spawnRate = this.wave <= 4
        ? (CONFIG.waves.spawnRate[this.wave] || 22)
        : Math.max(CONFIG.waves.overtimeMinSpawnRate, 22 - overtimeLvl);
      if (this.t % spawnRate === 0) this.spawnZombie();
    }
    if (this.peaceTimer === 0 && this.spawnDelay === 0 && this.waveSpawned >= this.waveTotal && this.z.length === 0 && !this.boss) {
      if (this.bossDelay === 0) {
        this.bossDelay = 90;
        this.puddles = [];
        this.bb = [];
        this.addPopup(W / 2, 165, '⚠ ПРИБЛИЖАЕТСЯ БОСС! ⚠', '#ffcc33', 85);
      } else {
        this.bossDelay--;
        if (this.bossDelay === 0) {
          this.spawnBoss();
        }
      }
    }
  },

  // 7. Движение пуль Тамерлана (с защитой зомби за экраном и лимитом дальности рикошета/шрапнели)
  updateBullets() {
    const bLen = this.b.length;
    for (let bi = 0; bi < bLen; bi++) {
      const b = this.b[bi];
      if (!b || b.dead) continue;
      b.x += b.vx; b.y += b.vy;
      b.travel = (b.travel || 0) + Math.hypot(b.vx, b.vy);
      if (b.maxTravel && b.travel >= b.maxTravel) {
        b.dead = true;
        continue;
      }

      if (b.bounces > 0) {
        let ric = false;
        if (b.x < 8) { b.x = 8; b.vx *= -1; b.bounces--; ric = true; }
        else if (b.x > W - 8) { b.x = W - 8; b.vx *= -1; b.bounces--; ric = true; }
        if (b.y < 56) { b.y = 56; b.vy *= -1; b.bounces--; ric = true; }
        else if (b.y > H - 8) { b.y = H - 8; b.vy *= -1; b.bounces--; ric = true; }
        if (ric) {
          b.dmg *= 0.75;
          b.travel = 0;
          b.maxTravel = 180; // После отскока пуля пролетает максимум 180 px
          for (let s = 0; s < 4; s++) {
            this.emitParticle({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3, r: 1.8, life: 12, col: '#4dc3ff', kind: 'spark', drag: 0.9 });
          }
        }
      }

      // Попадание по рядовым зомби (только когда зомби уже вошёл в пределы экрана!)
      for (let zi = 0; zi < this.z.length; zi++) {
        const z = this.z[zi];
        if (!z || z.hp <= 0) continue;
        if (z.x < 10 || z.x > W - 10 || z.y < 54 || z.y > H - 10) continue;
        if (b.hitSet.includes(z.uid)) continue;

        if (Math.hypot(z.x - b.x, z.y - b.y) < z.r + 3.5) {
          b.hitSet.push(z.uid);
          const actualDmg = (z.type === 'tank' && this.pierceCount > 0) ? b.dmg * (1 + this.pierceCount * 0.25) : b.dmg;
          z.hp -= actualDmg;
          z.hitFlash = 3;
          this.addPopup(z.x, z.y - 8, Math.round(actualDmg * 10) / 10, '#ffffff');
          for (let s = 0; s < 3; s++) {
            this.emitParticle({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 2.8, vy: (Math.random() - 0.5) * 2.8, r: 2, life: 11, col: z.type === 'tank' ? '#94a3b8' : '#ffcc33', kind: 'spark', drag: 0.9 });
          }
          if (this.quality !== 'low') this.addRing(b.x, b.y, z.type === 'tank' ? '#94a3b8' : '#ffffff', 20, 8, 2);
          if (this.hasKnockback) {
            const ka = Math.atan2(b.vy, b.vx);
            const kb = z.type === 'tank' ? 2.5 : 11;
            z.x = Math.max(14, Math.min(W - 14, z.x + Math.cos(ka) * kb));
            z.y = Math.max(58, Math.min(H - 20, z.y + Math.sin(ka) * kb));
          }
          if (z.hp <= 0) {
            this.rewardZombieKill(z, !b.isShrapnel, false);
          }
          if (z.type === 'tank') {
            // Только максимальный 3-й уровень Бронебойного патрона пробивает щит Танка насквозь
            if (this.pierceCount >= 3 && b.pierce > 0) {
              b.pierce = 0;
              b.dmg *= 0.55;
            } else {
              if (b.pierce > 0) this.addPopup(z.x, z.y - 18, 'ЩИТ!', '#94a3b8');
              b.pierce = 0;
              b.dead = true;
              break;
            }
          } else if (b.pierce > 0) {
            b.pierce--;
            b.dmg *= 0.80;
          } else {
            b.dead = true;
            break;
          }
        }
      }

      // Попадание по боссу
      if (!b.dead && this.boss && !this.boss.untargetable && this.boss.hp > 0) {
        if (!b.hitSet.includes(this.boss.uid) && Math.hypot(this.boss.x - b.x, this.boss.y - b.y) < this.boss.r + 4.5) {
          b.hitSet.push(this.boss.uid);
          this.boss.hp -= b.dmg;
          this.boss.hitFlash = 3;
          this.addPopup(this.boss.x + (Math.random() - 0.5) * 14, this.boss.y - 12, Math.round(b.dmg * 10) / 10, '#ffffff');
          for (let s = 0; s < 4; s++) {
            this.emitParticle({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3, r: 2.2, life: 12, col: '#ff3860', kind: 'spark', drag: 0.9 });
          }
          if (this.quality !== 'low') this.addRing(b.x, b.y, '#ff3860', 26, 9, 2.5);
          if (b.pierce > 0) {
            b.pierce--;
            b.dmg *= 0.80;
          } else {
            b.dead = true;
          }
        }
      }
    }

    this.b = this.b.filter(b => !b.dead && b.x > -25 && b.x < W + 25 && b.y > -25 && b.y < H + 25);
    this.z = this.z.filter(z => z.hp > 0);

    if (this.boss && this.boss.hp <= 0) {
      this.onBossKilled();
      return true;
    }
    return false;
  },

  // 8. ИИ ЗОМБИ
  updateZombiesAI() {
    const tanks = this.z.filter(z => z.type === 'tank' && z.hp > 0);

    for (let i = 0; i < this.z.length; i++) {
      const z = this.z[i];
      if (!z || z.hp <= 0) continue;
      if (z.hitFlash > 0) z.hitFlash--;
      let zSpd = z.s;
      if (this.buffHookah > 0 && Math.hypot(z.x - this.x, z.y - this.y) < 65) zSpd *= 0.5;

      const dPlayer = Math.hypot(this.x - z.x, this.y - z.y);
      const directAng = Math.atan2(this.y - z.y, this.x - z.x);

      if (z.type === 'reg') {
        z.x += Math.cos(directAng) * zSpd;
        z.y += Math.sin(directAng) * zSpd;

      } else if (z.type === 'run') {
        const zigAmp = (dPlayer > 34) ? 0.58 : 0;
        const zigWave = Math.sin(this.t * 0.24 + z.uid * 1.9) * zigAmp;
        const moveA = directAng + zigWave;
        z.x += Math.cos(moveA) * zSpd;
        z.y += Math.sin(moveA) * zSpd;

      } else if (z.type === 'tank') {
        if (z.tacklePrep > 0) {
          z.tacklePrep--;
          if (z.tacklePrep === 0) {
            z.tackleTimer = 10;
            this.addShake(3.5, Math.cos(z.tackleAng), Math.sin(z.tackleAng));
            this.bb.push({
              x: z.x + Math.cos(z.tackleAng) * 16,
              y: z.y + Math.sin(z.tackleAng) * 16,
              vx: Math.cos(z.tackleAng) * 4.8,
              vy: Math.sin(z.tackleAng) * 4.8,
              ang: z.tackleAng,
              r: 11, type: 'slam', travel: 0, maxTravel: 195
            });
          }
        } else {
          if (z.tackleTimer > 0) z.tackleTimer--;
          if (z.tackleCd > 0) z.tackleCd--;

          if (z.tackleCd <= 0 && dPlayer < 185 && dPlayer > 35) {
            z.tacklePrep = CONFIG.zombies.tank.tacklePrep;
            z.tackleCd = CONFIG.zombies.tank.tackleCd;
            z.tackleAng = directAng;
            this.addPopup(z.x, z.y - 20, '💥 УДАР ЩИТОМ!', '#ffcc33');
          } else if (z.guardBoss && this.boss && this.boss.hp > 0) {
            const midX = this.boss.x + (this.x - this.boss.x) * 0.42;
            const midY = this.boss.y + (this.y - this.boss.y) * 0.42;
            const gx = Math.max(22, Math.min(W - 22, midX));
            const gy = Math.max(66, Math.min(H - 26, midY));
            const ga = Math.atan2(gy - z.y, gx - z.x);
            const gd = Math.hypot(gx - z.x, gy - z.y);
            if (gd > 3) {
              z.x += Math.cos(ga) * Math.min(zSpd * 1.1, gd);
              z.y += Math.sin(ga) * Math.min(zSpd * 1.1, gd);
            }
          } else {
            const leadFactor = (this.isMoving && dPlayer > 52) ? 65 : 0;
            const cutX = Math.max(20, Math.min(W - 20, this.x + Math.cos(this.moveAngle) * leadFactor));
            const cutY = Math.max(66, Math.min(H - 26, this.y + Math.sin(this.moveAngle) * leadFactor));
            const cutAng = Math.atan2(cutY - z.y, cutX - z.x);
            z.x += Math.cos(cutAng) * zSpd;
            z.y += Math.sin(cutAng) * zSpd;
          }
        }

      } else if (z.type === 'spit') {
        if (z.prepTimer === 0 || z.prepTimer > 10) {
          z.aimX = Math.max(18, Math.min(W - 18, this.x + this.vx * 20));
          z.aimY = Math.max(66, Math.min(H - 26, this.y + this.vy * 20));
        }
        const aimAng = Math.atan2(z.aimY - z.y, z.aimX - z.x);

        if (z.prepTimer > 0) {
          z.prepTimer--;
          if (z.prepTimer === 0) {
            const distToPred = Math.max(60, Math.hypot(z.aimX - z.x, z.aimY - z.y));
            this.bb.push({
              x: z.x, y: z.y,
              vx: Math.cos(aimAng) * 4.5,
              vy: Math.sin(aimAng) * 4.5,
              r: 6, type: 'spit', travel: 0, maxTravel: distToPred
            });
            z.shootCd = CONFIG.zombies.spit.shootCd;
          }
        } else {
          let nearestTank = null, minTD = 9999;
          for (const tk of tanks) {
            const td = Math.hypot(tk.x - z.x, tk.y - z.y);
            if (td < minTD) { minTD = td; nearestTank = tk; }
          }
          if (nearestTank) {
            const pToTankAng = Math.atan2(nearestTank.y - this.y, nearestTank.x - this.x);
            const hideX = Math.max(22, Math.min(W - 22, nearestTank.x + Math.cos(pToTankAng) * 42));
            const hideY = Math.max(66, Math.min(H - 26, nearestTank.y + Math.sin(pToTankAng) * 42));
            const hideDist = Math.hypot(hideX - z.x, hideY - z.y);
            if (hideDist > 6) {
              const ha = Math.atan2(hideY - z.y, hideX - z.x);
              z.x += Math.cos(ha) * zSpd;
              z.y += Math.sin(ha) * zSpd;
            }
          } else {
            if (dPlayer > 215) {
              z.x += Math.cos(directAng) * zSpd; z.y += Math.sin(directAng) * zSpd;
            } else if (dPlayer < 145) {
              z.x -= Math.cos(directAng) * zSpd * 0.88; z.y -= Math.sin(directAng) * zSpd * 0.88;
              z.x = Math.max(16, Math.min(W - 16, z.x)); z.y = Math.max(62, Math.min(H - 22, z.y));
            }
          }
          z.shootCd--;
          if (z.shootCd <= 0) z.prepTimer = CONFIG.zombies.spit.prepTimer;
        }
      }
    }
  },

  // 9. Физика толпы (Separation) и контакт с игроком
  updateCrowdPhysics() {
    const zLen = this.z.length;
    for (let i = 0; i < zLen; i++) {
      const z1 = this.z[i];
      if (!z1 || z1.hp <= 0) continue;
      for (let j = i + 1; j < zLen; j++) {
        const z2 = this.z[j];
        if (!z2 || z2.hp <= 0) continue;
        let sdx = z2.x - z1.x, sdy = z2.y - z1.y;
        let dist = Math.hypot(sdx, sdy);
        const minDist = z1.r + z2.r;
        if (dist < minDist) {
          if (dist < 0.01) { sdx = (Math.random() - 0.5) || 0.1; sdy = (Math.random() - 0.5) || 0.1; dist = Math.hypot(sdx, sdy); }
          const overlap = minDist - dist, nx = sdx / dist, ny = sdy / dist;
          let w1 = 0.5, w2 = 0.5;
          if (z1.type === 'tank' && z2.type !== 'tank') { w1 = 0.08; w2 = 0.92; }
          else if (z2.type === 'tank' && z1.type !== 'tank') { w1 = 0.92; w2 = 0.08; }
          z1.x -= nx * overlap * w1; z1.y -= ny * overlap * w1;
          z2.x += nx * overlap * w2; z2.y += ny * overlap * w2;
        }
      }
      if (z1.hp > 0 && !this.inv && !this.isGrabbed && this.buffHookah === 0 && Math.hypot(z1.x - this.x, z1.y - this.y) < z1.r + 10) {
        this.takeDamage(z1.dmg);
        if (this.hp <= 0) { over(this.k); return true; }
      }
    }
    return false;
  },

  // 10. Вражеские снаряды, кислотные лужи, бомбы, огонь, волны и шипы
  updateProjectilesAndHazards() {
    const bMult = this.bossDmgMult || 1;
    const overtimeLvl = Math.max(0, this.wave - 4);

    for (const b of this.bb) {
      if (b.curve) {
        const spd = Math.hypot(b.vx, b.vy);
        const curA = Math.atan2(b.vy, b.vx) + b.curve;
        b.vx = Math.cos(curA) * spd;
        b.vy = Math.sin(curA) * spd;
      }
      b.x += b.vx; b.y += b.vy;
      b.travel = (b.travel || 0) + Math.hypot(b.vx, b.vy);

      if (b.type === 'spit' && this.t % 2 === 0) {
        this.emitParticle({ x: b.x, y: b.y, vx: 0, vy: 0, r: 2.6, life: 10, col: 'rgba(46,230,177,0.55)', kind: 'glow', glow: 'mint' });
      } else if (b.type === 'slam' && this.t % 2 === 0) {
        this.emitParticle({ x: b.x + (Math.random() - 0.5) * 14, y: b.y + (Math.random() - 0.5) * 14, vx: 0, vy: 0, r: 3, life: 12, col: 'rgba(255,204,51,0.45)', kind: 'glow', glow: 'gold' });
      }

      if (!this.inv && !this.isGrabbed && this.buffHookah === 0 && Math.hypot(b.x - this.x, b.y - this.y) < b.r + 10) {
        if (b.type === 'spit') {
          this.slowTime = 75;
          this.addPopup(this.x, this.y - 18, 'КИСЛОТА -28% СКОР.', '#2ee6b1');
          this.puddles.push({ x: b.x, y: b.y, r: CONFIG.zombies.spit.puddleR, life: CONFIG.zombies.spit.puddleLife });
        } else if (b.type === 'slam') {
          this.slowTime = 55;
          const ka = b.ang || Math.atan2(b.vy, b.vx);
          this.x = Math.max(18, Math.min(W - 18, this.x + Math.cos(ka) * 28));
          this.y = Math.max(66, Math.min(H - 26, this.y + Math.sin(ka) * 28));
          this.addShake(6, Math.cos(ka), Math.sin(ka));
          this.addPopup(this.x, this.y - 18, 'ОГЛУШЕНИЕ ЩИТОМ!', '#ffcc33');
        }
        let pDmg = 10;
        if (b.type === 'kicker') pDmg = Math.round(12 * bMult);
        else if (b.type === 'puck') pDmg = Math.round(14 * bMult);
        else if (b.type === 'ak') pDmg = Math.round(10 * bMult);
        else if (b.type === 'slam') pDmg = 12 + overtimeLvl * 2;
        else pDmg = 10 + overtimeLvl * 2;

        this.takeDamage(pDmg);
        b.dead = true;
        if (this.hp <= 0) { over(this.k); return true; }
      }

      const maxT = b.maxTravel || 999;
      if (b.type === 'spit' && !b.dead && (b.travel >= maxT || b.x < 16 || b.x > W - 16 || b.y < 60 || b.y > H - 16)) {
        this.puddles.push({ x: b.x, y: b.y, r: CONFIG.zombies.spit.puddleR, life: CONFIG.zombies.spit.puddleLife });
        b.dead = true;
      } else if (b.type === 'slam' && b.travel >= maxT) {
        b.dead = true;
      }
    }
    this.bb = this.bb.filter(b => !b.dead && b.x > -25 && b.x < W + 25 && b.y > -25 && b.y < H + 25);

    let inAcid = false;
    for (const p of this.puddles) {
      p.life--;
      if (Math.hypot(p.x - this.x, p.y - this.y) < p.r + 6) {
        this.slowTime = 15;
        inAcid = true;
      }
    }
    if (inAcid && !this.isGrabbed && this.buffHookah === 0) {
      this.acidTick++;
      if (this.acidTick % 12 === 0) {
        const aDmg = Math.max(0.5, +(1 * (1 - this.resist)).toFixed(1));
        this.hp = Math.max(0, this.hp - aDmg);
        this.hurtFlash = 5;
        if (this.acidTick % 24 === 0) this.addPopup(this.x, this.y - 16, 'КИСЛОТА!', '#2ee6b1');
        if (this.hp <= 0) { over(this.k); return true; }
      }
    } else {
      this.acidTick = 0;
    }
    this.puddles = this.puddles.filter(p => p.life > 0);

    for (const cb of this.carpetBombs) {
      cb.timer--;
      if (cb.timer <= 0) {
        cb.done = true;
        this.addShake(5);
        this.addDecal(cb.x, cb.y, 'rgba(10,10,14,0.55)', 22);
        this.addRing(cb.x, cb.y, '#ff9f1c', 46, 12, 3);
        for (let p = 0; p < 8; p++) {
          const pa = Math.random() * Math.PI * 2;
          this.emitParticle({ x: cb.x, y: cb.y, vx: Math.cos(pa) * 2.6, vy: Math.sin(pa) * 2.6, r: 4.5, life: 22, col: '#ff9f1c', kind: 'glow', glow: 'ember', drag: 0.9 });
        }
        if (!this.inv && !this.isGrabbed && this.buffHookah === 0 && Math.hypot(this.x - cb.x, this.y - cb.y) < 26) {
          this.takeDamage(Math.round(12 * bMult));
          if (this.hp <= 0) { over(this.k); return true; }
        }
        this.fires.push({ x: cb.x, y: cb.y, r: 21, life: 175 });
      }
    }
    this.carpetBombs = this.carpetBombs.filter(cb => !cb.done);

    let inFire = false;
    for (const f of this.fires) {
      f.life--;
      if (Math.hypot(this.x - f.x, this.y - f.y) < f.r + 6) inFire = true;
    }
    if (inFire && !this.isGrabbed && this.buffHookah === 0) {
      this.fireTick++;
      if (this.fireTick % 15 === 0) {
        const fDmg = Math.max(1, Math.round(1.5 * bMult * (1 - this.resist)));
        this.hp = Math.max(0, this.hp - fDmg);
        this.hurtFlash = 7;
        this.addPopup(this.x, this.y - 16, `-${fDmg} ОГОНЬ`, '#ff9f1c');
        if (this.hp <= 0) { over(this.k); return true; }
      }
    } else {
      this.fireTick = 0;
    }
    this.fires = this.fires.filter(f => f.life > 0);

    for (const sw of this.shockwaves) {
      sw.r += sw.speed;
      if (sw.type === 'boss_quake' && !sw.hitPlayer && this.buffHookah === 0) {
        const d = Math.hypot(this.x - sw.x, this.y - sw.y);
        if (Math.abs(d - sw.r) < 10) {
          sw.hitPlayer = true;
          if (!this.inv) {
            this.takeDamage(Math.round(12 * bMult));
            const ka = Math.atan2(this.y - sw.y, this.x - sw.x);
            this.x = Math.max(18, Math.min(W - 18, this.x + Math.cos(ka) * 30));
            this.y = Math.max(66, Math.min(H - 26, this.y + Math.sin(ka) * 30));
            if (this.hp <= 0) { over(this.k); return true; }
          }
        }
      }
    }
    this.shockwaves = this.shockwaves.filter(sw => sw.r < sw.maxR);

    for (const sp of this.spikes) {
      sp.timer--;
      if (sp.phase === 'warn' && sp.timer <= 0) {
        sp.phase = 'active';
        sp.timer = 36;
        this.addShake(4.5);
        this.addRing(sp.x, sp.y, '#8c694a', 30, 10, 2.5);
        for (let p = 0; p < 6; p++) {
          const pa = Math.random() * Math.PI * 2;
          this.emitParticle({ x: sp.x, y: sp.y, vx: Math.cos(pa) * 2, vy: Math.sin(pa) * 2, r: 3, life: 18, col: '#8c694a', kind: 'smoke', drag: 0.92 });
        }
        if (this.buffHookah === 0 && !this.inv && !this.isGrabbed && Math.hypot(this.x - sp.x, this.y - sp.y) < sp.r + 7) {
          this.takeDamage(Math.round(18 * bMult));
          if (this.hp <= 0) { over(this.k); return true; }
        }
      }
    }
    this.spikes = this.spikes.filter(sp => !(sp.phase === 'active' && sp.timer <= 0));
    return false;
  }
});