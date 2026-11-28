/* ------------------------------------------------------------------ *
 *  Приложение. Путь ученика — три блока по порядку:
 *  1. Теория: тема прочитана, когда дошли до конца и провели на ней
 *     разумное время.
 *  2. Практика: колода задач крутится, пока каждая не решена вчистую.
 *     Разбор и Claude снимают зачёт по задаче и возвращают её на
 *     следующий круг. Проходной балл — 90% колоды, то есть 4,5 из 5.
 *  3. Экзамен: 16 заданий, 150 минут.
 * ------------------------------------------------------------------ */

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const plain = html => { const d = document.createElement('div'); d.innerHTML = html; return (d.textContent || '').replace(/\s+/g, ' ').trim(); };
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const num1 = n => (Math.round(n * 100) / 100).toString().replace('.', ',');

/* Глифы из HugeIcons (stroke rounded, @hugeicons/core-free-icons 4.3.2) — набор,
   из которого и знак клавиатуры: сетка 24, штрих 1.5, один цвет (currentColor —
   правило 16). Ставятся в разметку по атрибуту data-icon. */
const GLYPH = {
  'home': '<path d="M3 11.9896V14.5C3 17.7998 3 19.4497 4.02513 20.4749C5.05025 21.5 6.70017 21.5 10 21.5H14C17.2998 21.5 18.9497 21.5 19.9749 20.4749C21 19.4497 21 17.7998 21 14.5V11.9896C21 10.3083 21 9.46773 20.6441 8.74005C20.2882 8.01237 19.6247 7.49628 18.2976 6.46411L16.2976 4.90855C14.2331 3.30285 13.2009 2.5 12 2.5C10.7991 2.5 9.76689 3.30285 7.70242 4.90855L5.70241 6.46411C4.37533 7.49628 3.71179 8.01237 3.3559 8.74005C3 9.46773 3 10.3083 3 11.9896Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><path d="M15 21.5V16.5C15 15.0858 15 14.3787 14.5607 13.9393C14.1213 13.5 13.4142 13.5 12 13.5C10.5858 13.5 9.87868 13.5 9.43934 13.9393C9 14.3787 9 15.0858 9 16.5V21.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/>'  /* Home03Icon */,
  'book': '<path d="M7.99978 3.5H6.60021C4.43183 3.5 3.34764 3.5 2.67399 4.17362C2.00034 4.84724 2.00029 5.93144 2.00021 8.09982L2 13.3998C1.99992 15.5684 1.99987 16.6526 2.67353 17.3263C3.34719 18 4.43146 18 6.6 18H8.95042C10.4329 18 11.7092 19.0464 11.9999 20.5V5.5C11.0556 4.24097 9.99989 3.5 7.99978 3.5Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><path d="M16.0001 3.5H17.3997C19.5681 3.5 20.6523 3.5 21.3259 4.17362C21.9996 4.84724 21.9996 5.93144 21.9997 8.09982L21.9999 13.3998C22 15.5684 22 16.6526 21.3264 17.3263C20.6527 18 19.5684 18 17.3999 18H15.0495C13.567 18 12.2907 19.0464 12 20.5V5.5C12.9443 4.24097 14 3.5 16.0001 3.5Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/>'  /* BookOpen01Icon */,
  'practice': '<path d="M12 11.5V12.5M13 12C13 12.5523 12.5523 13 12 13C11.4477 13 11 12.5523 11 12C11 11.4477 11.4477 11 12 11C12.5523 11 13 11.4477 13 12Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><path d="M20.9451 13C20.9814 12.6717 21 12.338 21 12C21 7.02944 16.9706 3 12 3C9.17273 3 6.64996 4.30367 5 6.34267M3.05493 11C3.01863 11.3283 3 11.662 3 12C3 16.9706 7.02944 21 12 21C14.8273 21 17.35 19.6963 19 17.6573" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><path d="M8 7H7C5.58579 7 4.87868 7 4.43934 6.56066C4 6.12132 4 5.41421 4 4V3" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><path d="M16 17H17C18.4142 17 19.1213 17 19.5607 17.4393C20 17.8787 20 18.5858 20 20V21" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/>'  /* RefreshDotIcon */,
  'checklist': '<path d="M11 6L21 6" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"/><path d="M11 12L21 12" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"/><path d="M11 18L21 18" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"/><path d="M3 7.39286C3 7.39286 4 8.04466 4.5 9C4.5 9 6 5.25 8 4" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><path d="M3 18.3929C3 18.3929 4 19.0447 4.5 20C4.5 20 6 16.25 8 15" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/>'  /* CheckListIcon */,
  'user': '<path d="M20 21.0001C19.713 17.269 16.7289 14.3151 12.995 14.0662L12 13.9999C11.6446 14.0096 11.3134 14.0225 11.0008 14.0378C7.3 14.2192 4.28417 17.3057 4 21.0001" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><circle cx="12" cy="6.99988" r="4" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/>'  /* UserIcon */,
  'arrow-left': '<path d="M5.5 12.002H19" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><path d="M10.9999 18.002C10.9999 18.002 4.99998 13.583 4.99997 12.0019C4.99996 10.4208 11 6.00195 11 6.00195" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/>'  /* ArrowLeft02Icon */,
  'arrow-right': '<path d="M18.5 12L4.99997 12" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><path d="M13 18C13 18 19 13.5811 19 12C19 10.4188 13 6 13 6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/>'  /* ArrowRight02Icon */,
  'arrow-down': '<path d="M12 18.502V5.00195" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><path d="M18 13.002C18 13.002 13.5811 19.0019 12 19.002C10.4188 19.002 6 13.002 6 13.002" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/>'  /* ArrowDown02Icon */,
  'check': '<path d="M5 14L8.5 17.5L19 6.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/>'  /* Tick02Icon */,
  'chat': '<path d="M21.5 12C21.5 17.2467 17.2467 21.5 12 21.5C10.3719 21.5 8.8394 21.0904 7.5 20.3687C5.63177 19.362 4.37462 20.2979 3.26592 20.4658C3.09774 20.4913 2.93024 20.4302 2.80997 20.31C2.62741 20.1274 2.59266 19.8451 2.6935 19.6074C3.12865 18.5818 3.5282 16.6382 2.98341 15C2.6698 14.057 2.5 13.0483 2.5 12C2.5 6.75329 6.75329 2.5 12 2.5C17.2467 2.5 21.5 6.75329 21.5 12Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><path d="M12.1257 12H12.0007M8.125 12H8M16.125 12H16M12.2507 12C12.2507 12.1381 12.1388 12.25 12.0007 12.25C11.8627 12.25 11.7507 12.1381 11.7507 12C11.7507 11.8619 11.8627 11.75 12.0007 11.75C12.1388 11.75 12.2507 11.8619 12.2507 12ZM8.25 12C8.25 12.1381 8.13807 12.25 8 12.25C7.86193 12.25 7.75 12.1381 7.75 12C7.75 11.8619 7.86193 11.75 8 11.75C8.13807 11.75 8.25 11.8619 8.25 12ZM16.25 12C16.25 12.1381 16.1381 12.25 16 12.25C15.8619 12.25 15.75 12.1381 15.75 12C15.75 11.8619 15.8619 11.75 16 11.75C16.1381 11.75 16.25 11.8619 16.25 12Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/>'  /* BubbleChatIcon */
};
const icon = name => '<svg class="ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">' + (GLYPH[name] || '') + '</svg>';
function paintIcons(root) {
  (root || document).querySelectorAll('[data-icon]').forEach(el => {
    if (!el.querySelector(':scope > svg.ico')) el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon));
  });
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.hidden = true; }, 3000);
}

/* --------------------------- прогресс --------------------------- */

const LS_KEY = 'oge-inf-2027-progress';
const blankState = () => ({
  v: 2, theory: {}, tests: {}, pos: {}, exams: [],
  p2mark: {}, p2check: {}, robot: {}, py: {}, ext: [], freeOrder: false, theme: 'auto', updatedAt: 0
});
let state = blankState();
let dbDoc = null, saveTimer = null, lastSaved = '';

const posStat = p => (state.pos[p] || (state.pos[p] = { tries: 0, right: 0 }));
const theoryOf = p => (state.theory[p] || (state.theory[p] = { read: false, secs: 0 }));
const testOf = p => (state.tests[p] || (state.tests[p] = { passed: false, best: 0, runs: 0 }));

function mergeState(remote) {
  if (!remote || typeof remote !== 'object') return;
  if ((remote.updatedAt || 0) < (state.updatedAt || 0)) return;
  const s = blankState();
  for (const k of Object.keys(s)) if (remote[k] !== undefined) s[k] = remote[k];
  state = s;
}
/* Тема: «как в системе» — по отметке, которую ставит сам просмотрщик
   (data-theme на корне), а без неё — по настройке устройства. Явный выбор
   в профиле важнее обоих и уезжает в облако вместе с прогрессом. */
function prefersLight() {
  const host = document.documentElement.dataset.theme;
  if (host === 'light' || host === 'dark') return host === 'light';
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
}
function applyTheme(choice) {
  const t = choice || (state && state.theme) || 'auto';
  const light = t === 'light' || (t === 'auto' && prefersLight());
  document.documentElement.classList.toggle('theme-light', light);
}
(function earlyTheme() {
  let t = 'auto';
  try { const raw = localStorage.getItem(LS_KEY); if (raw) t = JSON.parse(raw).theme || 'auto'; } catch (e) { /* нет хранилища */ }
  applyTheme(t);
  try {
    new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => applyTheme());
  } catch (e) { /* старый браузер — тема останется как есть */ }
})();

function saveLocal() { try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* приватный режим */ } }
function loadLocal() {
  try { const raw = localStorage.getItem(LS_KEY); if (raw) mergeState(JSON.parse(raw)); }
  catch (e) { /* нечитаемо — начинаем с чистого */ }
}

let renderPending = false;
function scheduleBars() {
  if (renderPending) return;
  renderPending = true;
  requestAnimationFrame(() => { renderPending = false; renderOverview(); });
}

function save() {
  state.updatedAt = Date.now();
  if (state.exams.length > 50) state.exams = state.exams.slice(-50);
  saveLocal();
  scheduleBars();
  if (!dbDoc) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const body = JSON.stringify(state);
    if (body === lastSaved) return;
    try { await dbDoc.set(JSON.parse(body)); lastSaved = body; setSync('on', 'в облаке'); }
    catch (e) { setSync('off', 'не сохранилось'); }
  }, 700);
}

let syncState = { cls: '', text: 'локально' };
function setSync(cls, text) {
  syncState = { cls: cls || '', text };
  const n = $('#sync');
  n.className = 'sync ' + syncState.cls;
  $('span', n).textContent = text;
  if (currentView === 'settings') renderSettings();
}

async function initCloud() {
  loadLocal();
  render();
  let db = null;
  try { db = await window.claude?.use?.('db'); } catch (e) { db = null; }
  if (!db) { setSync('', 'локально'); return; }
  dbDoc = db.doc('progress/main');
  try {
    const snap = await dbDoc.get();
    if (snap.exists) { mergeState(snap.data()); saveLocal(); }
    setSync('on', 'в облаке');
    render();
  } catch (e) { setSync('off', 'облако недоступно'); dbDoc = null; return; }
  try {
    dbDoc.onSnapshot(snap => {
      if (!snap.exists) return;
      const d = snap.data();
      if (!d || (d.updatedAt || 0) <= (state.updatedAt || 0)) return;
      mergeState(d); saveLocal(); render();
    }, () => setSync('off', 'связь потеряна'));
  } catch (e) { /* подписка не обязательна */ }
}

/* ------------------------- проверка ответа ------------------------- */

const normText = s => String(s).toLowerCase().replace(/ё/g, 'е').replace(/[^0-9a-zа-я]/g, '');
const normNum = s => String(s).replace(/\s/g, '').replace(/,/g, '.').replace(/^\+/, '');

