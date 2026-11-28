/* ------------------------------------------------------------------ *
 *  Исполнитель Робот: поле, разбор программы на школьном
 *  алгоритмическом языке и проверка результата закраски.
 *
 *  Команды-приказы:  вверх, вниз, влево, вправо, закрасить
 *  Проверки условий: сверху свободно, снизу свободно,
 *                    слева свободно, справа свободно
 *  Связки:           и, или, не, скобки
 *  Ветвление:        если <условие> то ... все
 *  Цикл:             нц пока <условие> ... кц   |   нц N раз ... кц
 * ------------------------------------------------------------------ */

const ROBOT_W = 24, ROBOT_H = 18, ROBOT_STEPS = 20000;

function makeField(w, h) {
  return { w, h, hw: new Set(), vw: new Set(), paint: new Set(), x: 0, y: 0 };
}
/* hw: 'x,y' — стена между (x, y−1) и (x, y), то есть по верхней кромке клетки
   vw: 'x,y' — стена между (x−1, y) и (x, y), то есть по левой кромке клетки */
const floorUnder = (f, x, y) => f.hw.add(x + ',' + (y + 1));
const riserRightOf = (f, x, y) => f.vw.add((x + 1) + ',' + y);

function freeUp(f)    { return f.y > 0 && !f.hw.has(f.x + ',' + f.y); }
function freeDown(f)  { return f.y < f.h - 1 && !f.hw.has(f.x + ',' + (f.y + 1)); }
function freeLeft(f)  { return f.x > 0 && !f.vw.has(f.x + ',' + f.y); }
function freeRight(f) { return f.x < f.w - 1 && !f.vw.has((f.x + 1) + ',' + f.y); }

/* ---------------------------- поля ---------------------------- */

/* Лестница: подъём, затем спуск. Ступень — одна клетка по высоте
   и одна по ширине. Робот стоит на нижней ступени слева. */
function fieldStairsUpDown(up, down, sx, sy) {
  const f = makeField(ROBOT_W, ROBOT_H);
  const treads = [];
  for (let i = 0; i <= up; i++) treads.push([sx + i, sy - i]);
  for (let j = 1; j <= down; j++) treads.push([sx + up + j, sy - up + j]);
  for (const [x, y] of treads) floorUnder(f, x, y);
  for (let i = 0; i < up; i++) riserRightOf(f, sx + i, sy - i);
  for (let j = 1; j <= down; j++) f.vw.add((sx + up + j) + ',' + (sy - up + j));
  /* подход слева — на одну клетку ниже первой ступени */
  const [lx, ly] = treads[0];
  for (let k = 1; k <= 3 && lx - k >= 0; k++) floorUnder(f, lx - k, ly + 1);
  f.vw.add(lx + ',' + (ly + 1));
  /* пол продолжается вправо от последней ступени */
  const [rx, ry] = treads[treads.length - 1];
  for (let k = 1; k <= 3 && rx + k < f.w; k++) floorUnder(f, rx + k, ry);
  f.x = lx; f.y = ly;
  return { field: f, target: treads.map(([x, y]) => x + ',' + y) };
}

/* Лестница только вверх: справа от верхней ступени поле открыто. */
function fieldStairsUp(up, sx, sy) {
  const f = makeField(ROBOT_W, ROBOT_H);
  const treads = [];
  for (let i = 0; i <= up; i++) treads.push([sx + i, sy - i]);
  for (const [x, y] of treads) floorUnder(f, x, y);
  for (let i = 0; i < up; i++) riserRightOf(f, sx + i, sy - i);
  const [lx, ly] = treads[0];
  for (let k = 1; k <= 3 && lx - k >= 0; k++) floorUnder(f, lx - k, ly + 1);
  f.vw.add(lx + ',' + (ly + 1));
  const [rx, ry] = treads[treads.length - 1];
  for (let k = 1; k <= 3 && rx + k < f.w; k++) floorUnder(f, rx + k, ry);
  f.x = lx; f.y = ly;
  return { field: f, target: treads.map(([x, y]) => x + ',' + y) };
}

