/* ------------------------------------------------------------------ *
 *  Генераторы заданий по позициям 1–10.
 *  Каждый генератор получает seed, возвращает задание в том же виде,
 *  что и официальные, и сам вычисляет эталонный ответ.
 * ------------------------------------------------------------------ */

function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a += 0x6D2B79F5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
function shuffled(r, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const NBSP = ' ';

/* ------------------------- позиция 1 ------------------------- */

const WORD_POOLS = [
  { lead: 'Школьные предметы', words: ['ОБЖ', 'труд', 'химия', 'физика', 'алгебра', 'биология', 'география', 'литература', 'информатика'] },
  { lead: 'Города России', words: ['Уфа', 'Омск', 'Пермь', 'Казань', 'Иркутск', 'Кострома', 'Ярославль', 'Новосибирск', 'Екатеринбург'] },
  { lead: 'Птицы средней полосы', words: ['сыч', 'сова', 'дятел', 'синица', 'воробей', 'ласточка', 'снегирь', 'жаворонок', 'коноплянка'] },
  { lead: 'Музыкальные инструменты', words: ['рог', 'альт', 'домра', 'скрипка', 'кларнет', 'мандолина', 'виолончель', 'контрабас', 'клавикорды'] },
  { lead: 'Деревья парка', words: ['ель', 'клён', 'осина', 'берёза', 'бересклет', 'лиственница', 'черёмуха', 'орешник', 'можжевельник'] },
  { lead: 'Языки программирования', words: ['Си', 'Java', 'Ruby', 'Python', 'Паскаль', 'Ассемблер', 'Фортран', 'Хаскелл', 'Джаваскрипт'] },
  { lead: 'Единицы измерения', words: ['бит', 'байт', 'герц', 'ватт', 'ампер', 'кельвин', 'кандела', 'стерадиан', 'беккерель'] }
];

const ENCODINGS = [
  { name: 'В одной из кодировок Unicode каждый символ кодируется 16 битами.', bytes: 2 },
  { name: 'В кодировке КОИ-8 каждый символ кодируется 8 битами.', bytes: 1 },
  { name: 'В кодировке Windows-1251 каждый символ кодируется 8 битами.', bytes: 1 },
  { name: 'В одной из кодировок Unicode каждый символ кодируется 16 битами.', bytes: 2 }
];

function gen1(seed) {
  const r = rng(seed);
  const pool = pick(r, WORD_POOLS);
  /* оставляем только слова попарно разной длины — иначе ответ неоднозначен */
  const byLen = new Map();
  for (const w of shuffled(r, pool.words)) if (!byLen.has(w.length)) byLen.set(w.length, w);
  const words = [...byLen.values()].sort((a, b) => a.length - b.length);
  const list = words.slice(0, ri(r, 6, Math.min(8, words.length)));
  const removable = list.filter(w => w.length >= 3);
  const gone = pick(r, removable);
  const enc = pick(r, ENCODINGS);
  const delta = (gone.length + 2) * enc.bytes;
  const sentence = '«' + pool.lead + ': ' + list.join(', ') + '».';
  const verb = pick(r, [
    ['Ученик написал текст', 'Ученик удалил из списка одно слово, а также лишние запятую и пробел'],
    ['Ученица написала текст', 'Ученица вычеркнула из списка одно слово, а также лишние запятую и пробел']
  ]);
  return {
    pos: 1, kind: 'text', ans: [gone], seed,
    html: `<p>${enc.name}</p><p>${verb[0]} (в нём нет лишних пробелов):</p>
    <p class="quote">${sentence}</p>
    <p>${verb[1]} — два пробела не должны идти подряд.</p>
    <p>При этом размер нового предложения в данной кодировке оказался на ${delta}${NBSP}байт меньше, чем размер исходного предложения. Напишите в ответе удалённое слово.</p>`,
    sol: `${delta} байт при ${enc.bytes} байт${enc.bytes === 1 ? 'е' : 'ах'} на символ — это ${delta / enc.bytes} символ${delta / enc.bytes === 1 ? '' : 'ов'}. Два из них приходятся на запятую и пробел, значит в самом слове ${gone.length} букв${gone.length % 10 === 1 && gone.length !== 11 ? 'а' : ''}. Единственное такое слово в списке — «${gone}».`
  };
}

/* ------------------------- позиция 2 ------------------------- */

const SYMBOL_SETS = [
  { a: '•', b: '–', name: 'точки и тире' },
  { a: '.', b: 'o', name: 'точки и кружки' },
  { a: '~', b: '#', name: 'значки' },
  { a: '0', b: '1', name: 'двоичный код' }
];

/* префиксный код строится обходом двоичного дерева — так однозначность
   декодирования гарантирована конструкцией, а не проверкой */
function prefixCodes(r, n, sym) {
  let leaves = [''];
  while (leaves.length < n) {
    const i = Math.floor(r() * leaves.length);
    const p = leaves[i];
    if (p.length >= 4) continue;
    leaves.splice(i, 1, p + sym.a, p + sym.b);
  }
  return shuffled(r, leaves).slice(0, n);
}

function gen2(seed) {
  const r = rng(seed);
  const sym = pick(r, SYMBOL_SETS);
  const letters = pick(r, [
    ['А', 'Б', 'В', 'Г', 'Д', 'Е'],
    ['А', 'Д', 'Ж', 'Л', 'Т'],
    ['А', 'Б', 'К', 'Л', 'О', 'С'],
    ['Е', 'Н', 'О', 'Р', 'С', 'Т']
  ]);
  /* Три подтипа: равномерный код, префиксный и код без условия Фано —
     там разбор идёт с откатом. Последний в тренажёре не встречался вовсе,
     хотя теория его объясняет. */
  const roll = r();
  const even = roll < 0.35;
  const noFano = roll >= 0.75;
  let codes;
  let fixedWord = null;
  if (noFano) {
    const got = pickNoFano(r, letters, sym);
    if (!got) return null;
    codes = got.codes; fixedWord = got.word;
  } else if (even) {
    const len = ri(r, 3, 4);
    const all = [];
    for (let i = 0; i < 1 << len; i++) {
      let s = '';
      for (let k = len - 1; k >= 0; k--) s += (i >> k) & 1 ? sym.b : sym.a;
      all.push(s);
    }
    codes = shuffled(r, all).slice(0, letters.length);
  } else {
    codes = prefixCodes(r, letters.length, sym);
  }
  const map = {};
  letters.forEach((L, i) => { map[L] = codes[i]; });

  let word = fixedWord || '';
  if (!fixedWord) {
    const wordLen = ri(r, 4, 7);
    for (let i = 0; i < wordLen; i++) word += pick(r, letters);
  }
  const msg = word.split('').map(L => map[L]).join('');

  /* контроль: сколько разборов допускает сообщение */
  const ways = countDecodings(msg, codes);
  if (ways !== 1) return null;
  /* без условия Фано задача имеет смысл, только если жадный разбор
     «бери самый короткий подходящий код» заводит в тупик */
  if (noFano && greedyDecode(msg, codes) === word.split('').map(L => map[L]).join('|')) return null;

  const rows = letters.map(L => `<th>${L}</th>`).join('');
  const cells = letters.map(L => `<td>${map[L]}</td>`).join('');
  const evenNote = noFano
    ? 'Условие Фано не выполняется: одно кодовое слово — начало другого. Жадный разбор заводит в тупик, поэтому идём с откатом: при тупике возвращаемся к последнему месту, где подходило два кода, и берём другой.'
    : even ? 'Код равномерный: все кодовые слова одной длины.' : 'Код неравномерный, но ни одно кодовое слово не является началом другого.';
  return {
    pos: 2, kind: 'text', ans: [word], seed,
    html: `<p>Сообщение закодировано по таблице ниже (${sym.name}). Использовались только эти буквы.</p>
    <div class="tbl-wrap"><table class="code-table"><tr>${rows}</tr><tr>${cells}</tr></table></div>
    <p>Расшифруйте сообщение. Получившееся слово (набор букв) запишите в качестве ответа.</p>
    <p class="mono center big">${msg}</p>`,
    sol: `${evenNote} Разбор единственный: ${word.split('').map(L => map[L]).join(' / ')} → ${word.split('').join(' ')}.`
  };
}

/* Код без условия Фано: длины 1–3, все слова разные, и хотя бы одно
   слово служит началом другого. */
function nonFanoCodes(r, n, sym) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const set = new Set();
    while (set.size < n) {
      const len = ri(r, 1, 3);
      let w = '';
      for (let k = 0; k < len; k++) w += r() < 0.5 ? sym.a : sym.b;
      set.add(w);
    }
    const codes = shuffled(r, [...set]);
    const prefix = codes.some(a => codes.some(b => a !== b && b.startsWith(a)));
    if (prefix) return codes;
  }
  return null;
}