function checkAnswer(task, raw) {
  const given = String(raw == null ? '' : raw).trim();
  if (!given) return { ok: false, empty: true };
  if (task.kind === 'exec' && task.exec) {
    const seq = given.replace(/[^12]/g, '');
    if (!seq) return { ok: false, why: 'Ответ — цепочка номеров команд, только цифры 1 и 2.' };
    if (seq.length > task.exec.max) return { ok: false, why: `Команд не больше ${task.exec.max}, а здесь ${seq.length}.` };
    let x = task.exec.from;
    for (const ch of seq) x = applyOp(x, task.exec.ops[Number(ch) - 1]);
    return x === task.exec.to
      ? { ok: true, why: `${task.exec.from} → ${task.exec.to} за ${seq.length} команд${seq.length === 1 ? 'у' : ''}.` }
      : { ok: false, why: `Эта цепочка приводит к ${x}, а нужно ${task.exec.to}.` };
  }
  if (task.kind === 'number') return { ok: task.ans.some(a => normNum(a) === normNum(given)) };
  if (task.kind === 'order') return { ok: task.ans.some(a => String(a).replace(/\D/g, '') === given.replace(/\D/g, '')) };
  return { ok: task.ans.some(a => normText(a) === normText(given)) };
}

/* --------------------------- рисование --------------------------- */

function graphSvg(nodes, edges) {
  const names = Object.keys(nodes);
  const xs = names.map(n => nodes[n][0]), ys = names.map(n => nodes[n][1]);
  const pad = 30;
  const w = Math.max(...xs) + pad * 1.6, h = Math.max(...ys) + pad;
  const midx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const midy = (Math.min(...ys) + Math.max(...ys)) / 2;
  let s = `<svg class="graph" viewBox="0 0 ${Math.round(w)} ${Math.round(h)}" width="${Math.round(w)}" role="img" aria-label="Схема дорог между городами">`;
  s += `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#c8a35c" stroke="none"/></marker></defs>`;
  for (const [a, b] of edges) {
    const [x1, y1] = nodes[a], [x2, y2] = nodes[b];
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
    const off = 9;
    s += `<line x1="${x1 + dx / L * off}" y1="${y1 + dy / L * off}" x2="${x2 - dx / L * (off + 4)}" y2="${y2 - dy / L * (off + 4)}" marker-end="url(#ar)"/>`;
  }
  for (const n of names) {
    const [x, y] = nodes[n];
    const left = x <= midx, up = y <= midy;
    s += `<circle cx="${x}" cy="${y}" r="4.5"/>`
      + `<text x="${x + (left ? -9 : 9)}" y="${y + (up ? -9 : 19)}" text-anchor="${left ? 'end' : 'start'}">${n}</text>`;
  }
  return s + '</svg>';
}

function robotSvg(field, target, painted, botAt) {
  const C = 20, W = field.w, H = field.h;
  const xs = target.map(p => Number(p.split(',')[0])), ys = target.map(p => Number(p.split(',')[1]));
  const x0 = Math.max(0, Math.min(...xs) - 2), x1 = Math.min(W - 1, Math.max(...xs) + 3);
  const y0 = Math.max(0, Math.min(...ys) - 2), y1 = Math.min(H - 1, Math.max(...ys) + 3);
  const cw = (x1 - x0 + 1) * C, ch = (y1 - y0 + 1) * C;
  const px = x => (x - x0) * C, py = y => (y - y0) * C;
  let s = `<svg class="robot" viewBox="0 0 ${cw} ${ch}" role="img" aria-label="Поле Робота">`;
  const need = new Set(target);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const k = x + ',' + y;
    if (painted && painted.has(k)) s += `<rect class="${need.has(k) ? 'p' : 'miss'}" x="${px(x)}" y="${py(y)}" width="${C}" height="${C}"/>`;
    else if (need.has(k) && painted) s += `<rect class="miss" x="${px(x)}" y="${py(y)}" width="${C}" height="${C}" opacity=".35"/>`;
    else if (need.has(k)) s += `<rect class="p" x="${px(x)}" y="${py(y)}" width="${C}" height="${C}" opacity=".5"/>`;
  }
  for (let y = y0; y <= y1 + 1; y++) s += `<line class="g" x1="0" y1="${py(y)}" x2="${cw}" y2="${py(y)}"/>`;
  for (let x = x0; x <= x1 + 1; x++) s += `<line class="g" x1="${px(x)}" y1="0" x2="${px(x)}" y2="${ch}"/>`;
  for (const k of field.hw) {
    const [x, y] = k.split(',').map(Number);
    if (x < x0 || x > x1 || y < y0 || y > y1 + 1) continue;
    s += `<line class="w" x1="${px(x)}" y1="${py(y)}" x2="${px(x) + C}" y2="${py(y)}"/>`;
  }
  for (const k of field.vw) {
    const [x, y] = k.split(',').map(Number);
    if (x < x0 || x > x1 + 1 || y < y0 || y > y1) continue;
    s += `<line class="w" x1="${px(x)}" y1="${py(y)}" x2="${px(x)}" y2="${py(y) + C}"/>`;
  }
  if (botAt) s += `<circle class="bot" cx="${px(botAt[0]) + C / 2}" cy="${py(botAt[1]) + C / 2}" r="${C * 0.3}"/>`;
  return s + '</svg>';
}

function renderStatement(host, task) {
  host.innerHTML = task.html;
  if (task.graph) {
    const g = G2027.n.find(x => x.id === task.graph);
    if (g) host.insertAdjacentHTML('beforeend', graphSvg(g.nodes, g.edges));
  }
  if (task.graphData) host.insertAdjacentHTML('beforeend', graphSvg(task.graphData.nodes, task.graphData.edges));
}

function answerInput(kind) {
  const hint = { number: 'число', text: 'слово или набор букв', order: 'последовательность цифр', exec: 'номера команд' }[kind] || 'ответ';
  const inp = el('input', 'field');
  inp.type = 'text'; inp.autocomplete = 'off'; inp.spellcheck = false;
  inp.placeholder = 'Ответ: ' + hint;
  inp.setAttribute('aria-label', 'Ответ');
  return inp;
}
const originLabel = t => t.generated ? 'Задача генератора' : `Демовариант ФИПИ ${t.year}`;

/* Плитка показателя: капс-заголовок сверху, крупное значение снизу. */
const stat = (k, v, unit) =>
  `<div class="stat"><span class="stat-k">${esc(k)}</span><span class="stat-v">${esc(v)}${unit ? `<small>${esc(unit)}</small>` : ''}</span></div>`;

/* --------------------------- маршруты --------------------------- */

let currentView = 'overview';
const TAB_OF = { article: 'theory', test: 'practice' };
/* Первый уровень — пять разделов таббара, без стрелки назад; на нём и живёт
   нижнее меню. Статья и тест — второй уровень: там стрелка назад в навбаре. */
const FIRST_LEVEL = ['overview', 'theory', 'practice', 'exam', 'settings'];
const TITLE = { overview: 'Главная', theory: 'Теория', practice: 'Практика', exam: 'Экзамен', settings: 'Профиль', article: 'Тема', test: 'Тест' };
let navBack = null;   /* куда ведёт стрелка назад на втором уровне */
const setNavTitle = t => { $('#nav-title').textContent = t; };

/* Большой заголовок, как в iOS: на первом уровне название экрана стоит в
   самой странице, а в навбаре проявляется, только когда он уехал вверх.
   Иначе на экране два одинаковых заголовка подряд. */
let titleObs = null;
function watchLargeTitle(v) {
  if (titleObs) titleObs.disconnect();
  const nt = $('#nav-title');
  const sec = document.getElementById('view-' + v);
  const big = FIRST_LEVEL.includes(v) && sec && sec.querySelector('h1, h2');
  if (!big || !('IntersectionObserver' in window)) { nt.classList.remove('is-quiet'); return; }
  nt.classList.add('is-quiet');
  titleObs = new IntersectionObserver(([e]) => nt.classList.toggle('is-quiet', e.isIntersecting),
    { rootMargin: '-76px 0px 0px 0px' });
  titleObs.observe(big);
}

function setLevel() {
  const running = currentView === 'exam' && exam && !exam.done;
  const first = FIRST_LEVEL.includes(currentView) && !running;
  document.body.dataset.level = first ? 'first' : 'second';
  $('#nav-back').hidden = first || running;
  $('#nav-mark').hidden = !first || running;
}

