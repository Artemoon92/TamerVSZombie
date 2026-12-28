/* ============================================================================
   МОДУЛЬ 1: КОНФИГУРАЦИЯ, ЭКОНОМИКА, МАГАЗИН И БАЛАНС (js/1-config.js)
   ============================================================================ */

const CONFIG = {
  // Настройки героя (Тамерлана)
  player: {
    startX: 200,
    startY: 360,
    maxHp: 100,
    baseSpeed: 2.1,
    baseDmg: 1.0,
    sideConeDmgRatio: 0.75, // Боковые лучи конуса наносят 75% урона
    bulletSpeed: 7.0,
    baseCooldown: 15,
    minCooldown: 6,         // Потолок скорострельности (10 залпов/сек вместо 15)
    maxResist: 0.60,        // Кап защиты 60%
    invFrames: 45,
    maxPassiveWave: 4,      // Пассивный прирост только на сюжетных уровнях 1-4
    waveDmgStep: 0.08,      // +8% урона за отдел (Ур. 1-4)
    waveFireStep: 0.04,     // +4% скорострельности за отдел (Ур. 1-4)
  },
  // Тряска экрана: ПОЛНОСТЬЮ ОТКЛЮЧЕНА по требованию игрока (комфорт).
  // enabled:false — addShake игнорирует любые события, draw() не смещает и не масштабирует кадр.
  shake: {
    enabled: false,   // главный рубильник тряски
    scale: 0,         // амплитуда = 0 (доп. защита)
    max: 0,
    decay: 0.84,
    overscan: false,  // зум-компенсация больше не нужна
  },

  // Настройки волн и прогрессивного режима «Переработка» (Ур. 5+)
  waves: {
    baseTotal: 25,
    addPerWave: 10,
    overtimeBaseTotal: 52,
    overtimeAddPerWave: 10,
    waveCap: [0, 13, 15, 16, 16],
    overtimeMaxCap: 24,
    spawnRate: [0, 32, 28, 25, 22],
    overtimeMinSpawnRate: 13,
    speedScalePerWave: 0.015,
    maxSpeedScaleStory: 0.18,
    maxSpeedScaleOvertime: 0.32,
    // Нелинейный рост HP зомби в Переработке: 1 + L*0.45 + L^2*0.12
    overtimeHpLinear: 0.45,
    overtimeHpQuad: 0.12,
    overtimeDmgAddStep: 3
  },

  // Экономика, монеты и сбор трофеев
  economy: {
    coinValues: { reg: 1, run: 1, spit: 2, tank: 3 },
    overtimeFodderCoinChance: 0.55, // На Ур. 5+ с обычных и бегунов монета падает с шансом 55%
    maxBossMinionDrops: 6,
    baseBossGold: 20,
    perWaveBossGold: 5,
    baseCoinLife: 600,     // 10 секунд
    magnetCoinLife: 840,   // 14 секунд (с Магнитом Ур. 1+)
    blinkLife: 120,
    magnetRadii: [42, 68, 95],
    magnetGoldBonus: 0.20, // +20% золота на Ур. 2 Магнита
    bossVictoryTimer: 75,  // 1.25 сек притяжения всех трофеев после смерти босса
    tiguanPullTimer: 110,  // 1.8 сек притяжения всех монет и сижек при подборе Тигуана
    trophyPullSpeed: 9.5
  },

  // Характеристики рядовых зомби
  zombies: {
    reg:  { hp: 3.0, s: 0.88, dmg: 12, r: 9 },
    run:  { hp: 1.5, s: 1.68, dmg: 8,  r: 7 },
    tank: { hp: 6.5, guardHp: 4.5, s: 0.68, dmg: 18, r: 17, tacklePrep: 26, tackleCd: 210, slamDmg: 12 },
    spit: { hp: 3.5, s: 0.74, dmg: 10, r: 10, prepTimer: 32, shootCd: 170, spitDmg: 10, puddleR: 25, puddleLife: 210 }
  },

  // Характеристики 4 Боссов
  bosses: {
    // Нелинейный рост HP боссов в Переработке: 1 + L*0.55 + L^2*0.15
    overtimeHpLinear: 0.55,
    overtimeHpQuad: 0.15,
    overtimeDmgMultStep: 0.18,
    overtimeMinionInterval: 250,
    1: {
      type: 'nekich', name: 'НЕКИЧ',
      x: 200, y: 38, r: 20, s: 0.82, hp: 105, maxHp: 105,
      timer: 100, touchDmg: 16, dashDmg: 22, quakeDmg: 20, waveDmg: 12
    },
    2: {
      type: 'colossus', name: 'КОЛОСС',
      x: 200, y: 38, r: 14, s: 1.35, hp: 135, maxHp: 135,
      timer: 105, touchDmg: 16, slashDmg: 20, dashDmg: 18
    },
    3: {
      type: 'zomboslav', name: 'ЗОМБИСЛАВ',
      x: 200, y: 45, r: 15, s: 0.96, hp: 145, maxHp: 145,
      timer: 125, kickerCd: 95, guardTimer: 360, guardInterval: 660,
      akDuration: 180, akFireRate: 10,
      touchDmg: 16, kickerDmg: 12, bombDmg: 12, akDmg: 10
    },
    4: {
      type: 'tyomik', name: 'ТЁМИК',
      x: 200, y: 38, r: 15, s: 1.02, hp: 230, maxHp: 230,
      timer: 115, grabCd: 85,
      touchDmg: 16, slamDmg: 20, spinDmg: 20, puckDmg: 14, spikeDmg: 18
    }
  },

  // Бонусы на арене и дроп сижек
  bonuses: {
    cigDropChance: 0.07,
    cigPityKills: 14,
    cigHealRatio: 0.20,
    cigLife: 720,
    coffeeDuration: 420,
    coffeeSpeedMult: 1.35,
    coffeeFireMult: 1.40,
    hookahDuration: 300,
    tiguanWarnTimer: 45,
    tiguanSpeed: 6.4,
    tiguanBossDmgRatio: 0.25
  }
};

