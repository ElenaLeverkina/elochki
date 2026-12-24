/* ==========================================================
   ОТГАДАЙ ЗАГАДКИ — игровая логика
   Чистый JS, без зависимостей.
   ========================================================== */

/* ---------- загадки ---------- */
const RIDDLES = [
  {
    id: 1,
    emoji: "🧸",
    object: "bear",
    answer: "Плюшевый мишка",
    text: "Бурый, мягкий, пушистый —\nНа ковре сидит, усталый.\nГлазки чёрные, как угольки,\nУши круглые, как пятачки.\nХоть и игрушка — но друзья\nЕго любят, а не шутя!"
  },
  {
    id: 2,
    emoji: "🦖",
    object: "dino",
    answer: "Динозавр",
    text: "Зелёный, хвостатый, с длинной шеей,\nСтоит на ковре, как в пещере древней.\nГлаза круглые, рот раскрыт —\nКазалось бы, страшный — а всего лишь игрушка, друг!\nВ юрскую эпоху он ходил,\nА теперь на полу сидит."
  },
  {
    id: 3,
    emoji: "🕰️",
    object: "clock",
    answer: "Часы на камине",
    text: "Круглое лицо, две руки —\nСтучат весь день, как в музыке.\nСтоит на камне, у окна,\nСчитает время до весны.\nТик-так, тик-так — не устаёт,\nКаждую минуту знает и хранит."
  },
  {
    id: 4,
    emoji: "🚗",
    object: "car",
    answer: "Деревянная машинка",
    text: "Жёлтая, без бензина,\nЕдет по полу — без машинки.\nКруглые колёсики вместо шин,\nА руль — палочка из дерева.\nДвигатель не ревёт, а тихо шуршит —\nПо ковру катится, как в жизни."
  },
  {
    id: 5,
    emoji: "🧶",
    object: "pyramid",
    answer: "Пирамидка",
    text: "Цветные кольца, один стержень —\nСтроится башенка вчерне.\nКрасное, жёлтое, синее, зелёное —\nКаждое кольцо — своё.\nРебёнок ставит, строит, считает —\nА потом роняет и смеётся."
  },
  {
    id: 6,
    emoji: "🥛",
    object: "milk",
    answer: "Молоко",
    text: "Белое, как снег зимний,\nСтоит в стакане, тихо, мирно.\nНе вода, а сродни воде,\nПьют его и взрослые, и дети.\nИз него получится сыр,\nИ мороженое — до сих пор!\nА без него на свете нет\nНи кофе, ни каши — поверь."
  },
  {
    id: 7,
    emoji: "🍪",
    object: "cookies",
    answer: "Печенье",
    text: "Круглое, как солнышко,\nС шоколадными пятнышками.\nВ духовке румяное пеклось,\nИ ванилью ароматилось.\nС молоком — лучшая пара,\nВ Новый год — на столе всегда.\nХрустящее, сладкое, тёплое —\nКто его не любит, тот странный, наверное."
  }
];

/* ---------- состояние ---------- */
const TOTAL = RIDDLES.length;
let found = new Set();   // id найденных загадок
let read = new Set();    // id прочитанных загадок
let currentRiddle = null;

/* ---------- элементы ---------- */
const noteEls       = Array.prototype.slice.call(document.querySelectorAll('.note'));
const objectEls     = Array.prototype.slice.call(document.querySelectorAll('.object'));
const inventoryGrid = document.getElementById('inventory-grid');
const foundCountEl  = document.getElementById('found-count');
const progressEl    = document.getElementById('progress');
const progressFill  = document.getElementById('progress-fill');
const noteModal     = document.getElementById('note-modal');
const noteNumberEl  = noteModal.querySelector('.note-number');
const noteTextEl    = noteModal.querySelector('.note-text');
const noteAnswerEl  = noteModal.querySelector('.note-answer');
const answerBtn     = document.getElementById('answerBtn');
const dmScreen      = document.getElementById('dm-screen');
const notePaperEl   = noteModal.querySelector('.note-paper');
const noteMetaEl    = document.getElementById('note-meta');
const noteFromEl    = document.getElementById('note-from');
const noteToEl      = document.getElementById('note-to');
const restartBtn    = dmScreen.querySelector('.btn-restart');
const snowContainer = document.getElementById('snow-container');
const toastEl       = document.getElementById('toast');
let snowLimit = 80;