function show(v) {
  if (currentView === 'article' && v !== 'article') stopReading();
  currentView = v;
  $$('.view').forEach(s => { s.hidden = s.id !== 'view-' + v; });
  const tab = TAB_OF[v] || v;
  $$('#tabs button, #botnav button').forEach(b => b.setAttribute('aria-current', b.dataset.view === tab ? 'page' : 'false'));
  $('#brand').setAttribute('aria-current', v === 'overview' ? 'page' : 'false');
  setNavTitle(TITLE[v] || '');
  if (v !== 'article' && v !== 'test') navBack = null;
  watchLargeTitle(v);
  setLevel();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

/* ---------------------- сводные показатели ---------------------- */

const theoryDone = () => THEORY.filter(t => theoryOf(t.pos).read).length;
const testsDone = () => PLAN.filter(p => testOf(p.pos).passed).length;
const bestExam = () => state.exams.reduce((m, e) => Math.max(m, e.total || 0), 0);

function projection() {
  let sum = 0;
  for (let p = 1; p <= 12; p++) { const st = posStat(p); if (st.tries) sum += st.right / st.tries; }
  sum += Number(state.p2mark[13] || 0) + Number(state.p2mark[14] || 0);
  if (state.robot['stairs-up-down'] && state.robot['stairs-up-down'].ok) sum += 2;
  if (state.py && state.py.ok) sum += 2;
  return Math.floor(sum);
}
const markFor = n => (GRADES.find(g => n >= g.from && n <= g.to) || GRADES[GRADES.length - 1]).mark;

function setBar(id, part, whole) {
  const bar = $(id);
  if (!bar) return;
  const pct = whole ? Math.min(100, Math.round(part / whole * 100)) : 0;
  $('i', bar).style.width = pct + '%';
  bar.classList.toggle('done', whole > 0 && part >= whole);
}

function paintBars() {
  setBar('#theory-bar', theoryDone(), THEORY.length);
  setBar('#practice-bar', testsDone(), PLAN.length);
  setBar('#exam-bar', bestExam(), 21);
  const tc = $('#theory-count'); if (tc) tc.textContent = `прочитано ${theoryDone()} из ${THEORY.length}`;
  const pc = $('#practice-count'); if (pc) pc.textContent = `сдано ${testsDone()} из ${PLAN.length}`;
  const ec = $('#exam-count'); if (ec) ec.textContent = state.exams.length ? `лучший результат ${bestExam()} из 21` : 'ещё не сдавался';
}

/* ------------------------------- путь ------------------------------- */

function renderOverview() {
  $('#facts').innerHTML = [
    ['Заданий', '16', ''], ['Максимум', '21', 'балл'], ['Время', '150', 'минут'],
    ['Тем в теории', '16', ''], ['Задач в тесте', '5', '']
  ].map(([k, v, u]) => stat(k, v, u)).join('');
  $('#src-quote').textContent = '«Изменения структуры и содержания КИМ отсутствуют» — так спецификация 2027 года описывает отличия от 2026-го.';
  $('#src-date').textContent = SOURCE.status + ' ФИПИ, опубликован ' + SOURCE.published;

  const steps = [
    { n: 1, view: 'theory', title: 'Теория', part: theoryDone(), whole: THEORY.length, unit: 'тем прочитано',
      note: 'Шестнадцать тем — по одной на каждую позицию экзамена. Тема закрывается временем чтения и докруткой до конца.' },
    { n: 2, view: 'practice', title: 'Практика', part: testsDone(), whole: PLAN.length, unit: 'тестов сдано',
      note: 'Колода крутится, пока все задачи не решены вчистую. Подсказка снимает зачёт по задаче. Проходной балл — 4,5 из 5.' },
    { n: 3, view: 'exam', title: 'Экзамен', part: bestExam(), whole: 21, unit: 'баллов',
      note: 'Полный вариант на 150 минут: официальный демовариант ФИПИ или сборный из генератора.' }
  ];
  const host = $('#steps3');
  host.innerHTML = '';
  for (const s of steps) {
    const b = el('button', 'step' + (s.part >= s.whole ? ' full' : ''));
    b.innerHTML = `
      <div class="step-top"><span class="step-n">0${s.n}.</span><span class="step-go" aria-hidden="true">${icon('arrow-right')}</span></div>
      <div class="step-t">${s.title}</div>
      <div class="stats"><div class="stat"><span class="stat-k">${s.unit}</span><span class="stat-v">${s.part}<small>из ${s.whole}</small></span></div></div>
      <div class="pbar${s.part >= s.whole ? ' done' : ''}"><i style="width:${s.whole ? Math.min(100, Math.round(s.part / s.whole * 100)) : 0}%"></i></div>
      <p class="dim">${s.note}</p>`;
    b.onclick = () => {
      show(s.view);
      if (s.view === 'theory') renderTheoryList();
      if (s.view === 'practice') renderTestList();
      if (s.view === 'exam') examVariants();
    };
    host.appendChild(b);
  }

  /* следующий шаг выбирается самим путём, а не вкусом */
  const nextTheory = THEORY.find(t => !theoryOf(t.pos).read);
  const nextTest = PLAN.find(p => testUnlocked(p.pos) && !testOf(p.pos).passed);
  const box = $('#next-up');
  let title, note, act, go;
  if (nextTheory && (!nextTest || nextTheory.pos <= nextTest.pos)) {
    title = `Тема ${nextTheory.pos} · ${nextTheory.title}`;
    note = 'Следующая непрочитанная тема. После неё откроется тест по ней.';
    act = 'Читать тему'; go = () => openArticle(nextTheory.pos);
  } else if (nextTest) {
    const p = PLAN.find(x => x.pos === nextTest.pos);
    const rec = testOf(p.pos);
    const size = DECK_SIZE(p.pos);
    title = `Тест ${p.pos} · ${p.short}`;
    note = !rec.runs ? 'Теория прочитана, тест открыт.'
      : KIND_OF(p.pos) === 'deck'
        ? `Прошлая попытка — ${num1(rec.best)} из ${size}. Нужно ${num1(size * PASS_SHARE)}.`
        : 'Зачёт пока не поставлен: нужен полный результат.';
    act = 'Пройти тест'; go = () => openTest(p.pos);
  } else {
    title = 'Экзамен целиком';
    note = 'Все темы прочитаны и все тесты сданы. Остался полный вариант на 150 минут.';
    act = 'К экзамену'; go = () => { show('exam'); examVariants(); };
  }
  box.innerHTML = `<span class="label">Следующий шаг</span><h3 style="margin:0">${esc(title)}</h3><p class="dim">${esc(note)}</p>`;
  const row = el('div', 'row');
  const b = el('button', 'btn primary', act);
  b.onclick = go;
  row.appendChild(b);
  box.appendChild(row);

  renderScale();
  paintBars();
}

/* ------------------------- шкала отметок ------------------------- */

const MAX_SCORE = 21;
/* Опорные точки: порог аттестата и рекомендованный порог профиля.
   Оба из рекомендаций Рособрнадзора, а не из спецификации. */
const MARKS = [
  { at: 5, name: 'Порог аттестата' },
  { at: 15, name: 'Профильный класс' }
];

function renderScale() {
  const pr = projection();
  $('#proj').textContent = pr;
  $('#proj-mark').textContent = markFor(pr);
  $('#fig-src').textContent = 'Источник: ФИПИ · Рособрнадзор';

  /* Зоны идут по возрастанию отметки, чтобы порядковая рампа читалась
     слева направо: светлее — ниже отметка. */
  const zones = GRADES.slice().sort((a, b) => a.from - b.from);
  const span = MAX_SCORE + 1;                      /* 22 дискретных значения */
  const pct = v => (v / span) * 100;
  const pos = v => ((v + 0.5) / span) * 100;       /* центр значения на оси */

  $('#meter').innerHTML = `
    <div class="meter-track">
      ${zones.map((g, i) => {
        const w = (g.to - g.from + 1) / span * 100;
        return `<button class="meter-zone" style="width:${w}%;--zone:var(--ramp-${i + 1})"
          data-tip="Отметка «${g.mark}» — ${g.from}–${g.to} баллов"
          aria-label="Отметка ${g.mark}: от ${g.from} до ${g.to} первичных баллов"></button>`;
      }).join('')}
    </div>
    ${MARKS.map(m => `<span class="meter-tick" style="left:${pct(m.at)}%"></span>`).join('')}
    <span class="meter-pin" style="left:calc(${pos(pr)}% - 1.5px)" aria-hidden="true"></span>`;

  const axisAt = [0, ...zones.slice(1).map(g => g.from), MAX_SCORE];
  $('#meter-axis').innerHTML = axisAt
    .map(v => `<span style="left:${pos(v)}%">${v}</span>`).join('');

  $('#meter-legend').innerHTML = zones.map((g, i) =>
    `<span><i style="--zone:var(--ramp-${i + 1})"></i>Отметка «${g.mark}» <b>${g.from}–${g.to}</b></span>`).join('');

  $('#meter-marks').innerHTML = MARKS
    .map(m => `<span>${esc(m.name)} <b>${m.at}</b></span>`).join('')
    + `<span>Ваш балл <b>${pr}</b></span>`;

  const done = testsDone();
  $('#kpi').innerHTML = [
    ['Ваш балл', String(pr), 'из 21 · отметка «' + markFor(pr) + '»'],
    ['Порог аттестата', '5', 'ниже — экзамен не сдан'],
    ['Профильный класс', '15', 'рекомендация Рособрнадзора'],
    ['Тестов сдано', `${done}`, `из ${PLAN.length} · это и двигает балл`]
  ].map(([k, v, note]) =>
    `<div class="stat"><span class="stat-k">${esc(k)}</span><span class="stat-v">${v}</span>` +
    `<span class="stat-note">${esc(note)}</span></div>`).join('');

  $('#scale-body').innerHTML = GRADES.map(g =>
    `<tr><td class="m">«${g.mark}»</td><td class="m num">${g.from}–${g.to}</td></tr>`).join('');
  $('#scale-note').textContent = GRADE_NOTE;
}

/* ------------------------------ теория ------------------------------ */

function renderTheoryList() {
  const host = $('#theory-list');
  host.innerHTML = '';
  for (const t of THEORY) {
    const th = theoryOf(t.pos);
    const p = PLAN.find(x => x.pos === t.pos);
    const b = el('button', 'lcard' + (th.read ? ' done' : ''));
    b.innerHTML = `
      <div class="lcard-top">
        <span class="lcard-eyebrow">Тема ${t.pos}</span>
        <span class="lcard-state${th.read ? ' done' : ''}">${th.read ? icon('check') + 'прочитано' : th.secs ? 'начато' : 'не открывалась'}</span>
      </div>
      <div class="lcard-title">${esc(t.title)}</div>
      <div class="stats tight">
        ${stat('Уровень', LEVEL_WORD(p.level))}
        ${stat('Балл', String(p.points))}
        ${stat('Время', String(p.minutes), 'мин')}
      </div>`;
    b.onclick = () => openArticle(t.pos);
    host.appendChild(b);
  }
  renderCodifier();
  paintBars();
}

function renderCodifier() {
  const host = $('#kes');
  if (!host || host.dataset.done) return;
  host.innerHTML = '';
  for (const sec of CODIFIER) {
    const b = el('div', 'kes-sec');
    b.innerHTML = `<span class="label">${esc(sec.section)}</span>`;
    for (const it of sec.items) {
      const row = el('div', 'kes-item');
      const tags = [`<span class="tag">${it.grade} класс</span>`]
        .concat(it.positions.map(p => `<span class="tag hot">позиция ${p}</span>`));
      if (!it.positions.length) tags.push('<span class="tag">в демоварианте не встретилась</span>');
      row.innerHTML = `<div class="kes-code">${it.code}</div>
        <div><div class="kes-text">${esc(it.text)}</div><div class="kes-tags">${tags.join('')}</div></div>`;
      b.appendChild(row);
    }
    host.appendChild(b);
  }
  host.dataset.done = '1';
}

let reading = null, readTimer = null, readObs = null;

function openArticle(pos, backToTestPos) {
  const t = THEORY.find(x => x.pos === pos);
  if (!t) return;
  const p = PLAN.find(x => x.pos === pos);
  show('article');
  navBack = backToTestPos
    ? () => resumeTest(backToTestPos)
    : () => { show('theory'); renderTheoryList(); };
  setNavTitle(backToTestPos ? `Тема ${pos} · к тесту ${backToTestPos}` : `Тема ${pos}`);
  $('#art-label').textContent = `Тема ${pos} из ${THEORY.length} · позиция ${pos} · ${p.short}`;
  $('#art-body').innerHTML = `<h2>${esc(t.title)}</h2>` + t.html;

  /* Боковая колонка забирает ширину, которую тексту отдавать нельзя:
     строка длиннее 78 знаков читается хуже. */
  const rec = testOf(pos);
  const side = $('#art-side');
  side.innerHTML = `
    <div class="card">
      <div class="lcard-top">
        <span class="lcard-eyebrow">Позиция ${pos}</span>
      </div>
      <div class="stats tight" style="margin-top:12px">
        ${stat('Уровень', LEVEL_WORD(p.level))}${stat('Балл', String(p.points))}
        ${stat('Время', String(p.minutes), 'мин')}
      </div>
      <p class="dim" style="margin-top:16px">${esc(p.skill)}</p>
    </div>
    <div class="card">
      <span class="label">Тест по этой теме</span>
      <p class="dim" style="margin-top:8px">${rec.passed
        ? `Сдан на ${num1(rec.best)} из ${DECK_SIZE(pos)}.`
        : theoryOf(pos).read
          ? (rec.runs ? `Прошлая попытка — ${num1(rec.best)} из ${DECK_SIZE(pos)}. Нужно ${num1(DECK_SIZE(pos) * PASS_SHARE)}.` : 'Открыт: тема прочитана.')
          : 'Откроется, когда тема будет прочитана.'}</p>
      <div class="answer" style="margin-top:12px"><button class="btn sm" data-side-test>К тесту ${pos}${icon('arrow-right')}</button></div>
    </div>`;
  const sb = $('[data-side-test]', side);
  if (sb) {
    sb.disabled = !testUnlocked(pos);
    sb.onclick = () => openTest(pos);
  }
  const th = theoryOf(pos);
  reading = { pos, secs: th.secs || 0, est: readingEstimate(t.html), bottom: !!th.read, wasRead: !!th.read };
  paintReadbar();

  if (readObs) readObs.disconnect();
  readObs = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting) && reading && !reading.bottom) {
      reading.bottom = true; paintReadbar(); maybeMarkRead();
    }
  }, { rootMargin: '0px 0px -40px 0px' });
  readObs.observe($('#art-end'));

  clearInterval(readTimer);
  readTimer = setInterval(() => {
    if (!reading || currentView !== 'article' || document.visibilityState !== 'visible') return;
    reading.secs++;
    if (reading.secs % 10 === 0) { theoryOf(pos).secs = reading.secs; save(); }
    paintReadbar();
    maybeMarkRead();
  }, 1000);

  paintNextButton(pos);
}