/* Подбор кода без Фано и слова к нему: разбор обязан быть единственным,
   а жадный — неверным, иначе откат ученику не понадобится. */
function pickNoFano(r, letters, sym) {
  for (let attempt = 0; attempt < 120; attempt++) {
    const codes = nonFanoCodes(r, letters.length, sym);
    if (!codes) continue;
    const map = {};
    letters.forEach((L, i) => { map[L] = codes[i]; });
    const len = ri(r, 4, 6);
    let word = '';
    for (let i = 0; i < len; i++) word += pick(r, letters);
    const msg = word.split('').map(L => map[L]).join('');
    if (countDecodings(msg, codes) !== 1) continue;
    if (greedyDecode(msg, codes) === word.split('').map(L => map[L]).join('|')) continue;
    return { codes, word };
  }
  return null;
}

/* Жадный разбор: на каждом шаге самый короткий подходящий код.
   Возвращает разрез через «|» или null, если упёрся в тупик. */
function greedyDecode(msg, codes) {
  const byLen = [...codes].sort((a, b) => a.length - b.length);
  const parts = [];
  let i = 0;
  while (i < msg.length) {
    const c = byLen.find(x => msg.startsWith(x, i));
    if (!c) return null;
    parts.push(c);
    i += c.length;
  }
  return parts.join('|');
}

function countDecodings(msg, codes) {
  const dp = new Array(msg.length + 1).fill(0);
  dp[0] = 1;
  for (let i = 0; i < msg.length; i++) {
    if (!dp[i]) continue;
    for (const c of codes) {
      if (msg.startsWith(c, i)) dp[i + c.length] += dp[i];
      if (dp[msg.length] > 1) return 2;
    }
  }
  return dp[msg.length];
}

/* ------------------------- позиция 3 ------------------------- */

