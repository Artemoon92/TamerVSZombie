/* ============================================================================
   МОДУЛЬ 2B: КЭШ ГРАФИЧЕСКИХ СПРАЙТОВ (js/2b-gfx-cache.js)

   Запекает градиенты/свечения в offscreen-canvas ОДИН раз при старте,
   чтобы в кадровом цикле не создавать createRadialGradient/shadowBlur (см. ТЗ §3.2).
   Использование: x.drawImage(GfxGlow('gold', 40), px - 40, py - 40, 80, 80);
   ============================================================================ */

const GfxCache = (() => {
  const map = new Map();
  const TAU = Math.PI * 2;

  function makeCanvas(size) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    return c;
  }

  /* Мягкое круглое свечение: белый центр -> цвет -> прозрачный край */
  function radialSprite(key, stops) {
    if (map.has(key)) return map.get(key);
    const S = 128, half = S / 2;
    const c = makeCanvas(S), g = c.getContext('2d');
    const grad = g.createRadialGradient(half, half, 0, half, half, half);
    for (const s of stops) grad.addColorStop(s[0], s[1]);
    g.fillStyle = grad;
    g.fillRect(0, 0, S, S);
    map.set(key, c);
    return c;
  }

  const PRESETS = {
    white:   [[0, 'rgba(255,255,255,0.95)'], [0.35, 'rgba(255,255,255,0.45)'], [1, 'rgba(255,255,255,0)']],
    gold:    [[0, 'rgba(255,236,170,0.9)'],  [0.4, 'rgba(255,190,50,0.4)'],   [1, 'rgba(255,150,20,0)']],
    ember:   [[0, '#fff3b0'], [0.45, 'rgba(255,159,28,0.55)'], [1, 'rgba(255,40,10,0)']],
    blood:   [[0, 'rgba(190,40,30,0.8)'], [0.6, 'rgba(140,20,20,0.35)'], [1, 'rgba(120,10,10,0)']],
    mint:    [[0, 'rgba(167,243,208,0.85)'], [0.45, 'rgba(46,230,177,0.4)'], [1, 'rgba(46,230,177,0)']],
    cyan:    [[0, 'rgba(190,245,255,0.9)'], [0.4, 'rgba(0,229,255,0.45)'], [1, 'rgba(0,180,255,0)']],
    red:     [[0, 'rgba(255,120,140,0.9)'], [0.4, 'rgba(255,23,68,0.5)'], [1, 'rgba(255,23,68,0)']],
    hookah:  [[0, 'rgba(220,245,255,0.45)'], [0.55, 'rgba(77,195,255,0.18)'], [1, 'rgba(77,195,255,0)']],
    moon:    [[0, 'rgba(190,215,255,0.30)'], [0.5, 'rgba(150,180,240,0.12)'], [1, 'rgba(120,150,220,0)']],
    lampWarm:[[0, 'rgba(255,190,70,0.30)'], [0.6, 'rgba(255,170,50,0.12)'], [1, 'rgba(255,160,40,0)']],
    smoke:   [[0, 'rgba(210,215,225,0.30)'], [0.6, 'rgba(180,185,200,0.12)'], [1, 'rgba(170,175,190,0)']]
  };

  function glow(name, radius) {
    const key = 'glow_' + name;
    if (!map.has(key)) radialSprite(key, PRESETS[name] || PRESETS.white);
    return map.get(key);
  }

  /* Звёздообразная вспышка дула (замена shadowBlur-подхода, ТЗ §5.2) */
  function muzzle(color = '#ffcf6a') {
    const key = 'muzzle_' + color;
    if (map.has(key)) return map.get(key);
    const S = 128, half = S / 2;
    const c = makeCanvas(S), g = c.getContext('2d');
    // мягкий ореол
    const grad = g.createRadialGradient(half, half, 0, half, half, half * 0.55);
    grad.addColorStop(0, 'rgba(255,255,240,0.95)');
    grad.addColorStop(0.4, 'rgba(255,180,60,0.5)');
    grad.addColorStop(1, 'rgba(255,120,20,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, S, S);
    // 4 луча
    g.translate(half, half);
    g.fillStyle = color;
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2);
      g.beginPath();
      g.moveTo(0, -half * 0.85);
      g.lineTo(5, -10);
      g.lineTo(-5, -10);
      g.closePath();
      g.fill();
    }
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 4);
      g.globalAlpha = 0.55;
      g.beginPath();
      g.moveTo(0, -half * 0.55);
      g.lineTo(3.5, -8);
      g.lineTo(-3.5, -8);
      g.closePath();
      g.fill();
    }
    map.set(key, c);
    return c;
  }

  /* Виньетка 400x640 — один drawImage вместо per-frame createRadialGradient (ТЗ §4.1) */
  function vignette() {
    const key = 'vignette';
    if (map.has(key)) return map.get(key);
    const c = makeCanvas(W * dpr), g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const grad = g.createRadialGradient(W / 2, H / 2, 165, W / 2, H / 2, 360);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(5,4,12,0.42)');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    map.set(key, c);
    return c;
  }

  /* Красная рамка-вспышка урона (ТЗ §4.4) */
  function hurtBorder() {
    const key = 'hurtBorder';
    if (map.has(key)) return map.get(key);
    const c = makeCanvas(W * dpr), g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const grad = g.createRadialGradient(W / 2, H / 2, 170, W / 2, H / 2, 350);
    grad.addColorStop(0, 'rgba(255,25,65,0)');
    grad.addColorStop(0.75, 'rgba(255,25,65,0.10)');
    grad.addColorStop(1, 'rgba(255,25,65,0.55)');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    map.set(key, c);
    return c;
  }

  /* Конус фонарика героя (ТЗ §4.2): светит вдоль локальной оси +X */
  function flashlight() {
    const key = 'flashlight';
    if (map.has(key)) return map.get(key);
    const CW = 260, CH = 160;
    const c = document.createElement('canvas');
    c.width = CW * dpr; c.height = CH * dpr;
    const g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const grad = g.createRadialGradient(0, CH / 2, 6, 0, CH / 2, CW);
    grad.addColorStop(0, 'rgba(255,240,200,0.30)');
    grad.addColorStop(0.55, 'rgba(255,225,160,0.12)');
    grad.addColorStop(1, 'rgba(255,220,150,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, CH / 2);
    g.arc(0, CH / 2, CW, -0.52, 0.52);
    g.closePath();
    g.fill();
    map.set(key, c);
    return c;
  }

  /* Спрайт трассера пули: сегмент вдоль локальной оси +X (ТЗ §5.3) */
  function tracer(colorInner, colorOuter, len) {
    const key = `tracer_${colorInner}_${len}`;
    if (map.has(key)) return map.get(key);
    const c = makeCanvas(len * dpr), g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const grad = g.createLinearGradient(0, 0, len, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.7, colorOuter);
    grad.addColorStop(1, colorInner);
    g.lineCap = 'round';
    g.strokeStyle = grad; g.lineWidth = 5;
    g.beginPath(); g.moveTo(0, len / 2 > 0 ? 4 : 4); g.lineTo(len - 2, 4); g.stroke();
    g.strokeStyle = grad; g.lineWidth = 2;
    g.beginPath(); g.moveTo(len * 0.3, 4); g.lineTo(len - 2, 4); g.stroke();
    map.set(key, c);
    return c;
  }

  return { glow, muzzle, vignette, hurtBorder, flashlight, tracer, map };
})();

/* Object pool частиц (ТЗ §3.3): переиспользование объектов вместо push/filter-аллокаций */
const ParticlePool = {
  free: [],
  acquire() {
    const p = this.free.length ? this.free.pop()
      : { x: 0, y: 0, vx: 0, vy: 0, r: 2, life: 0, maxLife: 1, col: '#fff', kind: 'dot', drag: 1, grav: 0, decal: null };
    return p;
  },
  release(p) {
    if (this.free.length < 700) this.free.push(p);
  }
};
