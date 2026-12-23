/* ============================================================================
   МОДУЛЬ 6: ФОНЫ 4 ЛОКАЦИЙ, МОНЕТЫ, ЭФФЕКТЫ И TIGUAN 3D (js/6-render-env.js)
   ============================================================================ */

Object.assign(Game, {
  renderStaticBg(ctx, wave) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (wave === 1) {
      const pineGrad = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 380);
      pineGrad.addColorStop(0, '#e3ca9e');
      pineGrad.addColorStop(1, '#c9ad7c');
      ctx.fillStyle = pineGrad; ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(138,104,58,0.32)'; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gy = 52; gy < H; gy += 22) {
        ctx.moveTo(0, gy); ctx.lineTo(W, gy);
        const offset = (gy / 22) % 2 === 0 ? 0 : 45;
        for (let gx = offset; gx < W; gx += 90) {
          ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + 22);
        }
      }
      ctx.stroke();

      const desks = [
        { x: 16, y: 68, w: 78, h: 44 }, { x: W - 94, y: 68, w: 78, h: 44 },
        { x: 16, y: H - 68, w: 78, h: 44 }, { x: W - 94, y: H - 68, w: 78, h: 44 }
      ];
      for (const d of desks) {
        ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(d.x + 3, d.y + 4, d.w, d.h);
        ctx.fillStyle = '#16181f'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.5;
        rr(d.x, d.y, d.w, d.h, 3, ctx); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#38bdf844'; ctx.fillRect(d.x + 12, d.y + 10, 22, 14);
        ctx.fillStyle = '#f1f5f9'; ctx.fillRect(d.x + 46, d.y + 12, 16, 20);
      }

      const bins = [
        { x: 108, y: 86 }, { x: W - 108, y: 86 },
        { x: 108, y: H - 46 }, { x: W - 108, y: H - 46 }
      ];
      for (const b of bins) {
        ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.arc(b.x + 2, b.y + 2, 11, 0, 7); ctx.fill();
        ctx.fillStyle = '#272b36'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(b.x, b.y, 11, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.arc(b.x - 3, b.y - 2, 3.2, 0, 7); ctx.arc(b.x + 3, b.y + 2, 3, 0, 7); ctx.arc(b.x + 1, b.y - 4, 2.5, 0, 7); ctx.fill();
      }

      ctx.fillStyle = '#1e2536'; ctx.fillRect(0, 0, W, 52);
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, 48, W, 4);

    } else if (wave === 2) {
      ctx.fillStyle = '#92baa3'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#85ad96';
      for (let gy = 52; gy < H; gy += 56) ctx.fillRect(0, gy, W, 28);

      ctx.strokeStyle = 'rgba(255,255,255,0.82)'; ctx.lineWidth = 2.5;
      ctx.strokeRect(18, 64, W - 36, H - 80);
      ctx.beginPath(); ctx.moveTo(18, 345); ctx.lineTo(W - 18, 345); ctx.stroke();
      ctx.beginPath(); ctx.arc(W / 2, 345, 48, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(W / 2, 345, 5, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.strokeRect(115, 64, 170, 48); ctx.strokeRect(115, H - 64, 170, 48);

      const rods = [
        { y: 102, team: 'red', count: 1 }, { y: 168, team: 'red', count: 2 },
        { y: 238, team: 'blue', count: 3 }, { y: 308, team: 'red', count: 5 },
        { y: 382, team: 'blue', count: 5 }, { y: 452, team: 'red', count: 3 },
        { y: 522, team: 'blue', count: 2 }, { y: 586, team: 'blue', count: 1 }
      ];
      for (const r of rods) {
        ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, r.y + 3, W, 4);
        const rodGrad = ctx.createLinearGradient(0, r.y - 2.5, 0, r.y + 2.5);
        rodGrad.addColorStop(0, '#94a3b8'); rodGrad.addColorStop(0.5, '#f8fafc'); rodGrad.addColorStop(1, '#64748b');
        ctx.fillStyle = rodGrad; ctx.fillRect(0, r.y - 2.5, W, 5);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(18, r.y - 5, 8, 10); ctx.fillRect(W - 26, r.y - 5, 8, 10);

        const step = (W - 80) / (r.count + 1);
        for (let i = 1; i <= r.count; i++) {
          const fx = 40 + step * i;
          const isRed = (r.team === 'red');
          ctx.fillStyle = 'rgba(0,0,0,0.22)'; rr(fx - 7, r.y - 9, 14, 20, 3, ctx); ctx.fill();
          ctx.fillStyle = isRed ? '#ef4444' : '#3b82f6';
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
          rr(fx - 7, r.y - 10, 14, 18, 3.5, ctx); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(fx - 4, isRed ? (r.y + 8) : (r.y - 14), 8, 4);
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.arc(fx, r.y, 4.2, 0, 7); ctx.fill();
          ctx.fillStyle = '#1e293b';
          ctx.beginPath(); ctx.arc(fx, r.y + (isRed ? -1 : 1), 3.2, 0, 7); ctx.fill();
        }
      }

      ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 52, 14, H - 52); ctx.fillRect(W - 14, 52, 14, H - 52);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, 52);
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = '#ef4444'; rr(135 + i * 12, 18, 9, 16, 2, ctx); ctx.fill();
        ctx.fillStyle = '#3b82f6'; rr(215 + i * 12, 18, 9, 16, 2, ctx); ctx.fill();
      }

    } else if (wave === 3) {
      const asphGrad = ctx.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, 360);
      asphGrad.addColorStop(0, '#242730'); asphGrad.addColorStop(1, '#16181f');
      ctx.fillStyle = asphGrad; ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = 'rgba(10,12,18,0.45)';
      ctx.beginPath(); ctx.ellipse(115, 390, 45, 24, 0.2, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(295, 210, 38, 18, -0.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#2e323d';
      for (let i = 0; i < 50; i++) ctx.fillRect((i * 73) % W, 58 + ((i * 139) % (H - 64)), 2.5, 2.5);

      ctx.strokeStyle = 'rgba(245,185,15,0.42)'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]);
      ctx.beginPath(); ctx.moveTo(20, 180); ctx.lineTo(130, 180); ctx.moveTo(20, 310); ctx.lineTo(130, 310); ctx.moveTo(20, 440); ctx.lineTo(130, 440); ctx.stroke(); ctx.setLineDash([]);

      ctx.save(); ctx.translate(250, 380);
      ctx.fillStyle = '#1f2229'; ctx.beginPath(); ctx.arc(0, 0, 31, 0, 7); x.fill();
      ctx.strokeStyle = '#3d4352'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.moveTo(0, -22); ctx.lineTo(0, 22); ctx.stroke();
      ctx.restore();

      const urns = [
        { x: 42, y: 96 }, { x: 352, y: 105 }, { x: 352, y: 285 }, { x: 42, y: 545 }, { x: 352, y: 545 }
      ];
      for (const u of urns) {
        for (let b = 0; b < 7; b++) {
          const ang = b * 1.1 + u.x;
          const dist = 16 + (b % 3) * 5;
          const bx = u.x + Math.cos(ang) * dist, by = u.y + Math.sin(ang) * dist;
          ctx.save(); ctx.translate(bx, by); ctx.rotate(ang);
          ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-3, -1, 4, 2);
          ctx.fillStyle = '#d97706'; ctx.fillRect(1, -1, 2, 2);
          ctx.restore();
        }
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.arc(u.x + 3, u.y + 3, 14, 0, 7); ctx.fill();
        ctx.fillStyle = '#334155'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(u.x, u.y, 13, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(u.x, u.y, 9.5, 0, 7); ctx.fill();
        for (let c = 0; c < 8; c++) {
          const ca = c * 0.8;
          const cx = u.x + Math.cos(ca) * 4.5, cy = u.y + Math.sin(ca) * 4.5;
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(cx - 2, cy - 1, 3.5, 1.8);
          ctx.fillStyle = '#ea580c'; ctx.fillRect(cx + 1, cy - 1, 2, 1.8);
        }
      }

      ctx.fillStyle = '#4a2320'; ctx.fillRect(0, 52, 8, H - 52); ctx.fillRect(W - 8, 52, 8, H - 52);
      ctx.fillStyle = '#291311'; ctx.fillRect(0, 0, W, 52);
      ctx.fillStyle = '#5c2d28'; ctx.fillRect(0, 48, W, 5);
      const lamp = ctx.createRadialGradient(200, 52, 5, 200, 90, 95);
      lamp.addColorStop(0, 'rgba(255,190,70,0.22)');
      lamp.addColorStop(1, 'rgba(255,190,70,0)');
      ctx.fillStyle = lamp; ctx.beginPath(); ctx.arc(200, 75, 95, 0, 7); ctx.fill();

    } else {
      const swampGrad = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 380);
      swampGrad.addColorStop(0, '#7c8a2b');
      swampGrad.addColorStop(1, '#535e18');
      ctx.fillStyle = swampGrad; ctx.fillRect(0, 0, W, H);

      for (let gy = 52; gy < H; gy += 40) {
        for (let gx = 0; gx < W; gx += 40) {
          if (((gx + gy) / 40) % 2 === 0) {
            ctx.fillStyle = 'rgba(255,255,180,0.035)';
            ctx.fillRect(gx, gy, 40, 40);
          }
        }
      }
      ctx.strokeStyle = 'rgba(45,54,10,0.38)'; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = 0; gx <= W; gx += 40) { ctx.moveTo(gx, 52); ctx.lineTo(gx, H); }
      for (let gy = 52; gy <= H; gy += 40) { ctx.moveTo(0, gy); ctx.lineTo(W, gy); }
      ctx.stroke();

      ctx.fillStyle = 'rgba(0,0,0,0.28)'; rr(102, 154, 176, 360, 16, ctx); ctx.fill();
      const tableGrad = ctx.createLinearGradient(98, 150, 274, 510);
      tableGrad.addColorStop(0, '#f2d8b3');
      tableGrad.addColorStop(0.5, '#dfc092');
      tableGrad.addColorStop(1, '#c9a777');
      ctx.fillStyle = tableGrad;
      ctx.strokeStyle = '#8c6d43'; ctx.lineWidth = 3;
      rr(98, 150, 176, 360, 16, ctx); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(140,109,67,0.4)'; ctx.lineWidth = 1.5;
      rr(112, 164, 148, 332, 10, ctx); ctx.stroke();

      for (let sy = 82; sy <= 550; sy += 58) {
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(W - 48, sy + 3, 36, 46, 7, ctx); ctx.fill();
        ctx.fillStyle = '#181a22'; ctx.strokeStyle = '#3f4454'; ctx.lineWidth = 1.5;
        rr(W - 46, sy, 34, 46, 7, ctx); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0d0e12';
        rr(W - 20, sy + 3, 8, 40, 4, ctx); ctx.fill();
        rr(W - 44, sy + 2, 24, 6, 3, ctx); ctx.fill();
        rr(W - 44, sy + 38, 24, 6, 3, ctx); ctx.fill();
      }

      ctx.fillStyle = '#333b10'; ctx.fillRect(0, 0, W, 52);
      ctx.fillStyle = '#f1f5f9'; rr(140, 9, 120, 33, 4, ctx); ctx.fill();
      ctx.strokeStyle = '#ff3860'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(150, 34); ctx.lineTo(175, 22); ctx.lineTo(200, 28); ctx.lineTo(240, 14); ctx.stroke();
    }
  },

  drawLocationBg() {
    const locIdx = ((this.wave - 1) % 4) + 1;
    if (this.cachedWave !== locIdx) {
      this.renderStaticBg(bgX, locIdx);
      this.cachedWave = locIdx;
    }
    x.drawImage(bgCv, 0, 0, W, H);

    if (locIdx === 3) {
      const steamY = (this.t * 0.4) % 22;
      x.fillStyle = `rgba(200,215,235,${0.18 * (1 - steamY / 22)})`;
      x.beginPath();
      x.arc(250 + Math.sin(this.t * 0.05) * 5, 380 - steamY, 12 + steamY * 0.4, 0, 7);
      x.fill();
    }
  },

  drawTiguan3D(T) {
    x.save();
    x.translate(T.x, T.y);

    x.save();
    x.globalCompositeOperation = 'lighter';
    const beam = x.createLinearGradient(46, 0, 210, 0);
    beam.addColorStop(0, 'rgba(140,225,255,0.55)');
    beam.addColorStop(0.5, 'rgba(80,190,255,0.22)');
    beam.addColorStop(1, 'rgba(80,190,255,0)');
    x.fillStyle = beam;
    x.beginPath(); x.moveTo(46, -20); x.lineTo(210, -52); x.lineTo(210, 52); x.lineTo(46, 16); x.closePath(); x.fill();
    x.restore();

    drawShadow(0, 6, 56, 26, 0.62);

    x.fillStyle = '#050608';
    rr(-36, -25, 20, 7, 2.5); x.fill();
    rr(18, -25, 20, 7, 2.5); x.fill();
    rr(-36, 16, 20, 9, 3); x.fill();
    rr(18, 16, 20, 9, 3); x.fill();
    x.fillStyle = '#94a3b8';
    rr(-32, 20, 12, 3.5, 1.5); x.fill();
    rr(22, 20, 12, 3.5, 1.5); x.fill();

    const sideGrad = x.createLinearGradient(0, -16, 0, 21);
    sideGrad.addColorStop(0, '#090b10');
    sideGrad.addColorStop(1, '#181c26');
    x.fillStyle = sideGrad;
    x.strokeStyle = '#050608'; x.lineWidth = 2;
    rr(-50, -18, 100, 38, 10); x.fill(); x.stroke();
    x.fillStyle = '#64748b';
    x.fillRect(-20, 17, 44, 2);

    const bodyGrad = x.createLinearGradient(-48, -25, 48, 15);
    bodyGrad.addColorStop(0, '#2b3242');
    bodyGrad.addColorStop(0.45, '#11141d');
    bodyGrad.addColorStop(0.8, '#0a0c12');
    bodyGrad.addColorStop(1, '#1e2433');
    x.fillStyle = bodyGrad;
    x.strokeStyle = '#475569'; x.lineWidth = 1.8;
    rr(-50, -23, 100, 37, 10); x.fill(); x.stroke();

    x.strokeStyle = 'rgba(148,163,184,0.35)'; x.lineWidth = 1.4;
    x.beginPath();
    x.moveTo(14, -16); x.lineTo(44, -13);
    x.moveTo(14, 7); x.lineTo(44, 4);
    x.stroke();

    x.fillStyle = '#090b10';
    rr(44, -17, 6, 25, 2); x.fill();
    x.strokeStyle = '#cbd5e1'; x.lineWidth = 1.3;
    x.beginPath(); x.moveTo(47, -16); x.lineTo(47, 7); x.stroke();
    x.fillStyle = '#e0f2fe';
    // Фары Tiguan: glow-спрайт вместо дорогого shadowBlur (ТЗ §3.2 / G3)
    x.save();
    x.globalCompositeOperation = 'lighter';
    x.drawImage(GfxCache.glow('cyan'), 47 - 11, -16 - 11, 22, 22);
    x.drawImage(GfxCache.glow('cyan'), 47 - 11, 7 - 11, 22, 22);
    x.restore();
    x.beginPath(); rr(44, -20, 6, 8, 2); x.fill();
    x.beginPath(); rr(44, 3, 6, 8, 2); x.fill();

    x.fillStyle = '#ff1e42';
    x.save();
    x.globalCompositeOperation = 'lighter';
    x.drawImage(GfxCache.glow('red'), -49 - 9, -14.5 - 9, 18, 18);
    x.drawImage(GfxCache.glow('red'), -49 - 9, 5.5 - 9, 18, 18);
    x.restore();
    x.beginPath(); rr(-51, -19, 4.5, 9, 1.5); x.fill();
    x.beginPath(); rr(-51, 1, 4.5, 9, 1.5); x.fill();
    x.fillRect(-50, -11, 2.5, 13);

    x.fillStyle = '#0d111a';
    x.strokeStyle = '#334155'; x.lineWidth = 1.6;
    rr(-34, -21, 54, 29, 7); x.fill(); x.stroke();

    const glassGrad = x.createLinearGradient(4, -18, 20, 6);
    glassGrad.addColorStop(0, '#1e293b');
    glassGrad.addColorStop(0.5, '#334155');
    glassGrad.addColorStop(1, '#0f172a');
    x.fillStyle = glassGrad;
    x.beginPath();
    x.moveTo(6, -18); x.lineTo(18, -15); x.lineTo(18, 3); x.lineTo(6, 6); x.closePath();
    x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.25)'; x.lineWidth = 1.2;
    x.beginPath(); x.moveTo(9, -15); x.lineTo(15, -6); x.stroke();

    x.fillStyle = '#07090e';
    rr(-24, -17, 27, 21, 4); x.fill();
    x.strokeStyle = '#1e293b'; x.lineWidth = 1;
    x.strokeRect(-24, -17, 27, 21);
    x.beginPath(); x.moveTo(-10, -17); x.lineTo(-10, 4); x.stroke();

    x.strokeStyle = '#cbd5e1'; x.lineWidth = 2.2; x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-30, -19); x.lineTo(4, -19);
    x.moveTo(-30, 6); x.lineTo(4, 6);
    x.stroke();

    x.fillStyle = '#11141d'; x.strokeStyle = '#64748b'; x.lineWidth = 1.2;
    rr(10, -26, 6, 4, 2); x.fill(); x.stroke();
    rr(10, 12, 6, 5, 2); x.fill(); x.stroke();

    strokeLabel('TIGUAN R-LINE', -58, -2, '#2ee6b1', '15px "Russo One",sans-serif', 'right');
    x.restore();
  },

  drawCoinItem(c) {
    if (this.bossVictoryTimer === 0 && c.life < CONFIG.economy.blinkLife && (this.t % 8 < 4)) return;
    const spin = 0.65 + 0.35 * Math.abs(Math.sin(this.t * 0.12 + c.phase));
    const bob = Math.sin(this.t * 0.1 + c.phase) * 1.5;

    drawShadow(c.x, c.y + 5, c.val >= 3 ? 9 : 6.5, 3, 0.38);
    x.save();
    x.translate(c.x, c.y + bob);

    if (c.val >= 3) {
      // Золотой слиток (3+ золота)
      x.scale(spin * 0.3 + 0.7, 1);
      x.fillStyle = 'rgba(255,204,51,0.22)';
      x.beginPath(); x.arc(0, 0, 10, 0, 7); x.fill();

      const barGrad = x.createLinearGradient(-8, -5, 8, 5);
      barGrad.addColorStop(0, '#fef08a');
      barGrad.addColorStop(0.5, '#ffcc33');
      barGrad.addColorStop(1, '#b45309');
      x.fillStyle = barGrad;
      x.strokeStyle = '#451a03'; x.lineWidth = 1.3;
      rr(-8, -4.8, 16, 9.6, 2.5); x.fill(); x.stroke();

      x.fillStyle = 'rgba(255,255,255,0.55)';
      x.fillRect(-5.5, -3, 11, 2);
    } else if (c.val === 2) {
      // Серебряная монета (2 золота)
      x.scale(spin, 1);
      x.fillStyle = 'rgba(77,195,255,0.18)';
      x.beginPath(); x.arc(0, 0, 8.5, 0, 7); x.fill();

      x.fillStyle = '#e2e8f0';
      x.strokeStyle = '#1e293b'; x.lineWidth = 1.3;
      x.beginPath(); x.arc(0, 0, 6.2, 0, 7); x.fill(); x.stroke();

      x.strokeStyle = '#64748b'; x.lineWidth = 1;
      x.beginPath(); x.arc(0, 0, 4.2, 0, 7); x.stroke();
      x.fillStyle = '#ffffff';
      x.fillRect(-2, -3, 2, 2);
    } else {
      // Бронзово-золотая монета (1 золото)
      x.scale(spin, 1);
      x.fillStyle = 'rgba(255,180,30,0.18)';
      x.beginPath(); x.arc(0, 0, 7.5, 0, 7); x.fill();

      x.fillStyle = '#f59e0b';
      x.strokeStyle = '#451a03'; x.lineWidth = 1.2;
      x.beginPath(); x.arc(0, 0, 5.4, 0, 7); x.fill(); x.stroke();

      x.fillStyle = '#fde047';
      x.beginPath(); x.arc(0, 0, 3.3, 0, 7); x.fill();
      x.fillStyle = '#ffffff';
      x.fillRect(-1.8, -2.5, 1.6, 1.6);
    }

    x.restore();
  },

  drawEnvironmentAndItems() {
    for (const dc of this.decals) {
      x.save();
      x.globalAlpha = Math.min(1, dc.life / 80);
      x.fillStyle = dc.col;
      x.beginPath(); x.arc(dc.x, dc.y, dc.r, 0, 7); x.fill();
      x.beginPath(); x.arc(dc.x + Math.cos(dc.seed) * dc.r * 0.7, dc.y + Math.sin(dc.seed) * dc.r * 0.7, dc.r * 0.45, 0, 7); x.fill();
      x.restore();
    }

    for (const tr of this.tracks) {
      x.fillStyle = `rgba(8,8,10,${Math.min(0.68, tr.life / 100)})`;
      x.fillRect(tr.x, tr.y, 15, 4.2);
    }
    for (const sh of this.shells) {
      x.save();
      x.globalAlpha = Math.min(1, sh.life / 25);
      x.translate(sh.x, sh.y); x.rotate(sh.rot);
      x.fillStyle = '#fbbf24'; x.fillRect(-2, -1, 4, 2);
      x.restore();
    }

    for (const p of this.puddles) {
      x.save(); x.globalAlpha = Math.min(1, p.life / 45);
      x.fillStyle = 'rgba(20,165,115,0.42)'; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill();
      x.strokeStyle = '#2ee6b1'; x.lineWidth = 1.5; x.stroke();
      x.fillStyle = 'rgba(46,230,177,0.68)'; x.beginPath(); x.arc(p.x, p.y, p.r * 0.64, 0, 7); x.fill();
      const bub = Math.sin(this.t * 0.2 + p.x) * 2.2;
      x.fillStyle = '#a7f3d0';
      x.beginPath(); x.arc(p.x + 6, p.y - 5, 2.2 + bub * 0.4, 0, 7); x.fill();
      x.beginPath(); x.arc(p.x - 7, p.y + 5, 1.8 - bub * 0.3, 0, 7); x.fill();
      x.restore();
    }

    for (const cb of this.carpetBombs) {
      const locked = (cb.timer <= 18);
      x.save(); x.translate(cb.x, cb.y);
      x.fillStyle = locked ? 'rgba(255,56,96,0.34)' : 'rgba(255,56,96,0.20)';
      x.beginPath(); x.arc(0, 0, 24, 0, 7); x.fill();
      x.strokeStyle = locked ? '#ffffff' : '#ff3860';
      x.lineWidth = 2; if (!locked) x.setLineDash([5, 4]);
      x.beginPath(); x.arc(0, 0, 24, 0, 7); x.stroke();
      x.setLineDash([]);
      const rProg = Math.max(2, 24 * (cb.timer / cb.maxTimer));
      x.strokeStyle = '#ffcc33'; x.lineWidth = 1.8;
      x.beginPath(); x.arc(0, 0, rProg, 0, 7); x.stroke();
      x.restore();
    }

    for (const f of this.fires) {
      // Костёр: запечённый ember-glow спрайт вместо per-frame createRadialGradient (ТЗ §3.2 / G2)
      const fr = f.r * (0.9 + Math.sin(this.t * 0.4 + f.x) * 0.12);
      x.save();
      x.globalCompositeOperation = 'lighter';
      x.globalAlpha = Math.min(1, f.life / 35);
      x.drawImage(GfxCache.glow('ember'), f.x - fr, f.y - fr, fr * 2, fr * 2);
      x.restore();
    }

    if (this.boss && this.boss.type === 'colossus') {
      const B = this.boss;
      if (B.state === 'stealth_ambush') {
        const progress = 1 - (B.timer / B.maxAmbushTimer);
        x.save();
        x.strokeStyle = 'rgba(255,23,68,0.28)';
        x.lineWidth = 34; x.lineCap = 'round';
        x.beginPath(); x.moveTo(B.x, B.y); x.lineTo(B.slashEndX, B.slashEndY); x.stroke();

        x.strokeStyle = 'rgba(0,229,255,0.55)';
        x.lineWidth = 34 * progress;
        x.beginPath(); x.moveTo(B.x, B.y); x.lineTo(B.slashEndX, B.slashEndY); x.stroke();

        x.strokeStyle = B.timer <= 8 ? '#ffffff' : '#00e5ff';
        x.lineWidth = 2.5; x.setLineDash([7, 5]);
        x.beginPath(); x.moveTo(B.x, B.y); x.lineTo(B.slashEndX, B.slashEndY); x.stroke();
        x.restore();
      } else if (B.state === 'tagil_dashes' && B.dashPause > 0) {
        const locked = (B.dashPause <= 6);
        x.save();
        x.strokeStyle = '#090712'; x.lineWidth = 6;
        if (!locked) x.setLineDash([6, 4]);
        x.beginPath(); x.moveTo(B.x, B.y);
        x.lineTo(B.x + Math.cos(B.dashAng) * 145, B.y + Math.sin(B.dashAng) * 145);
        x.stroke();
        x.strokeStyle = locked ? '#ffffff' : '#ff1744';
        x.lineWidth = 3;
        x.beginPath(); x.moveTo(B.x, B.y);
        x.lineTo(B.x + Math.cos(B.dashAng) * 145, B.y + Math.sin(B.dashAng) * 145);
        x.stroke();
        x.restore();
      }
    }

    for (const st of this.slashTrails) {
      x.save();
      x.globalCompositeOperation = 'lighter';
      x.globalAlpha = st.life / st.maxLife;
      x.strokeStyle = '#00e5ff'; x.lineWidth = 14 * (st.life / st.maxLife); x.lineCap = 'round';
      x.beginPath(); x.moveTo(st.x1, st.y1); x.lineTo(st.x2, st.y2); x.stroke();
      x.strokeStyle = '#ffffff'; x.lineWidth = 4;
      x.beginPath(); x.moveTo(st.x1, st.y1); x.lineTo(st.x2, st.y2); x.stroke();
      x.restore();
    }

    for (const sp of this.spikes) {
      x.save(); x.translate(sp.x, sp.y);
      if (sp.phase === 'warn') {
        x.fillStyle = 'rgba(255,56,96,0.24)'; x.beginPath(); x.arc(0, 0, sp.r, 0, 7); x.fill();
        x.strokeStyle = '#ff3860'; x.lineWidth = 2.2; x.beginPath(); x.arc(0, 0, sp.r, 0, 7); x.stroke();
        const innerR = Math.max(2, sp.r * (sp.timer / sp.maxTimer));
        x.strokeStyle = '#ffcc33'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, innerR, 0, 7); x.stroke();
        x.fillStyle = '#ff3860'; x.beginPath(); x.arc(0, 0, 3.5, 0, 7); x.fill();
      } else {
        x.fillStyle = '#3b2d22'; x.beginPath(); x.arc(0, 0, 16, 0, 7); x.fill();
        x.strokeStyle = '#ffcc33'; x.lineWidth = 4;
        x.beginPath(); x.moveTo(-16, 14); x.lineTo(16, -16); x.moveTo(16, 14); x.lineTo(-16, -16); x.stroke();
        x.fillStyle = '#ff3860'; x.fillRect(10, -20, 9, 4.5); x.fillRect(-19, -20, 9, 4.5);
      }
      x.restore();
    }

    for (const sw of this.shockwaves) {
      x.save();
      if (sw.type === 'thorns') {
        x.fillStyle = 'rgba(46,230,177,0.18)';
        x.beginPath(); x.arc(sw.x, sw.y, sw.r, 0, 7); x.fill();
        x.strokeStyle = '#2ee6b1'; x.lineWidth = 3;
        x.beginPath(); x.arc(sw.x, sw.y, sw.r, 0, 7); x.stroke();
      } else {
        x.strokeStyle = '#090712'; x.lineWidth = 5.5; x.setLineDash([8, 5]);
        x.beginPath(); x.arc(sw.x, sw.y, sw.r, 0, 7); x.stroke();
        x.strokeStyle = '#ff3860'; x.lineWidth = 3;
        x.beginPath(); x.arc(sw.x, sw.y, sw.r, 0, 7); x.stroke();
      }
      x.restore();
    }

    if (this.tiguan && this.tiguan.phase === 'warn') {
      const ty = this.tiguan.y;
      x.save();
      x.fillStyle = (this.t % 10 < 5) ? 'rgba(255,56,96,0.26)' : 'rgba(255,204,51,0.20)';
      x.fillRect(0, ty - 30, W, 60);
      x.strokeStyle = '#ffcc33'; x.lineWidth = 2.2; x.setLineDash([8, 6]);
      x.beginPath(); x.moveTo(0, ty - 30); x.lineTo(W, ty - 30); x.moveTo(0, ty + 30); x.lineTo(W, ty + 30); x.stroke();
      strokeLabel('>>> ПОЛОСА TIGUAN R-LINE >>>', W / 2, ty, '#ffcc33', '13px "Russo One",sans-serif');
      x.restore();
    }

    // Отрисовка монет и золотых слитков
    for (const c of this.coins) {
      this.drawCoinItem(c);
    }

    // Сижки
    for (const c of this.cigs) {
      if (this.bossVictoryTimer === 0 && c.life < 120 && (this.t % 8 < 4)) continue;
      drawShadow(c.x, c.y + 4, 10, 3.5, 0.42);
      x.save();
      x.translate(c.x, c.y);
      x.scale(1.35, 1.35);
      x.fillStyle = 'rgba(46,230,177,0.22)';
      x.beginPath(); x.arc(0, 0, 9, 0, 7); x.fill();
      x.strokeStyle = '#090712'; x.lineWidth = 1.1;
      x.fillStyle = '#d48432'; x.fillRect(-7, -2.4, 4.5, 4.8); x.strokeRect(-7, -2.4, 4.5, 4.8);
      x.fillStyle = '#f8f6f0'; x.fillRect(-2.5, -2.4, 7, 4.8); x.strokeRect(-2.5, -2.4, 7, 4.8);
      x.fillStyle = (this.t % 14 < 7) ? '#ff3860' : '#ff9f1c'; x.fillRect(4.5, -2.4, 2.5, 4.8);
      if (this.t % 4 === 0) {
        x.fillStyle = 'rgba(255,255,255,0.42)'; x.beginPath();
        x.arc(6 + Math.sin(this.t * 0.15) * 2, -5 - (this.t % 18) * 0.3, 2.6, 0, 7); x.fill();
      }
      x.restore();
    }

    // Бонусы
    for (const bo of this.bonuses) {
      const floatY = bo.y + Math.sin(this.t * 0.09) * 3.5;
      drawShadow(bo.x, bo.y + 12, 10, 4, 0.35);
      x.save(); x.translate(bo.x, floatY);
      const col = bo.type === 'coffee' ? '#ffcc33' : (bo.type === 'hookah' ? '#4dc3ff' : '#2ee6b1');
      x.fillStyle = col + '33';
      x.beginPath(); x.arc(0, 0, 15 + Math.sin(this.t * 0.15) * 2, 0, 7); x.fill();
      x.lineWidth = 2.2; x.strokeStyle = '#090712';
      x.fillStyle = col; x.beginPath(); x.arc(0, 0, 11.5, 0, 7); x.fill(); x.stroke();
      x.font = '13px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(bo.type === 'coffee' ? '☕' : (bo.type === 'hookah' ? '💨' : '🚗'), 0, 1);
      x.restore();
    }

    if (this.buffHookah > 0) {
      // Аура кальяна: запечённый glow-спрайт вместо per-frame градиента (ТЗ §3.2 / G2)
      x.save();
      x.globalCompositeOperation = 'lighter';
      const hr = 62;
      x.drawImage(GfxCache.glow('hookah'), this.x - hr, this.y - hr, hr * 2, hr * 2);
      x.globalCompositeOperation = 'source-over';
      x.strokeStyle = 'rgba(160,230,255,0.55)'; x.lineWidth = 1.5;
      x.beginPath(); x.arc(this.x, this.y, hr, 0, 7); x.stroke();
      x.restore();
    }

    for (const gh of this.ghosts) {
      x.save();
      x.globalAlpha = gh.life / gh.maxLife;
      x.fillStyle = gh.col;
      x.beginPath(); x.arc(gh.x, gh.y, gh.r, 0, 7); x.fill();
      x.restore();
    }
  },

  /* ---------- Живой фон, тон локации и динамический свет (ТЗ §4.1–4.3) ---------- */
  drawAmbientFx() {
    const locIdx = ((this.wave - 1) % 4) + 1;
    const q = this.quality;

    // Цветовой тон локации поверх bgCv
    if (q !== 'low') {
      const tints = [null, 'rgba(255,196,90,0.07)', 'rgba(80,255,180,0.06)', 'rgba(70,110,255,0.09)', 'rgba(60,255,200,0.06)'];
      x.save();
      x.fillStyle = tints[locIdx];
      x.fillRect(0, 0, W, H);
      x.restore();
    }

    // Лунный свет на парковке (волна 3) — статичный radial-спрайт из угла
    if (locIdx === 3 && q === 'high') {
      x.save();
      x.globalCompositeOperation = 'lighter';
      x.drawImage(GfxCache.glow('moon'), -70, -40, 300, 300);
      x.restore();
    }

    // Мерцание фонаря парковки (G9): спрайт поверх статичной нарисованной «лампы» в bg
    if (locIdx === 3) {
      const flick = 0.75 + 0.25 * Math.abs(Math.sin(this.t * 0.11) * Math.sin(this.t * 0.037 + 2));
      const lr = 95 * (0.94 + flick * 0.08);
      x.save();
      x.globalCompositeOperation = 'lighter';
      x.globalAlpha = 0.35 + flick * 0.4;
      x.drawImage(GfxCache.glow('lampWarm'), 200 - lr, 75 - lr, lr * 2, lr * 2);
      x.restore();
    }

    // Ночная локация: лёгкое затемнение краёв (без multiply-слоя на low)
    if (locIdx === 3 && q !== 'low') {
      x.save();
      x.fillStyle = 'rgba(6,8,20,0.18)';
      x.fillRect(0, 0, W, H);
      x.restore();
    }

    // Фонарик героя по направлению прицела (cone) — med/high
    if (q !== 'low') {
      x.save();
      x.globalCompositeOperation = 'lighter';
      x.translate(this.x, this.y);
      x.rotate(this.aimAngle);
      const fl = GfxCache.flashlight();
      x.drawImage(fl, 6, -fl.height / dpr / 2, fl.width / dpr, fl.height / dpr);
      x.restore();
    }

    if (q === 'low') return;

    // Живые детали локаций: ≤40 дешёвых примитивов, без градиентов в цикле (ТЗ §4.3)
    if (locIdx === 1) {
      // Офис: дрейфующая пыль
      x.save();
      x.fillStyle = 'rgba(255,240,200,0.20)';
      const n = q === 'high' ? 22 : 12;
      for (let i = 0; i < n; i++) {
        const px = (i * 97 + Math.sin(this.t * 0.006 + i * 2.3) * 26 + this.t * 0.08 * ((i % 3) - 1)) % W;
        const py = 60 + ((i * 149 + this.t * 0.12 * (0.5 + (i % 4) * 0.25)) % (H - 90));
        x.fillRect((px + W) % W, py, 1.6, 1.6);
      }
      x.restore();
      // Мигающие мониторы на столах (мигание раз в ~20 кадров)
      if (this.t % 20 < 12) {
        x.save();
        x.fillStyle = 'rgba(56,189,248,0.30)';
        x.fillRect(28, 78, 22, 14); x.fillRect(W - 82, 78, 22, 14);
        x.fillRect(28, H - 58, 22, 14); x.fillRect(W - 82, H - 58, 22, 14);
        x.restore();
      }
    } else if (locIdx === 2) {
      // Спортзал: бегущий блик по штангам
      const gx = (this.t * 2.4) % (W + 160) - 80;
      x.save();
      x.globalCompositeOperation = 'lighter';
      x.fillStyle = 'rgba(255,255,255,0.10)';
      x.beginPath();
      x.moveTo(gx - 14, 52); x.lineTo(gx + 14, 52); x.lineTo(gx - 4, H); x.lineTo(gx - 32, H);
      x.closePath(); x.fill();
      x.restore();
    } else if (locIdx === 4) {
      // Болото: дрейф тумана — 3 больших полупрозрачных эллипса
      x.save();
      x.fillStyle = 'rgba(215,235,215,0.07)';
      for (let i = 0; i < 3; i++) {
        const fx = (i * 160 + Math.sin(this.t * 0.004 + i * 2) * 60 + this.t * 0.15) % (W + 200) - 100;
        const fy = 160 + i * 150 + Math.cos(this.t * 0.005 + i) * 18;
        x.beginPath(); x.ellipse(fx, fy, 110, 30, 0, 0, 7); x.fill();
      }
      x.restore();
    }
  },

  /* ---------- Трупы зомби: падение + fade (ТЗ §5.1 / G8) ---------- */
  spawnCorpse(z) {
    if (this.corpses.length > 18) this.corpses.shift();
    this.corpses.push({
      x: z.x, y: z.y, r: z.r,
      rot: (z.uid % 7) / 7 * Math.PI * 2,          // детерминированный угол по uid
      life: this.quality === 'low' ? 90 : 200,
      maxLife: this.quality === 'low' ? 90 : 200,
      col: z.type === 'spit' ? '#457a58' : (z.type === 'run' ? '#5c2323' : '#4a3f35')
    });
  },

  drawCorpses() {
    const arr = this.corpses;
    let w = 0;
    for (let i = 0; i < arr.length; i++) {
      const c = arr[i];
      const k = 1 - c.life / c.maxLife;           // 0..1
      const fall = Math.min(1, k * 5);            // первые 20% жизни — тело «складывается»
      x.save();
      x.globalAlpha = Math.max(0, 0.55 * (1 - Math.max(0, (k - 0.6) / 0.4)));
      x.translate(c.x, c.y);
      x.rotate(c.rot);
      x.scale(1, 1 - 0.75 * fall);
      x.fillStyle = c.col;
      x.beginPath(); x.ellipse(0, 0, c.r * 0.95, c.r * 0.6, 0, 0, 7); x.fill();
      x.fillStyle = 'rgba(120,20,20,0.35)';
      x.beginPath(); x.arc(c.r * 0.4, c.r * 0.2, c.r * 0.3, 0, 7); x.fill();
      x.restore();
      c.life--;
      if (c.life > 0) arr[w++] = c;
    }
    arr.length = w;
  },

  /* ---------- Рендер частиц из пула с типизацией (ТЗ §3.3 / G1) ---------- */
  drawParticles() {
    const arr = this.particles;
    // Сначала недосвечивающие (кровь/дым обычными кружками — дешевле композитинга)
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      if (p.kind === 'spark' || p.kind === 'glow') continue;
      const k = p.life / p.maxLife;
      x.globalAlpha = Math.min(1, k * 1.4);
      x.fillStyle = p.col;
      const rr = p.kind === 'smoke' ? p.r * (1 + (1 - k) * 1.6) : p.r * (0.4 + k * 0.6);
      x.beginPath(); x.arc(p.x, p.y, rr, 0, 7); x.fill();
    }
    // Искры и glow — lighter + масштабированный спрайт свечения
    x.save();
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      const k = p.life / p.maxLife;
      if (p.kind === 'spark') {
        x.globalAlpha = k;
        x.strokeStyle = p.col;
        x.lineWidth = Math.max(0.8, p.r * k);
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(p.x, p.y);
        x.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2);
        x.stroke();
      } else if (p.kind === 'glow') {
        x.globalAlpha = k * 0.9;
        const gr = p.r * (0.6 + k * 0.9) * 2.4;
        x.drawImage(GfxCache.glow(p.glow || 'white'), p.x - gr, p.y - gr, gr * 2, gr * 2);
      }
    }
    x.restore();
    x.globalAlpha = 1;
  },

  /* ---------- Постобработка: виньетка-спрайт, вспышки, рамка урона (ТЗ §4.1, §4.4) ---------- */
  drawPostFx() {
    x.drawImage(GfxCache.vignette(), 0, 0, W, H);

    if (this.hurtFlash > 0) {
      x.save();
      x.globalAlpha = Math.min(1, this.hurtFlash / 16);
      x.drawImage(GfxCache.hurtBorder(), 0, 0, W, H);
      x.restore();
    }

    this.drawFlashes();
  }
});