/* ---------- запуск ---------- */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}

function initGame() {
  noteEls.forEach(function (note) {
    note.addEventListener('click', onNoteClick);
  });
  objectEls.forEach(function (obj) {
    obj.addEventListener('click', onObjectClick);
  });

  answerBtn.addEventListener('click', showAnswer);

  Array.prototype.forEach.call(document.querySelectorAll('.dm-note'), function (item, index) {
    item.addEventListener('click', function () {
      playChime();
      item.classList.remove('pop');
      void item.offsetWidth;
      item.classList.add('pop');

      currentRiddle = null;
      const from = item.querySelector('.dm-note-from .dm-note-value').textContent.trim();
      const to = item.querySelector('.dm-note-to .dm-note-value').textContent.trim();
      const text = item.querySelector('.dm-note-text').textContent.trim();
      showPaper('📜 Записка коллеги', String(index + 1), text, null, { from: from, to: to });
    });
  });

  buildSceneLights();
  setupMusicToggle();
  updateHud();
  renderReadList();
  startSnow();

  document.addEventListener('keydown', onKeyDown);
}

/* ---------- записки с загадками ---------- */
function onNoteClick() {
  playRustle();

  let riddle = RIDDLES.filter(function (r) { return !read.has(r.id); })[0];
  if (!riddle) riddle = RIDDLES.filter(function (r) { return !found.has(r.id); })[0];
  if (!riddle) riddle = RIDDLES[0];

  openRiddle(riddle);
}

function openRiddle(riddle) {
  currentRiddle = riddle;
  read.add(riddle.id);
  renderReadList();
  showPaper('📜 Загадка', String(riddle.id), riddle.text, riddle.answer);
}

function showPaper(label, number, text, answer, meta) {
  const labelEl = document.getElementById('note-label');
  if (labelEl) labelEl.textContent = label;

  noteNumberEl.textContent = number;
  noteTextEl.textContent = text;

  const isColleagueNote = Boolean(meta);
  notePaperEl.classList.toggle('is-colleague-note', isColleagueNote);
  noteMetaEl.hidden = !isColleagueNote;
  noteFromEl.textContent = isColleagueNote ? meta.from : '';
  noteToEl.textContent = isColleagueNote ? meta.to : '';

  if (answer) {
    noteAnswerEl.querySelector('span').textContent = answer;
    noteAnswerEl.hidden = true;
    answerBtn.hidden = false;
    answerBtn.textContent = 'Показать ответ';
  } else {
    noteAnswerEl.hidden = true;
    answerBtn.hidden = true;
  }

  noteModal.classList.add('active');
  noteModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');

  window.setTimeout(function () {
    var dialog = noteModal.querySelector('.modal-content');
    if (dialog) dialog.focus({ preventScroll: true });
  }, 40);
}

/* ---------- список прочитанных записок ---------- */
function renderReadList() {
  const list = document.getElementById('readList');
  if (!list) return;

  list.innerHTML = '';

  if (read.size === 0) {
    const empty = document.createElement('p');
    empty.className = 'read-empty';
    empty.textContent = 'Пока пусто — открой записку на ёлке.';
    list.appendChild(empty);
    return;
  }

  RIDDLES.filter(function (r) { return read.has(r.id); })
    .sort(function (a, b) { return a.id - b.id; })
    .forEach(function (r) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'read-item';

      const title = document.createElement('b');
      title.textContent = 'Загадка №' + r.id;

      const snippet = document.createElement('span');
      snippet.textContent = r.text.split('\n')[0].slice(0, 58) + '…';

      btn.append(title, snippet);
      btn.addEventListener('click', function () { openRiddle(r); });
      list.appendChild(btn);
    });
}

