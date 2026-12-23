/* ============================================================================
   МОДУЛЬ 8: СНАРЯДЫ, ВЕРХНИЙ HUD И АНИМЕ-КАТ-ИН БОНУСОВ (js/8-render-ui.js)
   ============================================================================ */

Object.assign(Game, {
  drawProjectiles() {
    const q = this.quality;
    // Пули Тамерлана (золотые) и осколки шрапнели (оранжевые): трассер-спрайт (ТЗ §5.3 / G4)
    for (const b of this.b) {
      if (q === 'low') {
        x.fillStyle = b.isShrapnel ? '#ff5722' : '#fff3b0';
        x.beginPath(); x.arc(b.x, b.y, b.isShrapnel ? 2.8 : 3.4, 0, 7); x.fill();
      } else {
        x.save();
        x.globalCompositeOperation = 'lighter';
        const ang = Math.atan2(-b.vy, -b.vx); // спрайт ориентирован вдоль +X, хвост назад
        const tr = b.isShrapnel ? GfxCache.tracer('#ffd9a0', 'rgba(255,87,34,0.6)', 16)
                                : GfxCache.tracer('#fff3b0', 'rgba(255,190,40,0.6)', 18);
        x.translate(b.x, b.y); x.rotate(ang);
        x.drawImage(tr, -tr.width / dpr + 2, -4, tr.width / dpr, 8);
        x.restore();
        x.fillStyle = b.isShrapnel ? '#ff5722' : '#fff3b0';
        x.strokeStyle = '#000'; x.lineWidth = 1;
        x.beginPath(); x.arc(b.x, b.y, b.isShrapnel ? 2.8 : 3.4, 0, 7); x.fill(); x.stroke();
      }
    }

    // Снаряды врагов и боссов
    for (const b of this.bb) {
      if (b.type === 'kicker') {
        x.fillStyle = '#ffffff'; x.strokeStyle = '#000'; x.lineWidth = 1.2;
        x.beginPath(); x.arc(b.x, b.y, b.r, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#141414'; x.beginPath(); x.arc(b.x, b.y, 1.8, 0, 7); x.fill();
      } else if (b.type === 'ak') {
        // Контрастные неоново-алые пули АК-47 Зомбислава с glow-ореолом (ТЗ §5.3)
        if (q !== 'low') {
          x.save();
          x.globalCompositeOperation = 'lighter';
          x.drawImage(GfxCache.glow('red'), b.x - 9, b.y - 9, 18, 18);
          x.restore();
        }
        x.save();
        x.strokeStyle = '#090712'; x.lineWidth = 6.2; x.lineCap = 'round';
        x.beginPath(); x.moveTo(b.x, b.y); x.lineTo(b.x - b.vx * 2.5, b.y - b.vy * 2.5); x.stroke();

        x.strokeStyle = 'rgba(255,23,68,0.95)'; x.lineWidth = 3.8; x.lineCap = 'round';
        x.beginPath(); x.moveTo(b.x, b.y); x.lineTo(b.x - b.vx * 2.5, b.y - b.vy * 2.5); x.stroke();

        x.fillStyle = '#ff1744'; x.strokeStyle = '#090712'; x.lineWidth = 1.5;
        x.beginPath(); x.arc(b.x, b.y, b.r, 0, 7); x.fill(); x.stroke();

        x.fillStyle = '#ffe4e9';
        x.beginPath(); x.arc(b.x, b.y, b.r * 0.45, 0, 7); x.fill();
        x.restore();
      } else if (b.type === 'puck') {
        x.fillStyle = '#111318'; x.strokeStyle = '#00e5ff'; x.lineWidth = 1.5;
        x.beginPath(); x.arc(b.x, b.y, b.r, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#4dc3ff'; x.beginPath(); x.arc(b.x - 1, b.y - 1, 1.8, 0, 7); x.fill();
      } else if (b.type === 'slam') {
        x.save();
        x.translate(b.x, b.y); x.rotate(b.ang || 0);
        x.strokeStyle = '#090712'; x.lineWidth = 5.5; x.lineCap = 'round';
        x.beginPath(); x.arc(-4, 0, 13, -0.85, 0.85); x.stroke();
        x.strokeStyle = '#ffcc33'; x.lineWidth = 3.2;
        x.beginPath(); x.arc(-4, 0, 13, -0.85, 0.85); x.stroke();
        x.restore();
      } else {
        x.fillStyle = '#2ee6b1'; x.strokeStyle = '#062e22'; x.lineWidth = 1.2;
        x.beginPath(); x.arc(b.x, b.y, b.r, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; x.beginPath(); x.arc(b.x - 1.5, b.y - 1.5, 1.5, 0, 7); x.fill();
      }
    }
  },

  drawHUD() {
    for (const p of this.popups) {
      x.save();
      x.globalAlpha = Math.min(1, p.life / 24);
      const age = p.maxLife - p.life;
      const sc = age < 6 ? (0.7 + age * 0.08) : 1;
      x.translate(p.x, p.y); x.scale(sc, sc);
      strokeLabel(p.text, 0, 0, p.col, '12px "Russo One",sans-serif');
      x.restore();
    }

    if (this.tiguan && this.tiguan.phase === 'warn') {
      x.save();
      x.fillStyle = '#0e0c1ae8'; rr(75, 152, 250, 48, 12); x.fill();
      x.strokeStyle = '#2ee6b1'; x.lineWidth = 2.5; rr(75, 152, 250, 48, 12); x.stroke();
      strokeLabel('БИ-БИП! TIGUAN R-LINE 🚗', W / 2, 176, '#2ee6b1', '16px "Russo One",sans-serif');
      x.restore();
    }

    if (this.banner && this.banner.timer > 0) {
      const elapsed = this.banner.maxTimer - this.banner.timer;
      let alpha = 1;
      if (elapsed < 18) alpha = elapsed / 18;
      else if (this.banner.timer < 18) alpha = this.banner.timer / 18;
      x.save(); x.globalAlpha = Math.max(0, Math.min(1, alpha));
      x.fillStyle = 'rgba(14,11,28,0.92)'; rr(24, 95, 352, 48, 13); x.fill();
      x.strokeStyle = '#ffcc33'; x.lineWidth = 2.5; rr(24, 95, 352, 48, 13); x.stroke();
      strokeLabel(this.banner.text, 200, 119, '#ffcc33', '15px "Russo One",sans-serif');
      x.restore();
    }

    // Виньетка и красная рамка урона вынесены в drawPostFx (кэшированные спрайты, ТЗ §4.1/§4.4)

    // Полоска HP
    const hpW = 124, hpH = 17, hpx = 12, hpy = 10;
    x.fillStyle = '#080614'; rr(hpx - 1.5, hpy - 1.5, hpW + 3, hpH + 3, 6.5); x.fill();
    x.fillStyle = '#231b3d'; rr(hpx, hpy, hpW, hpH, 5); x.fill();

    const trailRatio = Math.max(0, Math.min(1, this.displayHp / this.maxHp));
    x.fillStyle = 'rgba(255,255,255,0.65)';
    rr(hpx, hpy, hpW * trailRatio, hpH, 5); x.fill();

    const hpRatio = Math.max(0, Math.min(1, this.hp / this.maxHp));
    const hpCol = hpRatio > 0.5 ? '#2ee6b1' : (hpRatio > 0.25 ? '#ffcc33' : '#ff3860');
    x.fillStyle = hpCol;
    rr(hpx, hpy, hpW * hpRatio, hpH, 5); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.22)';
    rr(hpx + 2, hpy + 1.5, Math.max(0, hpW * hpRatio - 4), 5, 2.5); x.fill();

    strokeLabel(`HP: ${Math.round(this.hp)}/${this.maxHp}`, hpx + hpW / 2, hpy + hpH / 2 + 0.5, '#ffffff', '10px "Russo One",sans-serif');

    // Пульсация красным при низком HP — только на medium/high (ТЗ §6)
    if (this.quality !== 'low' && this.hp > 0 && hpRatio <= 0.25) {
      x.save();
      x.globalAlpha = 0.10 + 0.09 * Math.sin(this.t * 0.18);
      x.drawImage(GfxCache.hurtBorder(), 0, 0, W, H);
      x.restore();
    }

    // Баланс золота в верхнем HUD
    strokeLabel(`💰 ЗОЛОТО: ${this.gold}`, 144, 19, '#ffcc33', '11px "Russo One",sans-serif', 'left');

    // Строка уровня / Переработки / Босса
    const remZombies = Math.max(0, this.waveTotal - this.waveSpawned + this.z.length);
    let waveText = '';
    if (this.boss) {
      waveText = this.wave <= 4
        ? `БОСС: ${this.boss.name}`
        : `ПЕРЕРАБОТКА · УР. ${this.wave} · БОСС: ${this.boss.name}`;
    } else if (this.wave <= 4) {
      waveText = `УР. ${this.wave}/4 · ВРАГОВ: ${remZombies}`;
    } else {
      waveText = `ПЕРЕРАБОТКА · УР. ${this.wave} · ВРАГОВ: ${remZombies}`;
    }
    strokeLabel(waveText, 12, 38, this.wave >= 5 ? '#ff859d' : '#ffcc33', '11px "Russo One",sans-serif', 'left');

    let buffY = 64;
    if (this.buffCoffee > 0) {
      strokeLabel(`☕ ЭКСПРЕССО: ${(this.buffCoffee / 60).toFixed(1)}с`, 12, buffY, '#ffcc33', '11px "Russo One",sans-serif', 'left');
      buffY += 16;
    }
    if (this.buffHookah > 0) {
      strokeLabel(`💨 ДВОЙНОЕ ЯБЛОКО: ${(this.buffHookah / 60).toFixed(1)}с`, 12, buffY, '#4dc3ff', '11px "Russo One",sans-serif', 'left');
      buffY += 16;
    }
    if (this.slowTime > 0) {
      strokeLabel(`🧪 ЗАМЕДЛЕНИЕ: -28%`, 12, buffY, '#2ee6b1', '11px "Russo One",sans-serif', 'left');
    }

    strokeLabel(`🧟 ${this.k}`, W - 52, 25, '#ffffff', '18px "Russo One",sans-serif', 'right');
  },

  drawBonusSplashOverlay() {
    if (!this.bonusSplash || this.bonusSplash.timer <= 0) return;
    const S = this.bonusSplash;
    const elapsed = S.maxTimer - S.timer;
    let alpha = 1;
    if (elapsed < 6) alpha = elapsed / 6;
    else if (S.timer < 12) alpha = S.timer / 12;

    const slam = elapsed < 8 ? (1.35 - 0.35 * (elapsed / 8)) : 1.0;
    const isCoffee = (S.type === 'coffee');
    const mainCol = isCoffee ? '#ffcc33' : '#2ee6b1';
    const accentCol = isCoffee ? '#ff3860' : '#4dc3ff';

    x.save();
    x.globalAlpha = Math.max(0, Math.min(1, alpha));

    x.fillStyle = isCoffee ? 'rgba(18,10,4,0.72)' : 'rgba(6,16,24,0.74)';
    x.fillRect(0, 0, W, H);

    x.save();
    x.translate(W / 2, H / 2 - 20);
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2 + (elapsed * 0.015);
      const rIn = 95 + ((i * 37) % 45);
      const rOut = 380;
      x.fillStyle = (i % 2 === 0) ? mainCol + '44' : 'rgba(255,255,255,0.22)';
      x.beginPath();
      x.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
      x.lineTo(Math.cos(a - 0.032) * rOut, Math.sin(a - 0.032) * rOut);
      x.lineTo(Math.cos(a + 0.032) * rOut, Math.sin(a + 0.032) * rOut);
      x.closePath();
      x.fill();
    }
    x.restore();

    x.save();
    x.translate(W / 2, H / 2 - 18);
    x.rotate(-0.11);
    x.scale(slam, slam);

    x.fillStyle = '#05030a';
    x.fillRect(-230, -96, 460, 196);

    const panelGrad = x.createLinearGradient(-220, -90, 220, 90);
    if (isCoffee) {
      panelGrad.addColorStop(0, '#2b1206');
      panelGrad.addColorStop(0.5, '#4a1d08');
      panelGrad.addColorStop(1, '#1f0b04');
    } else {
      panelGrad.addColorStop(0, '#07222b');
      panelGrad.addColorStop(0.5, '#0e3b47');
      panelGrad.addColorStop(1, '#051821');
    }
    x.fillStyle = panelGrad;
    x.fillRect(-230, -102, 460, 196);

    x.strokeStyle = 'rgba(255,255,255,0.07)';
    x.lineWidth = 6;
    x.beginPath();
    for (let lx = -240; lx <= 240; lx += 26) {
      x.moveTo(lx, -102); x.lineTo(lx - 55, 94);
    }
    x.stroke();

    x.fillStyle = '#ffffff';
    x.fillRect(-230, -105, 460, 6);
    x.fillRect(-230, 90, 460, 6);
    x.fillStyle = mainCol;
    x.fillRect(-230, -99, 460, 5);
    x.fillRect(-230, 85, 460, 5);

    x.save();
    x.translate(0, -22);
    x.fillStyle = accentCol;
    x.beginPath();
    const spikes = 16;
    for (let s = 0; s < spikes * 2; s++) {
      const rad = (s % 2 === 0) ? 62 : 42;
      const sa = (s / (spikes * 2)) * Math.PI * 2 + elapsed * 0.03;
      const sx = Math.cos(sa) * rad, sy = Math.sin(sa) * rad * 0.78;
      if (s === 0) x.moveTo(sx, sy); else x.lineTo(sx, sy);
    }
    x.closePath();
    x.fill();
    x.lineWidth = 3; x.strokeStyle = '#05030a'; x.stroke();

    if (isCoffee) {
      x.fillStyle = '#e2e8f0';
      x.beginPath(); x.ellipse(0, 26, 38, 9, 0, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#05030a'; x.lineWidth = 2.5; x.stroke();

      x.strokeStyle = '#f8fafc'; x.lineWidth = 6;
      x.beginPath(); x.arc(24, 4, 11, -Math.PI * 0.45, Math.PI * 0.45); x.stroke();

      const cupGrad = x.createLinearGradient(-26, -16, 26, 24);
      cupGrad.addColorStop(0, '#ffffff'); cupGrad.addColorStop(1, '#cbd5e1');
      x.fillStyle = cupGrad;
      rr(-26, -16, 52, 40, 12); x.fill();
      x.strokeStyle = '#05030a'; x.lineWidth = 3; rr(-26, -16, 52, 40, 12); x.stroke();

      x.fillStyle = '#ffcc33'; x.fillRect(-24, -7, 48, 6);
      x.fillStyle = '#5c2f0e';
      x.beginPath(); x.ellipse(0, -15, 23, 6.5, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#d4924c';
      x.beginPath(); x.ellipse(0, -15, 16, 4, 0, 0, Math.PI * 2); x.fill();

      x.strokeStyle = '#fffbe0'; x.lineWidth = 3.8; x.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        const sx = i * 13;
        const wv = Math.sin(elapsed * 0.45 + i) * 4.5;
        x.beginPath();
        x.moveTo(sx, -24);
        x.quadraticCurveTo(sx + wv, -37, sx - wv, -50);
        x.stroke();
      }
    } else {
      for (let c = 0; c < 6; c++) {
        const ca = (c / 6) * Math.PI * 2 + elapsed * 0.05;
        x.fillStyle = 'rgba(220,250,255,0.35)';
        x.beginPath(); x.arc(Math.cos(ca) * 42, Math.sin(ca) * 24, 18, 0, 7); x.fill();
      }
      const flaskGrad = x.createLinearGradient(-22, 0, 22, 28);
      flaskGrad.addColorStop(0, '#2ee6b1'); flaskGrad.addColorStop(1, '#0f766e');
      x.fillStyle = flaskGrad;
      x.beginPath();
      x.moveTo(-10, -8); x.lineTo(10, -8);
      x.lineTo(24, 22); x.quadraticCurveTo(24, 30, 0, 30);
      x.quadraticCurveTo(-24, 30, -24, 22); x.closePath();
      x.fill();
      x.strokeStyle = '#05030a'; x.lineWidth = 3; x.stroke();

      x.fillStyle = '#ffcc33';
      x.fillRect(-4, -34, 8, 26);
      x.beginPath(); x.ellipse(0, -34, 16, 4, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#9a3412';
      x.beginPath(); x.moveTo(-9, -44); x.lineTo(9, -44); x.lineTo(5, -34); x.lineTo(-5, -34); x.closePath(); x.fill();
      x.fillStyle = '#ff3860';
      x.fillRect(-6, -49, 5, 5); x.fillRect(1, -49, 5, 5);

      x.strokeStyle = '#4dc3ff'; x.lineWidth = 4;
      x.beginPath(); x.moveTo(8, -16); x.quadraticCurveTo(36, -10, 28, 12); x.quadraticCurveTo(22, 26, 42, 4); x.stroke();

      x.fillStyle = '#ff2e55'; x.beginPath(); x.arc(-32, 14, 11, 0, 7); x.fill(); x.stroke();
      x.fillStyle = '#2ee6b1'; x.beginPath(); x.arc(32, 14, 11, 0, 7); x.fill(); x.stroke();
    }
    x.restore();

    const title = isCoffee ? 'ЭКСПРЕССО!' : 'ДВОЙНОЕ ЯБЛОКО!';
    const sub = isCoffee ? '⚡ СКОРОСТЬ +35% · ОГОНЬ +40% ⚡' : '💨 ДЫМОВАЯ ЗАВЕСА · ЩИТ 5 СЕК 💨';

    x.font = '30px "Russo One",sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#05030a';
    x.fillText(title, 4, 46);
    x.lineWidth = 6; x.strokeStyle = '#05030a';
    x.strokeText(title, 0, 42);
    x.fillStyle = mainCol;
    x.fillText(title, 0, 42);

    strokeLabel(sub, 0, 71, '#ffffff', '11.5px "Russo One",sans-serif');

    x.restore();
    x.restore();
  }
});