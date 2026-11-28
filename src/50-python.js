/* ------------------------------------------------------------------ *
 *  Интерпретатор подмножества Python для задания 16.
 *
 *  Поддерживается ровно то, что нужно школьной программе:
 *  переменные, арифметика (включая // и %), сравнения, and/or/not,
 *  if/elif/else, while, for i in range(...), break, continue,
 *  списки и их индексирование, срезы строк, input(), int(), str(),
 *  len(), abs(), min(), max(), sum(), print().
 *  Функций, классов, импортов и генераторов здесь нет.
 * ------------------------------------------------------------------ */

const PY_STEPS = 2000000;

function pyLex(src) {
  const lines = src.replace(/\r/g, '').split('\n');
  const toks = [];
  const stack = [0];
  const OPS = ['**=', '//=', '**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=',
    '+', '-', '*', '/', '%', '<', '>', '=', '(', ')', '[', ']', ',', ':', '.'];
  for (let ln = 0; ln < lines.length; ln++) {
    let line = lines[ln];
    /* комментарий вне строкового литерала */
    let cut = -1, q = null;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (q) { if (ch === q) q = null; continue; }
      if (ch === '"' || ch === "'") { q = ch; continue; }
      if (ch === '#') { cut = i; break; }
    }
    if (cut >= 0) line = line.slice(0, cut);
    if (!line.trim()) continue;
    let ind = 0;
    while (ind < line.length && (line[ind] === ' ' || line[ind] === '\t')) ind += line[ind] === '\t' ? 4 : 1;
    if (ind > stack[stack.length - 1]) { stack.push(ind); toks.push({ t: 'INDENT', ln }); }
    while (ind < stack[stack.length - 1]) {
      stack.pop();
      toks.push({ t: 'DEDENT', ln });
      if (ind > stack[stack.length - 1]) throw new Error(`строка ${ln + 1}: сбит отступ`);
    }
    let i = ind;
    while (i < line.length) {
      const ch = line[i];
      if (ch === ' ' || ch === '\t') { i++; continue; }
      if (ch === '"' || ch === "'") {
        let j = i + 1, s = '';
        while (j < line.length && line[j] !== ch) { s += line[j]; j++; }
        if (j >= line.length) throw new Error(`строка ${ln + 1}: незакрытая кавычка`);
        toks.push({ t: 'STR', v: s, ln }); i = j + 1; continue;
      }
      if (/[0-9]/.test(ch)) {
        let j = i, s = '';
        while (j < line.length && /[0-9.]/.test(line[j])) { s += line[j]; j++; }
        toks.push({ t: 'NUM', v: Number(s), ln }); i = j; continue;
      }
      if (/[A-Za-z_А-яЁё]/.test(ch)) {
        let j = i, s = '';
        while (j < line.length && /[A-Za-z0-9_А-яЁё]/.test(line[j])) { s += line[j]; j++; }
        toks.push({ t: 'NAME', v: s, ln }); i = j; continue;
      }
      const op = OPS.find(o => line.startsWith(o, i));
      if (!op) throw new Error(`строка ${ln + 1}: непонятный символ «${ch}»`);
      toks.push({ t: op, ln }); i += op.length;
    }
    toks.push({ t: 'NL', ln });
  }
  while (stack.length > 1) { stack.pop(); toks.push({ t: 'DEDENT', ln: lines.length }); }
  toks.push({ t: 'EOF', ln: lines.length });
  return toks;
}

