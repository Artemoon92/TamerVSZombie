/* ============================================================================
   МОДУЛЬ 7: ГРАФИКА ГЕРОЯ, ЗОМБИ И БОССОВ (js/7-render-actors.js)
   ============================================================================ */

function drawHead(cx, cy, r, rot = 0) {
  x.save(); x.translate(cx, cy); x.rotate(rot);

  x.fillStyle = '#94a3b8';
  x.strokeStyle = '#1e293b'; x.lineWidth = 1.4;
  x.beginPath(); x.ellipse(0, 2, r * 1.15, r * 0.85, 0, 0, Math.PI * 2); x.fill(); x.stroke();

  const skinGrad = x.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r * 1.1);
  skinGrad.addColorStop(0, '#f5c69c'); skinGrad.addColorStop(1, '#d49562');
  x.fillStyle = skinGrad;
  x.strokeStyle = '#451a03'; x.lineWidth = 1.2;
  rr(-r * 0.92, -r * 0.85, r * 1.84, r * 1.75, r * 0.55); x.fill(); x.stroke();

  x.fillStyle = '#090d16';
  rr(-r * 0.8, -r * 0.22, r * 0.72, r * 0.38, 2); x.fill();
  rr(r * 0.08, -r * 0.22, r * 0.72, r * 0.38, 2); x.fill();
  x.fillRect(-r * 0.1, -r * 0.14, r * 0.2, r * 0.1);
  x.fillStyle = 'rgba(255,255,255,0.45)';
  x.fillRect(-r * 0.68, -r * 0.16, r * 0.22, r * 0.1);
  x.fillRect(r * 0.2, -r * 0.16, r * 0.22, r * 0.1);

  x.fillStyle = '#ffffff';
  x.strokeStyle = '#7c2d12'; x.lineWidth = 1.1;
  rr(-r * 0.52, r * 0.24, r * 1.04, r * 0.32, 2.5); x.fill(); x.stroke();

  x.save();
  x.translate(0, -r * 0.55);
  x.fillStyle = 'rgba(0,0,0,0.28)';
  x.beginPath(); x.ellipse(0, r * 0.22, r * 1.38, r * 0.55, 0, 0, Math.PI * 2); x.fill();
  const brimGrad = x.createLinearGradient(-r * 1.4, 0, r * 1.4, 0);
  brimGrad.addColorStop(0, '#5c2808');
  brimGrad.addColorStop(0.5, '#9a4816');
  brimGrad.addColorStop(1, '#5c2808');
  x.fillStyle = brimGrad;
  x.strokeStyle = '#291002'; x.lineWidth = 1.5;
  x.beginPath(); x.ellipse(0, 0, r * 1.45, r * 0.62, 0, 0, Math.PI * 2); x.fill(); x.stroke();
  x.fillStyle = '#3b1704';
  x.beginPath(); x.ellipse(0, -r * 0.08, r * 0.86, r * 0.38, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#ffcc33';
  x.fillRect(-r * 0.22, r * 0.14, r * 0.44, r * 0.18);
  const crownGrad = x.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.1, 0, -r * 0.15, r * 0.9);
  crownGrad.addColorStop(0, '#b85d23'); crownGrad.addColorStop(1, '#78350f');
  x.fillStyle = crownGrad;
  x.beginPath(); x.ellipse(0, -r * 0.18, r * 0.82, r * 0.46, 0, 0, Math.PI * 2); x.fill(); x.stroke();
  x.strokeStyle = '#451a03'; x.lineWidth = 1.4;
  x.beginPath(); x.ellipse(0, -r * 0.22, r * 0.45, r * 0.14, 0, 0, Math.PI * 2); x.stroke();
  x.restore();

  x.restore();
}

