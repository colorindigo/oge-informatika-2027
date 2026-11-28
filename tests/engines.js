let fails=0;
const t=(name,cond,extra)=>{ if(!cond){fails++;if(fails<25)console.log('FAIL',name,extra===undefined?'':extra);} };

/* ---- Python ---- */
const P16 = `
n = int(input())
c = 0
while n != 0:
    s = oct(n)[2:]
    if len(s) == 4 and s[3] == "5":
        c = c + 1
    n = int(input())
print(c)
`;
const tests=PART2[16].tests;
const r=checkPython(P16,tests);
tests.forEach((tt,k)=>t('py16 case'+k, r.results[k].ok, JSON.stringify(r.results[k])));

/* второй вариант решения — через остаток и делители, без oct() */
const P16b = `
c = 0
n = int(input())
while n > 0:
    if n % 8 == 5 and n >= 512 and n <= 4095:
        c += 1
    n = int(input())
print(c)
`;
const r2=checkPython(P16b,tests);
tests.forEach((tt,k)=>t('py16b case'+k, r2.results[k].ok, JSON.stringify(r2.results[k])));

const P2=`
a = []
for i in range(5):
    a.append(i*i)
print(sum(a), max(a), min(a), len(a))
x = 17
print(x // 5, x % 5, x ** 2, -x, abs(-x))
if x > 10 and not (x == 17):
    print("A")
elif x > 10 or False:
    print("B")
else:
    print("C")
s = "abcdef"
print(s[1:3], s[0], len(s), s.upper())
k = 0
while True:
    k += 1
    if k >= 3:
        break
print(k)
`;
try{ const o=pyRun(P2,[]).out;
  t('py2 line0', o[0]==='30 16 0 5', o[0]);
  t('py2 line1', o[1]==='3 2 289 -17 17', o[1]);
  t('py2 line2', o[2]==='B', o[2]);
  t('py2 line3', o[3]==='bc a 6 ABCDEF', o[3]);
  t('py2 line4', o[4]==='3', o[4]);
}catch(e){ fails++; console.log('FAIL py2 threw', e.message); }

/* бесконечный цикл должен ловиться, а не вешать страницу */
try{ pyRun('while True:\n    x = 1\n',[]); fails++; console.log('FAIL py infinite loop not caught'); }
catch(e){ t('py infinite loop caught', /бесконечн/.test(e.message), e.message); }
/* синтаксическая ошибка должна быть понятной */
try{ pyRun('print(1\n',[]); fails++; console.log('FAIL py syntax not caught'); }
catch(e){ t('py syntax caught', true); }

/* ---- Robot ---- */
for(const key of Object.keys(ROBOT_TASKS)){
  const ref=ROBOT_TASKS[key].reference;
  for(let seed=1;seed<=25;seed++){
    const res=checkRobot(ref,key,seed*13);
    t('robot '+key+' seed'+seed, res.ok, res.parse||JSON.stringify(res.results.filter(x=>!x.ok).map(x=>x.why)));
  }
  const pv=ROBOT_TASKS[key].preview();
  t('robot preview '+key+' has treads', pv.target.length>=2);
}
const K0=Object.keys(ROBOT_TASKS)[0];
t('robot bad program rejected', !checkRobot('закрасить\nвправо\nзакрасить',K0,7).ok);
t('robot crash detected', !checkRobot('влево\nвлево\nвлево\nвлево\nвлево\nвлево\nвлево\nвлево',K0,7).ok);
t('robot syntax error reported', !!checkRobot('нц пока справа\nвправо\nкц',K0,7).parse);
t('robot loop guard', !checkRobot('нц пока не сверху свободно\nзакрасить\nкц',K0,7).ok);
/* обвязка КуМира и регистр не должны мешать */
t('robot kumir wrapper', checkRobot('использовать Робот\nалг\nнач\n'+ROBOT_TASKS[K0].reference+'\nкон',K0,7).ok,
   JSON.stringify(checkRobot('использовать Робот\nалг\nнач\n'+ROBOT_TASKS[K0].reference+'\nкон',K0,7)).slice(0,300));