function showAnswer() {
  if (!currentRiddle) return;
  noteAnswerEl.hidden = false;
  answerBtn.hidden = true;
}

function closeModal() {
  if (!noteModal.classList.contains('active')) return;

  noteModal.classList.remove('active');
  noteModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
}

/* ---------- клик по предмету ---------- */
function onObjectClick(event) {
  const el = event.currentTarget;
  const key = el.dataset.object;
  if (!key) return;

  const riddle = RIDDLES.filter(function (r) { return r.object === key; })[0];
  if (!riddle) return;

  if (found.has(riddle.id)) {
    toast(riddle.emoji + ' ' + riddle.answer + ' уже найден');
    return;
  }

  if (!read.has(riddle.id)) {
    el.classList.remove('wrong');
    void el.offsetWidth;
    el.classList.add('wrong');
    toast('Сначала прочитай загадку на ёлке 📜');
    return;
  }

  collect(riddle);
}

function collect(riddle) {
  found.add(riddle.id);
  fillSlot(riddle);
  updateHud();

  objectEls.forEach(function (o) {
    if (o.dataset.object === riddle.object) o.classList.add('found');
  });

  toast('✅ ' + riddle.emoji + ' ' + riddle.answer + ' — найден!');

  if (found.size === TOTAL) {
    window.setTimeout(showSanta, 1400);
  }
}

/* ---------- инвентарь ---------- */
function fillSlot(riddle) {
  const index = found.size - 1;
  const slot = inventoryGrid.querySelector('.slot[data-slot="' + index + '"]');
  if (!slot) return;

  slot.classList.remove('empty');
  slot.classList.add('filled');

  const emoji = document.createElement('span');
  emoji.className = 'slot-emoji';
  emoji.textContent = riddle.emoji;
  slot.appendChild(emoji);
}

function updateHud() {
  foundCountEl.textContent = String(found.size);
  const percent = (found.size / TOTAL) * 100;
  progressFill.style.width = percent + '%';
  if (progressEl) progressEl.setAttribute('aria-valuenow', String(found.size));
}

/* ---------- финал ---------- */
function showSanta() {
  if (noteModal.classList.contains('active')) closeModal();

  try {
    const laugh = santaAudio.cloneNode(true);
    laugh.volume = 0.85;
    const played = laugh.play();
    if (played && typeof played.catch === 'function') played.catch(function () {});
  } catch (e) { /* без звука */ }

  dmScreen.classList.add('active');
  dmScreen.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');

  snowLimit = 100;
  intensifySnow();

  window.setTimeout(function () {
    if (restartBtn) restartBtn.focus({ preventScroll: true });
  }, 400);
}

function intensifySnow() {
  for (let i = 0; i < 46; i++) createSnowflake(true);
}

/* ---------- перезапуск ---------- */
function restartGame() {
  found = new Set();
  read = new Set();
  currentRiddle = null;

  foundCountEl.textContent = '0';
  progressFill.style.width = '0%';
  if (progressEl) progressEl.setAttribute('aria-valuenow', '0');

  Array.prototype.forEach.call(inventoryGrid.querySelectorAll('.slot'), function (slot) {
    slot.classList.remove('filled');
    slot.classList.add('empty');
    const emoji = slot.querySelector('.slot-emoji');
    if (emoji) emoji.remove();
  });

  objectEls.forEach(function (o) {
    o.classList.remove('found', 'wrong');
  });

  noteModal.classList.remove('active');
  noteModal.setAttribute('aria-hidden', 'true');

  dmScreen.classList.remove('active');
  dmScreen.setAttribute('aria-hidden', 'true');

  document.body.classList.remove('no-scroll');
  snowLimit = 80;

  renderReadList();
  startSnow();

  if (noteEls[0]) noteEls[0].focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- подсказка ---------- */
function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  window.clearTimeout(toast._timer);
  toast._timer = window.setTimeout(function () {
    toastEl.classList.remove('show');
  }, 2600);
}