function paintNextButton(pos) {
  const th = theoryOf(pos);
  const nextT = THEORY.find(x => x.pos > pos);
  const nb = $('#art-next');
  nb.className = 'btn sm' + (th.read ? ' primary' : '');
  nb.innerHTML = !th.read ? 'В конец темы' + icon('arrow-down')
    : (!testOf(pos).passed ? `К тесту ${pos}` : nextT ? `Тема ${nextT.pos}` : 'Все тесты') + icon('arrow-right');
  nb.onclick = () => {
    if (!theoryOf(pos).read) { window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); return; }
    if (!testOf(pos).passed) { openTest(pos); return; }
    if (nextT) { openArticle(nextT.pos); return; }
    show('practice'); renderPracticeTab();
  };
}

function paintReadbar() {
  if (!reading) return;
  const need = Math.max(25, Math.round(reading.est * READ_SHARE));
  const enough = reading.secs >= need;
  const t = $('#art-time');
  t.className = 'st' + (enough ? ' ok' : '');
  t.innerHTML = `На теме <b>${mmss(reading.secs)}</b> из ≈${mmss(reading.est)}`;
  $('i', $('#art-timebar')).style.width = Math.min(100, Math.round(reading.secs / need * 100)) + '%';
  const s = $('#art-scroll');
  s.className = 'st' + (reading.bottom ? ' ok' : '');
  s.innerHTML = `До конца <b>${reading.bottom ? 'пролистано' : 'не пролистано'}</b>`;
}

function maybeMarkRead() {
  if (!reading || reading.wasRead) return;
  const need = Math.max(25, Math.round(reading.est * READ_SHARE));
  if (!(reading.bottom && reading.secs >= need)) return;
  reading.wasRead = true;
  const th = theoryOf(reading.pos);
  th.read = true; th.secs = reading.secs; th.at = Date.now();
  save();
  toast(`Тема ${reading.pos} прочитана — тест по ней открыт`);
  paintNextButton(reading.pos);
}

function stopReading() {
  clearInterval(readTimer); readTimer = null;
  if (readObs) { readObs.disconnect(); readObs = null; }
  if (reading) { theoryOf(reading.pos).secs = reading.secs; save(); reading = null; }
}

/* ----------------------------- практика ----------------------------- */

const PASS_SHARE = 0.9;

/* Правила теста живут одной записью и печатаются в двух местах:
   в шапке практики и на самом экране теста. */
const TEST_RULES = [
  { t: 'Пять задач', x: 'Задача закрывается только тогда, когда ответ верный <b>и</b> по ней не было подсказки.' },
  { t: 'Подсказка снимает зачёт', x: 'Разбор, переход к теории из разбора и вопрос Claude — любое снимает <b>0,5 балла</b>, и ответ по этой задаче уже не засчитывается: задача вернётся на следующем круге в новой формулировке.' },
  { t: 'Ошибка возвращает задачу', x: 'Неверная попытка снимает <b>0,25 балла</b>, и задача тоже уходит на следующий круг.' },
  { t: 'Колода крутится кругами', x: 'Круги идут, пока все задачи не будут закрыты вчистую.' },
  { t: 'Проходной 4,5 из 5', x: 'Взяли — открывается следующая тема. Не взяли — тест проходится заново, и задачи будут другими.' }
];
const rulesList = () => `<div class="rules-cards">${TEST_RULES.map((r, i) => `
  <div class="rule-card">
    <span class="rule-n">0${i + 1}.</span>
    <span class="rule-t">${r.t}</span>
    <span class="rule-x">${r.x}</span>
  </div>`).join('')}</div>`;

/* Переход к теории по этой же позиции — из уже открытой подсказки,
   поэтому ничего дополнительно не снимает. */
function theoryLinkFor(pos) {
  const th = THEORY.find(x => x.pos === pos);
  if (!th) return '';
  return `<div class="answer" style="margin-top:12px"><button class="btn sm" data-theory>Теория: ${esc(th.title)}${icon('arrow-right')}</button></div>`;
}
function wireTheory(box, pos) {
  const b = $('[data-theory]', box);
  if (b) b.onclick = () => openArticle(pos, pos);
}
const DECK_SIZE = pos => (GENERATORS[pos] ? 5 : OFFICIAL.filter(t => t.pos === pos).length);
const KIND_OF = pos => pos <= 12 ? 'deck' : pos === 13 ? 'p13' : pos === 14 ? 'p14' : pos === 15 ? 'robot' : 'python';

function testUnlocked(pos) {
  if (state.freeOrder) return true;
  if (!theoryOf(pos).read) return false;
  if (pos === 1) return true;
  return !!testOf(pos - 1).passed;
}

function renderTestList() {
  $('#practice-rules').innerHTML = `<span class="label">Правила теста</span>${rulesList()}`;
  $('#free-order').checked = !!state.freeOrder;
  const host = $('#test-list');
  host.innerHTML = '';
  for (const p of PLAN) {
    const t = testOf(p.pos);
    const open = testUnlocked(p.pos);
    const kind = KIND_OF(p.pos);
    const size = DECK_SIZE(p.pos);
    const b = el('button', 'lcard' + (t.passed ? ' done' : ''));
    if (!open) b.disabled = true;
    const state_ = !open
      ? (theoryOf(p.pos).read ? 'сдайте тест ' + (p.pos - 1) : 'прочтите тему ' + p.pos)
      : t.passed ? 'сдан' : t.runs ? 'не сдан' : 'не начат';
    const tiles = kind === 'deck'
      ? stat('Задач', String(size)) + stat('Проходной', num1(size * PASS_SHARE)) + stat('Лучший', t.runs ? num1(t.best) : '—')
      : stat('Проверка', kind === 'robot' ? 'Робот' : kind === 'python' ? 'Python' : 'вручную')
        + stat('Зачёт', t.passed ? 'есть' : 'нет')
        + stat('Балл', kind === 'p14' ? String(state.p2mark[14] || 0) + '/3' : kind === 'p13' ? String(state.p2mark[13] || 0) + '/2' : t.passed ? '2/2' : '0/2');
    const note = kind === 'deck' ? 'Колода крутится, пока задачи не закрыты вчистую'
      : kind === 'p13' ? 'Презентация или текст в редакторе, зачёт по чек-листу'
      : kind === 'p14' ? 'Электронная таблица, зачёт по трём вопросам'
      : kind === 'robot' ? 'Проверка на пяти случайных лестницах'
      : 'Проверка запуском на тестах';
    b.innerHTML = `
      <div class="lcard-top">
        <span class="lcard-eyebrow">Тест ${p.pos}</span>
        <span class="lcard-state${t.passed ? ' done' : ''}">${t.passed && open ? icon('check') : ''}${esc(state_)}</span>
      </div>
      <div class="lcard-title">${esc(p.short)}</div>
      <div class="stats tight">${tiles}</div>
      <p class="dim" style="margin:0">${esc(note)}</p>`;
    if (open) b.onclick = () => openTest(p.pos);
    host.appendChild(b);
  }
  paintBars();
}

/* --------------------------- колода задач --------------------------- */

let run = null;

function freshCard(pos, slot, usedIds) {
  /* Задание, которому нужны файлы, в браузере не решить. Если у позиции
     есть генератор со своим каталогом (позиция 12), такие пропускаем. */
  const official = OFFICIAL.filter(t => t.pos === pos && !usedIds.has(t.id) && !(t.needsFiles && GENERATORS[pos]));
  /* официальные формулировки идут первыми: это настоящий экзамен */
  if (slot < 2 && official.length) return official[0];
  if (GENERATORS[pos]) {
    const t = generate(pos, (Date.now() ^ Math.floor(Math.random() * 1e9) ^ (slot * 7919)) >>> 0);
    if (t) return t;
  }
  return official[0] || OFFICIAL.filter(t => t.pos === pos)[0] || null;
}

function buildDeck(pos) {
  const size = DECK_SIZE(pos);
  const used = new Set();
  const cards = [];
  for (let i = 0; i < size; i++) {
    const t = freshCard(pos, i, used);
    if (!t) break;
    if (!t.generated) used.add(t.id);
    cards.push({ slot: i, task: t, penalty: 0, closed: false, help: false, charged: false });
  }
  return { pos, cards, round: 1, at: 0, finished: false };
}

const runScore = () => run.cards.reduce((s, c) => s + Math.max(0, 1 - c.penalty), 0);
const runPass = () => run.cards.length * PASS_SHARE;

/* Возврат из теории в незаконченный тест: колода и круг сохраняются. */
function resumeTest(pos) {
  if (run && run.pos === pos && !run.finished) { show('test'); showCard(); return; }
  openTest(pos);
}

function openTest(pos) {
  const kind = KIND_OF(pos);
  show('test');
  const p = PLAN.find(x => x.pos === pos);
  $('#test-label').textContent = `Тест ${pos} · ${p.short}`;
  navBack = () => { show('practice'); renderPracticeTab(); };
  setNavTitle(`Тест ${pos}`);
  const rules = $('#test-rules');
  rules.hidden = kind !== 'deck';
  if (kind === 'deck') rules.innerHTML = '<summary>Правила теста</summary>' + rulesList();
  if (kind === 'deck') { run = buildDeck(pos); paintDeck(); showCard(); }
  else {
    run = null;
    $('#test-score').textContent = 'зачёт ставится за полный результат';
    $('#test-deck').innerHTML = '';
    renderPracticum($('#test-host'), pos);
  }
}

function paintDeck() {
  if (!run) return;
  $('#test-deck').innerHTML = run.cards.map((c, i) =>
    `<i class="${c.closed ? 'shut' : i === run.at ? 'now' : c.penalty > 0 ? 'hurt' : ''}"></i>`).join('');
  const shut = run.cards.filter(c => c.closed).length;
  $('#test-score').innerHTML = `<div class="stats tight tiles">
    <div class="stat"><span class="stat-k">Круг</span><span class="stat-v">${run.round}</span></div>
    <div class="stat"><span class="stat-k">Закрыто</span><span class="stat-v">${shut}<small>из ${run.cards.length}</small></span></div>
    <div class="stat"><span class="stat-k">Баллы</span><span class="stat-v">${num1(runScore())}<small>из ${run.cards.length}</small></span></div>
  </div>`;
}