const LEVEL_NAMES = [
  '',
  'УРОВЕНЬ 1: КАБИНЕТ',
  'УРОВЕНЬ 2: КИКЕРНАЯ',
  'УРОВЕНЬ 3: КУРИЛКА',
  'УРОВЕНЬ 4: ПЕРЕГОВОРКА'
];

const DEPT_NAMES = [
  '',
  'КАБИНЕТ',
  'КИКЕРНАЯ',
  'КУРИЛКА',
  'ПЕРЕГОВОРКА'
];

/* Прайс-лист Магазинчика Мака (Конус макс. 2 ур. = 5 лучей, Рикошет макс. 1 ур. = 1 отскок) */
const SHOP_ITEMS = [
  { id: 'cone',     tag: 'Оружие',     title: 'Конусный залп',              max: 2,  prices: [75, 150],           desc: '+2 боковых потока пуль (75% урона) под углом ±15° (макс. 5 лучей).' },
  { id: 'pierce',   tag: 'Оружие',     title: 'Бронебойный патрон',         max: 3,  prices: [45, 80, 120],       desc: 'Пробивает +1 врага (80% ур.) и +25% урона по Танкам (Ур. 3 пробивает щит).' },
  { id: 'shrapnel', tag: 'Оружие',     title: 'Разрывные гильзы / Шрапнель', max: 2, prices: [65, 120],           desc: 'Взрыв убитого зомби осколками в радиусе 115 px (Ур. 1: 4 шт, Ур. 2: 6 шт).' },
  { id: 'ricochet', tag: 'Оружие',     title: 'Рикошет',                    max: 1,  prices: [65],                desc: 'Пули 1 раз отскакивают от стен обратно в толпу (дальность отскока 180 px).' },
  { id: 'knock',    tag: 'Оружие',     title: 'Останавливающий калибр',     max: 1,  prices: [45],                desc: 'Пули отталкивают зомби назад при попадании.' },
  { id: 'caliber',  tag: 'Статы',      title: 'Убойный калибр',             max: 10, prices: [30, 45, 65, 90, 120, 155, 195, 240, 290, 350], desc: '+20% к урону пуль и +8% к скорострельности за уровень.' },
  { id: 'sport',    tag: 'Статы',      title: 'На спорте',                  max: 10, prices: [25, 35, 50, 70, 95, 125, 160, 200, 245, 300], desc: '+20 Макс. HP (и лечит +20), +8% скорости бега и +6% защиты.' },
  { id: 'thorns',   tag: 'Экипировка', title: 'Шипованная броня',           max: 2,  prices: [45, 85],            desc: '+8% защиты. Кольцо при уроне отбрасывает врагов (6 / 12 урона).' },
  { id: 'magnet',   tag: 'Экипировка', title: 'Премиальный магнит',         max: 2,  prices: [25, 50],            desc: 'Ур. 1: радиус 68 px, жизнь монет 14с. Ур. 2: радиус 95 px, +20% золота.' },
  { id: 'shavuha',  tag: 'Расходник',  title: 'Шавуха',                     max: Infinity, basePrice: 20, stepPrice: 10, desc: 'Полностью восстанавливает здоровье (100% HP).' }
];