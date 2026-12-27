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
let missStreak = 0;
let hintTimer = null;
let santaLaughPlaying = false;

const PROGRESS_KEY = 'elochki-progress-v1';
const AUDIO_KEY = 'elochki-audio-v1';

// Семь бумажных записок на ёлке — по одной на каждую загадку.
// Остальные декоративные записки с картинки остаются частью сцены.
const NOTE_RIDDLE_MAP = { 0: 1, 14: 2, 2: 3, 7: 4, 4: 5, 8: 6, 9: 7 };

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
const sceneEl       = document.getElementById('scene');
const readDoneEl    = document.getElementById('readDone');
const readTotalEl   = document.getElementById('readTotal');
const effectsToggle = document.getElementById('effectsToggle');
let snowLimit = 80;

/* ---------- запуск ---------- */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}

function initGame() {
  configureQuizNotes();
  noteEls.forEach(function (note) {
    if (note.dataset.riddleId) note.addEventListener('click', onNoteClick);
  });
  objectEls.forEach(function (obj) {
    obj.addEventListener('click', onObjectClick);
  });
  if (sceneEl) sceneEl.addEventListener('click', onSceneClick);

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
  restoreProgress();
  if (readTotalEl) readTotalEl.textContent = String(TOTAL);
  updateHud();
  renderReadList();
  startSnow();

  document.addEventListener('keydown', onKeyDown);

  if (found.size === TOTAL) {
    window.setTimeout(function () { showSanta({ silent: true }); }, 350);
  } else if (read.size > 0 || found.size > 0) {
    window.setTimeout(function () {
      toast('↩️ Прогресс восстановлен: прочитано ' + read.size + ' из ' + TOTAL + ', найдено ' + found.size + '.');
    }, 450);
  }
}

/* ---------- сохранение прогресса ---------- */
function configureQuizNotes() {
  noteEls.forEach(function (note, index) {
    const riddleId = NOTE_RIDDLE_MAP[index];
    if (!riddleId) {
      note.hidden = true;
      note.tabIndex = -1;
      note.setAttribute('aria-hidden', 'true');
      return;
    }
    note.dataset.riddleId = String(riddleId);
  });
}

function validRiddleIds(values) {
  if (!Array.isArray(values)) return [];
  const ids = values.filter(function (id) {
    return Number.isInteger(id) && id >= 1 && id <= TOTAL;
  });
  return Array.from(new Set(ids));
}

function loadProgress() {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    const savedRead = validRiddleIds(saved && saved.read);
    const savedFound = validRiddleIds(saved && saved.found).filter(function (id) {
      return savedRead.indexOf(id) !== -1;
    });
    return { read: new Set(savedRead), found: new Set(savedFound) };
  } catch (e) {
    return null;
  }
}

function saveProgress() {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify({
      read: Array.from(read),
      found: Array.from(found)
    }));
  } catch (e) { /* приватный режим или хранилище недоступно */ }
}

function clearProgress() {
  try {
    window.localStorage.removeItem(PROGRESS_KEY);
  } catch (e) { /* хранилище недоступно */ }
}

function restoreProgress() {
  const saved = loadProgress();
  if (!saved) return;
  read = saved.read;
  found = saved.found;

  Array.from(found).forEach(function (riddleId, slotIndex) {
    const riddle = RIDDLES.filter(function (r) { return r.id === riddleId; })[0];
    if (!riddle) return;
    fillSlot(riddle, slotIndex);
    objectEls.forEach(function (obj) {
      if (obj.dataset.object === riddle.object) obj.classList.add('found');
    });
  });
}

/* ---------- записки с загадками ---------- */
function onNoteClick(event) {
  const riddleId = Number(event.currentTarget.dataset.riddleId);
  const riddle = RIDDLES.filter(function (r) { return r.id === riddleId; })[0];
  if (!riddle) return;

  playRustle();
  openRiddle(riddle);
}