function drawHero(cx, cy, s = 0.54, legsAng = 0, torsoAng = 0, moving = false, frame = 0, recoil = 0, muzzle = 0) {
  drawShadow(cx, cy + 11, 15, 6.5, 0.45);
  x.save(); x.translate(cx, cy); x.scale(s, s);

  x.save(); x.rotate(legsAng);
  const lAnim = moving ? Math.sin(frame * 0.35) * 10 : 0;
  x.fillStyle = '#1e3a5f'; rr(-14, -9 + lAnim, 10, 22, 3); x.fill();
  x.fillStyle = '#5c2808'; rr(-14, 8 + lAnim, 10, 6, 2); x.fill();
  x.fillStyle = '#1e3a5f'; rr(4, -9 - lAnim, 10, 22, 3); x.fill();
  x.fillStyle = '#5c2808'; rr(4, 8 - lAnim, 10, 6, 2); x.fill();
  x.restore();

  x.save(); x.rotate(torsoAng);
  x.fillStyle = '#94a3b8'; x.strokeStyle = '#1e293b'; x.lineWidth = 1.6;
  rr(-22, -13, 8, 19, 4); x.fill(); x.stroke();
  rr(14, -16 + recoil, 8, 20, 4); x.fill(); x.stroke();

  const vestGrad = x.createLinearGradient(-18, -18, 18, 16);
  vestGrad.addColorStop(0, '#1e293b'); vestGrad.addColorStop(1, '#0f172a');
  x.fillStyle = vestGrad;
  x.strokeStyle = '#090d16'; x.lineWidth = 2;
  rr(-18, -17, 36, 32, 9); x.fill(); x.stroke();

  x.strokeStyle = '#334155'; x.lineWidth = 1.4;
  x.beginPath(); x.moveTo(-16, -6); x.lineTo(16, -6); x.moveTo(-16, 4); x.lineTo(16, 4); x.stroke();
  x.strokeStyle = '#e2e8f0'; x.lineWidth = 1.6;
  x.beginPath(); x.moveTo(-4, -12); x.lineTo(-4, -2); x.moveTo(4, -12); x.lineTo(4, -2); x.stroke();

  x.fillStyle = '#e8b282'; x.strokeStyle = '#451a03'; x.lineWidth = 1.2;
  x.beginPath(); x.arc(-18, -12, 4.8, 0, 7); x.fill(); x.stroke();
  x.beginPath(); x.arc(18, -17 + recoil, 4.8, 0, 7); x.fill(); x.stroke();

  const gunY = -30 + recoil * 1.5;
  x.fillStyle = '#262b38'; rr(13, gunY, 7, 23, 2); x.fill();
  x.fillStyle = '#4f586e'; x.fillRect(14, gunY + 2, 5, 12);
  x.fillStyle = '#ffcc33'; x.fillRect(15, gunY - 2, 3, 3);

  if (muzzle > 0) {
    x.save();
    x.globalCompositeOperation = 'lighter';
    x.translate(16.5, gunY - 4);
    const flScale = 0.8 + Math.random() * 0.5;
    x.scale(flScale, flScale);
    x.fillStyle = 'rgba(255,140,20,0.75)';
    x.beginPath(); x.moveTo(0, 2); x.lineTo(-9, -14); x.lineTo(0, -24); x.lineTo(9, -14); x.closePath(); x.fill();
    x.fillStyle = '#fffbe0';
    x.beginPath(); x.arc(0, -7, 5, 0, 7); x.fill();
    x.restore();
  }
  x.restore();

  const headBob = moving ? Math.sin(frame * 0.7) * 1.2 : 0;
  drawHead(0, (-6 + headBob) * s, 23 * s, torsoAng);
  x.restore();

  strokeLabel('ТАМЕРЛАН', cx, cy - 25, '#ffcc33', '9.5px "Russo One",sans-serif');
}