function showCard() {
  if (!run) return;
  if (run.cards.every(c => c.closed)) return finishRun();
  if (run.cards[run.at] && run.cards[run.at].closed) return nextCard();
  const card = run.cards[run.at];
  const host = $('#test-host');
  host.innerHTML = '';
  const shell = el('div', 'shell');
  const inner = el('div', 'inner');
  const task = el('div', 'task');
  task.innerHTML = `<div class="task-head">
      <h3>Задача ${run.at + 1} из ${run.cards.length}</h3>
      <span class="origin">${originLabel(card.task)}</span>
    </div>
    <div class="stmt" data-stmt></div>
    <div data-answer></div>
    <div data-verdict></div>`;
  inner.appendChild(task);
  shell.appendChild(inner);
  host.appendChild(shell);

  const stmt = $('[data-stmt]', task);
  renderStatement(stmt, card.task);
  if (card.task.needsFiles) {
    stmt.insertAdjacentHTML('beforeend',
      `<p class="dim" style="margin-top:12px">Это задание выполняется на компьютере: нужен каталог с файлами из архива ФИПИ. Выполните его в системе, а ответ впишите здесь.</p>`);
  }
  const ansBox = el('div', 'answer');
  const inp = answerInput(card.task.kind);
  ansBox.appendChild(inp);
  $('[data-answer]', task).appendChild(ansBox);
  const vb = $('[data-verdict]', task);

  const row = el('div', 'answer');
  const checkBtn = el('button', 'btn primary', 'Проверить');
  const solBtn = el('button', 'btn quiet', 'Показать разбор · −0,5');
  const askBtn = el('button', 'btn quiet', 'Спросить Claude · −0,5');
  row.append(checkBtn, solBtn, askBtn);
  task.appendChild(row);
  const solBox = el('div');
  task.appendChild(solBox);
  if (card.help) { solBox.innerHTML = `<div class="warnbox">Ответ по этой задаче уже не засчитывается: она вернётся на следующем круге в новой формулировке.</div>` + theoryLinkFor(run.pos); wireTheory(solBox, run.pos); }

  const charge = () => {
    if (!card.charged) { card.penalty += 0.5; card.charged = true; }
    card.help = true;
    paintDeck(); save();
  };

  checkBtn.onclick = () => {
    const res = checkAnswer(card.task, inp.value);
    if (res.empty) { vb.innerHTML = `<div class="verdict">Введите ответ — тогда проверю.</div>`; return; }
    const st = posStat(run.pos);
    st.tries++; if (res.ok) st.right++;
    if (res.ok && !card.help) {
      card.closed = true;
      vb.innerHTML = `<div class="verdict ok"><b>Верно.</b> Задача закрыта${res.why ? '. ' + esc(res.why) : '.'}</div>`;
      paintDeck(); save();
      setTimeout(nextCard, 700);
      return;
    }
    if (res.ok) {
      vb.innerHTML = `<div class="verdict"><b>Ответ верный,</b> но зачёт не идёт: была подсказка. Задача вернётся на следующем круге.</div>`;
      paintDeck(); save();
      setTimeout(nextCard, 1000);
      return;
    }
    card.penalty += 0.25;
    vb.innerHTML = `<div class="verdict no"><b>Неверно.</b> ${esc(res.why || 'Задача вернётся на следующем круге. Разбор можно посмотреть, но он снимет зачёт по ней.')}</div>`;
    paintDeck(); save();
    setTimeout(nextCard, 1200);
    return;
  };
  solBtn.onclick = () => {
    charge();
    solBox.innerHTML = `<div class="sol"><span class="label" style="display:block;margin-bottom:6px">Разбор</span>${esc(card.task.sol)}</div>
      <div class="warnbox" style="margin-top:12px">Ответ по этой задаче уже не засчитывается: она вернётся на следующем круге в новой формулировке. Пока так — перечитайте теорию, это уже ничего не стоит.</div>`
      + theoryLinkFor(run.pos);
    wireTheory(solBox, run.pos);
  };
  askBtn.onclick = () => {
    charge();
    if (!$('.warnbox', solBox)) {
      solBox.innerHTML = `<div class="warnbox">Ответ по этой задаче уже не засчитывается: она вернётся на следующем круге в новой формулировке. Пока так — перечитайте теорию, это уже ничего не стоит.</div>`
        + theoryLinkFor(run.pos);
      wireTheory(solBox, run.pos);
    }
    openChat({
      ctx: `Тест ${run.pos} · задача ${run.at + 1}`,
      seed: `Задание ОГЭ по информатике, позиция ${run.pos}:\n\n${plain(card.task.html)}\n\nПодскажи, как к нему подойти. Готовый ответ пока не давай.`
    });
  };
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); checkBtn.click(); } };
  setTimeout(() => inp.focus(), 30);
  paintDeck();
}

function nextCard() {
  if (!run || run.finished) return;
  const n = run.cards.length;
  for (let k = 1; k <= n; k++) {
    const i = (run.at + k) % n;
    if (!run.cards[i].closed) {
      if (i <= run.at) startRound();
      run.at = i;
      showCard();
      return;
    }
  }
  finishRun();
}

/* Новый круг: задачи без зачёта возвращаются — и в новой
   формулировке там, где позиция это позволяет. */
function startRound() {
  run.round++;
  for (const c of run.cards) {
    if (c.closed) continue;
    c.help = false; c.charged = false;
    if (GENERATORS[run.pos]) {
      const t = generate(run.pos, (Date.now() ^ Math.floor(Math.random() * 1e9) ^ (c.slot * 104729)) >>> 0);
      if (t) c.task = t;
    }
  }
  toast(`Круг ${run.round}: вернулись задачи без зачёта`);
}

function finishRun() {
  if (run.finished) return;
  run.finished = true;
  const score = runScore(), need = runPass();
  const rec = testOf(run.pos);
  rec.runs = (rec.runs || 0) + 1;
  rec.best = Math.max(rec.best || 0, score);
  const passed = score >= need - 1e-9;
  if (passed) rec.passed = true;
  save();
  const nextP = PLAN.find(p => p.pos === run.pos + 1);
  const host = $('#test-host');
  host.innerHTML = '';
  const shell = el('div', 'shell');
  const inner = el('div', 'inner');
  inner.innerHTML = `<div class="stats big"><div class="stat">
      <span class="stat-k">Колода пройдена · итог</span>
      <span class="stat-v">${num1(score)}<small>из ${run.cards.length} · нужно ${num1(need)}</small></span>
    </div></div>
    <div class="${passed ? 'okbox' : 'warnbox'}" style="margin-top:16px">${passed
      ? (nextP ? `Порог взят. Открылся тест ${nextP.pos} — ${esc(nextP.short)}.` : 'Порог взят. Все тесты пройдены — остался экзамен целиком.')
      : `Порог ${num1(need)} не взят: за подсказки и неверные попытки снято ${num1(run.cards.length - score)}. Пройдите тест заново — задачи будут другими.`}</div>`;
  const row = el('div', 'answer');
  row.style.marginTop = '16px';
  const again = el('button', 'btn' + (passed ? '' : ' primary'), 'Пройти заново');
  again.onclick = () => openTest(run.pos);
  row.appendChild(again);
  if (passed && nextP) {
    const ready = theoryOf(nextP.pos).read || state.freeOrder;
    const go = el('button', 'btn primary', ready ? `К тесту ${nextP.pos}` : `К теме ${nextP.pos}`);
    go.onclick = () => ready ? openTest(nextP.pos) : openArticle(nextP.pos);
    row.appendChild(go);
  }
  const back = el('button', 'btn quiet', 'Все тесты');
  back.onclick = () => { show('practice'); renderTestList(); };
  row.appendChild(back);
  inner.appendChild(row);
  shell.appendChild(inner);
  host.appendChild(shell);
  paintDeck();
}

/* ------------------------ практикум 13–16 ------------------------ */

function renderPracticum(host, pos) {
  host.innerHTML = '';
  const kind = KIND_OF(pos);
  if (kind === 'p13') return renderP13(host);
  if (kind === 'p14') return renderP14(host);
  if (kind === 'robot') return renderRobot(host);
  return renderPython(host);
}

function markTest(pos, ok) {
  const rec = testOf(pos);
  rec.runs = (rec.runs || 0) + 1;
  const was = rec.passed;
  rec.passed = !!ok;
  if (ok && !was) toast(`Тест ${pos} сдан`);
  save();
}

function selfMark(pos, max, note) {
  const box = el('div', 'card');
  box.style.marginTop = '16px';
  box.innerHTML = `<span class="label">Самооценка</span><p class="dim" style="margin-top:8px">${esc(note)}</p>`;
  const row = el('div', 'answer');
  row.style.marginTop = '12px';
  const cur = state.p2mark[pos];
  for (let n = 0; n <= max; n++) {
    const b = el('button', 'btn sm' + (cur !== undefined && Number(cur) === n ? ' primary' : ''), String(n));
    b.setAttribute('aria-label', n + ' баллов');
    b.onclick = () => { state.p2mark[pos] = n; markTest(pos, n >= max); renderPracticum($('#test-host'), pos); };
    row.appendChild(b);
  }
  box.appendChild(row);
  box.insertAdjacentHTML('beforeend', `<p class="dim" style="margin-top:12px">Зачёт по этому тесту идёт за полный балл — ${max} из ${max}.</p>`);
  return box;
}

function renderP13(host) {
  const d = PART2[13];
  host.appendChild(el('p', 'lede', esc(d.lead)));
  for (const v of d.variants) {
    const card = el('div', 'card');
    card.style.marginBottom = '16px';
    card.innerHTML = `<span class="label">${v.code}</span><h3 style="margin-top:8px">${esc(v.title)}</h3><div class="stmt">${v.html}</div>
      <span class="label" style="display:block;margin:20px 0 10px">Требования к оформлению — чек-лист</span>`;
    const list = el('div', 'check-list');
    const keep = state.p2check[v.code] || [];
    v.checklist.forEach((c, i) => {
      const lab = el('label');
      lab.innerHTML = `<input type="checkbox"${keep[i] ? ' checked' : ''}><span>${esc(c)}</span>`;
      $('input', lab).onchange = e => {
        const arr = state.p2check[v.code] || [];
        arr[i] = e.target.checked;
        state.p2check[v.code] = arr;
        save();
      };
      list.appendChild(lab);
    });
    card.appendChild(list);
    if (v.criteria) {
      card.insertAdjacentHTML('beforeend',
        `<span class="label" style="display:block;margin:20px 0 10px">Критерии оценивания</span>
         <div class="crit">${v.criteria.map(c => `<div class="crit-row"><span class="crit-p">${c.p}</span><span>${esc(c.t)}</span></div>`).join('')}</div>`);
    }
    host.appendChild(card);
  }
  host.appendChild(selfMark(13, 2, 'Задание 13 оценивается от 0 до 2 баллов. Выполните его в редакторе, пройдите по чек-листу и поставьте себе балл: автопроверка презентации в браузере невозможна, и делать вид, что она есть, я не буду.'));
}

function renderP14(host) {
  const d = PART2[14];
  const card = el('div', 'card');
  card.innerHTML = `<h3>${esc(d.title)}</h3><div class="stmt">${d.html}</div>
    <span class="label" style="display:block;margin:20px 0 10px">Эталонное решение ФИПИ</span>
    <div class="formula">${d.formulas.map(f => `<div class="formula-row"><span class="k">${esc(f.label)}</span><code>${esc(f.code)}</code></div>`).join('')}</div>
    <span class="label" style="display:block;margin:20px 0 10px">Критерии оценивания</span>
    <div class="crit">${d.criteria.map(c => `<div class="crit-row"><span class="crit-p">${c.p}</span><span>${esc(c.t)}</span></div>`).join('')}</div>`;
  host.appendChild(card);
  host.appendChild(selfMark(14, 3, 'Задание 14 оценивается от 0 до 3 баллов — по одному за каждый из трёх вопросов. Выполните его в электронной таблице и поставьте себе балл.'));
}