function gen3(seed) {
  const r = rng(seed);
  const shapes = [
    () => { /* наименьшее, при котором ложно */
      const a = ri(r, 4, 12), b = a - 1, c = a + ri(r, 0, 3);
      return {
        text: `(НЕ (<i>x</i> ≥ ${a}) И НЕ (<i>x</i> = ${b})) ИЛИ (<i>x</i> ≤ ${c})`,
        pred: x => ((!(x >= a)) && !(x === b)) || (x <= c),
        want: 'false', ask: 'наименьшее натуральное число <i>x</i>, для которого <b>ложно</b>'
      };
    },
    () => {
      const a = ri(r, 2, 9), b = a + 1, c = a - 1;
      return {
        text: `(<i>x</i> &gt; ${a}) ИЛИ НЕ ((<i>x</i> &lt; ${b}) И (<i>x</i> &gt; ${c}))`,
        pred: x => (x > a) || !((x < b) && (x > c)),
        want: 'false', ask: 'наименьшее натуральное число <i>x</i>, для которого <b>ложно</b>'
      };
    },
    () => {
      const a = ri(r, 10, 40), odd = r() < 0.5;
      return {
        text: `(<i>x</i> &gt; ${a}) И НЕ (<i>x</i> ${odd ? 'нечётное' : 'чётное'})`,
        pred: x => (x > a) && !(odd ? x % 2 === 1 : x % 2 === 0),
        want: 'true', ask: 'наименьшее натуральное число <i>x</i>, для которого <b>истинно</b>'
      };
    },
    () => {
      const a = ri(r, 12, 45), odd = r() < 0.5;
      return {
        text: `НЕ (Число &gt; ${a}) И НЕ (Число ${odd ? 'нечётное' : 'чётное'})`,
        pred: x => !(x > a) && !(odd ? x % 2 === 1 : x % 2 === 0),
        want: 'count', ask: 'количество натуральных чисел, для которых <b>истинно</b>'
      };
    },
    () => {
      const b = ri(r, 3, 15), a = b + ri(r, 8, 25), c = ri(r, b + 1, a - 1);
      return {
        text: `(<i>x</i> &lt; ${a}) И (<i>x</i> &gt; ${b}) И НЕ (<i>x</i> = ${c})`,
        pred: x => (x < a) && (x > b) && !(x === c),
        want: 'count', ask: 'количество натуральных чисел <i>x</i>, для которых <b>истинно</b>'
      };
    },
    () => {
      const k = ri(r, 3, 7), a = ri(r, 20, 60);
      return {
        text: `НЕ (<i>x</i> кратно ${k}) И (<i>x</i> ≤ ${a})`,
        pred: x => !(x % k === 0) && (x <= a),
        want: 'count', ask: 'количество натуральных чисел <i>x</i>, для которых <b>истинно</b>'
      };
    }
  ];
  const s = pick(r, shapes)();
  let ans, sol;
  if (s.want === 'count') {
    let n = 0;
    for (let x = 1; x <= 5000; x++) if (s.pred(x)) n++;
    if (n === 0 || n > 400) return null;
    ans = String(n);
    const list = [];
    for (let x = 1; x <= 5000 && list.length < 6; x++) if (s.pred(x)) list.push(x);
    sol = `Подходят числа ${list.join(', ')}… — всего ${n}.`;
  } else {
    let x = 1;
    while (x <= 5000 && (s.want === 'false' ? s.pred(x) : !s.pred(x))) x++;
    if (x > 5000) return null;
    ans = String(x);
    sol = `При x от 1 до ${x - 1} условие ${s.want === 'false' ? 'выполняется' : 'не выполняется'}, а при x = ${x} — наоборот. Значит ответ ${x}.`;
  }
  return {
    pos: 3, kind: 'number', ans: [ans], seed,
    html: `<p>Напишите ${s.ask} высказывание:</p><p class="center big">${s.text}.</p>`,
    sol
  };
}

/* ------------------------- позиция 4 ------------------------- */

function gen4(seed) {
  const r = rng(seed);
  const n = ri(r, 5, 6);
  const names = ['A', 'B', 'C', 'D', 'E', 'F'].slice(0, n);
  const w = Array.from({ length: n }, () => new Array(n).fill(0));
  const order = shuffled(r, names.map((_, i) => i));
  /* остовный путь по случайной перестановке — граф связен по построению */
  for (let i = 1; i < n; i++) {
    const a = order[i - 1], b = order[i], v = ri(r, 1, 6);
    w[a][b] = w[b][a] = v;
  }
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (!w[i][j] && r() < 0.45) { const v = ri(r, 2, 15); w[i][j] = w[j][i] = v; }
  }
  const from = 0, to = n - 1;
  const via = r() < 0.35 ? ri(r, 1, n - 2) : -1;

  /* перебор простых путей: вершин не больше шести */
  let best = Infinity, bestPath = null;
  (function walk(v, used, len, path) {
    if (len >= best) return;
    if (v === to) {
      if (via < 0 || used.has(via)) { best = len; bestPath = path.slice(); }
      return;
    }
    for (let u = 0; u < n; u++) {
      if (!w[v][u] || used.has(u)) continue;
      used.add(u); path.push(u);
      walk(u, used, len + w[v][u], path);
      path.pop(); used.delete(u);
    }
  })(from, new Set([from]), 0, [from]);

  if (!bestPath || bestPath.length < 4) return null;

  const head = '<tr><th></th>' + names.map(x => `<th>${x}</th>`).join('') + '</tr>';
  const body = names.map((x, i) => `<tr><th>${x}</th>` + names.map((_, j) => `<td>${w[i][j] || ''}</td>`).join('') + '</tr>').join('');
  const viaTxt = via >= 0 ? `, проходящего через пункт ${names[via]}` : '';
  return {
    pos: 4, kind: 'number', ans: [String(best)], seed,
    html: `<p>Между населёнными пунктами ${names.join(', ')} построены дороги, протяжённость которых (в километрах) приведена в таблице.</p>
    <div class="tbl-wrap"><table class="matrix">${head}${body}</table></div>
    <p>Определите длину кратчайшего пути между пунктами ${names[from]} и ${names[to]}${viaTxt}. Передвигаться можно только по дорогам, указанным в таблице. Каждый пункт можно посетить только один раз.</p>`,
    sol: `Кратчайший путь — ${bestPath.map(i => names[i]).join(' → ')}: ${bestPath.slice(1).map((v, k) => w[bestPath[k]][v]).join(' + ')} = ${best}.`
  };
}

/* ------------------------- позиция 5 ------------------------- */

function applyOp(x, op) {
  if (op.kind === 'mul') return x * op.v;
  if (op.kind === 'add') return x + op.v;
  if (op.kind === 'sqr') return x * x;
  return x;
}

