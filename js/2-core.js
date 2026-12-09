/* ============================================================================
   МОДУЛЬ 2: ЯДРО, CANVAS, РЕКОРДЫ, ВВОД И ИНИЦИАЛИЗАЦИЯ (js/2-core.js)
   ============================================================================ */

const cv = document.getElementById('c'), x = cv.getContext('2d'), W = 400, H = 640;
const dpr = Math.min(window.devicePixelRatio || 1, 2);
cv.width = W * dpr;
cv.height = H * dpr;
x.setTransform(dpr, 0, 0, dpr, 0, 0);

/* Закадровый канвас для кэширования статичного фона локаций */
const bgCv = document.createElement('canvas');
const bgX = bgCv.getContext('2d');
bgCv.width = W * dpr;
bgCv.height = H * dpr;

const $ = id => document.getElementById(id);
const store = {
  get(k) { try { return +localStorage.getItem('tam_' + k) || 0; } catch (e) { return 0; } },
  set(k, v) { try { localStorage.setItem('tam_' + k, v); } catch (e) {} }
};

let state = 'menu';

function getRecordKills() {
  return store.get('zombie_record');
}
function getRecordWave() {
  return Math.max(1, store.get('max_wave_record') || 1);
}
function saveRecords(kills, wave) {
  let isNewKillRecord = false;
  if (kills > getRecordKills()) {
    store.set('zombie_record', kills);
    isNewKillRecord = true;
  }
  if (wave > getRecordWave()) {
    store.set('max_wave_record', wave);
  }
  refreshMenuBestLine();
  return isNewKillRecord;
}
function formatRecordsText(prefix = 'Рекорд:') {
  return `${prefix} ${getRecordKills()} 🧟 · Макс. отдел: ${getRecordWave()}`;
}
function refreshMenuBestLine() {
  const el = $('menuBestLine');
  if (el) el.textContent = formatRecordsText('Рекорд:');
}
refreshMenuBestLine();

/* Унифицированные функции скруглений, теней, углов и текста */
function rr(a, b, w, h, r, ctx = x) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(a, b, w, h, r);
  } else {
    r = Math.min(r, w / 2, h / 2);
    ctx.moveTo(a + r, b); ctx.arcTo(a + w, b, a + w, b + h, r); ctx.arcTo(a + w, b + h, a, b + h, r);
    ctx.arcTo(a, b + h, a, b, r); ctx.arcTo(a, b, a + w, b, r); ctx.closePath();
  }
}

function drawShadow(cx, cy, rx, ry, alpha = 0.38, ctx = x) {
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function lerpAngle(a, b, t) {
  let d = b - a;
  while (d < -Math.PI) d += Math.PI * 2;
  while (d > Math.PI) d -= Math.PI * 2;
  return a + d * t;
}

function strokeLabel(text, px, py, fillCol, fontStr, align = 'center') {
  x.font = fontStr; x.textAlign = align; x.textBaseline = 'middle';
  x.lineJoin = 'round'; x.lineWidth = 3.4; x.strokeStyle = '#070510';
  x.strokeText(text, px, py);
  x.fillStyle = fillCol;
  x.fillText(text, px, py);
}

/* Обработка клавиатуры и тач-ввода */
const keys = {};
let touchX = null, touchY = null, pointerActive = false;
const endTouch = () => { pointerActive = false; touchX = null; touchY = null; };
const resetInput = () => {
  for (const k in keys) keys[k] = false;
  endTouch();
};

addEventListener('keydown', e => {
  if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
    if (state === 'play' && $('shopModal').hidden && typeof togglePause === 'function') {
      togglePause();
      return;
    }
  }
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => {
  resetInput();
  if (state === 'play' && !Game.isPaused && $('shopModal').hidden && typeof togglePause === 'function') {
    togglePause(true);
  }
});

function toLocal(e) {
  const r = cv.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H];
}
cv.addEventListener('pointerdown', e => { pointerActive = true; [touchX, touchY] = toLocal(e); });
cv.addEventListener('pointermove', e => { if (pointerActive) [touchX, touchY] = toLocal(e); });
addEventListener('pointerup', endTouch);
addEventListener('pointercancel', endTouch);
cv.addEventListener('pointerleave', endTouch);