function renderRobot(host) {
  const d = PART2[15];
  const keys = Object.keys(ROBOT_TASKS);
  const key = renderRobot._key && ROBOT_TASKS[renderRobot._key] ? renderRobot._key : keys[0];
  const card = el('div', 'card');
  card.innerHTML = `<h3>${esc(d.title)}</h3><div class="stmt">${d.html}</div>`;

  const pickRow = el('div', 'subtabs');
  pickRow.style.marginTop = '16px';
  keys.forEach(k => {
    const b = el('button', '', ROBOT_TASKS[k].title + (ROBOT_TASKS[k].fipi ? ' · ФИПИ 2027' : ''));
    if (k === key) b.setAttribute('aria-current', 'true');
    b.onclick = () => { renderRobot._key = k; renderPracticum($('#test-host'), 15); };
    pickRow.appendChild(b);
  });
  card.appendChild(pickRow);

  const t = ROBOT_TASKS[key];
  const pv = t.preview();
  card.insertAdjacentHTML('beforeend',
    (t.fipi ? '' : `<p class="dim" style="margin-top:8px">${esc(t.text)}</p>`) +
    `<p class="dim"${t.fipi ? ' style="margin-top:8px"' : ''}>Поле ниже — один из возможных случаев: подсвечены клетки, которые нужно закрасить. Проверка запускает вашу программу на пяти случайных лестницах разного размера — это и есть требование «для произвольного количества ступеней».</p>
     <div style="max-width:420px;margin:12px 0">${robotSvg(pv.field, pv.target, null, [pv.field.x, pv.field.y])}</div>`);

  const ide = el('div', 'ide');
  const ta = el('textarea', 'field');
  ta.spellcheck = false;
  ta.value = (state.robot[key] && state.robot[key].src) || '';
  ta.placeholder = 'закрасить\nнц пока не справа свободно\n  вверх\n  вправо\n  закрасить\nкц';
  ide.appendChild(el('span', 'label', 'Программа для Робота'));
  ide.appendChild(ta);
  const row = el('div', 'answer');
  const runBtn = el('button', 'btn primary', 'Проверить на пяти лестницах');
  const refBtn = el('button', 'btn quiet', 'Показать эталон');
  const askBtn = el('button', 'btn quiet', 'Спросить Claude');
  row.append(runBtn, refBtn, askBtn);
  ide.appendChild(row);
  const out = el('div');
  ide.appendChild(out);
  ide.insertAdjacentHTML('beforeend',
    `<span class="label" style="margin-top:8px;display:block">Критерии ФИПИ</span>
     <div class="crit">${d.criteria.map(c => `<div class="crit-row"><span class="crit-p">${c.p}</span><span>${esc(c.t)}</span></div>`).join('')}</div>
     <p class="dim">Зачёт по тесту 15 идёт, когда программа проходит все пять лестниц на задании ФИПИ.</p>`);

  ta.oninput = () => { state.robot[key] = Object.assign({}, state.robot[key], { src: ta.value }); save(); };
  runBtn.onclick = () => {
    const res = checkRobot(ta.value, key, (Date.now() >>> 0) || 1);
    if (res.parse) { out.innerHTML = `<div class="verdict no"><b>Программа не разобрана.</b> ${esc(res.parse)}</div>`; return; }
    const cases = res.results.map((r, i) =>
      `<div class="case ${r.ok ? 'ok' : 'bad'}"><div class="t">Лестница ${i + 1} — ${r.ok ? 'верно' : esc(r.why)}</div>${robotSvg(r.field, r.target, r.field.paint, null)}</div>`).join('');
    out.innerHTML = `<div class="verdict ${res.ok ? 'ok' : 'no'}">${res.ok
      ? '<b>Зачёт.</b> Все пять лестниц закрашены точно — ни одной лишней клетки, ни одной пропущенной.'
      : '<b>Пока нет.</b> Ниже видно, где расходится: полупрозрачным — что требовалось, красным — лишнее или незакрашенное.'}</div>
      <div class="case-list" style="margin-top:12px">${cases}</div>`;
    state.robot[key] = { src: ta.value, ok: res.ok, at: Date.now() };
    if (ROBOT_TASKS[key].fipi) markTest(15, res.ok); else save();
  };
  refBtn.onclick = () => {
    out.innerHTML = `<div class="sol"><span class="label" style="display:block;margin-bottom:6px">Эталон</span><pre class="mono" style="margin:0;font-size:13px;line-height:20px;white-space:pre-wrap">${esc(t.reference)}</pre></div>`;
  };
  askBtn.onclick = () => openChat({
    ctx: 'Тест 15 · Робот',
    seed: `Задание для исполнителя Робот: ${t.text}\n\nМоя программа:\n${ta.value || '(пусто)'}\n\nПодскажи, не давая готового ответа целиком, что в ней не так.`
  });

  card.appendChild(ide);
  host.appendChild(card);
}

function renderPython(host) {
  const d = PART2[16];
  const card = el('div', 'card');
  card.innerHTML = `<h3>${esc(d.title)}</h3><div class="stmt">${d.html}</div>`;
  const tests = d.tests;
  card.insertAdjacentHTML('beforeend',
    `<span class="label" style="display:block;margin:20px 0 10px">Тесты</span>
     <div class="formula">${tests.map((t, i) => `<div class="formula-row"><span class="k">Вход ${i + 1}${t.fipi ? ' — пример из демоварианта ФИПИ' : ''}</span><code>${t.in.join(' · ')} → ${t.out}</code></div>`).join('')}</div>`);

  const ide = el('div', 'ide');
  ide.appendChild(el('span', 'label', 'Программа на Python'));
  const ta = el('textarea', 'field');
  ta.spellcheck = false;
  ta.value = (state.py && state.py.src) || '';
  ta.placeholder = 'n = int(input())\nc = 0\nwhile n != 0:\n    ...\n    n = int(input())\nprint(c)';
  ide.appendChild(ta);
  ide.appendChild(el('p', 'dim', 'Здесь работает подмножество Python: переменные, арифметика с // и %, сравнения, and / or / not, if / elif / else, while, for i in range(…), break, continue, списки, срезы строк, input(), int(), str(), len(), abs(), min(), max(), sum(), oct(), print(). Своих функций и импортов нет — на экзамене они и не нужны.'));
  const row = el('div', 'answer');
  const runBtn = el('button', 'btn primary', 'Запустить на тестах');
  const askBtn = el('button', 'btn quiet', 'Спросить Claude');
  row.append(runBtn, askBtn);
  ide.appendChild(row);
  const out = el('div');
  ide.appendChild(out);
  ide.insertAdjacentHTML('beforeend',
    `<span class="label" style="margin-top:8px;display:block">Критерии ФИПИ</span>
     <div class="crit">${d.criteria.map(c => `<div class="crit-row"><span class="crit-p">${c.p}</span><span>${esc(c.t)}</span></div>`).join('')}</div>
     <p class="dim">Зачёт по тесту 16 идёт, когда программа проходит все тесты.</p>`);

  ta.oninput = () => { state.py = Object.assign({}, state.py, { src: ta.value }); save(); };
  runBtn.onclick = () => {
    const res = checkPython(ta.value, tests);
    out.innerHTML = `<div class="verdict ${res.ok ? 'ok' : 'no'}">${res.ok ? '<b>Зачёт.</b> Все тесты пройдены.' : '<b>Пока нет.</b> Ниже — что программа вывела на каждом входе.'}</div>
      <div class="ide-out" style="margin-top:12px">${res.results.map((r, i) =>
        `Вход ${i + 1}: ${esc(r.in.join(' '))}\n  ожидалось: ${esc(r.want)}\n  ${r.err ? 'ошибка: ' + esc(r.err) : 'получено:  ' + esc(r.got || '(пусто)')}\n  ${r.ok ? '✓' : '✗'}\n`).join('\n')}</div>`;
    state.py = { src: ta.value, ok: res.ok, at: Date.now() };
    markTest(16, res.ok);
  };
  askBtn.onclick = () => openChat({
    ctx: 'Тест 16 · Программа',
    seed: `Задание: ${plain(d.html)}\n\nМоя программа:\n${ta.value || '(пусто)'}\n\nПодскажи, не выдавая готовый код целиком, что в ней не так.`
  });

  card.appendChild(ide);
  host.appendChild(card);
}

/* -------------------------- внешние варианты -------------------------- */

/* Сверено с планом ФИПИ-2027 позиция за позицией 9 сентября 2026.
   Задачи оттуда сюда не переносятся: это чужой материал, у него свой
   автор. Здесь — вход на источник и журнал попыток. */
const EXT_SOURCES = [
  {
    id: 'sdamgia-30843750',
    name: 'СдамГИА · вариант 30843750',
    url: 'https://inf-oge.sdamgia.ru/test?id=30843750',
    author: 'Гущин Д. Д.',
    checked: '9 сентября 2026',
    verdict: 'Годен. Все шестнадцать позиций совпадают с действующей структурой, часть 2 — задания 11–16, форматы ответов *.odp и *.odt. Задание 2 там дословно совпадает с демовариантом ФИПИ 2023 и 2024.',
    diffs: [
      ['7 · фрагменты адреса', 'у ФИПИ семь, там девять и сюжет «файл переместили»', 'подтип добавлен в генератор'],
      ['10 · подтип', 'у ФИПИ сумма трёх чисел, там перевод из десятичной в двоичную', 'подтип добавлен в генератор'],
      ['6 · связка', 'у ФИПИ or с параметром, там and без параметра', 'подтип добавлен в генератор'],
      ['15 · геометрия лестницы', 'у ФИПИ подъём-спуск и клетки на ступенях, там спуск-подъём и клетки над лестницей', 'наш исполнитель проверяет свою геометрию'],
      ['16 · шаблон ввода', 'у ФИПИ числа до нуля, там сначала их количество', 'оба шаблона встречаются на экзамене']
    ]
  }
];