function gen5(seed) {
  const r = rng(seed);
  if (r() < 0.25) {
    /* неизвестный множитель b */
    const b = ri(r, 3, 12);
    const add = ri(r, 1, 3);
    const start = ri(r, 2, 9);
    const prog = shuffled(r, ['1', '1', '2', '1', '1']).join('');
    let x = start;
    for (const c of prog) x = c === '1' ? x + add : x * b;
    const target = x;
    return {
      pos: 5, kind: 'number', ans: [String(b)], seed,
      html: `<p>У исполнителя Альфа две команды, которым присвоены номера:</p>
      <p class="cmd">1. прибавь ${add}<br>2. умножь на b</p>
      <p>(<i>b</i> — неизвестное натуральное число; <i>b</i> ≥ 2). Алгоритм для исполнителя Альфа — это последовательность номеров команд.</p>
      <p>Найдите значение числа <i>b</i>, при котором из числа ${start} по алгоритму ${prog} будет получено число ${target}.</p>`,
      sol: `Подставляя b, получаем ${target} только при b = ${b}.`
    };
  }
  const opsSet = pick(r, [
    [{ n: 1, kind: 'mul', v: 2 }, { n: 2, kind: 'add', v: 3 }],
    [{ n: 1, kind: 'mul', v: 3 }, { n: 2, kind: 'add', v: 2 }],
    [{ n: 1, kind: 'mul', v: 2 }, { n: 2, kind: 'add', v: 5 }],
    [{ n: 1, kind: 'sqr' }, { n: 2, kind: 'add', v: 1 }],
    [{ n: 1, kind: 'mul', v: 4 }, { n: 2, kind: 'add', v: 3 }]
  ]);
  const label = op => op.kind === 'mul' ? `умножь на ${op.v}` : op.kind === 'sqr' ? 'возведи в квадрат' : `прибавь ${op.v}`;
  const nameOf = { 2: 'Удвоитель', 3: 'Утроитель', 4: 'Умножитель' };
  const title = opsSet[0].kind === 'sqr' ? 'Квадратор' : (nameOf[opsSet[0].v] || 'Вычислитель');
  const from = ri(r, 2, 6);
  const max = 5;

  /* все достижимые значения ровно за 4 или 5 команд */
  let level = [{ v: from, p: '' }];
  const reach = new Map();
  for (let step = 1; step <= max; step++) {
    const next = [];
    for (const st of level) for (const op of opsSet) {
      const v = applyOp(st.v, op);
      if (v > 100000) continue;
      const p = st.p + op.n;
      next.push({ v, p });
      if (step >= 4 && !reach.has(v)) reach.set(v, p);
    }
    level = next;
  }
  const targets = [...reach.keys()].filter(v => v > from && v < 3000);
  if (!targets.length) return null;
  const to = pick(r, targets);
  const good = reach.get(to);

  const example = { from: 2, prog: '12122' };
  let ev = example.from;
  for (const c of example.prog) ev = applyOp(ev, opsSet[Number(c) - 1]);

  return {
    pos: 5, kind: 'exec', ans: [good], seed,
    exec: { from, to, max, ops: opsSet },
    html: `<p>У исполнителя ${title} две команды, которым присвоены номера:</p>
    <p class="cmd">1. ${label(opsSet[0])}<br>2. ${label(opsSet[1])}</p>
    <p>Составьте алгоритм получения из числа ${from} числа ${to}, содержащий не более ${max} команд. В ответе запишите только номера команд.</p>
    <p class="dim">(Например, ${example.prog} — это алгоритм из пяти команд, который преобразует число ${example.from} в ${ev}.)</p>
    <p>Если таких алгоритмов более одного, то запишите любой из них.</p>`,
    sol: `Один из верных ответов — ${good}. Ответ проверяется исполнением, поэтому подойдёт любая цепочка не длиннее ${max} команд, дающая ${to}.`
  };
}

/* ------------------------- позиция 6 ------------------------- */