/* ---- Генераторы ---- */
let genFail=0, genNull=0;
for(let pos=1;pos<=10;pos++){
  for(let s=1;s<=150;s++){
    const q=generate(pos, s*7919+pos);
    if(!q){genNull++;continue;}
    if(!q.ans||!q.ans[0]||!q.html||!q.sol){genFail++;if(genFail<5)console.log('bad task',pos,s,JSON.stringify(q).slice(0,160));}
    if(q.kind==='number' && !/^-?\d+$/.test(q.ans[0])){genFail++;if(genFail<5)console.log('non-numeric ans',pos,q.ans);}
    if(/undefined|NaN/.test(q.html+q.sol)){genFail++;if(genFail<5)console.log('undefined in text',pos,s,(q.html+q.sol).slice(0,200));}
  }
}
t('generators produced tasks', genNull===0, 'null='+genNull);
t('generators well formed', genFail===0, 'bad='+genFail);

for(let s=1;s<=200;s++){
  const q=generate(5,s*104729);
  if(!q||!q.exec) continue;
  let x=q.exec.from;
  for(const ch of q.ans[0]){ const op=q.exec.ops[Number(ch)-1]; x=applyOp(x,op); }
  t('gen5 reaches target seed'+s, x===q.exec.to, x+' != '+q.exec.to);
  t('gen5 length seed'+s, q.ans[0].length<=q.exec.max);
}
for(let s=1;s<=200;s++){
  const q=generate(7,s*15487);
  const asm=q.ans[0].split('').map(d=>q.order.parts[Number(d)-1]).join('');
  t('gen7 url seed'+s, /^(https?|ftp):\/\/[a-z]+\.[a-z]+\/[a-z]+\.[a-z]+$/.test(asm), asm);
}
/* позиция 9: пересчёт путей по данным рисунка должен совпасть с ответом */
for(let s=1;s<=200;s++){
  const q=generate(9,s*7907);
  const {nodes,edges}=q.graphData;
  const names=Object.keys(nodes);
  const cnt={}; names.forEach((n,k)=>{cnt[n]=k===0?1:0;});
  for(let k=1;k<names.length;k++){ for(const [u,v] of edges) if(v===names[k]) cnt[v]+=cnt[u]; }
  const askVia=/проходящих через город ([A-H])/.exec(q.html);
  if(!askVia) t('gen9 count seed'+s, String(cnt[names[names.length-1]])===q.ans[0], cnt[names[names.length-1]]+' vs '+q.ans[0]);
}
/* позиция 4: ответ должен совпасть с независимым Дейкстрой (без условия «через») */
for(let s=1;s<=150;s++){
  const q=generate(4,s*40961);
  if(/через пункт/.test(q.html)) continue;
  const rows=[...q.html.matchAll(/<tr><th>([A-F])<\/th>((?:<td>\d*<\/td>)+)<\/tr>/g)];
  if(!rows.length) continue;
  const names=rows.map(m=>m[1]);
  const W=rows.map(m=>[...m[2].matchAll(/<td>(\d*)<\/td>/g)].map(x=>x[1]?Number(x[1]):0));
  const n=names.length; const dist=new Array(n).fill(Infinity); dist[0]=0; const seen=new Array(n).fill(false);
  for(let it=0;it<n;it++){ let b=-1; for(let i=0;i<n;i++) if(!seen[i]&&(b<0||dist[i]<dist[b])) b=i; if(b<0||dist[b]===Infinity) break; seen[b]=true;
    for(let j=0;j<n;j++) if(W[b][j]&&dist[b]+W[b][j]<dist[j]) dist[j]=dist[b]+W[b][j]; }
  t('gen4 dijkstra seed'+s, String(dist[n-1])===q.ans[0], dist[n-1]+' vs '+q.ans[0]);
}
/* позиция 3: ответ всегда число */
for(let s=1;s<=100;s++){
  const q3=generate(3,s*1009); t('gen3 numeric seed'+s, /^\d+$/.test(q3.ans[0]), q3.ans[0]);
}
/* позиция 10: каждый подтип пересчитывается по собственному тексту */
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/&gt;/g,'>').replace(/&lt;/g,'<').replace(/&amp;/g,'&').replace(/\s+/g,' ');
const BASE_OF={'двоичную':2,'восьмеричную':8,'шестнадцатеричную':16};
const FROM_OF={'двоичной':2,'восьмеричной':8,'шестнадцатеричной':16};
for(let s=1;s<=250;s++){
  const q=generate(10,s*2003);
  const txt=strip(q.html);
  let m;
  if((m=/Переведите число (\d+) из десятичной системы счисления в (\S+) систему/.exec(txt))){
    const b=BASE_OF[m[2]];
    t('gen10 to-base seed'+s, b && q.ans[0]===Number(m[1]).toString(b).toUpperCase(), txt.slice(0,70)+' => '+q.ans[0]);
    t('gen10 to-base kind seed'+s, q.kind==='text');
  } else if((m=/Переведите число ([0-9A-F]+) (\d+) из (\S+) системы счисления в десятичную/.exec(txt))){
    const b=FROM_OF[m[3]];
    t('gen10 from-base seed'+s, b && q.ans[0]===String(parseInt(m[1],b)), txt.slice(0,70)+' => '+q.ans[0]);
  } else if(/найдите максимальное/.test(txt)){
    const nums=[...txt.matchAll(/([0-9A-F]+) (16|8|2)\b/g)].map(x=>parseInt(x[1],Number(x[2])));
    t('gen10 max seed'+s, nums.length===3 && q.ans[0]===String(Math.max(...nums)), txt.slice(0,80)+' => '+q.ans[0]);
  } else {
    const nums=[...txt.matchAll(/([0-9A-F]+) (2|8|16) /g)].map(x=>parseInt(x[1],Number(x[2])));
    t('gen10 sum seed'+s, nums.length===3 && q.ans[0]===String(nums.reduce((a,b)=>a+b,0)), txt.slice(0,80)+' => '+q.ans[0]);
  }
}
/* позиция 6: подтип «сколько запусков» пересчитывается по условию из текста */
let counted=0;
for(let s=1;s<=250;s++){
  const q=generate(6,s*3011);
  const txt=strip(q.html);
  if(!/Сколько было запусков/.test(txt)) continue;
  const c=/\( ?s > (\d+) ?\) (and|or) \( ?t > (\d+) ?\)/.exec(txt);
  const tail=txt.split('пары чисел')[1];
  if(!c||!tail) { t('gen6 count parsable seed'+s, false, txt.slice(0,160)); continue; }
  const pairs=[...tail.matchAll(/\( ?(–?-?\d+) ?, ?(–?-?\d+) ?\)/g)]
    .map(m=>[Number(m[1].replace('–','-')), Number(m[2].replace('–','-'))]);
  const K1=Number(c[1]), K2=Number(c[3]), useAnd=c[2]==='and';
  const yes=pairs.filter(([a,b])=>useAnd?(a>K1&&b>K2):(a>K1||b>K2)).length;
  t('gen6 count seed'+s, pairs.length===9 && String(yes)===q.ans[0], `pairs=${pairs.length} yes=${yes} ans=${q.ans[0]}`);
  counted++;
}
t('gen6 count subtype appears', counted>=15, 'встретился '+counted+' раз');
/* позиция 7: подтип с девятью фрагментами тоже собирает верный адрес */
let nine=0;
for(let s=1;s<=250;s++){
  const q=generate(7,s*15487);
  if(q.order.parts.length>7) nine++;
  const asm=q.ans[0].split('').map(d=>q.order.parts[Number(d)-1]).join('');
  t('gen7 url seed'+s, /^(https?|ftp):\/\/[a-z]+\.[a-z]+\/[a-z]+\.[a-z]+$/.test(asm), asm+' | '+q.order.parts.join(','));
}
t('gen7 nine-fragment subtype appears', nine>=15, 'встретился '+nine+' раз');
console.log(fails? ('FAILURES: '+fails) : 'ALL PASS');