function pyParse(src) {
  const T = pyLex(src);
  let i = 0;
  const at = () => T[i];
  const is = (t, v) => T[i].t === t && (v === undefined || T[i].v === v);
  const kw = (v) => T[i].t === 'NAME' && T[i].v === v;
  const take = (t) => { if (T[i].t !== t) throw new Error(`строка ${T[i].ln + 1}: ожидалось «${t}»`); return T[i++]; };
  const skipNL = () => { while (is('NL')) i++; };

  function suite() {
    take(':'); skipNL(); take('INDENT');
    const body = [];
    while (!is('DEDENT') && !is('EOF')) { skipNL(); if (is('DEDENT') || is('EOF')) break; body.push(statement()); }
    if (is('DEDENT')) i++;
    return body;
  }
  function statement() {
    if (kw('if')) {
      i++; const c = expr(); const body = suite();
      const elifs = [];
      let els = null;
      for (;;) {
        skipNL();
        if (kw('elif')) { i++; const c2 = expr(); elifs.push({ c: c2, body: suite() }); continue; }
        if (kw('else')) { i++; els = suite(); }
        break;
      }
      return { t: 'if', c, body, elifs, els };
    }
    if (kw('while')) { i++; const c = expr(); const body = suite(); return { t: 'while', c, body }; }
    if (kw('for')) {
      i++; const name = take('NAME').v;
      if (!kw('in')) throw new Error(`строка ${at().ln + 1}: в цикле for ожидалось «in»`);
      i++; const it = expr(); const body = suite();
      return { t: 'for', name, it, body };
    }
    if (kw('break')) { i++; skipNL(); return { t: 'break' }; }
    if (kw('continue')) { i++; skipNL(); return { t: 'continue' }; }
    if (kw('pass')) { i++; skipNL(); return { t: 'pass' }; }
    /* присваивание или выражение */
    const start = i;
    const target = expr();
    const aug = ['=', '+=', '-=', '*=', '/=', '//=', '%=', '**='].find(o => is(o));
    if (aug) {
      i++;
      const val = expr(); skipNL();
      if (target.t !== 'name' && target.t !== 'index') throw new Error(`строка ${T[start].ln + 1}: слева от «=» должна быть переменная`);
      return { t: 'assign', target, op: aug, val };
    }
    skipNL();
    return { t: 'expr', e: target };
  }

  function expr() { return orE(); }
  function orE() { let a = andE(); while (kw('or')) { i++; a = { t: 'or', a, b: andE() }; } return a; }
  function andE() { let a = notE(); while (kw('and')) { i++; a = { t: 'and', a, b: notE() }; } return a; }
  function notE() { if (kw('not')) { i++; return { t: 'not', a: notE() }; } return cmpE(); }
  function cmpE() {
    let a = addE();
    const ops = [];
    for (;;) {
      let o = null;
      if (is('==')) o = '=='; else if (is('!=')) o = '!='; else if (is('<=')) o = '<=';
      else if (is('>=')) o = '>='; else if (is('<')) o = '<'; else if (is('>')) o = '>';
      else if (kw('in')) o = 'in';
      if (!o) break;
      i++; ops.push({ o, b: addE() });
    }
    return ops.length ? { t: 'cmp', a, ops } : a;
  }
  function addE() {
    let a = mulE();
    while (is('+') || is('-')) { const o = at().t; i++; a = { t: 'bin', o, a, b: mulE() }; }
    return a;
  }
  function mulE() {
    let a = unaryE();
    while (is('*') || is('/') || is('//') || is('%')) { const o = at().t; i++; a = { t: 'bin', o, a, b: unaryE() }; }
    return a;
  }
  function unaryE() {
    if (is('-')) { i++; return { t: 'neg', a: unaryE() }; }
    if (is('+')) { i++; return unaryE(); }
    return powE();
  }
  function powE() {
    const a = atomE();
    if (is('**')) { i++; return { t: 'bin', o: '**', a, b: unaryE() }; }
    return a;
  }
  function atomE() {
    let node;
    if (is('NUM')) { node = { t: 'num', v: take('NUM').v }; }
    else if (is('STR')) { node = { t: 'str', v: take('STR').v }; }
    else if (is('(')) { i++; node = expr(); take(')'); }
    else if (is('[')) {
      i++; const items = [];
      while (!is(']')) { items.push(expr()); if (is(',')) i++; else break; }
      take(']'); node = { t: 'list', items };
    }
    else if (is('NAME')) {
      const n = take('NAME').v;
      if (n === 'True') node = { t: 'num', v: true };
      else if (n === 'False') node = { t: 'num', v: false };
      else if (n === 'None') node = { t: 'num', v: null };
      else node = { t: 'name', v: n };
    }
    else throw new Error(`строка ${at().ln + 1}: непонятное выражение`);

    for (;;) {
      if (is('(')) {
        i++; const args = [];
        while (!is(')')) { args.push(expr()); if (is(',')) i++; else break; }
        take(')');
        node = { t: 'call', fn: node, args };
      } else if (is('[')) {
        i++;
        let lo = null, hi = null, slice = false;
        if (!is(':')) lo = expr();
        if (is(':')) { slice = true; i++; if (!is(']')) hi = expr(); }
        take(']');
        node = slice ? { t: 'slice', o: node, lo, hi } : { t: 'index', o: node, k: lo };
      } else if (is('.')) {
        i++; const m = take('NAME').v;
        node = { t: 'attr', o: node, m };
      } else break;
    }
    return node;
  }

  const body = [];
  skipNL();
  while (!is('EOF')) { body.push(statement()); skipNL(); }
  return body;
}