function gen6(seed) {
  const r = rng(seed);
  const pairs = [];
  while (pairs.length < 9) {
    const s = ri(r, -14, 14), t = ri(r, -14, 14);
    if (!pairs.some(p => p[0] === s && p[1] === t)) pairs.push([s, t]);
  }
  /* Подтип без параметра: условие целиком задано, спрашивают счёт запусков.
     Встречается и в демовариантах 2023–2024, и в открытых вариантах. */
  if (r() < 0.3) {
    const K1 = ri(r, 4, 12), K2 = ri(r, 4, 12);
    const useAnd = r() < 0.5;
    const yes = pairs.filter(([s, t]) => useAnd ? (s > K1 && t > K2) : (s > K1 || t > K2)).length;
    if (yes === 0 || yes === 9) return null;
    const py = useAnd ? `(s &gt; ${K1}) and (t &gt; ${K2})` : `(s &gt; ${K1}) or (t &gt; ${K2})`;
    const al = useAnd ? `s &gt; ${K1} и t &gt; ${K2}` : `s &gt; ${K1} или t &gt; ${K2}`;
    return {
      pos: 6, kind: 'number', ans: [String(yes)], seed,
      html: `<p>Ниже приведена программа, записанная на двух языках программирования.</p>
      <div class="langs">
        <div class="lang"><div class="lang-h">Python</div><pre>s = int(input())
t = int(input())
if ${py}:
    print("YES")
else:
    print("NO")</pre></div>
        <div class="lang"><div class="lang-h">Алгоритмический язык</div><pre>алг
нач
  цел s, t
  ввод s
  ввод t
  если ${al}
    то вывод "YES"
    иначе вывод "NO"
  все
кон</pre></div>
      </div>
      <p>Было проведено 9 запусков программы, при которых в качестве значений переменных вводились следующие пары чисел (<i>s</i>, <i>t</i>):</p>
      <p class="mono center">${pairs.map(([s, t]) => `(${s < 0 ? '–' + (-s) : s}, ${t < 0 ? '–' + (-t) : t})`).join('; ')}.</p>
      <p>Сколько было запусков, при которых программа напечатала «YES»?</p>`,
      sol: `Условие ${useAnd ? 'требует выполнения обеих частей' : 'выполняется, если верна хотя бы одна часть'}. Таких пар ${yes}.`
    };
  }
  const K = ri(r, 6, 12);
  const onS = r() < 0.5;               /* параметр стоит у s или у t */
  const wantYes = r() < 0.5;
  const useAnd = r() < 0.35;           /* связка «и» встречается не реже «или» */
  const cond = (s, t, A) => useAnd
    ? (onS ? (s > A) && (t > K) : (s > K) && (t > A))
    : (onS ? (s > A) || (t > K) : (s > K) || (t > A));
  const count = A => pairs.filter(([s, t]) => cond(s, t, A) === wantYes).length;

  const target = ri(r, 3, 6);
  const hits = [];
  for (let A = -30; A <= 30; A++) if (count(A) === target) hits.push(A);
  if (!hits.length) return null;
  const takeMin = r() < 0.5;
  const A = takeMin ? hits[0] : hits[hits.length - 1];
  if (takeMin && A === -30) return null;
  if (!takeMin && A === 30) return null;

  const op = useAnd ? 'and' : 'or', opRu = useAnd ? 'и' : 'или';
  const pyCond = onS ? `(s &gt; A) ${op} (t &gt; ${K})` : `(s &gt; ${K}) ${op} (t &gt; A)`;
  const alCond = onS ? `s &gt; A ${opRu} t &gt; ${K}` : `s &gt; ${K} ${opRu} t &gt; A`;
  const word = wantYes ? '«YES»' : '«NO»';
  const times = { 3: 'три раза', 4: 'четыре раза', 5: 'пять раз', 6: 'шесть раз' }[target];

  return {
    pos: 6, kind: 'number', ans: [String(A)], seed,
    html: `<p>Ниже приведена программа, записанная на двух языках программирования.</p>
    <div class="langs">
      <div class="lang"><div class="lang-h">Python</div><pre>s = int(input())
t = int(input())
A = int(input())
if ${pyCond}:
    print("YES")
else:
    print("NO")</pre></div>
      <div class="lang"><div class="lang-h">Алгоритмический язык</div><pre>алг
нач
  цел s, t, A
  ввод s
  ввод t
  ввод A
  если ${alCond}
    то вывод "YES"
    иначе вывод "NO"
  все
кон</pre></div>
    </div>
    <p>Было проведено 9 запусков программы, при которых в качестве значений переменных <i>s</i> и <i>t</i> вводились следующие пары чисел:</p>
    <p class="mono center">${pairs.map(([s, t]) => `(${s < 0 ? '–' + (-s) : s}, ${t < 0 ? '–' + (-t) : t})`).join('; ')}.</p>
    <p>Укажите ${takeMin ? 'наименьшее' : 'наибольшее'} целое значение параметра A, при котором для указанных входных данных программа напечатает ${word} ${times}.</p>`,
    sol: `Условие ${takeMin ? 'наименьшего' : 'наибольшего'} значения выполняется на отрезке A от ${hits[0]} до ${hits[hits.length - 1]}; ${takeMin ? 'наименьшее' : 'наибольшее'} — ${A}.`
  };
}

/* ------------------------- позиция 7 ------------------------- */

const HOSTS = ['smile', 'home', 'school', 'oge', 'obr', 'edu', 'tt', 'info', 'net'];
const TLDS = ['ru', 'com', 'org', 'info', 'net'];
const FILES = ['doc', 'txt', 'jpg', 'xls', 'pdf', 'htm', 'png'];
const BASES = ['rus', 'edu', 'hello', 'task', 'com', 'data', 'text'];

function gen7(seed) {
  const r = rng(seed);
  /* Подтип «файл переместили»: фрагментов девять, два из них — от старого
     адреса и в ответ не идут. Встречается в открытых вариантах. */
  if (r() < 0.3) {
    const oldHost = pick(r, HOSTS), oldTld = pick(r, TLDS), oldDir = pick(r, ['red', 'img', 'doc', 'old', 'pub']);
    let host = pick(r, HOSTS);
    while (host === oldHost) host = pick(r, HOSTS);
    const tld = pick(r, TLDS);
    const base = pick(r, BASES), ext = pick(r, FILES);
    const proto = pick(r, ['http', 'https', 'ftp']);
    const oldProto = pick(r, ['http', 'https', 'ftp']);
    const need = [proto + ':/', '/', host, '.' + tld, '/', base, '.' + ext];
    const decoys = [oldDir, oldHost];
    const listed = shuffled(r, [...new Set([...need, ...decoys])]);
    if (listed.length < 8) return null;
    const idx = p => listed.indexOf(p) + 1;
    /* «/» встречается дважды и кодируется одной и той же цифрой */
    const ans = [proto + ':/', '/', host, '.' + tld, '/', base, '.' + ext].map(idx).join('');
    if (/0/.test(ans)) return null;
    return {
      pos: 7, kind: 'order', ans: [ans], seed,
      order: { parts: listed },
      html: `<p>Файл <b>${base}.${ext}</b> был выложен в Интернете по адресу <b>${oldProto}://${oldHost}.${oldTld}/${oldDir}/${base}.${ext}</b>. Потом его переместили в корневой каталог на сайте <b>${host}.${tld}</b>, доступ к которому осуществляется по протоколу <b>${proto}</b>. Имя файла не изменилось.</p>
      <p>Фрагменты нового и старого адресов файла закодированы цифрами. Запишите последовательность этих цифр, кодирующую адрес файла в сети Интернет после перемещения.</p>
      <ol class="frags">${listed.map(x => `<li>${x}</li>`).join('')}</ol>`,
      sol: `После перемещения адрес такой: ${proto}://${host}.${tld}/${base}.${ext}. Фрагменты старого адреса в ответ не идут. По номерам — ${ans.split('').join(', ')}.`
    };
  }
  const proto = pick(r, ['http', 'https', 'ftp']);
  const host = pick(r, HOSTS);
  const tld = pick(r, TLDS);
  const base = pick(r, BASES);
  const ext = pick(r, FILES);
  const dotOnHost = r() < 0.5;
  const dotOnFile = r() < 0.5;
  const parts = [
    proto, '://',
    dotOnHost ? host + '.' : host,
    dotOnHost ? tld : '.' + tld,
    '/',
    dotOnFile ? base + '.' : base,
    dotOnFile ? ext : '.' + ext
  ];
  const order = shuffled(r, parts.map((p, i) => ({ p, i })));
  const listed = order.map(o => o.p);
  const ans = parts.map(p => listed.indexOf(p) + 1).join('');
  return {
    pos: 7, kind: 'order', ans: [ans], seed,
    order: { parts: listed },
    html: `<p>Доступ к файлу <b>${base}.${ext}</b>, находящемуся на сервере <b>${host}.${tld}</b>, осуществляется по протоколу <b>${proto}</b>. Фрагменты адреса файла закодированы цифрами от 1 до 7. Запишите последовательность этих цифр, кодирующую адрес указанного файла в сети Интернет.</p>
    <ol class="frags">${listed.map(p => `<li>${p}</li>`).join('')}</ol>`,
    sol: `Адрес целиком: ${proto}://${host}.${tld}/${base}.${ext} — по фрагментам это ${ans.split('').join(', ')}.`
  };
}

