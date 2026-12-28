/* ============================================================================
   МОДУЛЬ 9: ГЛАВНЫЙ ЦИКЛ 60 FPS, ЭКРАНЫ, МАГАЗИН И ЗАПУСК (js/9-main.js)
   ============================================================================ */

Object.assign(Game, {
  step() {
    if (this.isPaused) return;
    if (this.updateTimers()) return; // Пауза мира во время аниме-вставки бонуса

    this.updatePlayerMovement();
    const allEnemies = this.getActiveEnemies();
    this.updateSmartAim(allEnemies);
    this.updatePlayerShooting(allEnemies);
    this.updateWaveSpawner();
    this.updateBonusSpawnerAndTiguan();

    if (this.updateBullets()) return;
    this.updateZombiesAI();
    if (this.updateCrowdPhysics()) return;
    if (this.updateProjectilesAndHazards()) return;
    if (this.updateBoss()) return;

    this.updatePickupsAndEffects();
    this.updateParticles();      // пул частиц (drag/grav/decal) — ТЗ §3.1
  },

  draw() {
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.save();
    if (this.shake > 0) {
      // Тряска отключена глобально (CONFIG.shake.enabled = false): кадр не смещается и не масштабируется.
      const sCfg = CONFIG.shake || {};
      if (sCfg.enabled !== false && sCfg.overscan !== false) {
        x.translate(W / 2, H / 2);
        x.scale(1.04, 1.04);
        x.translate(-W / 2, -H / 2);
      }
      if (sCfg.enabled !== false) {
        const s = (Math.random() - 0.5) * this.shake;
        // Направленная составляющая: урон сбоку -> преобладает горизонтальный сдвиг
        x.translate(s + this.shakeDx * this.shake * 0.55, s + this.shakeDy * this.shake * 0.55);
      }
      if (!this.bonusSplash || this.bonusSplash.timer <= 0) {
        this.shake *= sCfg.decay ?? 0.84;
        if (this.shake < 0.25) { this.shake = 0; this.shakeDx = 0; this.shakeDy = 0; }
      }
    }

    this.drawLocationBg();
    this.drawAmbientFx();       // живой фон: тон локации, пыль/туман, фонарик (ТЗ §4)
    this.drawEnvironmentAndItems();
    this.drawCorpses();         // падающие трупы зомби (ТЗ §5.1)
    this.drawNekichTelegraphs();
    this.drawProjectiles();
    this.drawAllActors();
    this.drawRings();           // кольцевые hit-pop / shockwave-события
    this.drawParticles();       // пул частиц с типами spark/smoke/blood/glow
    this.drawPostFx();          // виньетка, вспышки, красная рамка урона
    this.drawHUD();
    this.drawBonusSplashOverlay();

    x.restore();
  }
});

/* ---------- FIXED TIMESTEP 60 FPS, ПАУЗА И УПРАВЛЕНИЕ ЭКРАНАМИ ---------- */
const STEP = 1000 / 60;
let lastTime = performance.now();
let accumulator = 0;

function show(id) {
  ['menu', 'pauseModal', 'shopModal', 'over', 'victory'].forEach(i => $(i).hidden = i !== id);$('pauseBtn').hidden = (state !== 'play' || id !== null);
}

function togglePause(forcePause = null) {
  if (state !== 'play' || !$('shopModal').hidden) return;
  const nextState = (forcePause !== null) ? forcePause : !Game.isPaused;
  if (nextState && !Game.isPaused) Game.draw();
  Game.isPaused = nextState;
  resetInput();
  if (Game.isPaused) {
    const locIdx = ((Game.wave - 1) % 4) + 1;
    $('pauseWaveInfo').textContent = Game.wave <= 4
      ? (LEVEL_NAMES[Game.wave] || `УРОВЕНЬ ${Game.wave}`)
      : `ПЕРЕРАБОТКА · УР. ${Game.wave} (${DEPT_NAMES[locIdx]})`;
    show('pauseModal');
  } else {
    lastTime = performance.now();
    accumulator = 0;
    show(null);
  }
}

function start() {
  resetInput();
  Game.init();
  state = 'play';
  lastTime = performance.now();
  accumulator = 0;
  show(null);
}

function over(s) {
  resetInput();
  state = 'over';
  const isNewRecord = saveRecords(s, Game.wave);
  $('score').textContent = s;
  $('bestLine').textContent = formatRecordsText(isNewRecord ? 'Новый рекорд!' : 'Рекорд:');
  show('over');
}

function winGame(s) {
  resetInput();
  state = 'victory';
  const isNewRecord = saveRecords(s, Game.wave);
  $('winScore').textContent = s;
  $('winBestLine').textContent = formatRecordsText(isNewRecord ? 'Новый рекорд кампании!' : 'Рекорд:');
  show('victory');
}

function enterOvertime() {
  resetInput();
  state = 'play';
  Game.openShopModal();
}

function toMenu() {
  resetInput();
  state = 'menu';
  refreshMenuBestLine();
  show('menu');
  preview();
}

$('startBtn').onclick = start;

// Селектор качества графики (ТЗ §6.1)
(() => {
  const sel = document.getElementById('qualitySelect');
  if (!sel) return;
  sel.value = Game.quality;
  sel.onchange = () => Game.setQuality(sel.value);
})();
$('again').onclick = start;
$('toMenu').onclick = toMenu;

$('nextWaveBtn').onclick = () => Game.startNextWaveFromShop();$('overtimeBtn').onclick = enterOvertime;
$('playAgainWin').onclick = start;
$('toMenuWin').onclick = toMenu;

$('pauseBtn').onclick = () => togglePause();
$('resumeBtn').onclick = () => togglePause(false);$('restartPauseBtn').onclick = start;
$('toMenuPauseBtn').onclick = toMenu;

function preview() {
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.fillStyle = '#090712';
  x.fillRect(0, 0, W, H);
}

function loop(now) {
  const dt = Math.min(100, now - lastTime);
  lastTime = now;

  if (state === 'play' && !Game.isPaused) {
    // Авто-дампинг качества графики (ТЗ §6): среднее время кадра > 16 мс ~2 сек -> ступень вниз
    if (Game.autoQuality !== false) {
      Game._perfAvg = Game._perfAvg ? Game._perfAvg * 0.95 + Math.min(dt, 40) * 0.05 : dt;
      if (Game._perfAvg > 16.7) {
        Game._slowFrames = (Game._slowFrames || 0) + 1;
        if (Game._slowFrames > 120 && Game.quality !== 'low') {
          Game.setQuality(Game.quality === 'high' ? 'med' : 'low');
          Game._slowFrames = 0;
          Game._perfAvg = 0;
        }
      } else {
        Game._slowFrames = Math.max(0, (Game._slowFrames || 0) - 2);
      }
    }
    accumulator += dt;
    while (accumulator >= STEP) {
      Game.step();
      accumulator -= STEP;
      if (state !== 'play' || Game.isPaused) break;
    }
    Game.draw();
  }
  requestAnimationFrame(loop);
}

preview();
requestAnimationFrame(loop);