Object.assign(Game, {
  // Наземные телеграфы рывков Некича и Ледяного вихря Тёмика
  drawNekichTelegraphs() {
    if (!this.boss) return;
    const B = this.boss;

    if (B.type === 'nekich') {
      if (B.state === 'quake_air') {
        const tx = B.tx, ty = B.ty;
        const locked = (B.timer <= 32);
        x.save();
        x.fillStyle = locked ? 'rgba(255,0,68,0.45)' : 'rgba(0,0,0,0.58)';
        x.beginPath(); x.arc(tx, ty, 24, 0, 7); x.fill();
        x.strokeStyle = '#090712'; x.lineWidth = 4.5;
        if (!locked) x.setLineDash([5, 4]);
        x.beginPath(); x.arc(tx, ty, 26, 0, 7); x.stroke();
        x.strokeStyle = locked ? '#ffffff' : '#ff0044';
        x.lineWidth = 2.2;
        x.beginPath(); x.arc(tx, ty, 26, 0, 7); x.stroke();
        x.restore();
      } else if (B.state === 'pinball_prep') {
        const locked = (B.timer <= 18);
        const ex = B.x + Math.cos(B.targetAng) * 215;
        const ey = B.y + Math.sin(B.targetAng) * 215;
        x.save();
        x.strokeStyle = locked ? 'rgba(255,0,68,0.38)' : 'rgba(15,10,25,0.28)';
        x.lineWidth = 38; x.lineCap = 'round';
        x.beginPath(); x.moveTo(B.x, B.y); x.lineTo(ex, ey); x.stroke();

        x.strokeStyle = '#090712';
        x.lineWidth = 7;
        if (!locked) x.setLineDash([8, 6]);
        x.beginPath(); x.moveTo(B.x, B.y); x.lineTo(ex, ey); x.stroke();

        x.strokeStyle = locked ? '#00e5ff' : '#ff0044';
        x.lineWidth = 3.5;
        x.beginPath(); x.moveTo(B.x, B.y); x.lineTo(ex, ey); x.stroke();
        x.setLineDash([]);

        const mx = B.x + Math.cos(B.targetAng) * 110;
        const my = B.y + Math.sin(B.targetAng) * 110;
        x.translate(mx, my); x.rotate(B.targetAng);
        x.fillStyle = locked ? '#00e5ff' : '#ff0044';
        x.strokeStyle = '#090712'; x.lineWidth = 2.5;
        x.beginPath(); x.moveTo(10, 0); x.lineTo(-8, -9); x.lineTo(-4, 0); x.lineTo(-8, 9); x.closePath();
        x.fill(); x.stroke();
        x.restore();
      } else if (B.state === 'pinball_dash' && B.bouncePause === 0 && B.bounces > 0) {
        let tMin = 999;
        if (B.vx > 0.01) tMin = Math.min(tMin, (W - B.r - 10 - B.x) / B.vx);
        else if (B.vx < -0.01) tMin = Math.min(tMin, (B.r + 10 - B.x) / B.vx);
        if (B.vy > 0.01) tMin = Math.min(tMin, (H - B.r - 18 - B.y) / B.vy);
        else if (B.vy < -0.01) tMin = Math.min(tMin, (B.r + 56 - B.y) / B.vy);
        if (tMin > 0 && tMin < 24) {
          const wx = B.x + B.vx * tMin, wy = B.y + B.vy * tMin;
          const nextA = Math.atan2(this.y - wy, this.x - wx);
          const nx = wx + Math.cos(nextA) * 145, ny = wy + Math.sin(nextA) * 145;
          x.save();
          x.strokeStyle = 'rgba(255,0,68,0.22)'; x.lineWidth = 28; x.lineCap = 'round';
          x.beginPath(); x.moveTo(wx, wy); x.lineTo(nx, ny); x.stroke();
          x.strokeStyle = '#090712'; x.lineWidth = 6; x.setLineDash([7, 5]);
          x.beginPath(); x.moveTo(wx, wy); x.lineTo(nx, ny); x.stroke();
          x.strokeStyle = '#ff0044'; x.lineWidth = 3;
          x.beginPath(); x.moveTo(wx, wy); x.lineTo(nx, ny); x.stroke();
          x.restore();
        }
      }
    } else if (B.type === 'tyomik') {
      // Наглядный ледяной коридор-стрелка перед рывком вихря Тёмика и во время паузы у борта
      if (B.state === 'tornado_prep' || (B.state === 'tornado_spin' && B.bouncePause > 0)) {
        const locked = B.state === 'tornado_prep' ? (B.timer <= 16) : (B.bouncePause <= 5);
        const ex = B.x + Math.cos(B.targetAng) * 215;
        const ey = B.y + Math.sin(B.targetAng) * 215;
        x.save();
        x.strokeStyle = locked ? 'rgba(0,229,255,0.38)' : 'rgba(77,195,255,0.22)';
        x.lineWidth = 34; x.lineCap = 'round';
        x.beginPath(); x.moveTo(B.x, B.y); x.lineTo(ex, ey); x.stroke();

        x.strokeStyle = '#090712';
        x.lineWidth = 6.5;
        if (!locked) x.setLineDash([8, 6]);
        x.beginPath(); x.moveTo(B.x, B.y); x.lineTo(ex, ey); x.stroke();

        x.strokeStyle = locked ? '#ffffff' : '#00e5ff';
        x.lineWidth = 3.2;
        x.beginPath(); x.moveTo(B.x, B.y); x.lineTo(ex, ey); x.stroke();
        x.setLineDash([]);

        const mx = B.x + Math.cos(B.targetAng) * 105;
        const my = B.y + Math.sin(B.targetAng) * 105;
        x.translate(mx, my); x.rotate(B.targetAng);
        x.fillStyle = locked ? '#ffffff' : '#00e5ff';
        x.strokeStyle = '#090712'; x.lineWidth = 2.5;
        x.beginPath(); x.moveTo(10, 0); x.lineTo(-8, -9); x.lineTo(-4, 0); x.lineTo(-8, 9); x.closePath();
        x.fill(); x.stroke();
        x.restore();
      } else if (B.state === 'tornado_spin' && B.bouncePause === 0 && B.bounces > 0) {
        // Предсказание следующего ледяного отскока от борта
        let tMin = 999;
        if (B.vx > 0.01) tMin = Math.min(tMin, (W - B.r - 12 - B.x) / B.vx);
        else if (B.vx < -0.01) tMin = Math.min(tMin, (B.r + 12 - B.x) / B.vx);
        if (B.vy > 0.01) tMin = Math.min(tMin, (H - B.r - 20 - B.y) / B.vy);
        else if (B.vy < -0.01) tMin = Math.min(tMin, (B.r + 58 - B.y) / B.vy);
        if (tMin > 0 && tMin < 24) {
          const wx = B.x + B.vx * tMin, wy = B.y + B.vy * tMin;
          const nextA = Math.atan2(this.y - wy, this.x - wx);
          const nx = wx + Math.cos(nextA) * 145, ny = wy + Math.sin(nextA) * 145;
          x.save();
          x.strokeStyle = 'rgba(0,229,255,0.22)'; x.lineWidth = 26; x.lineCap = 'round';
          x.beginPath(); x.moveTo(wx, wy); x.lineTo(nx, ny); x.stroke();
          x.strokeStyle = '#090712'; x.lineWidth = 5.5; x.setLineDash([7, 5]);
          x.beginPath(); x.moveTo(wx, wy); x.lineTo(nx, ny); x.stroke();
          x.strokeStyle = '#00e5ff'; x.lineWidth = 2.8;
          x.beginPath(); x.moveTo(wx, wy); x.lineTo(nx, ny); x.stroke();
          x.restore();
        }
      }
    }
  },

  drawZombie(z) {
    const walk = Math.sin(this.t * 0.28 + z.uid * 1.7);
    const bob = Math.abs(walk) * 1.6;
    const armSwing = walk * 2.8;
    drawShadow(z.x, z.y + z.r * 0.85, z.r * 0.95, z.r * 0.48, 0.4);

    if (z.type === 'spit' && z.prepTimer > 0) {
      const locked = (z.prepTimer <= 10);
      x.save();
      x.strokeStyle = locked ? '#ffffff' : 'rgba(46,230,177,0.6)';
      x.lineWidth = locked ? 2 : 1.5;
      if (!locked) x.setLineDash([4, 4]);
      x.beginPath(); x.moveTo(z.x, z.y); x.lineTo(z.aimX, z.aimY); x.stroke();
      x.beginPath(); x.arc(z.aimX, z.aimY, 6, 0, 7); x.stroke();
      x.restore();
    }

    if (z.type === 'tank' && z.tacklePrep > 0) {
      const locked = (z.tacklePrep <= 8);
      x.save();
      x.strokeStyle = '#090712'; x.lineWidth = 5;
      if (!locked) x.setLineDash([6, 4]);
      x.beginPath(); x.moveTo(z.x, z.y);
      x.lineTo(z.x + Math.cos(z.tackleAng) * 115, z.y + Math.sin(z.tackleAng) * 115);
      x.stroke();
      x.strokeStyle = locked ? '#ffffff' : '#ff3860';
      x.lineWidth = 2.5;
      x.beginPath(); x.moveTo(z.x, z.y);
      x.lineTo(z.x + Math.cos(z.tackleAng) * 115, z.y + Math.sin(z.tackleAng) * 115);
      x.stroke();
      x.restore();
    }

    x.save();
    x.translate(z.x, z.y - bob);
    x.strokeStyle = '#0a0f08'; x.lineWidth = 1.4;

    if (z.type === 'run') {
      x.fillStyle = '#688060';
      rr(-10.5, -1 + armSwing, 4.5, 11, 2); x.fill(); x.stroke();
      rr(6, -1 - armSwing, 4.5, 11, 2); x.fill(); x.stroke();
      x.fillStyle = '#b91c1c';
      x.fillRect(-10.5, 7 + armSwing, 4.5, 3);
      x.fillRect(6, 7 - armSwing, 4.5, 3);

      x.fillStyle = '#5c2323'; rr(-7, -2, 14, 14, 4); x.fill(); x.stroke();
      x.fillStyle = '#688060'; x.fillRect(-3, 2, 5, 4);
      x.fillStyle = '#78946e'; x.beginPath(); x.arc(0, -7, 6.8, 0, 7); x.fill(); x.stroke();
      x.fillStyle = '#991b1b'; x.fillRect(-3, -4.2, 6, 2.2);
      x.fillStyle = '#ff1e42'; x.fillRect(-3.5, -8.2, 2.3, 2.3); x.fillRect(1.2, -8.2, 2.3, 2.3);

    } else if (z.type === 'tank') {
      const tGrad = x.createRadialGradient(-3, -3, 2, 0, 0, 18);
      tGrad.addColorStop(0, '#537a47'); tGrad.addColorStop(1, '#294022');
      x.fillStyle = tGrad; x.beginPath(); x.arc(0, 0, 17, 0, 7); x.fill(); x.stroke();
      x.fillStyle = '#27272a'; rr(-14, 2, 28, 10, 4); x.fill();
      x.fillStyle = '#7f1d1d'; x.beginPath(); x.arc(-8, -4, 4, 0, 7); x.fill();
      x.fillStyle = '#5c874f'; x.beginPath(); x.arc(0, -3, 11.5, 0, 7); x.fill(); x.stroke();
      x.strokeStyle = '#3f1d1d'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(-5, -10); x.lineTo(4, -4); x.stroke();
      x.fillStyle = '#ff3860'; x.fillRect(-6, -5, 4.2, 4.2); x.fillRect(1.8, -5, 4.2, 4.2);
      x.fillStyle = '#ffffff'; x.fillRect(-4.5, -4.5, 1.5, 1.5); x.fillRect(3.3, -4.5, 1.5, 1.5);

      const shieldGlow = (z.tacklePrep > 0 || z.tackleTimer > 0);
      x.fillStyle = shieldGlow ? '#ffcc33' : '#334155';
      x.strokeStyle = shieldGlow ? '#ffffff' : '#94a3b8'; x.lineWidth = 1.6;
      rr(-14, 7, 28, 7, 2.5); x.fill(); x.stroke();
      x.fillStyle = '#eab308';
      x.fillRect(-10, 8.5, 5, 4); x.fillRect(-2, 8.5, 5, 4); x.fillRect(6, 8.5, 5, 4);

      if (z.hp < z.maxHp) {
        x.fillStyle = '#000b'; x.fillRect(-13, -22, 26, 3.5);
        x.fillStyle = '#ff3860'; x.fillRect(-12.5, -21.5, 25 * (z.hp / z.maxHp), 2.5);
      }

    } else if (z.type === 'spit') {
      if (z.prepTimer > 0) x.translate((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3);
      x.fillStyle = '#457a58';
      rr(-12, 0 + armSwing, 4.5, 11, 2); x.fill(); x.stroke();
      rr(7.5, 0 - armSwing, 4.5, 11, 2); x.fill(); x.stroke();

      x.fillStyle = '#23382e'; rr(-8.5, -2, 17, 16, 4); x.fill(); x.stroke();
      x.fillStyle = '#2ee6b1';
      x.beginPath(); x.arc(-5, 4, 2.4, 0, 7); x.arc(5, 6, 2.2, 0, 7); x.fill();

      x.fillStyle = '#457a58'; x.beginPath(); x.arc(0, -7.5, 8, 0, 7); x.fill(); x.stroke();
      const sacR = z.prepTimer > 0 ? (5.8 + Math.sin(this.t * 0.65) * 2.2) : 4.0;
      x.fillStyle = z.prepTimer > 0 ? '#8cffdf' : '#2ee6b1';
      x.beginPath(); x.arc(0, -3, sacR, 0, 7); x.fill();
      x.fillStyle = '#ff2442'; x.fillRect(-3.5, -10, 2.2, 2.2); x.fillRect(1.3, -10, 2.2, 2.2);

    } else {
      x.fillStyle = '#587d44';
      rr(-12, 0 + armSwing, 4.5, 11, 2); x.fill(); x.stroke();
      rr(7.5, 0 - armSwing, 4.5, 11, 2); x.fill(); x.stroke();

      x.fillStyle = '#4a3f35'; rr(-8.5, -2, 17, 16, 4); x.fill(); x.stroke();
      x.fillStyle = '#7f1d1d'; x.beginPath(); x.arc(3, 5, 4.5, 0, 7); x.fill();
      x.fillStyle = '#d6d3d1'; x.fillRect(1, 3, 4, 1.2); x.fillRect(1, 5.5, 4, 1.2);

      const zGrad = x.createRadialGradient(-2, -9, 1, 0, -7.5, 8.5);
      zGrad.addColorStop(0, '#7aa858'); zGrad.addColorStop(1, '#476632');
      x.fillStyle = zGrad; x.beginPath(); x.arc(0, -7.5, 7.8, 0, 7); x.fill(); x.stroke();
      x.fillStyle = '#ff2442'; x.fillRect(-3.5, -9.5, 2.3, 2.3); x.fillRect(1.2, -9.5, 2.3, 2.3);
    }

    if (z.hitFlash > 0) {
      x.fillStyle = 'rgba(255,255,255,0.78)';
      x.beginPath(); x.arc(0, -2, z.r + 2, 0, 7); x.fill();
    }
    x.restore();
  },

  drawBoss(B) {
    if (B.type === 'nekich' && B.state === 'quake_air') return;
    if (B.type === 'colossus' && B.state === 'stealth_vanish') return;

    drawShadow(B.x, B.y + B.r * 0.85, B.r * 1.15, B.r * 0.55, 0.48);
    x.save(); x.translate(B.x, B.y);
    const lAnim = Math.sin(this.t * 0.25) * 3;

    if (B.type === 'nekich') {
      if (B.state === 'pinball_dash' && B.bouncePause > 0) {
        x.save();
        const ex = Math.cos(B.targetAng) * 155, ey = Math.sin(B.targetAng) * 155;
        x.strokeStyle = 'rgba(255,0,68,0.25)'; x.lineWidth = 32; x.lineCap = 'round';
        x.beginPath(); x.moveTo(0, 0); x.lineTo(ex, ey); x.stroke();
        x.strokeStyle = '#090712'; x.lineWidth = 6.5; x.setLineDash([8, 5]);
        x.beginPath(); x.moveTo(0, 0); x.lineTo(ex, ey); x.stroke();
        x.strokeStyle = '#ff0044'; x.lineWidth = 3.2;
        x.beginPath(); x.moveTo(0, 0); x.lineTo(ex, ey); x.stroke();
        x.restore();
      }
      x.strokeStyle = '#090d16'; x.lineWidth = 2;
      const bodyGrad = x.createLinearGradient(-18, -6, 18, 16);
      bodyGrad.addColorStop(0, '#475569'); bodyGrad.addColorStop(1, '#1e293b');
      x.fillStyle = bodyGrad;
      rr(-18, -6, 36, 24, 11); x.fill(); x.stroke();
      x.fillStyle = '#991b1b';
      x.beginPath(); x.moveTo(-6, -6); x.lineTo(6, -6); x.lineTo(8, 16); x.lineTo(-8, 16); x.closePath(); x.fill();
      x.fillStyle = '#0f172a'; x.fillRect(-16, 11, 32, 4);
      x.fillStyle = '#ffcc33'; x.fillRect(-4, 10.5, 8, 5);

      x.fillStyle = '#334155';
      x.beginPath(); x.arc(-17, 1 + lAnim * 0.4, 6.5, 0, 7); x.fill(); x.stroke();
      x.beginPath(); x.arc(17, 1 - lAnim * 0.4, 6.5, 0, 7); x.fill(); x.stroke();
      x.fillStyle = '#eab893';
      x.beginPath(); x.arc(-18, 7 + lAnim * 0.6, 4.8, 0, 7); x.fill(); x.stroke();
      x.beginPath(); x.arc(18, 7 - lAnim * 0.6, 4.8, 0, 7); x.fill(); x.stroke();

      x.fillStyle = '#f0c49e';
      x.beginPath(); x.arc(0, -9, 11.5, 0, 7); x.fill(); x.stroke();

      const beardGrad = x.createRadialGradient(0, -2, 2, 0, 2, 14);
      beardGrad.addColorStop(0, '#ea580c'); beardGrad.addColorStop(1, '#9a3412');
      x.fillStyle = beardGrad;
      x.strokeStyle = '#431407'; x.lineWidth = 1.6;
      x.beginPath();
      x.moveTo(-11.5, -8);
      x.quadraticCurveTo(-13, 5, 0, 8);
      x.quadraticCurveTo(13, 5, 11.5, -8);
      x.quadraticCurveTo(6, -4, 0, -4);
      x.quadraticCurveTo(-6, -4, -11.5, -8);
      x.closePath();
      x.fill(); x.stroke();
      x.fillStyle = '#f97316';
      x.beginPath();
      x.ellipse(-4, -5.5, 4.5, 2.2, -0.18, 0, Math.PI * 2);
      x.ellipse(4, -5.5, 4.5, 2.2, 0.18, 0, Math.PI * 2);
      x.fill(); x.stroke();

      x.fillStyle = '#ffcc33';
      x.beginPath(); x.moveTo(-7, -11.5); x.lineTo(-1.5, -10); x.lineTo(-6.5, -8.8); x.closePath(); x.fill();
      x.beginPath(); x.moveTo(7, -11.5); x.lineTo(1.5, -10); x.lineTo(6.5, -8.8); x.closePath(); x.fill();

      const hairGrad = x.createLinearGradient(0, -23, 0, -12);
      hairGrad.addColorStop(0, '#fef08a'); hairGrad.addColorStop(1, '#eab308');
      x.fillStyle = hairGrad;
      x.strokeStyle = '#713f12'; x.lineWidth = 1.6;
      x.beginPath();
      x.moveTo(-12, -11);
      x.lineTo(-14, -15); x.lineTo(-10, -15);
      x.lineTo(-11, -20); x.lineTo(-6, -18);
      x.lineTo(-4, -22); x.lineTo(0, -19);
      x.lineTo(4, -22); x.lineTo(7, -18);
      x.lineTo(12, -20); x.lineTo(10, -15);
      x.lineTo(14, -14); x.lineTo(12, -10);
      x.quadraticCurveTo(6, -14, 0, -13);
      x.quadraticCurveTo(-6, -14, -12, -11);
      x.closePath();
      x.fill(); x.stroke();
      x.strokeStyle = '#a16207'; x.lineWidth = 1;
      x.beginPath();
      x.moveTo(-6, -18); x.lineTo(-4, -14);
      x.moveTo(0, -19); x.lineTo(0, -14);
      x.moveTo(6, -18); x.lineTo(4, -14);
      x.stroke();

    } else if (B.type === 'colossus') {
      if (B.state === 'tagil_dashes' || B.state === 'tagil_cry') {
        x.save();
        x.globalCompositeOperation = 'lighter';
        x.fillStyle = 'rgba(255,24,68,0.35)';
        x.beginPath(); x.arc(0, 0, 25 + Math.sin(this.t * 0.5) * 3, 0, 7); x.fill();
        x.restore();
      }
      x.lineWidth = 2; x.strokeStyle = '#090d16';

      x.fillStyle = '#172554';
      rr(-20, -5 + lAnim * 0.4, 8, 18, 4); x.fill(); x.stroke();
      rr(12, -5 - lAnim * 0.4, 8, 18, 4); x.fill(); x.stroke();
      x.fillStyle = '#ffffff';
      for (let s = 0; s < 3; s++) {
        x.fillRect(-19.5, -2 + s * 3.2 + lAnim * 0.4, 6.5, 1.6);
        x.fillRect(13, -2 + s * 3.2 - lAnim * 0.4, 6.5, 1.6);
      }
      x.fillStyle = '#e2b28f';
      x.beginPath(); x.arc(-16, 13 + lAnim * 0.4, 4.8, 0, 7); x.fill(); x.stroke();
      x.beginPath(); x.arc(16, 13 - lAnim * 0.4, 4.8, 0, 7); x.fill(); x.stroke();

      const chestGrad = x.createLinearGradient(-15, -7, 15, 17);
      chestGrad.addColorStop(0, '#1e3a8a'); chestGrad.addColorStop(1, '#0f172a');
      x.fillStyle = chestGrad;
      rr(-15, -7, 30, 24, 7); x.fill(); x.stroke();

      x.strokeStyle = '#3b82f644'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(-11, 2); x.lineTo(-2, 2); x.moveTo(2, 2); x.lineTo(11, 2); x.stroke();
      x.strokeStyle = '#cbd5e1'; x.lineWidth = 1.4;
      x.beginPath(); x.moveTo(0, -7); x.lineTo(0, 17); x.stroke();
      x.strokeStyle = '#ef4444'; x.lineWidth = 1.6;
      x.beginPath(); x.moveTo(-5, -6); x.lineTo(0, 5); x.lineTo(5, -6); x.stroke();
      x.fillStyle = '#e2e8f0'; x.beginPath(); x.arc(0, 6.5, 2.6, 0, 7); x.fill();

      x.fillStyle = '#d49b72'; x.fillRect(-6, -9, 12, 5);
      const headGrad = x.createRadialGradient(-3, -14, 1.5, 0, -11, 11);
      headGrad.addColorStop(0, '#f5cba7'); headGrad.addColorStop(0.6, '#e0ac7e'); headGrad.addColorStop(1, '#b87d52');
      x.fillStyle = headGrad;
      x.strokeStyle = '#090d16'; x.lineWidth = 1.8;
      x.beginPath(); x.arc(0, -11.5, 10, 0, 7); x.fill(); x.stroke();
      x.fillStyle = 'rgba(255,255,255,0.55)';
      x.beginPath(); x.ellipse(-3.5, -16, 3.5, 1.8, -0.35, 0, Math.PI * 2); x.fill();

      x.strokeStyle = '#451a03'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(-7, -12.5); x.lineTo(-1.5, -11); x.moveTo(7, -12.5); x.lineTo(1.5, -11); x.stroke();
      x.fillStyle = '#ff1744'; x.fillRect(-5.8, -11, 4, 3); x.fillRect(1.8, -11, 4, 3);

      if (B.state === 'stealth_ambush' || B.slashFx > 0) {
        x.save();
        x.shadowColor = '#00e5ff'; x.shadowBlur = 8;
        x.strokeStyle = '#00e5ff'; x.lineWidth = 3.8;
        x.beginPath(); x.moveTo(14, 8); x.lineTo(28, -14); x.stroke();
        x.restore();
      }

    } else if (B.type === 'zomboslav') {
      x.fillStyle = '#1e293b';
      rr(-9, 12 + lAnim, 7, 11, 2); x.fill();
      rr(2, 12 - lAnim, 7, 11, 2); x.fill();

      x.strokeStyle = '#0d0f14'; x.lineWidth = 1.8;
      x.fillStyle = '#f8fafc'; rr(-11, -3, 22, 18, 5); x.fill(); x.stroke();
      x.fillStyle = '#06b6d4';
      x.beginPath(); x.moveTo(-10, -1); x.lineTo(0, 6); x.lineTo(10, -1); x.lineTo(10, 4); x.lineTo(0, 11); x.lineTo(-10, 4); x.closePath(); x.fill();
      x.fillStyle = '#ec4899';
      x.beginPath(); x.moveTo(-10, -3); x.lineTo(0, 3); x.lineTo(10, -3); x.closePath(); x.fill();

      x.fillStyle = '#b88a68'; x.beginPath(); x.arc(0, -9, 9.2, 0, 7); x.fill(); x.stroke();
      x.fillStyle = '#ff2442'; x.fillRect(-4.5, -10, 2.8, 2.8); x.fillRect(1.7, -10, 2.8, 2.8);

      x.fillStyle = '#29180d'; x.strokeStyle = '#140b05'; x.lineWidth = 1.1;
      const curls = [
        [-8, -12, 4.2], [-6, -16, 4.6], [-2, -18, 5.0], [3, -18, 5.0],
        [7, -16, 4.6], [8, -12, 4.2], [0, -15, 4.8], [-4, -14, 4.2], [4, -14, 4.2]
      ];
      for (const c of curls) {
        x.beginPath(); x.arc(c[0], c[1], c[2], 0, 7); x.fill(); x.stroke();
      }

      const gunRot = (B.state === 'ak_ult') ? (B.akAngle) : Math.atan2(this.y - B.y, this.x - B.x);
      x.save();
      x.rotate(gunRot);
      x.fillStyle = '#8c4a20'; x.fillRect(-4, 3, 8, 4);
      x.fillStyle = '#1e2430'; x.fillRect(4, 2.5, 16, 4);
      x.fillStyle = '#0f131a'; x.fillRect(19, 3.5, 8, 2);
      x.fillStyle = '#b85d19';
      x.beginPath(); x.moveTo(10, 6.5); x.lineTo(15, 12); x.lineTo(18, 10.5); x.lineTo(14, 6.5); x.closePath(); x.fill();
      if (B.state === 'ak_ult' && (this.t % 4 < 2)) {
        // Неоново-алая вспышка выстрела под цвет пуль АК-47
        x.fillStyle = '#ff1744'; x.beginPath(); x.arc(29, 4.5, 6.0, 0, 7); x.fill();
        x.fillStyle = '#ffffff'; x.beginPath(); x.arc(28, 4.5, 2.5, 0, 7); x.fill();
      }
      x.restore();

    } else if (B.type === 'tyomik') {
      if (B.state === 'burrowed') {
        x.fillStyle = '#4a3b2c'; x.beginPath(); x.arc(0, 0, 15 + Math.sin(this.t * 0.5) * 2.5, 0, 7); x.fill();
        x.fillStyle = '#6e5641'; x.beginPath(); x.arc(0, 0, 9.5, 0, 7); x.fill();
      } else {
        if (B.state === 'grab_prep') {
          const locked = (B.grabTimer <= 8);
          const ex = Math.cos(B.grabAng) * 190, ey = Math.sin(B.grabAng) * 190;
          x.save();
          x.strokeStyle = locked ? 'rgba(255,56,96,0.34)' : 'rgba(255,204,51,0.22)';
          x.lineWidth = 26; x.lineCap = 'round';
          x.beginPath(); x.moveTo(0, 0); x.lineTo(ex, ey); x.stroke();
          x.strokeStyle = '#090712'; x.lineWidth = 5;
          if (!locked) x.setLineDash([7, 5]);
          x.beginPath(); x.moveTo(0, 0); x.lineTo(ex, ey); x.stroke();
          x.strokeStyle = locked ? '#ffffff' : '#ffcc33'; x.lineWidth = 2.5;
          x.beginPath(); x.moveTo(0, 0); x.lineTo(ex, ey); x.stroke();
          x.restore();
        } else if (B.handDist > 14 && (B.state === 'grab_extend' || B.state === 'grab_retract' || B.state === 'grab_pull')) {
          const hx = Math.cos(B.grabAng) * B.handDist;
          const hy = Math.sin(B.grabAng) * B.handDist;
          x.save();
          x.strokeStyle = '#090d16'; x.lineWidth = 9; x.lineCap = 'round';
          x.beginPath(); x.moveTo(0, 0); x.lineTo(hx, hy); x.stroke();
          x.strokeStyle = '#d92638'; x.lineWidth = 5.5;
          x.beginPath(); x.moveTo(0, 0); x.lineTo(hx, hy); x.stroke();
          x.translate(hx, hy); x.rotate(B.grabAng);
          x.fillStyle = '#1d3557'; x.strokeStyle = '#ffffff'; x.lineWidth = 1.8;
          rr(-9, -9, 18, 18, 5); x.fill(); x.stroke();
          x.fillStyle = '#d92638';
          rr(-9, -7, 6, 14, 2); x.fill();
          x.fillStyle = '#ffcc33';
          x.fillRect(2, -6, 5, 3); x.fillRect(2, -1.5, 5, 3); x.fillRect(2, 3, 5, 3);
          x.restore();
        }

        x.save();
        if (B.state === 'tornado_spin' || B.state === 'tornado_prep') {
          x.rotate(B.spin || 0);
          x.strokeStyle = 'rgba(0,229,255,0.75)'; x.lineWidth = 4;
          x.beginPath(); x.arc(0, 0, 26, 0, 4.8); x.stroke();
          x.strokeStyle = 'rgba(255,255,255,0.65)'; x.lineWidth = 2.5;
          x.beginPath(); x.arc(0, 0, 20, 1.5, 5.8); x.stroke();
        } else {
          x.rotate(B.faceAng + Math.PI / 2);
          if (B.swingFx > 0) {
            x.save();
            x.strokeStyle = 'rgba(255,204,51,0.85)';
            x.lineWidth = 6.5; x.lineCap = 'round';
            x.beginPath(); x.arc(0, -4, 26, -Math.PI * 0.82, -Math.PI * 0.18); x.stroke();
            x.restore();
          }
        }

        x.strokeStyle = '#090d16'; x.lineWidth = 2;
        x.fillStyle = '#d92638'; rr(-15, -8, 30, 22, 8); x.fill(); x.stroke();
        x.fillStyle = '#f8fafc'; x.fillRect(-14, 0, 28, 5);
        x.fillStyle = '#1d3557'; x.fillRect(-14, 5, 28, 4);
        x.fillStyle = '#b01c2b';
        x.beginPath(); x.arc(-13, -3, 6.5, 0, 7); x.arc(13, -3, 6.5, 0, 7); x.fill(); x.stroke();

        x.fillStyle = '#e63946'; x.beginPath(); x.arc(0, -10, 10.5, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#111827'; rr(-8.5, -15.5, 17, 6.5, 3); x.fill();
        x.strokeStyle = '#64748b'; x.lineWidth = 1; rr(-8.5, -15.5, 17, 6.5, 3); x.stroke();
        x.fillStyle = '#ffcc33';
        x.beginPath(); x.moveTo(-6, -13); x.lineTo(-1.5, -11.5); x.lineTo(-5.5, -10.5); x.closePath(); x.fill();
        x.beginPath(); x.moveTo(6, -13); x.lineTo(1.5, -11.5); x.lineTo(5.5, -10.5); x.closePath(); x.fill();

        const swingShift = Math.sin(this.t * 0.24) * 2.5 + (B.swingFx > 0 ? -5 : 0);
        x.save();
        x.translate(0, swingShift * 0.3);
        x.strokeStyle = '#e2b878'; x.lineWidth = 3.6; x.lineCap = 'round';
        x.beginPath(); x.moveTo(-16, 6); x.lineTo(17, -15); x.stroke();
        x.strokeStyle = '#111827'; x.lineWidth = 1.2;
        x.beginPath(); x.moveTo(-16, 6); x.lineTo(17, -15); x.stroke();
        x.fillStyle = '#111827';
        x.strokeStyle = '#e2e8f0'; x.lineWidth = 1.2;
        x.beginPath();
        x.moveTo(16, -14);
        x.quadraticCurveTo(25, -19, 24, -25);
        x.lineTo(19, -26);
        x.quadraticCurveTo(18, -19, 13, -16);
        x.closePath();
        x.fill(); x.stroke();
        x.fillStyle = '#1d3557'; x.strokeStyle = '#090d16'; x.lineWidth = 1.5;
        x.beginPath(); x.arc(-9, 1.5, 4.5, 0, 7); x.fill(); x.stroke();
        x.beginPath(); x.arc(8, -9.5, 4.5, 0, 7); x.fill(); x.stroke();
        x.restore();

        x.restore();
      }
    }

    if (B.hitFlash > 0 && B.state !== 'burrowed') {
      x.fillStyle = 'rgba(255,255,255,0.75)';
      x.beginPath(); x.arc(0, -2, B.r + 2, 0, 7); x.fill();
    }
    x.restore();
  },

  drawAllActors() {
    for (const z of this.z) {
      this.drawZombie(z);
    }

    if (this.boss) {
      const B = this.boss;
      this.drawBoss(B);

      if (B.type === 'colossus' && B.shoutTimer > 0) {
        strokeLabel('СИЛА ТАГИЛА!', B.x, B.y - B.r - 34, '#ff1744', '15px "Russo One",sans-serif');
      }
      if (B.type === 'zomboslav' && B.state === 'ak_ult') {
        x.save();
        x.fillStyle = 'rgba(14,11,28,0.75)'; rr(65, 56, 270, 26, 8); x.fill();
        strokeLabel('🔥 АК-47 РА-ТА-ТА-ТА-ТА-ТА! 🔥', W / 2, 69, '#ff1744', '12.5px "Russo One",sans-serif');
        x.restore();
      }

      if (!B.untargetable) {
        const bw = 64, bh = 6.5, by = B.y - B.r - 19;
        strokeLabel(B.name, B.x, by - 7, '#ffcc33', '11px "Russo One",sans-serif');
        x.fillStyle = '#080612ee'; rr(B.x - bw / 2 - 1.5, by - 1.5, bw + 3, bh + 3, 3.5); x.fill();
        x.fillStyle = '#2a224d'; rr(B.x - bw / 2, by, bw, bh, 2.5); x.fill();
        const trailW = bw * Math.max(0, (B.displayHp || B.hp) / B.maxHp);
        x.fillStyle = '#ffffffaa'; rr(B.x - bw / 2, by, trailW, bh, 2.5); x.fill();
        x.fillStyle = '#ff3860'; rr(B.x - bw / 2, by, bw * Math.max(0, B.hp / B.maxHp), bh, 2.5); x.fill();
      }
    }

    if (this.tiguan && this.tiguan.phase === 'drive') {
      this.drawTiguan3D(this.tiguan);
    }

    if (!(this.inv & 4)) {
      drawHero(
        this.x, this.y, 0.54,
        this.moveAngle + Math.PI / 2, this.aimAngle + Math.PI / 2,
        this.isMoving, this.t, this.recoil, this.muzzleFlash
      );
    }

    if (this.boss && (
      (this.boss.type === 'colossus' && this.boss.state === 'stealth_ambush') ||
      (this.boss.type === 'tyomik' && (this.boss.state === 'grab_prep' || this.boss.state === 'tornado_prep'))
    )) {
      const bounce = Math.sin(this.t * 0.6) * 3;
      const warnCol = (this.boss.type === 'tyomik' && this.boss.state === 'tornado_prep') ? '#00e5ff' : '#ff1744';
      strokeLabel('!', this.x, this.y - 40 + bounce, warnCol, '25px "Russo One",sans-serif');
    }
  }
});