function openRiddle(riddle) {
  currentRiddle = riddle;
  read.add(riddle.id);
  saveProgress();
  resetHintState();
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
  if (readDoneEl) readDoneEl.textContent = String(read.size);
  updateNoteHighlights();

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

function updateNoteHighlights() {
  noteEls.forEach(function (note) {
    const riddleId = Number(note.dataset.riddleId);
    if (!riddleId) return;
    const isRead = read.has(riddleId);
    note.classList.toggle('is-unread', !isRead);
    note.classList.toggle('is-read', isRead);
    note.classList.toggle('read', isRead);
    note.disabled = isRead;
    note.setAttribute('aria-label', isRead
      ? 'Загадка №' + riddleId + ' уже прочитана'
      : 'Непрочитанная записка с загадкой №' + riddleId);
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
  resetHintState();
  fillSlot(riddle);
  updateHud();
  saveProgress();

  objectEls.forEach(function (o) {
    if (o.dataset.object === riddle.object) o.classList.add('found');
  });

  toast('✅ ' + riddle.emoji + ' ' + riddle.answer + ' — найден!');

  if (found.size === TOTAL) {
    // Запускаем смех прямо внутри пользовательского клика — так браузеры
    // надёжнее разрешают звук, а музыка успевает приглушиться к появлению Деда Мороза.
    playSantaLaugh();
    window.setTimeout(function () { showSanta({ laughStarted: true }); }, 1400);
  }
}

/* ---------- подсказки после промахов ---------- */
function resetHintState() {
  missStreak = 0;
  if (hintTimer) {
    window.clearTimeout(hintTimer);
    hintTimer = null;
  }
  objectEls.forEach(function (obj) { obj.classList.remove('hint'); });
}

function onSceneClick(event) {
  if (event.target.closest && event.target.closest('.note, .object')) return;
  if (!sceneEl) return;

  const pending = RIDDLES.filter(function (r) {
    return read.has(r.id) && !found.has(r.id);
  });
  if (!pending.length) return;

  missStreak += 1;
  if (missStreak < 3) return;
  missStreak = 0;

  const sceneRect = sceneEl.getBoundingClientRect();
  if (!sceneRect.width || !sceneRect.height) return;
  const pointerX = (event.clientX - sceneRect.left) / sceneRect.width;
  const pointerY = (event.clientY - sceneRect.top) / sceneRect.height;

  let nearest = null;
  pending.forEach(function (riddle) {
    const obj = objectEls.filter(function (el) { return el.dataset.object === riddle.object; })[0];
    if (!obj) return;
    const rect = obj.getBoundingClientRect();
    const centerX = (rect.left + rect.width / 2 - sceneRect.left) / sceneRect.width;
    const centerY = (rect.top + rect.height / 2 - sceneRect.top) / sceneRect.height;
    const distance = Math.hypot(pointerX - centerX, pointerY - centerY);
    if (!nearest || distance < nearest.distance) {
      nearest = { riddle: riddle, el: obj, distance: distance };
    }
  });
  if (!nearest) return;

  resetHintState();
  void nearest.el.offsetWidth;
  nearest.el.classList.add('hint');
  hintTimer = window.setTimeout(function () {
    nearest.el.classList.remove('hint');
    hintTimer = null;
  }, 3200);

  let message = '❄️ Холодно! Мы подсветили место, где спрятана одна из отгадок.';
  if (nearest.distance < 0.16) {
    message = '🔥 Совсем горячо! Отгадка рядом с подсвеченным местом.';
  } else if (nearest.distance < 0.32) {
    message = '🌤 Теплее! Присмотрись к подсвеченной области.';
  }
  toast(message);
}

/* ---------- инвентарь ---------- */
function fillSlot(riddle, slotIndex) {
  const index = typeof slotIndex === 'number' ? slotIndex : found.size - 1;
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
function showSanta(options) {
  options = options || {};
  if (noteModal.classList.contains('active')) closeModal();

  if (!options.silent && !options.laughStarted) playSantaLaugh();

  dmScreen.classList.add('active');
  dmScreen.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  dmScreen.scrollTop = 0;
  window.clearTimeout(toast._timer);
  toastEl.classList.remove('show');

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
  stopSantaLaugh();
  resetHintState();
  clearProgress();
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
    o.classList.remove('found', 'wrong', 'hint');
  });

  noteModal.classList.remove('active');
  noteModal.setAttribute('aria-hidden', 'true');

  dmScreen.classList.remove('active');
  dmScreen.setAttribute('aria-hidden', 'true');

  document.body.classList.remove('no-scroll');
  snowLimit = 80;

  renderReadList();
  startSnow();

  const firstUnreadNote = noteEls.filter(function (note) { return note.classList.contains('is-unread'); })[0];
  if (firstUnreadNote) firstUnreadNote.focus({ preventScroll: true });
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
const MUSIC_VOLUME = 0.16;
const MUSIC_DUCKED_VOLUME = 0.05;
const music = new Audio('bg-music.mp3');
music.loop = true;
music.preload = 'auto';
music.volume = MUSIC_VOLUME;

let musicOn = true;
let effectsOn = true;
let musicStarted = false;
let musicDucked = false;

function loadAudioSettings() {
  try {
    const raw = window.localStorage.getItem(AUDIO_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved && typeof saved.music === 'boolean') musicOn = saved.music;
    if (saved && typeof saved.effects === 'boolean') effectsOn = saved.effects;
  } catch (e) { /* настройки звука по умолчанию */ }
}

function saveAudioSettings() {
  try {
    window.localStorage.setItem(AUDIO_KEY, JSON.stringify({ music: musicOn, effects: effectsOn }));
  } catch (e) { /* хранилище недоступно */ }
}

loadAudioSettings();

function startMusic() {
  if (!musicOn || musicStarted) return;
  musicStarted = true;
  music.volume = musicDucked ? MUSIC_DUCKED_VOLUME : MUSIC_VOLUME;
  try {
    const played = music.play();
    if (played && typeof played.catch === 'function') {
      played.catch(function () {});
    }
  } catch (e) { /* без звука */ }
}

function duckMusicForLaugh() {
  musicDucked = true;
  if (musicOn && musicStarted && !music.paused) music.volume = MUSIC_DUCKED_VOLUME;
}

function restoreMusicAfterLaugh() {
  musicDucked = false;
  if (musicOn && musicStarted) music.volume = MUSIC_VOLUME;
}

function updateAudioToggles() {
  const musicToggle = document.getElementById('soundToggle');
  if (musicToggle) {
    musicToggle.textContent = musicOn ? '🎵' : '🔇';
    musicToggle.classList.toggle('off', !musicOn);
    musicToggle.setAttribute('aria-pressed', String(musicOn));
    musicToggle.setAttribute('aria-label', musicOn ? 'Выключить музыку' : 'Включить музыку');
    musicToggle.title = musicOn ? 'Музыка включена' : 'Музыка выключена';
  }
  if (effectsToggle) {
    effectsToggle.textContent = effectsOn ? '✨' : '🔇';
    effectsToggle.classList.toggle('off', !effectsOn);
    effectsToggle.setAttribute('aria-pressed', String(effectsOn));
    effectsToggle.setAttribute('aria-label', effectsOn ? 'Выключить звуковые эффекты' : 'Включить звуковые эффекты');
    effectsToggle.title = effectsOn ? 'Звуковые эффекты включены' : 'Звуковые эффекты выключены';
  }
}

function setupMusicToggle() {
  const toggle = document.getElementById('soundToggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      musicOn = !musicOn;

      if (musicOn) {
        musicStarted = true;
        music.volume = musicDucked ? MUSIC_DUCKED_VOLUME : MUSIC_VOLUME;
        try {
          const played = music.play();
          if (played && typeof played.catch === 'function') played.catch(function () {});
        } catch (e) { /* без звука */ }
      } else {
        music.pause();
      }

      updateAudioToggles();
      saveAudioSettings();
    });
  }

  if (effectsToggle) {
    effectsToggle.addEventListener('click', function () {
      effectsOn = !effectsOn;
      if (!effectsOn) stopSantaLaugh();
      updateAudioToggles();
      saveAudioSettings();
    });
  }

  updateAudioToggles();

  document.addEventListener('pointerdown', function (event) {
    if (event.target.closest && event.target.closest('#soundToggle')) return;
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

santaAudio.addEventListener('ended', function () {
  santaLaughPlaying = false;
  restoreMusicAfterLaugh();
});

function playSantaLaugh() {
  if (!effectsOn) return;
  try {
    santaAudio.pause();
    if (santaAudio.readyState > 0) santaAudio.currentTime = 0;
    santaAudio.volume = 0.85;
    duckMusicForLaugh();
    const played = santaAudio.play();
    if (played && typeof played.then === 'function') {
      played.then(function () {
        santaLaughPlaying = true;
      }).catch(function () {
        santaLaughPlaying = false;
        restoreMusicAfterLaugh();
      });
    } else {
      santaLaughPlaying = true;
    }
  } catch (e) {
    santaLaughPlaying = false;
    restoreMusicAfterLaugh();
  }
}

function stopSantaLaugh() {
  if (!santaAudio.paused) {
    santaAudio.pause();
    try { santaAudio.currentTime = 0; } catch (e) {}
  }
  santaLaughPlaying = false;
  restoreMusicAfterLaugh();
}

let audioCtx = null;

function playRustle() {
  if (!effectsOn) return;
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
  if (!effectsOn) return;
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