function renderExt(host) {
  host.innerHTML = '';
  const intro = el('div', 'card');
  intro.innerHTML = `<span class="label">Зачем это здесь</span>
    <p class="dim" style="margin-top:8px">Наши тесты дают бесконечный поток задач, но формулировки в них наши. Внешний вариант — проверка на чужом материале: решаете там, где задачи составлял другой человек, и заносите результат сюда. Сами задачи оттуда не переносятся — это чужая работа со своим автором.</p>`;
  host.appendChild(intro);

  for (const src of EXT_SOURCES) {
    const card = el('div', 'card');
    card.style.marginTop = '16px';
    card.innerHTML = `
      <div class="lcard-top">
        <span class="lcard-eyebrow">Внешний вариант</span>
        <span class="lcard-state">сверено ${esc(src.checked)}</span>
      </div>
      <div class="lcard-title" style="margin-top:8px">${esc(src.name)}</div>
      <div class="stats tight" style="margin-top:12px">
        ${stat('Заданий', '16')}${stat('Максимум', '21')}${stat('Время', '150', 'мин')}
      </div>
      <p class="dim" style="margin-top:16px">${esc(src.verdict)}</p>
      <div class="answer" style="margin-top:16px">
        <a class="btn primary" href="${src.url}" target="_blank" rel="noopener noreferrer">Открыть вариант${icon('arrow-right')}</a>
      </div>
      <span class="label" style="display:block;margin:24px 0 10px">Чем отличается от плана ФИПИ</span>
      <div class="tbl-wrap"><table class="scale">
        <tr><th>Позиция · элемент</th><th>Расхождение</th><th>Что сделано</th></tr>
        <tbody>${src.diffs.map(([a, b, c]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td><td class="m">${esc(c)}</td></tr>`).join('')}</tbody>
      </table></div>
      <p class="dim" style="margin-top:12px">Автор задач — ${esc(src.author)}. Проверка ответов и разборы — на самом источнике.</p>`;
    host.appendChild(card);

    const log = el('div', 'card');
    log.style.marginTop = '16px';
    const mine = (state.ext || []).filter(e => e.id === src.id).slice().reverse();
    log.innerHTML = `<span class="label">Журнал попыток</span>
      <p class="dim" style="margin-top:8px">Решили вариант на источнике — занесите первичный балл, и он попадёт в общий счёт вместе с попытками экзамена.</p>`;
    const row = el('div', 'answer');
    row.style.marginTop = '12px';
    const inp = el('input', 'field');
    inp.type = 'text'; inp.inputMode = 'numeric'; inp.placeholder = 'Балл из 21';
    inp.setAttribute('aria-label', 'Первичный балл из 21');
    const add = el('button', 'btn', 'Занести результат');
    add.onclick = () => {
      const v = Math.round(Number(String(inp.value).replace(',', '.')));
      if (!Number.isFinite(v) || v < 0 || v > 21) {
        toast('Первичный балл — целое число от 0 до 21');
        return;
      }
      state.ext = (state.ext || []).concat([{ id: src.id, at: Date.now(), total: v, mark: markFor(v) }]);
      state.exams = state.exams.concat([{ at: Date.now(), kind: 'внешний', auto: null, p2: null, total: v, mark: markFor(v) }]);
      save();
      renderExt(host);
      toast('Результат занесён');
    };
    row.append(inp, add);
    log.appendChild(row);
    if (mine.length) {
      log.insertAdjacentHTML('beforeend', `<div class="tbl-wrap" style="margin-top:16px"><table class="scale">
        <tr><th>Когда</th><th>Балл</th><th>Отметка</th></tr>
        <tbody>${mine.slice(0, 10).map(e => `<tr>
          <td class="m">${new Date(e.at).toLocaleDateString('ru-RU')}</td>
          <td class="m num">${e.total} из 21</td>
          <td class="m">«${e.mark}»</td></tr>`).join('')}</tbody></table></div>`);
    }
    host.appendChild(log);
  }
}

let practiceTab = 'own';
function renderPracticeTab() {
  $$('#practice-tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.pt === practiceTab ? 'true' : 'false'));
  $('#practice-own').hidden = practiceTab !== 'own';
  $('#practice-ext').hidden = practiceTab !== 'ext';
  if (practiceTab === 'own') renderTestList(); else renderExt($('#practice-ext'));
}

/* ----------------------------- настройки ----------------------------- */

let downloadsFn = null;
async function initDownloads() {
  try { downloadsFn = await window.claude?.use?.('downloads'); } catch (e) { downloadsFn = null; }
  if (currentView === 'settings') renderSettings();
}

const progressJson = () => JSON.stringify(state, null, 2);
function stampName() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `oge-informatika-progress-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.json`;
}

/* Файл прогресса — это данные, а не инструкция: берём только известные
   ключи и только ожидаемых типов, остальное игнорируем. */
function importProgress(raw) {
  let obj;
  try { obj = JSON.parse(raw); }
  catch (e) { return { ok: false, why: 'Файл не читается как JSON.' }; }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return { ok: false, why: 'В файле не объект прогресса.' };
  const dict = v => (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  const known = ['theory', 'tests', 'pos', 'p2mark', 'p2check', 'robot', 'py'];
  if (!known.some(k => obj[k] !== undefined) && !Array.isArray(obj.exams)) {
    return { ok: false, why: 'Это похоже на другой файл: ни одного знакомого раздела прогресса в нём нет.' };
  }
  const s = blankState();
  for (const k of known) s[k] = dict(obj[k]);
  s.exams = Array.isArray(obj.exams) ? obj.exams.filter(e => e && typeof e === 'object').slice(-50) : [];
  s.ext = Array.isArray(obj.ext) ? obj.ext.filter(e => e && typeof e === 'object').slice(-50) : [];
  s.freeOrder = !!obj.freeOrder;
  s.theme = ['auto', 'light', 'dark'].includes(obj.theme) ? obj.theme : 'auto';
  s.updatedAt = Date.now();          /* загруженное новее — иначе облако перезапишет */
  state = s;
  save();
  render();
  return { ok: true, theory: theoryDone(), tests: testsDone(), exams: s.exams.length };
}

function resetProgress() {
  const keepTheme = state.theme;
  state = blankState();
  state.theme = keepTheme;          /* сброс — про прогресс, а не про оформление */
  state.updatedAt = Date.now();
  save();
  render();
}

let resetArmed = false;

function renderSettings() {
  const where = $('#set-where');
  if (!where) return;
  const inCloud = syncState.cls === 'on';

  /* Шапка профиля: три блока пути строками с прогрессом, по тапу — в раздел. */
  $('#prof-sub').textContent = inCloud ? 'Прогресс в облаке — продолжайте с любого устройства'
    : 'Прогресс хранится в этом браузере';
  const rows = [
    ['book', 'Теория', 'тем прочитано', theoryDone(), THEORY.length, 'theory'],
    ['practice', 'Практика', 'тестов сдано', testsDone(), PLAN.length, 'practice'],
    ['checklist', 'Экзамен', 'лучший балл', bestExam(), 21, 'exam']
  ];
  $('#prof-rows').innerHTML = rows.map(([ic, t, k, part, whole, go]) => `
    <button class="prof-row" data-goto="${go}">
      <span class="prof-ico">${icon(ic)}</span>
      <span class="prof-main"><span class="prof-t">${t}</span><span class="prof-k">${k}</span>
        <span class="pbar thin"><i style="width:${whole ? Math.round(part / whole * 100) : 0}%"></i></span></span>
      <span class="prof-v">${part}<small> / ${whole}</small></span>
      <span class="prof-go">${icon('arrow-right')}</span>
    </button>`).join('');
  $$('#theme-pick [data-theme-set]').forEach(b => {
    b.setAttribute('aria-pressed', String((state.theme || 'auto') === b.dataset.themeSet));
    b.onclick = () => { state.theme = b.dataset.themeSet; save(); applyTheme(); renderSettings(); };
  });
  $$('#prof-rows [data-goto]').forEach(b => b.onclick = () => {
    const v = b.dataset.goto;
    show(v);
    if (v === 'theory') renderTheoryList();
    if (v === 'practice') renderPracticeTab();
    if (v === 'exam') examVariants();
  });
  where.innerHTML = inCloud
    ? 'В <b>облаке</b> и в этом браузере. Открыв страницу на другом устройстве под тем же аккаунтом, вы продолжите с того же места.'
    : syncState.cls === 'off'
      ? 'Только в <b>этом браузере</b>: облако сейчас не отвечает. Прогресс не потеряется, но на другом устройстве его не будет, пока связь не восстановится.'
      : 'Только в <b>этом браузере</b>. Облачное хранилище этой странице недоступно — прогресс останется здесь.';

  const best = bestExam();
  $('#set-summary').innerHTML = [
    ['Темы прочитаны', `${theoryDone()} из ${THEORY.length}`],
    ['Тесты сданы', `${testsDone()} из ${PLAN.length}`],
    ['Попыток экзамена', String(state.exams.length)],
    ['Лучший результат', state.exams.length ? `${best} из 21 · отметка «${markFor(best)}»` : '—'],
    ['Программа для Робота', state.robot['stairs-up-down'] && state.robot['stairs-up-down'].ok ? 'зачёт' : (state.robot['stairs-up-down'] && state.robot['stairs-up-down'].src ? 'написана, зачёта нет' : '—')],
    ['Программа на Python', state.py && state.py.ok ? 'зачёт' : (state.py && state.py.src ? 'написана, зачёта нет' : '—')]
  ].map(([k, v]) => `<tr><td>${k}</td><td class="m">${esc(v)}</td></tr>`).join('');

  const row = $('#set-reset-row');
  row.innerHTML = '';
  if (!resetArmed) {
    const b = el('button', 'btn', 'Сбросить прогресс');
    b.onclick = () => { resetArmed = true; renderSettings(); };
    row.appendChild(b);
  } else {
    const yes = el('button', 'btn primary', 'Да, сбросить всё');
    yes.onclick = () => {
      resetProgress();
      resetArmed = false;
      renderSettings();
      $('#set-io').innerHTML = `<div class="okbox" style="margin-top:12px">Прогресс сброшен. Путь начинается с темы 1.</div>`;
      toast('Прогресс сброшен');
    };
    const no = el('button', 'btn quiet', 'Отмена');
    no.onclick = () => { resetArmed = false; renderSettings(); };
    row.append(yes, no);
    row.insertAdjacentHTML('beforeend', `<span class="dim" style="flex:1 1 100%">Перед сбросом имеет смысл сохранить файл прогресса.</span>`);
  }
}

async function doExport() {
  const io = $('#set-io');
  const data = progressJson();
  if (downloadsFn) {
    try {
      const r = await downloadsFn.save({ filename: stampName(), data });
      if (r.status === 'saved') io.innerHTML = `<div class="okbox" style="margin-top:12px">Файл сохранён.</div>`;
      return;
    } catch (e) {
      const code = e && e.code;
      if (code === 'declined') { io.innerHTML = `<div class="verdict" style="margin-top:12px">Сохранение отменено.</div>`; return; }
      if (code === 'rate_limited') { io.innerHTML = `<div class="warnbox" style="margin-top:12px">Окно сохранения уже открыто — закройте его и попробуйте снова.</div>`; return; }
      /* остальное лечится ручным копированием */
    }
  }
  if (!downloadsFn && !window.claude) {
    /* самостоятельный сайт: обычная загрузка файла браузером */
    try {
      const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: stampName() });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      io.innerHTML = `<div class="okbox" style="margin-top:12px">Файл сохранён в загрузки.</div>`;
      return;
    } catch (e) { /* ниже — ручное копирование */ }
  }
  io.innerHTML = `<div class="warnbox" style="margin-top:12px">Сохранение файла здесь недоступно. Скопируйте текст ниже и сохраните его сами — он и есть файл прогресса.</div>`;
  const ta = el('textarea', 'field io-json');
  ta.readOnly = true;
  ta.value = data;
  io.appendChild(ta);
  ta.focus(); ta.select();
}

function wireSettings() {
  $('#sync').onclick = () => { show('settings'); renderSettings(); };
  $('#set-export').onclick = doExport;
  $('#set-file').onchange = e => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const io = $('#set-io');
    if (f.size > 4 * 1024 * 1024) { io.innerHTML = `<div class="warnbox" style="margin-top:12px">Файл слишком большой для файла прогресса — похоже, это что-то другое.</div>`; return; }
    const fr = new FileReader();
    fr.onerror = () => { io.innerHTML = `<div class="warnbox" style="margin-top:12px">Файл не удалось прочитать.</div>`; };
    fr.onload = () => {
      const r = importProgress(String(fr.result || ''));
      renderSettings();
      io.innerHTML = r.ok
        ? `<div class="okbox" style="margin-top:12px">Прогресс загружен из «${esc(f.name)}»: тем прочитано ${r.theory}, тестов сдано ${r.tests}, попыток экзамена ${r.exams}. Он заменил прежний и уже ушёл в облако.</div>`
        : `<div class="warnbox" style="margin-top:12px">${esc(r.why)} Прежний прогресс не тронут.</div>`;
      if (r.ok) toast('Прогресс загружен');
    };
    fr.readAsText(f);
  };
}

/* ----------------------------- экзамен ----------------------------- */

let exam = null, examTick = null;

function examVariants() {
  const years = [...new Set(OFFICIAL.filter(t => t.year >= 2025).map(t => t.year))].sort((a, b) => b - a);
  const g = $('#exam-variants');
  g.innerHTML = '';
  for (const y of years) {
    const b = el('button', 'pos');
    b.innerHTML = `<div class="pos-head"><span class="pos-n">${y}</span><span class="pos-title">Демовариант ФИПИ</span></div>
      <div class="pos-skill">Официальные формулировки всех позиций и эталонные ответы.</div>
      <div class="pos-meta"><span>16 заданий</span><span>21 балл</span><span>150 мин</span></div>`;
    b.onclick = () => startExam(y);
    g.appendChild(b);
  }
  const b = el('button', 'pos');
  b.innerHTML = `<div class="pos-head"><span class="pos-n">∞</span><span class="pos-title">Сборный вариант</span></div>
    <div class="pos-skill">Позиции 1–10 из генератора, часть 2 — из демоварианта 2027 года. Каждый раз новый.</div>
    <div class="pos-meta"><span>16 заданий</span><span>21 балл</span><span>150 мин</span></div>`;
  b.onclick = () => startExam('mix');
  g.appendChild(b);

  const h = $('#exam-history');
  if (!state.exams.length) { h.innerHTML = ''; paintBars(); return; }
  h.innerHTML = `<span class="label">Попытки</span>
    <table class="scale" style="margin-top:12px">
      <tr><th>Когда</th><th>Вариант</th><th>Часть 1</th><th>Часть 2</th><th>Итого</th><th>Отметка</th></tr>
      <tbody>${state.exams.slice().reverse().slice(0, 10).map(e => `<tr>
        <td class="m">${new Date(e.at).toLocaleDateString('ru-RU')}</td>
        <td>${e.kind === 'mix' ? 'сборный' : esc(String(e.kind))}</td>
        <td class="m num">${e.auto === null ? '—' : e.auto + ' из 12'}</td>
        <td class="m num">${e.p2 === null ? '—' : e.p2 + ' из 9'}</td>
        <td class="m num">${e.total} из 21</td>
        <td class="m">«${e.mark}»</td></tr>`).join('')}</tbody>
    </table>`;
  paintBars();
}

function buildExam(kind) {
  const tasks = [];
  for (let pos = 1; pos <= 12; pos++) {
    let t = null;
    if (kind === 'mix' && GENERATORS[pos]) t = generate(pos, (Date.now() + pos * 7919) >>> 0);
    if (!t) t = OFFICIAL.find(x => x.year === (kind === 'mix' ? 2027 : kind) && x.pos === pos)
             || OFFICIAL.filter(x => x.pos === pos).slice(-1)[0] || null;
    tasks.push(t);
  }
  for (let pos = 13; pos <= 16; pos++) tasks.push({ pos, part2: true });
  return { kind, tasks, answers: {}, at: 0, left: 150 * 60, done: false };
}

function startExam(kind) {
  exam = buildExam(kind);
  $('#exam-setup').hidden = true;
  $('#exam-result').hidden = true;
  $('#exam-run').hidden = false;
  $('#exam-name').textContent = kind === 'mix' ? 'Сборный вариант' : 'Демовариант ФИПИ ' + kind;
  clearInterval(examTick);
  examTick = setInterval(() => {
    if (!exam || exam.done) return;
    exam.left--; paintTimer();
    if (exam.left <= 0) finishExam();
  }, 1000);
  paintTimer();
  setLevel();
  examGo(0);
}

function paintTimer() {
  if (!exam) return;
  const s = Math.max(0, exam.left);
  const n = $('#exam-timer');
  n.textContent = `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  n.className = 'timer' + (s < 600 ? ' low' : '');
}