/* позиция 2: код без условия Фано — подтип встречается, разбор единственный
   и совпадает с ответом, а жадный разбор без отката к нему не приводит. */
(function () {
  let seen = 0;
  for (let s = 1; s <= 400; s++) {
    const t = generate(2, s);
    if (!t || !/Условие Фано не выполняется/.test(t.sol)) continue;
    seen++;
    const cells = [...t.html.matchAll(/<td>([^<]+)<\/td>/g)].map(m => m[1]);
    const heads = [...t.html.matchAll(/<th>([^<]+)<\/th>/g)].map(m => m[1]);
    const msg = (t.html.match(/<p class="mono center big">([^<]+)<\/p>/) || [])[1];
    if (!msg) throw new Error('поз.2 без Фано: не найдено сообщение, seed ' + s);
    /* независимый перебор всех разборов */
    const found = [];
    (function go(i, acc) {
      if (found.length > 1) return;
      if (i === msg.length) { found.push(acc); return; }
      cells.forEach((c, k) => { if (msg.startsWith(c, i)) go(i + c.length, acc + heads[k]); });
    })(0, '');
    if (found.length !== 1) throw new Error('поз.2 без Фано: разборов ' + found.length + ', seed ' + s);
    if (found[0] !== t.ans[0]) throw new Error('поз.2 без Фано: ответ ' + t.ans[0] + ' против разбора ' + found[0] + ', seed ' + s);
  }
  if (seen < 15) throw new Error('поз.2: подтип без Фано встретился только ' + seen + ' раз из 400');
  console.log('поз.2 · без условия Фано: ' + seen + ' задач из 400, у всех разбор единственный и равен ответу');
})();