/* ---------- клавиатура ---------- */
function onKeyDown(event) {
  if (!noteModal.classList.contains('active')) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    closeModal();
    return;
  }

  if (event.key === 'Tab') {
    const focusables = noteModal.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])');
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

/* ---------- огоньки гирлянд и ёлки ---------- */
const GARLAND_PATHS = [
  // левая гирлянда: угол → вниз по стене → по каминной полке влево
  [[5, 6.5], [9, 5.5], [12, 6], [14, 8], [15.2, 11], [15.9, 16], [16, 22], [15.9, 28], [15.7, 34], [15.4, 39], [14, 42], [11.5, 43]],
  // правая гирлянда: угол → вниз по оконной раме
  [[96, 10], [93, 9.5], [90, 9.5], [87.5, 10.5], [86, 12.5], [85.3, 17], [85, 22], [85.2, 27], [85.4, 32], [85.6, 37], [85.6, 41]]
];

let fxSeed = 20261209;
function fxRand() {
  fxSeed = (fxSeed * 1103515245 + 12345) % 2147483648;
  return fxSeed / 2147483648;
}

function makeBulb(x, y, size, delay) {
  const bulb = document.createElement('span');
  bulb.className = 'bulb';
  bulb.style.left = x.toFixed(2) + '%';
  bulb.style.top = y.toFixed(2) + '%';
  bulb.style.width = size.toFixed(1) + 'px';
  bulb.style.height = size.toFixed(1) + 'px';
  bulb.style.setProperty('--delay', (-delay).toFixed(2) + 's');
  bulb.style.setProperty('--dur', (1.5 + fxRand() * 2).toFixed(2) + 's');
  return bulb;
}

function buildSceneLights() {
  const layer = document.getElementById('scene-fx');
  if (!layer) return;

  const frag = document.createDocumentFragment();

  GARLAND_PATHS.forEach(function (path) {
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i];
      const b = path[i + 1];
      const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const steps = Math.max(1, Math.round(dist / 1.35));

      for (let s = 0; s < steps; s++) {
        const t = (s + 0.5) / steps;
        const x = a[0] + (b[0] - a[0]) * t + (fxRand() - 0.5) * 0.5;
        const y = a[1] + (b[1] - a[1]) * t + (fxRand() - 0.5) * 0.5;
        frag.appendChild(makeBulb(x, y, 3.8 + fxRand() * 1.8, fxRand() * 4));
      }
    }
  });

  for (let i = 0; i < 40; i++) {
    const t = Math.pow(fxRand(), 0.72);
    const y = 12 + t * 49;
    const half = 2 + t * 10;
    const x = 71.5 + (fxRand() * 2 - 1) * half;
    frag.appendChild(makeBulb(x, y, 2.6 + fxRand() * 2, fxRand() * 5));
  }

  layer.appendChild(frag);
}

/* ---------- фоновая музыка ---------- */
const music = new Audio('bg-music.mp3');
music.loop = true;
music.preload = 'auto';
music.volume = 0.16;

let musicOn = true;
let musicStarted = false;

function startMusic() {
  if (!musicOn || musicStarted) return;
  musicStarted = true;
  const played = music.play();
  if (played && typeof played.catch === 'function') {
    played.catch(function () {});
  }
}

function setupMusicToggle() {
  const toggle = document.getElementById('soundToggle');
  if (!toggle) return;

  toggle.addEventListener('click', function () {
    musicOn = !musicOn;

    if (musicOn) {
      musicStarted = true;
      const played = music.play();
      if (played && typeof played.catch === 'function') played.catch(function () {});
    } else {
      music.pause();
    }

    toggle.textContent = musicOn ? '🔊' : '🔇';
    toggle.classList.toggle('off', !musicOn);
    toggle.setAttribute('aria-pressed', String(musicOn));
    toggle.setAttribute('aria-label', musicOn ? 'Выключить музыку' : 'Включить музыку');
  });

  document.addEventListener('pointerdown', function (event) {
    if (event.target.closest && event.target.closest('.sound-toggle')) return;
    startMusic();
  }, { once: true });

  document.addEventListener('keydown', startMusic, { once: true });
}