/* ------------------------- позиция 8 ------------------------- */

const TRIPLES = [
  ['Волга', 'Ока', 'Кама'], ['Диана', 'Аврора', 'Паллада'], ['Динамо', 'Зенит', 'Спартак'],
  ['Байкал', 'Онега', 'Ладога'], ['Сатурн', 'Титан', 'Мимас'], ['Рыбак', 'Рыбка', 'Удочка']
];

function gen8(seed) {
  const r = rng(seed);
  const [A, B, C] = pick(r, TRIPLES);
  const both = ri(r, 5, 30) * 10;
  const onlyB = ri(r, 5, 30) * 10;
  const onlyC = ri(r, 5, 30) * 10;
  const AB = both + onlyB, AC = both + onlyC, ABC = both, AorBC = both + onlyB + onlyC;
  const shape = ri(r, 1, 3);
  const wrap = (...rows) => `<div class="tbl-wrap"><table class="queries"><tr><th>Запрос</th><th>Найдено страниц (в тысячах)</th></tr>${rows.map(([q, v]) => `<tr><td>${q}</td><td>${v}</td></tr>`).join('')}</table></div>`;
  const head = `<p>В языке запросов поискового сервера для обозначения логической операции «ИЛИ» используется символ «|», а для логической операции «И» — символ «&amp;».</p><p>В таблице приведены запросы и количество найденных по ним страниц некоторого сегмента сети Интернет.</p>`;
  const tail = `<p class="dim">Считается, что все запросы выполнялись практически одновременно, так что набор страниц, содержащих все искомые слова, не изменялся за время выполнения запросов.</p>`;
  let html, ans, sol;
  if (shape === 1) {
    html = head + wrap([`${A} &amp; (${B} | ${C})`, AorBC], [`${A} &amp; ${B} &amp; ${C}`, ABC], [`${A} &amp; ${B}`, AB]) +
      `<p>Какое количество страниц (в тысячах) будет найдено по запросу</p><p class="center big">${A} &amp; ${C}?</p>` + tail;
    ans = String(AC);
    sol = `${AorBC} − ${AB} + ${ABC} = ${AC}.`;
  } else if (shape === 2) {
    html = head + wrap([`${A} &amp; (${B} | ${C})`, AorBC], [`${A} &amp; ${B}`, AB], [`${A} &amp; ${C}`, AC]) +
      `<p>Какое количество страниц (в тысячах) будет найдено по запросу</p><p class="center big">${A} &amp; ${B} &amp; ${C}?</p>` + tail;
    ans = String(ABC);
    sol = `${AB} + ${AC} − ${AorBC} = ${ABC}.`;
  } else {
    const onlyA = ri(r, 5, 30) * 10;
    const AorB = onlyA + onlyB + both;
    html = head + wrap([`${A} | ${B}`, AorB], [`${A}`, onlyA + both], [`${A} &amp; ${B}`, both]) +
      `<p>Какое количество страниц (в тысячах) будет найдено по запросу</p><p class="center big">${B}?</p>` + tail;
    ans = String(onlyB + both);
    sol = `${AorB} − ${onlyA + both} + ${both} = ${onlyB + both}.`;
  }
  return { pos: 8, kind: 'number', ans: [ans], seed, html, sol };
}

/* ------------------------- позиция 9 ------------------------- */