const ROBOT_TASKS = {
  'stairs-up-down': {
    title: 'Лестница вверх, затем вниз',
    fipi: true,
    text: 'На бесконечном поле имеется лестница. Высота подъёма лестницы неизвестна. Сначала лестница направлена вверх, затем вниз. Высота спуска также неизвестна. Высота и ширина каждой ступени — одна клетка. Робот находится на нижней ступеньке на левом краю лестницы. Напишите для Робота алгоритм, закрашивающий все клетки, расположенные на ступенях лестницы.',
    cases: (r) => {
      const out = [];
      for (let k = 0; k < 5; k++) {
        const up = 1 + Math.floor(r() * 5);
        const down = 1 + Math.floor(r() * 5);
        out.push(fieldStairsUpDown(up, down, 3 + Math.floor(r() * 2), 6 + up));
      }
      return out;
    },
    preview: () => fieldStairsUpDown(3, 2, 4, 9),
    reference: `закрасить
нц пока не справа свободно
  вверх
  вправо
  закрасить
кц
вправо
нц пока снизу свободно
  вниз
  закрасить
  вправо
кц`
  },
  'stairs-up': {
    title: 'Лестница только вверх',
    fipi: false,
    text: 'На бесконечном поле имеется лестница, направленная вверх. Высота лестницы неизвестна. Высота и ширина каждой ступени — одна клетка. Робот находится на нижней ступеньке на левом краю лестницы. Напишите алгоритм, закрашивающий все клетки ступеней.',
    cases: (r) => {
      const out = [];
      for (let k = 0; k < 5; k++) {
        const up = 1 + Math.floor(r() * 6);
        out.push(fieldStairsUp(up, 2 + Math.floor(r() * 3), 8 + Math.floor(r() * 3)));
      }
      return out;
    },
    preview: () => fieldStairsUp(4, 3, 11),
    reference: `закрасить
нц пока не справа свободно
  вверх
  вправо
  закрасить
кц`
  }
};

/* -------------------------- разбор ---------------------------- */

const SENSORS = {
  'сверху свободно': freeUp,
  'снизу свободно': freeDown,
  'слева свободно': freeLeft,
  'справа свободно': freeRight
};
const MOVES = { 'вверх': [0, -1], 'вниз': [0, 1], 'влево': [-1, 0], 'вправо': [1, 0] };

function tokenizeRobot(src) {
  let s = src.replace(/\r/g, '\n');
  s = s.split('\n').map(l => l.replace(/\|.*$/, '').replace(/;.*$/, '')).join('\n');
  s = s.toLowerCase().replace(/ё/g, 'е');
  for (const k of Object.keys(SENSORS)) {
    s = s.split(k).join(' §' + k.split(' ')[0] + ' ');
  }
  s = s.replace(/\(/g, ' ( ').replace(/\)/g, ' ) ');
  /* служебная обвязка КуМира на исполнение не влияет */
  const SKIP = new Set(['алг', 'нач', 'кон', 'использовать', 'робот']);
  return s.split(/\s+/).filter(w => w && !SKIP.has(w));
}
const SENS_BY_TAG = {
  '§сверху': freeUp, '§снизу': freeDown, '§слева': freeLeft, '§справа': freeRight
};
const SENS_NAME = { '§сверху': 'сверху свободно', '§снизу': 'снизу свободно', '§слева': 'слева свободно', '§справа': 'справа свободно' };

function parseRobot(src) {
  const t = tokenizeRobot(src);
  let i = 0;
  const peek = () => t[i];
  const eat = (w) => { if (t[i] !== w) throw new Error(`ожидалось «${w}», а встретилось «${t[i] === undefined ? 'конец программы' : t[i]}»`); i++; };

  function block(stop) {
    const list = [];
    while (i < t.length && !stop.includes(peek())) list.push(stmt());
    return list;
  }
  function stmt() {
    const w = peek();
    if (MOVES[w]) { i++; return { t: 'move', d: w }; }
    if (w === 'закрасить') { i++; return { t: 'paint' }; }
    if (w === 'если') {
      i++; const c = cond(); eat('то');
      const body = block(['все', 'иначе']);
      let other = null;
      if (peek() === 'иначе') { i++; other = block(['все']); }
      eat('все');
      return { t: 'if', c, body, other };
    }
    if (w === 'нц') {
      i++;
      if (peek() === 'пока') {
        i++; const c = cond();
        const body = block(['кц']);
        eat('кц');
        return { t: 'while', c, body };
      }
      const n = Number(peek());
      if (!Number.isInteger(n) || n < 0) throw new Error('после «нц» ожидается «пока» или число повторений');
      i++; eat('раз');
      const body = block(['кц']);
      eat('кц');
      return { t: 'times', n, body };
    }
    throw new Error(`непонятная команда «${w}»`);
  }
  function cond() { return orExpr(); }
  function orExpr() {
    let a = andExpr();
    while (peek() === 'или') { i++; const b = andExpr(); a = { t: 'or', a, b }; }
    return a;
  }
  function andExpr() {
    let a = unary();
    while (peek() === 'и') { i++; const b = unary(); a = { t: 'and', a, b }; }
    return a;
  }
  function unary() {
    if (peek() === 'не') { i++; return { t: 'not', a: unary() }; }
    if (peek() === '(') { i++; const c = cond(); eat(')'); return c; }
    const w = peek();
    if (SENS_BY_TAG[w]) { i++; return { t: 'sens', s: w }; }
    throw new Error(`в условии ожидалась проверка вида «справа свободно», а встретилось «${w === undefined ? 'конец программы' : w}»`);
  }

  const prog = block([]);
  if (i < t.length) throw new Error(`лишний текст после конца программы: «${t[i]}»`);
  return prog;
}