/* ---------- шуршание бумаги ---------- */
const RUSTLE_SRC = 'page-flip-sound.mp3';
const rustleAudio = new Audio(RUSTLE_SRC);
rustleAudio.preload = 'auto';

const CHIME_SRC = 'glass-chime.mp3';
const chimeAudio = new Audio(CHIME_SRC);
chimeAudio.preload = 'auto';

const SANTA_SRC = 'santa-laugh.mp3';
const santaAudio = new Audio(SANTA_SRC);
santaAudio.preload = 'auto';

let audioCtx = null;

function playRustle() {
  try {
    const sample = rustleAudio.cloneNode(true);
    sample.volume = 0.8;
    const played = sample.play();
    if (played && typeof played.catch === 'function') {
      played.catch(function () {
        playSynthRustle();
      });
    }
  } catch (e) {
    playSynthRustle();
  }
}

function playChime() {
  try {
    const sample = chimeAudio.cloneNode(true);
    sample.volume = 0.75;
    const played = sample.play();
    if (played && typeof played.catch === 'function') {
      played.catch(function () {});
    }
  } catch (e) { /* без звука */ }
}

function ensureAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
    } catch (e) {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function playSynthRustle() {
  const ctx = ensureAudio();
  if (!ctx) return;

  const dur = 0.38 + Math.random() * 0.18;
  const rate = ctx.sampleRate;
  const len = Math.floor(rate * dur);
  const buffer = ctx.createBuffer(1, len, rate);
  const ch = buffer.getChannelData(0);

  let amp = 0.55;
  for (let i = 0; i < len; i++) {
    const t = i / rate;
    amp += (Math.random() - 0.5) * 0.22;
    if (amp < 0.18) amp = 0.18;
    if (amp > 1) amp = 1;
    const attack = Math.min(1, t / 0.02);
    const decay = Math.exp(-t * 4.6);
    ch[i] = (Math.random() * 2 - 1) * attack * decay * amp;
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 2300 + Math.random() * 900;
  band.Q.value = 0.7;

  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 1100;

  const gain = ctx.createGain();
  gain.gain.value = 0.38;

  src.connect(band);
  band.connect(hp);
  hp.connect(gain);
  gain.connect(ctx.destination);

  src.start(0);
  src.onended = function () {
    try { src.disconnect(); } catch (e) {}
  };
}
/* ---------- снег ---------- */
const SNOW_SYMBOLS = ['❄', '❅', '❆', '•', '✳', '∗'];
let snowTimer = null;

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function startSnow() {
  stopSnow();

  for (let i = 0; i < 26; i++) createSnowflake(false);

  snowTimer = window.setInterval(function () {
    if (snowContainer.childElementCount < snowLimit) {
      createSnowflake(false);
    }
  }, 200);
}

function stopSnow() {
  if (snowTimer) {
    window.clearInterval(snowTimer);
    snowTimer = null;
  }
  snowContainer.innerHTML = '';
}

function createSnowflake(big) {
  if (!snowContainer) return;
  if (snowContainer.childElementCount >= snowLimit) return;

  const flake = document.createElement('span');
  flake.className = 'snowflake';
  flake.textContent = SNOW_SYMBOLS[Math.floor(Math.random() * SNOW_SYMBOLS.length)];

  const size = big ? rand(16, 30) : rand(6, 13);
  const duration = big ? rand(7, 12) : rand(9, 19);

  flake.style.left = rand(0, 100).toFixed(2) + '%';
  flake.style.fontSize = size.toFixed(1) + 'px';
  flake.style.opacity = (big ? rand(0.55, 0.95) : rand(0.25, 0.75)).toFixed(2);
  flake.style.setProperty('--drift', rand(-70, 70).toFixed(0) + 'px');
  flake.style.animationDuration = duration.toFixed(2) + 's';
  flake.style.animationDelay = (-Math.random() * duration).toFixed(2) + 's';

  flake.addEventListener('animationend', function () {
    flake.remove();
  }, { once: true });

  snowContainer.appendChild(flake);
}