function gen9(seed) {
  const r = rng(seed);
  const layers = ri(r, 4, 5);
  const sizes = [1];
  let total = 1;
  for (let i = 1; i < layers - 1; i++) { const s = ri(r, 1, 2) + 1; sizes.push(s); total += s; }
  sizes.push(1); total += 1;
  if (total < 7 || total > 8) return null;

  const letters = 'ABCDEFGH'.split('');
  const nodesByLayer = [];
  let k = 0;
  for (const s of sizes) { const row = []; for (let i = 0; i < s; i++) row.push(letters[k++]); nodesByLayer.push(row); }
  const all = nodesByLayer.flat();

  const edges = [];
  for (let l = 0; l < nodesByLayer.length - 1; l++) {
    for (const u of nodesByLayer[l]) {
      const cands = nodesByLayer.slice(l + 1).flat();
      const outs = shuffled(r, cands).slice(0, ri(r, 1, Math.min(3, cands.length)));
      const near = pick(r, nodesByLayer[l + 1]);
      if (!outs.includes(near)) outs.push(near);
      for (const v of outs) if (!edges.some(e => e[0] === u && e[1] === v)) edges.push([u, v]);
    }
    for (const v of nodesByLayer[l + 1]) {
      if (!edges.some(e => e[1] === v)) edges.push([pick(r, nodesByLayer[l]), v]);
    }
  }
  const sink = all[all.length - 1];
  if (!edges.some(e => e[1] === sink)) return null;

  const idx = {}; all.forEach((n, i) => { idx[n] = i; });
  const paths = new Array(all.length).fill(0);
  paths[0] = 1;
  for (let i = 1; i < all.length; i++) {
    for (const [u, v] of edges) if (v === all[i]) paths[i] += paths[idx[u]];
  }
  const viaIdx = r() < 0.3 ? ri(r, 1, all.length - 2) : -1;
  let ans, ask, sol;
  if (viaIdx > 0) {
    const via = all[viaIdx];
    const back = new Array(all.length).fill(0);
    back[viaIdx] = 1;
    for (let i = viaIdx + 1; i < all.length; i++) {
      for (const [u, v] of edges) if (v === all[i]) back[i] += back[idx[u]];
    }
    ans = paths[viaIdx] * back[all.length - 1];
    if (!ans) return null;
    ask = `Сколько существует различных путей из города ${all[0]} в город ${sink}, проходящих через город ${via}?`;
    sol = `До ${via} ведёт ${paths[viaIdx]} путь(ей), от ${via} до ${sink} — ${back[all.length - 1]}. Произведение даёт ${ans}.`;
  } else {
    ans = paths[all.length - 1];
    if (ans < 3) return null;
    ask = `Сколько существует различных путей из города ${all[0]} в город ${sink}?`;
    sol = 'Число путей в каждый город: ' + all.map((n, i) => `${n} = ${paths[i]}`).join(', ') + '.';
  }

  /* раскладка: слой по горизонтали, вершины слоя — по вертикали */
  const nodes = {};
  const stepX = 440 / (nodesByLayer.length - 1);
  nodesByLayer.forEach((row, l) => {
    row.forEach((n, i) => {
      const h = 260;
      const y = row.length === 1 ? h / 2 : 24 + i * ((h - 48) / (row.length - 1));
      nodes[n] = [24 + l * stepX, Math.round(y)];
    });
  });

  return {
    pos: 9, kind: 'number', ans: [String(ans)], seed,
    graphData: { nodes, edges },
    html: `<p>На рисунке — схема дорог, связывающих города ${all.join(', ')}. По каждой дороге можно двигаться только в одном направлении, указанном стрелкой. ${ask}</p>`,
    sol
  };
}

/* ------------------------- позиция 10 ------------------------ */

function gen10(seed) {
  const r = rng(seed);
  const toBase = (n, b) => n.toString(b).toUpperCase();
  const BASE_RU = { 2: 'двоичную', 8: 'восьмеричную', 16: 'шестнадцатеричную' };
  const BASE_FROM = { 2: 'двоичной', 8: 'восьмеричной', 16: 'шестнадцатеричной' };
  /* Прямой перевод — самый частый подтип в открытых вариантах. */
  if (r() < 0.3) {
    const to = pick(r, [2, 8, 16]);
    const n = ri(r, 40, 500);
    const digits = toBase(n, to);
    return {
      pos: 10, kind: 'text', ans: [digits], seed,
      html: `<p>Переведите число ${n} из десятичной системы счисления в ${BASE_RU[to]} систему счисления.</p>
      <p>В ответе укажите ${BASE_RU[to] === 'двоичную' ? 'двоичное' : BASE_RU[to] === 'восьмеричную' ? 'восьмеричное' : 'шестнадцатеричное'} число. Основание системы счисления указывать не нужно.</p>`,
      sol: `Делим ${n} на ${to} с остатком, пока не дойдём до нуля, и читаем остатки снизу вверх: ${digits}.`
    };
  }
  if (r() < 0.2) {
    const from = pick(r, [2, 8, 16]);
    const n = ri(r, 40, 500);
    const digits = toBase(n, from);
    return {
      pos: 10, kind: 'number', ans: [String(n)], seed,
      html: `<p>Переведите число ${digits}<sub>${from}</sub> из ${BASE_FROM[from]} системы счисления в десятичную.</p>
      <p>В ответе укажите десятичное число, основание системы счисления указывать не нужно.</p>`,
      sol: `Раскладываем по разрядам: ${digits.split('').map((d, i) => `${parseInt(d, from)}·${from}^${digits.length - 1 - i}`).join(' + ')} = ${n}.`
    };
  }
  if (r() < 0.35) {
    const vals = [ri(r, 20, 60), ri(r, 20, 60), ri(r, 20, 60)];
    if (new Set(vals).size < 3) return null;
    const shown = [`${toBase(vals[0], 16)}<sub>16</sub>`, `${toBase(vals[1], 8)}<sub>8</sub>`, `${toBase(vals[2], 2)}<sub>2</sub>`];
    const max = Math.max(...vals);
    return {
      pos: 10, kind: 'number', ans: [String(max)], seed,
      html: `<p>Среди приведённых ниже трёх чисел, записанных в различных системах счисления, найдите максимальное и запишите его в ответе в десятичной системе счисления. В ответе запишите только число, основание системы счисления указывать не нужно.</p>
      <p class="center big mono">${shown.join(', ')}</p>`,
      sol: `${toBase(vals[0], 16)}₁₆ = ${vals[0]}, ${toBase(vals[1], 8)}₈ = ${vals[1]}, ${toBase(vals[2], 2)}₂ = ${vals[2]}. Максимум — ${max}.`
    };
  }
  const a = ri(r, 33, 255);        /* двоичное: 6–8 разрядов */
  const b = ri(r, 300, 700);       /* восьмеричное: 3–4 разряда */
  const c = ri(r, 200, 500);       /* шестнадцатеричное: 3 разряда */
  const sum = a + b + c;
  return {
    pos: 10, kind: 'number', ans: [String(sum)], seed,
    html: `<p>Вычислите значение арифметического выражения:</p>
    <p class="center big mono">${toBase(a, 2)}<sub>2</sub> + ${toBase(b, 8)}<sub>8</sub> + ${toBase(c, 16)}<sub>16</sub></p>
    <p>В ответе запишите десятичное число, основание системы счисления указывать не нужно.</p>`,
    sol: `${toBase(a, 2)}₂ = ${a}, ${toBase(b, 8)}₈ = ${b}, ${toBase(c, 16)}₁₆ = ${c}. Сумма — ${sum}.`
  };
}