/* Базовый объект игры */
const Game = {
  init() {
    const pCfg = CONFIG.player;
    this.nextUid = 1;
    this.x = pCfg.startX;
    this.y = pCfg.startY;
    this.vx = 0; this.vy = 0;
    this.kbVx = 0; this.kbVy = 0;
    this.isGrabbed = false;
    this.hp = pCfg.maxHp;
    this.maxHp = pCfg.maxHp;
    this.displayHp = pCfg.maxHp;

    this.baseSpeed = pCfg.baseSpeed;
    this.speedMult = 1.0;
    this.baseDmg = pCfg.baseDmg;
    this.dmgMult = 1.0;
    this.bulletSpeed = pCfg.bulletSpeed;
    this.baseCooldown = pCfg.baseCooldown;
    this.fireMult = 1.0;
    this.resist = 0.0;

    this.inv = 0; this.t = 0; this.k = 0; this.shake = 0;
    this.hurtFlash = 0;
    this.recoil = 0;
    this.muzzleFlash = 0;
    this.aimAngle = -Math.PI / 2;
    this.targetAimAngle = -Math.PI / 2;
    this.moveAngle = -Math.PI / 2;
    this.isMoving = false;

    // Экономика и уровни предметов в Магазине Мака
    this.gold = 0;
    this.goldBonusCarry = 0;
    this.shavuhaCount = 0;
    this.upgradesTaken = {};
    this.coneStreams = 0;
    this.pierceCount = 0;
    this.shrapnelLvl = 0;
    this.ricochetLvl = 0;
    this.hasKnockback = false;
    this.thornsLvl = 0;
    this.magnetLvl = 0;

    this.z = []; this.b = []; this.bb = [];
    this.coins = []; this.cigs = []; this.bonuses = []; this.puddles = [];
    this.fires = []; this.spikes = []; this.shockwaves = [];
    this.popups = []; this.particles = []; this.tracks = [];
    this.decals = []; this.shells = []; this.ghosts = [];
    this.slashTrails = [];
    this.carpetBombs = [];
    this.tiguan = null;
    this.bonusSplash = null;
    this.killsSinceCig = 0;
    this.bossMinionGoldDrops = 0;
    this.bossVictoryTimer = 0;

    this.buffCoffee = 0;
    this.buffHookah = 0;
    this.slowTime = 0;
    this.acidTick = 0;
    this.fireTick = 0;

    // Любой новый забег всегда стартует с 1-го отдела
    this.wave = 1;
    this.cachedWave = 0;
    this.setupWaveParams();
    saveRecords(0, 1);

    this.boss = null;
    this.bossDelay = 0;
    this.peaceTimer = 0;
    this.spawnDelay = 80;
    this.showBanner(LEVEL_NAMES[1]);
    this.bonusTimer = 480;
    this.isPaused = false;
  },

  setupWaveParams() {
    const pCfg = CONFIG.player;
    const wCfg = CONFIG.waves;
    this.locIdx = ((this.wave - 1) % 4) + 1;
    this.overtimeLvl = Math.max(0, this.wave - 4);

    // Пассивный прирост работает только на уровнях 1-4
    const effWave = Math.min(pCfg.maxPassiveWave, this.wave);
    this.waveDmgBonus = 1 + (effWave - 1) * pCfg.waveDmgStep;
    this.waveFireBonus = 1 + (effWave - 1) * pCfg.waveFireStep;

    if (this.wave <= 4) {
      this.waveTotal = wCfg.baseTotal + (this.wave - 1) * wCfg.addPerWave;
    } else {
      this.waveTotal = wCfg.overtimeBaseTotal + this.overtimeLvl * wCfg.overtimeAddPerWave;
    }
    this.waveSpawned = 0;
    this.bossDmgMult = 1 + this.overtimeLvl * CONFIG.bosses.overtimeDmgMultStep;
  },

  showBanner(text) {
    this.banner = { text, timer: 150, maxTimer: 150 };
  },

  triggerBonusSplash(type) {
    this.bonusSplash = { type, timer: 80, maxTimer: 80 };
  },

  addPopup(px, py, text, col = '#ffffff', life = 68) {
    this.popups.push({ x: px, y: py, text: String(text), col, life, maxLife: life });
  },

  addDecal(px, py, col, r) {
    this.decals.push({ x: px, y: py, col, r, life: 360, maxLife: 360, seed: Math.random() * 6 });
    if (this.decals.length > 45) this.decals.shift();
  }
};