function examRail() {
  const rail = $('#exam-rail');
  rail.innerHTML = '';
  exam.tasks.forEach((t, i) => {
    const b = el('button', '', String(i + 1));
    if (i === exam.at) b.setAttribute('aria-current', 'true');
    const a = exam.answers[i + 1];
    if (exam.done) { if (i < 12) b.classList.add(a && a.ok ? 'ok' : 'bad'); }
    else if (a && a.raw) b.classList.add('ans');
    b.onclick = () => examGo(i);
    rail.appendChild(b);
  });
}

function examGo(i) {
  exam.at = Math.max(0, Math.min(exam.tasks.length - 1, i));
  const t = exam.tasks[exam.at];
  const p = PLAN.find(x => x.pos === t.pos);
  $('#exam-title').textContent = `Задание ${t.pos} · ${p.short}`;
  $('#exam-origin').textContent = t.part2 ? 'Демовариант ФИПИ 2027' : originLabel(t);
  const stmt = $('#exam-stmt'), ans = $('#exam-answer');
  ans.innerHTML = '';
  if (t.part2) {
    stmt.innerHTML = '';
    renderPracticum(stmt, t.pos);
  } else {
    renderStatement(stmt, t);
    if (t.needsFiles) stmt.insertAdjacentHTML('beforeend', `<p class="dim" style="margin-top:12px">На экзамене это задание выполняется на компьютере с каталогом файлов.</p>`);
    const box = el('div', 'answer');
    const inp = answerInput(t.kind);
    box.appendChild(inp);
    ans.appendChild(box);
    inp.value = (exam.answers[t.pos] && exam.answers[t.pos].raw) || '';
    inp.oninput = () => { exam.answers[t.pos] = { raw: inp.value }; examRail(); };
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); examGo(exam.at + 1); } };
    if (exam.done) {
      const r = exam.answers[t.pos];
      ans.insertAdjacentHTML('beforeend', `<div class="verdict ${r && r.ok ? 'ok' : 'no'}" style="flex:1 1 100%">${r && r.ok ? '<b>Верно.</b>' : `<b>Неверно.</b> Эталон: ${esc(t.ans[0])}.`}</div>`);
      ans.insertAdjacentHTML('beforeend', `<div class="sol" style="flex:1 1 100%">${esc(t.sol)}</div>`);
    }
  }
  examRail();
}

function finishExam() {
  if (!exam || exam.done) return;
  exam.done = true;
  clearInterval(examTick);
  setLevel();
  let auto = 0;
  for (let pos = 1; pos <= 12; pos++) {
    const t = exam.tasks[pos - 1];
    const a = exam.answers[pos] || {};
    const r = checkAnswer(t, a.raw);
    a.ok = !!r.ok; exam.answers[pos] = a;
    if (r.ok) auto++;
    const st = posStat(pos);
    st.tries++; if (r.ok) st.right++;
  }
  const p2 = Number(state.p2mark[13] || 0) + Number(state.p2mark[14] || 0)
    + (state.robot['stairs-up-down'] && state.robot['stairs-up-down'].ok ? 2 : 0)
    + (state.py && state.py.ok ? 2 : 0);
  const total = auto + p2;
  state.exams.push({ at: Date.now(), kind: exam.kind, auto, p2, total, mark: markFor(total) });
  save();
  $('#exam-result').hidden = false;
  $('#exam-result').innerHTML = `
    <div class="shell" style="margin-top:24px"><div class="inner">
      <div class="stats big"><div class="stat">
        <span class="stat-k">Результат экзамена</span>
        <span class="stat-v">${total}<small>из 21 · отметка «${markFor(total)}»</small></span>
      </div></div>
      <p class="dim" style="margin-top:12px">Часть 1 и задания 11–12: <b>${auto}</b> из 12 автопроверкой. Часть 2: <b>${p2}</b> из 9 — сюда идут самооценка по заданиям 13 и 14 и результат исполнения Робота и программы.</p>
      <div class="answer" style="margin-top:16px">
        <button class="btn primary" id="exam-again">Ещё вариант</button>
        <button class="btn" id="exam-to-practice">Дожать часть 2</button>
      </div>
    </div></div>`;
  $('#exam-again').onclick = () => { $('#exam-run').hidden = true; $('#exam-result').hidden = true; $('#exam-setup').hidden = false; examVariants(); setLevel(); };
  $('#exam-to-practice').onclick = () => { show('practice'); renderPracticeTab(); };
  examRail();
  examGo(exam.at);
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}

/* ------------------------------- чат ------------------------------- */

const CHAT_RULES = `Ты — репетитор по информатике. Готовишь девятиклассника к ОГЭ 2027 года по действующей демоверсии ФИПИ: 16 заданий, 150 минут, максимум 21 первичный балл; задания 1–12 по одному баллу, 13, 15 и 16 — до двух, 14 — до трёх.
Отвечай по-русски, коротко и по делу: сначала подсказка, ведущая к решению, потом, если просят, полный разбор. Не выдавай готовый ответ сразу, если ученик не попросил прямо. Разбирай на числах и обозначениях из самого задания. Если вопрос не про подготовку к экзамену, вежливо верни к делу.`;

let sampleFn = null, chatTurns = [], chatCtl = null;

async function initChat() {
  try { sampleFn = await window.claude?.use?.('sample'); } catch (e) { sampleFn = null; }
  /* вопрос Claude живёт в навбаре; без доступа кнопку не показываем */
  if (!sampleFn) { $('#nav-ask').hidden = true; return; }
  $('#chat-note').textContent = 'Отвечает Claude. Первый вопрос попросит вашего согласия.';
}

function openChat(opts) {
  if (!sampleFn) { toast('Разбор с Claude здесь недоступен'); return; }
  $('#drawer').hidden = false;
  $('#drawer-ctx').textContent = (opts && opts.ctx) || 'Свободный вопрос по предмету';
  if (opts && opts.seed) $('#chat-in').value = opts.seed;
  setTimeout(() => $('#chat-in').focus(), 30);
}
function closeChat() { $('#drawer').hidden = true; }

function pushMsg(cls, text) {
  const n = el('div', 'msg ' + cls, esc(text));
  $('#chat').appendChild(n);
  $('#chat').scrollTop = $('#chat').scrollHeight;
  return n;
}

async function sendChat() {
  const box = $('#chat-in');
  const text = box.value.trim();
  if (!text || !sampleFn) return;
  box.value = '';
  pushMsg('me', text);
  chatTurns.push({ role: 'user', content: text });
  const bubble = pushMsg('ai', 'Думаю…');
  $('#chat-send').disabled = true;
  $('#chat-stop').hidden = false;
  chatCtl = new AbortController();
  try {
    const { text: answer, truncated } = await sampleFn(
      [{ role: 'user', content: CHAT_RULES }, ...chatTurns],
      { cache: false, signal: chatCtl.signal, onText: ({ text }) => { bubble.textContent = text; $('#chat').scrollTop = $('#chat').scrollHeight; } }
    );
    bubble.textContent = answer;
    chatTurns.push({ role: 'assistant', content: answer });
    $('#chat-note').textContent = truncated ? 'Ответ обрезан — спросите меньшими частями.' : '';
  } catch (e) {
    if (e && e.text) bubble.textContent = e.text; else bubble.remove();
    const map = { cancelled: 'Остановлено.', not_granted: 'Разбор с Claude не разрешён для этой страницы.', rate_limited: 'Слишком часто — подождите немного.', unavailable: 'Claude сейчас недоступен.' };
    $('#chat-note').textContent = map[e && e.code] || 'Не получилось получить ответ.';
    if (e && e.code === 'cancelled') chatTurns.pop();
  } finally {
    $('#chat-send').disabled = false;
    $('#chat-stop').hidden = true;
    chatCtl = null;
  }
}

/* ------------------------------ старт ------------------------------ */

function render() {
  applyTheme();
  renderOverview();
  renderTheoryList();
  renderTestList();
  examVariants();
}

function wire() {
  paintIcons();
  watchLargeTitle(currentView);
  /* стартовый экран открывается без show(), поэтому отмечаем его раздел сразу */
  $$('#tabs button, #botnav button').forEach(b => b.setAttribute('aria-current', b.dataset.view === currentView ? 'page' : 'false'));
  setLevel();
  $$('#tabs button, #botnav button').forEach(b => b.onclick = () => {
    show(b.dataset.view);
    if (b.dataset.view === 'overview') renderOverview();
    if (b.dataset.view === 'settings') renderSettings();
    if (b.dataset.view === 'theory') renderTheoryList();
    if (b.dataset.view === 'practice') renderPracticeTab();
    if (b.dataset.view === 'exam') examVariants();
  });
  $$('[data-go]').forEach(b => b.onclick = () => {
    show(b.dataset.go);
    if (b.dataset.go === 'theory') renderTheoryList();
    if (b.dataset.go === 'practice') renderPracticeTab();
    if (b.dataset.go === 'settings') renderSettings();
  });
  wireSettings();
  $('#brand').onclick = () => { show('overview'); renderOverview(); };
  $('#free-order').onchange = e => { state.freeOrder = e.target.checked; save(); renderTestList(); };
  $$('#practice-tabs button').forEach(b => b.onclick = () => { practiceTab = b.dataset.pt; renderPracticeTab(); });
  $('#exam-prev').onclick = () => examGo(exam.at - 1);
  $('#exam-next').onclick = () => examGo(exam.at + 1);
  $('#exam-finish').onclick = finishExam;
  $('#exam-ask').onclick = () => {
    const t = exam && exam.tasks[exam.at];
    openChat({ ctx: `Задание ${t ? t.pos : ''} · экзамен`, seed: t && t.html ? `Задание ${t.pos}:\n\n${plain(t.html)}\n\nПодскажи направление, ответ не выдавай.` : '' });
  };
  $('#nav-ask').onclick = () => openChat({});
  $('#nav-back').onclick = () => { if (navBack) navBack(); else { show('overview'); renderOverview(); } };
  $('#nav-mark').onclick = () => { show('overview'); renderOverview(); };
  $('#drawer-close').onclick = closeChat;
  $('#chat-send').onclick = sendChat;
  $('#chat-stop').onclick = () => chatCtl && chatCtl.abort();
  $('#chat-in').onkeydown = e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); sendChat(); } };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#drawer').hidden) closeChat(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && reading) { theoryOf(reading.pos).secs = reading.secs; save(); } });
  window.addEventListener('beforeunload', () => { if (reading) { theoryOf(reading.pos).secs = reading.secs; saveLocal(); } });
}

wire();
setLevel();
initCloud();
initChat();
initDownloads();