/* ------------------------- позиция 12 ------------------------- */

/* Дерево каталога для условия: папки раскрываются, файлы с размерами.
   Расширения не подсвечиваются — считать их и есть задание. */
function fsTreeHtml() {
  const tree = {};
  for (const [p, size] of FS12) {
    const parts = p.split('/');
    let node = tree;
    for (let i = 0; i < parts.length - 1; i++) node = node[parts[i]] = node[parts[i]] || {};
    (node.__files = node.__files || []).push([parts[parts.length - 1], size]);
  }
  const kb = b => (b < 1024 ? '1 КБ' : Math.round(b / 1024).toLocaleString('ru-RU') + ' КБ');
  function walk(node, name) {
    const dirs = Object.keys(node).filter(k => k !== '__files').sort((a, b) => a.localeCompare(b, 'ru'));
    const files = (node.__files || []).slice().sort((a, b) => a[0].localeCompare(b[0], 'ru'));
    const inner = dirs.map(dn => walk(node[dn], dn)).join('') +
      (files.length ? '<ul>' + files.map(([f, sz]) => `<li><span>${f}</span><i>${kb(sz)}</i></li>`).join('') + '</ul>' : '');
    return `<details><summary>${name}</summary>${inner}</details>`;
  }
  return `<div class="fs">${walk(tree, 'DEMO-12').replace('<details>', '<details open>')}</div>`;
}

function gen12(seed) {
  const r = rng(seed);
  const sections = { 'Живопись': [], 'Поэзия': [], 'Проза': [] };
  for (const [p] of FS12) {
    const [sec, who] = p.split('/');
    if (sections[sec] && !sections[sec].includes(who)) sections[sec].push(who);
  }
  /* одна или две секции, по два автора из каждой */
  const secNames = shuffled(r, Object.keys(sections)).slice(0, ri(r, 1, 2));
  const picks = secNames.map(sec => ({ sec, who: shuffled(r, sections[sec]).slice(0, 2) }));
  const exts = shuffled(r, ['jpeg', 'pdf', 'htm', 'png', 'rtf', 'txt', 'tiff']).slice(0, ri(r, 1, 2));

  const dirs = picks.flatMap(x => x.who.map(w => x.sec + '/' + w + '/'));
  const count = FS12.filter(([p]) => dirs.some(d => p.startsWith(d)) && exts.some(e => p.toLowerCase().endsWith('.' + e))).length;
  if (count < 2 || count > 25) return null;

  const extTxt = exts.length === 1 ? `с расширением .${exts[0]}` : `с расширениями .${exts[0]} и .${exts[1]}`;
  const place = picks.map((x, i) => `${i ? ', а также ' : ''}в подкаталогах ${x.who[0]} и ${x.who[1]} каталога DEMO-12/${x.sec}`).join('');
  return {
    pos: 12, kind: 'number', ans: [String(count)], seed,
    html: `<p>Сколько всего файлов ${extTxt} содержится ${place}? В ответе укажите только число.</p>
    <p class="dim">Это настоящий каталог DEMO-12 из демоварианта 2027 года. Раскрывайте папки и считайте.</p>
    ${fsTreeHtml()}`,
    sol: `Ищем только в названных подкаталогах: ${dirs.map(d => d.slice(0, -1)).join(', ')}. Файлов ${extTxt} там ${count}. Остальные папки DEMO-12 в ответ не идут.`
  };
}

/* ------------------------- позиция 11 ------------------------- */

/* Вопрос из банка и несколько отрывков-«файлов» в случайном порядке.
   Нужный файл не помечен: найти зацепку поиском и прочитать контекст —
   это и есть задание. */
function gen11(seed) {
  const r = rng(seed);
  const b = BANK11[Math.floor(r() * BANK11.length)];
  const files = shuffled(r, b.files);
  const esc11 = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const box = files.map(([name, text]) =>
    `<details class="txt-file"><summary>${esc11(name)}</summary><div class="txt-body">${esc11(text)}</div></details>`).join('');
  return {
    pos: 11, kind: 'text', ans: b.ans.slice(), seed,
    html: `<p>В одном из произведений ${b.who}, текст которого приведён в подкаталоге каталога Проза, ${b.q}</p>
    <p class="dim">Ниже — отрывки из настоящих файлов каталога. Откройте их и найдите нужное место поиском по странице: на телефоне — «Найти на странице», на компьютере — Ctrl+F или ⌘F.</p>
    <div class="fs">${box}</div>`,
    sol: `Ищем по зацепке «${b.clue.replace(/\\/g, '')}» — она есть только в одном файле: ${b.files[0][0]}. Ответ рядом, в том же абзаце: ${b.ans[0]}.`
  };
}

const GENERATORS = { 1: gen1, 2: gen2, 3: gen3, 4: gen4, 5: gen5, 6: gen6, 7: gen7, 8: gen8, 9: gen9, 10: gen10, 11: gen11, 12: gen12 };

/* Генератор может отказаться, если случайные параметры дали
   неоднозначную или вырожденную задачу. Тогда пробуем следующий seed —
   но конечное число раз, чтобы отказ не превратился в зависание. */
function generate(pos, seed) {
  const g = GENERATORS[pos];
  if (!g) return null;
  for (let k = 0; k < 60; k++) {
    const s = (seed + k * 7919) >>> 0;
    let t = null;
    try { t = g(s); } catch (e) { t = null; }
    if (t) { t.id = 'gen-' + pos + '-' + s; t.generated = true; return t; }
  }
  return null;
}