function runRobot(prog, fieldObj) {
  const f = fieldObj;
  let steps = 0;
  const trace = [];
  function evalCond(c) {
    if (c.t === 'sens') return SENS_BY_TAG[c.s](f);
    if (c.t === 'not') return !evalCond(c.a);
    if (c.t === 'and') return evalCond(c.a) && evalCond(c.b);
    if (c.t === 'or') return evalCond(c.a) || evalCond(c.b);
    return false;
  }
  function exec(list) {
    for (const st of list) {
      if (++steps > ROBOT_STEPS) throw { kind: 'loop', msg: 'Программа не завершилась: превышено ' + ROBOT_STEPS + ' шагов. Похоже на бесконечный цикл.' };
      if (st.t === 'move') {
        const ok = { 'вверх': freeUp, 'вниз': freeDown, 'влево': freeLeft, 'вправо': freeRight }[st.d](f);
        if (!ok) throw { kind: 'crash', msg: `Робот разрушился: команда «${st.d}» ведёт сквозь стену из клетки (${f.x}, ${f.y}).`, at: [f.x, f.y] };
        const [dx, dy] = MOVES[st.d];
        f.x += dx; f.y += dy;
        trace.push([f.x, f.y]);
      } else if (st.t === 'paint') {
        f.paint.add(f.x + ',' + f.y);
      } else if (st.t === 'if') {
        if (evalCond(st.c)) exec(st.body); else if (st.other) exec(st.other);
      } else if (st.t === 'while') {
        while (evalCond(st.c)) {
          if (++steps > ROBOT_STEPS) throw { kind: 'loop', msg: 'Программа не завершилась: похоже на бесконечный цикл.' };
          exec(st.body);
        }
      } else if (st.t === 'times') {
        for (let k = 0; k < st.n; k++) exec(st.body);
      }
    }
  }
  exec(prog);
  return { steps, trace };
}

/* Проверка: одна и та же программа на пяти случайных лестницах —
   это и есть требование «алгоритм решает задачу для произвольного
   количества ступеней». */
function checkRobot(src, taskKey, seed) {
  const task = ROBOT_TASKS[taskKey];
  let prog;
  try { prog = parseRobot(src); }
  catch (e) { return { ok: false, parse: e.message, results: [] }; }
  const r = rng(seed >>> 0);
  const cases = task.cases(r);
  const results = cases.map((c, k) => {
    const f = c.field;
    f.paint = new Set();
    try {
      runRobot(prog, f);
    } catch (e) {
      return { k, ok: false, why: e.msg || 'ошибка исполнения', field: f, target: c.target };
    }
    const need = new Set(c.target);
    const missing = [...need].filter(p => !f.paint.has(p));
    const extra = [...f.paint].filter(p => !need.has(p));
    if (!missing.length && !extra.length) return { k, ok: true, field: f, target: c.target };
    const parts = [];
    if (missing.length) parts.push(`не закрашено клеток: ${missing.length}`);
    if (extra.length) parts.push(`закрашено лишних: ${extra.length}`);
    return { k, ok: false, why: parts.join(', '), field: f, target: c.target, missing, extra };
  });
  return { ok: results.every(x => x.ok), results };
}