function pyRun(src, inputs) {
  const prog = pyParse(src);
  const env = Object.create(null);
  const out = [];
  let queue = inputs.map(String);
  let qi = 0, steps = 0;
  const BREAK = { sig: 'break' }, CONT = { sig: 'continue' };
  const tick = () => { if (++steps > PY_STEPS) throw new Error('программа не завершилась: похоже на бесконечный цикл'); };

  const truthy = v => {
    if (v === null || v === undefined || v === false) return false;
    if (typeof v === 'number') return v !== 0;
    if (typeof v === 'string') return v.length > 0;
    if (Array.isArray(v)) return v.length > 0;
    return true;
  };
  const repr = v => {
    if (v === null || v === undefined) return 'None';
    if (v === true) return 'True';
    if (v === false) return 'False';
    if (Array.isArray(v)) return '[' + v.map(repr).join(', ') + ']';
    if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(v);
    return String(v);
  };

  function ev(n) {
    tick();
    switch (n.t) {
      case 'num': case 'str': return n.v;
      case 'list': return n.items.map(ev);
      case 'name': {
        if (n.v in env) return env[n.v];
        throw new Error(`переменная «${n.v}» не определена`);
      }
      case 'neg': return -ev(n.a);
      case 'not': return !truthy(ev(n.a));
      case 'and': return truthy(ev(n.a)) ? ev(n.b) : false;
      case 'or': return truthy(ev(n.a)) ? true : ev(n.b);
      case 'bin': {
        const a = ev(n.a), b = ev(n.b);
        switch (n.o) {
          case '+': return (typeof a === 'string' || typeof b === 'string') ? String(a) + String(b)
                        : (Array.isArray(a) && Array.isArray(b)) ? a.concat(b) : a + b;
          case '-': return a - b;
          case '*': return (typeof a === 'string' && typeof b === 'number') ? a.repeat(Math.max(0, b))
                        : (Array.isArray(a) && typeof b === 'number') ? Array.from({ length: Math.max(0, b) }, () => a).flat() : a * b;
          case '/': if (b === 0) throw new Error('деление на ноль'); return a / b;
          case '//': if (b === 0) throw new Error('деление на ноль'); return Math.floor(a / b);
          case '%': if (b === 0) throw new Error('деление на ноль'); return ((a % b) + b) % b;
          case '**': return Math.pow(a, b);
        }
        break;
      }
      case 'cmp': {
        let left = ev(n.a);
        for (const { o, b } of n.ops) {
          const right = ev(b);
          let ok;
          switch (o) {
            case '==': ok = left === right; break;
            case '!=': ok = left !== right; break;
            case '<': ok = left < right; break;
            case '<=': ok = left <= right; break;
            case '>': ok = left > right; break;
            case '>=': ok = left >= right; break;
            case 'in': ok = Array.isArray(right) ? right.includes(left) : String(right).includes(String(left)); break;
          }
          if (!ok) return false;
          left = right;
        }
        return true;
      }
      case 'index': {
        const o = ev(n.o); let k = ev(n.k);
        const len = Array.isArray(o) ? o.length : String(o).length;
        if (k < 0) k += len;
        if (k < 0 || k >= len) throw new Error('обращение за границу последовательности');
        return Array.isArray(o) ? o[k] : String(o)[k];
      }
      case 'slice': {
        const o = ev(n.o);
        const len = Array.isArray(o) ? o.length : String(o).length;
        let lo = n.lo === null ? 0 : ev(n.lo);
        let hi = n.hi === null ? len : ev(n.hi);
        if (lo < 0) lo += len; if (hi < 0) hi += len;
        return Array.isArray(o) ? o.slice(lo, hi) : String(o).slice(lo, hi);
      }
      case 'attr': return { __attr: n.m, __obj: n.o };
      case 'call': return call(n);
    }
    throw new Error('неизвестная конструкция');
  }

  function call(n) {
    if (n.fn.t === 'attr') {
      const holder = n.fn.o;
      const args = n.args.map(ev);
      const obj = ev(holder);
      const m = n.fn.m;
      if (Array.isArray(obj)) {
        if (m === 'append') { obj.push(args[0]); return null; }
        if (m === 'pop') { return args.length ? obj.splice(args[0], 1)[0] : obj.pop(); }
        if (m === 'sort') { obj.sort((x, y) => x - y); return null; }
        if (m === 'count') { return obj.filter(x => x === args[0]).length; }
        if (m === 'index') { return obj.indexOf(args[0]); }
      }
      if (typeof obj === 'string') {
        if (m === 'count') { return obj.split(args[0]).length - 1; }
        if (m === 'find') { return obj.indexOf(args[0]); }
        if (m === 'split') { return args.length ? obj.split(args[0]) : obj.trim().split(/\s+/); }
        if (m === 'strip') { return obj.trim(); }
        if (m === 'upper') { return obj.toUpperCase(); }
        if (m === 'lower') { return obj.toLowerCase(); }
      }
      throw new Error(`метод «${m}» не поддерживается`);
    }
    if (n.fn.t !== 'name') throw new Error('вызывать можно только встроенные функции');
    const f = n.fn.v;
    if (f === 'range') {
      const a = n.args.map(ev);
      let lo = 0, hi = 0, st = 1;
      if (a.length === 1) hi = a[0];
      else if (a.length === 2) { lo = a[0]; hi = a[1]; }
      else if (a.length === 3) { lo = a[0]; hi = a[1]; st = a[2]; }
      else throw new Error('range принимает от одного до трёх аргументов');
      const arr = [];
      if (st === 0) throw new Error('шаг range не может быть нулевым');
      for (let v = lo; st > 0 ? v < hi : v > hi; v += st) { arr.push(v); tick(); }
      return arr;
    }
    const a = n.args.map(ev);
    switch (f) {
      case 'input': {
        if (qi >= queue.length) throw new Error('входные данные закончились, а программа снова вызвала input()');
        return queue[qi++];
      }
      case 'int': {
        if (a.length === 0) return 0;
        const v = typeof a[0] === 'string' ? parseInt(a[0].trim(), a[1] || 10) : Math.trunc(a[0]);
        if (Number.isNaN(v)) throw new Error(`int() не может преобразовать «${a[0]}»`);
        return v;
      }
      case 'float': return Number(a[0]);
      case 'str': return repr(a[0]);
      case 'len': return Array.isArray(a[0]) ? a[0].length : String(a[0]).length;
      case 'abs': return Math.abs(a[0]);
      case 'min': return Array.isArray(a[0]) ? Math.min(...a[0]) : Math.min(...a);
      case 'max': return Array.isArray(a[0]) ? Math.max(...a[0]) : Math.max(...a);
      case 'sum': return (Array.isArray(a[0]) ? a[0] : a).reduce((x, y) => x + y, 0);
      case 'round': return Math.round(a[0]);
      case 'sorted': { const c = (Array.isArray(a[0]) ? a[0] : String(a[0]).split('')).slice(); c.sort((x, y) => (typeof x === 'number' ? x - y : String(x).localeCompare(String(y)))); return c; }
      case 'list': return Array.isArray(a[0]) ? a[0].slice() : String(a[0]).split('');
      case 'print': out.push(a.map(repr).join(' ')); return null;
      case 'oct': return '0o' + Number(a[0]).toString(8);
      case 'hex': return '0x' + Number(a[0]).toString(16);
      case 'bin': return '0b' + Number(a[0]).toString(2);
    }
    throw new Error(`функция «${f}» не поддерживается этим интерпретатором`);
  }

  function assign(st) {
    const cur = st.op === '=' ? undefined : ev(st.target);
    let v = ev(st.val);
    if (st.op !== '=') {
      switch (st.op) {
        case '+=': v = (typeof cur === 'string' || typeof v === 'string') ? String(cur) + String(v) : (Array.isArray(cur) ? cur.concat(v) : cur + v); break;
        case '-=': v = cur - v; break;
        case '*=': v = cur * v; break;
        case '/=': v = cur / v; break;
        case '//=': v = Math.floor(cur / v); break;
        case '%=': v = ((cur % v) + v) % v; break;
        case '**=': v = Math.pow(cur, v); break;
      }
    }
    if (st.target.t === 'name') env[st.target.v] = v;
    else {
      const o = ev(st.target.o);
      let k = ev(st.target.k);
      if (!Array.isArray(o)) throw new Error('по индексу можно присваивать только элементам списка');
      if (k < 0) k += o.length;
      o[k] = v;
    }
  }

  function exec(list) {
    for (const st of list) {
      tick();
      if (st.t === 'assign') assign(st);
      else if (st.t === 'expr') ev(st.e);
      else if (st.t === 'pass') continue;
      else if (st.t === 'break') return BREAK;
      else if (st.t === 'continue') return CONT;
      else if (st.t === 'if') {
        if (truthy(ev(st.c))) { const s = exec(st.body); if (s) return s; }
        else {
          let done = false;
          for (const b of st.elifs) if (truthy(ev(b.c))) { const s = exec(b.body); if (s) return s; done = true; break; }
          if (!done && st.els) { const s = exec(st.els); if (s) return s; }
        }
      } else if (st.t === 'while') {
        while (truthy(ev(st.c))) {
          tick();
          const s = exec(st.body);
          if (s === BREAK) break;
        }
      } else if (st.t === 'for') {
        const seq = ev(st.it);
        const arr = Array.isArray(seq) ? seq : String(seq).split('');
        for (const v of arr) {
          tick();
          env[st.name] = v;
          const s = exec(st.body);
          if (s === BREAK) break;
        }
      }
    }
    return null;
  }

  exec(prog);
  return { out, steps };
}

function checkPython(src, tests) {
  const results = tests.map((t, k) => {
    try {
      const { out } = pyRun(src, t.in);
      const got = out.join('\n').trim();
      const want = String(t.out).trim();
      return { k, ok: got === want, got, want, in: t.in };
    } catch (e) {
      return { k, ok: false, err: e.message || String(e), in: t.in, want: String(t.out) };
    }
  });
  return { ok: results.every(r => r.ok), results };
}