/* позиция 12: ответ пересчитывается заново по каталогу из условия,
   и контроль — задача демоварианта 2027 даёт 8, как в ключе ФИПИ. */
(function () {
  const ctrl = FS12.filter(([p]) => ['Живопись/Васнецов/', 'Живопись/Верещагин/', 'Проза/Куприн/', 'Проза/Пушкин/']
    .some(d => p.startsWith(d)) && /\.(jpeg|pdf)$/i.test(p)).length;
  if (ctrl !== 8) throw new Error('поз.12: контроль демоварианта дал ' + ctrl + ' вместо 8');
  let n = 0;
  for (let s = 1; s <= 200; s++) {
    const t = generate(12, s);
    if (!t) continue;
    n++;
    /* только первый абзац — вопрос; в дереве ниже те же расширения
       стоят у имён файлов и сбивали разбор */
    const q = (t.html.match(/<p>([\s\S]*?)<\/p>/) || [])[1].replace(/<[^>]+>/g, ' ');
    const exts = [...q.matchAll(/\.(jpeg|pdf|htm|png|rtf|txt|tiff)\b/g)].slice(0, 2).map(m => m[1]);
    const pairs = [...q.matchAll(/подкаталогах (\S+) и (\S+) каталога DEMO-12\/(\S+?)[?,]/g)];
    const dirs = pairs.flatMap(m => [m[3] + '/' + m[1] + '/', m[3] + '/' + m[2] + '/']);
    const got = FS12.filter(([p]) => dirs.some(d => p.startsWith(d)) && exts.some(e => p.toLowerCase().endsWith('.' + e))).length;
    if (!dirs.length || String(got) !== t.ans[0]) throw new Error('поз.12: seed ' + s + ' — пересчёт ' + got + ', ответ ' + t.ans[0] + ', каталогов ' + dirs.length);
  }
  if (n < 150) throw new Error('поз.12: генератор выдал только ' + n + ' задач из 200');
  console.log('поз.12 · контроль демоварианта 8 = 8, задач ' + n + ' из 200, у всех ответ сходится с пересчётом');
})();


/* позиция 11: в нужном отрывке есть и зацепка, и ответ; в отрывках-обманках
   зацепки нет — иначе вопрос неоднозначен. */
(function () {
  const norm = s => String(s).toLowerCase().replace(/ё/g, 'е');
  BANK11.forEach((b, i) => {
    const [trueName, trueText] = b.files[0];
    if (!new RegExp(b.clue).test(trueText)) throw new Error('поз.11 #' + i + ': в нужном отрывке нет зацепки');
    if (!new RegExp(b.root).test(trueText)) throw new Error('поз.11 #' + i + ': в нужном отрывке нет ответа');
    b.files.slice(1).forEach(([n, tx]) => {
      if (new RegExp(b.clue).test(tx)) throw new Error('поз.11 #' + i + ': зацепка есть и в обманке ' + n);
    });
    /* корень из четырёх букв: имя в тексте стоит в любом падеже
       («Алены Ивановны» при ответе «Алёна Ивановна») */
    const stem = norm(b.ans[0]).replace(/[^а-я]/g, '').slice(0, 4);
    if (!norm(trueText).replace(/[^а-я]/g, '').includes(stem)) throw new Error('поз.11 #' + i + ': корень ответа «' + stem + '» не найден в отрывке');
  });
  let n = 0;
  for (let s = 1; s <= 60; s++) { const t = generate(11, s); if (t && t.ans.length && /class="fs"/.test(t.html)) n++; }
  if (n < 60) throw new Error('поз.11: генератор выдал ' + n + ' из 60');
  console.log('поз.11 · ' + BANK11.length + ' вопросов, в каждом зацепка и ответ в нужном отрывке, в обманках зацепки нет');
})();
