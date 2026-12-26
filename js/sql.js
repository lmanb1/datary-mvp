let SQL=null,sqlBusy=false;
const SQL_SRC=['vendor/sql-asm.js','https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-asm.js','https://unpkg.com/sql.js@1.10.3/dist/sql-asm.js'];
const SQL_KW=['SELECT','DISTINCT','FROM','WHERE','JOIN','LEFT','INNER','GROUP','ORDER','HAVING','LIMIT','BETWEEN','COUNT','ROUND','CASE','WHEN','THEN','ELSE','DESC'];
const AGG=/\b(COUNT|SUM|AVG|MIN|MAX)\s*\(/i;

function loadSQL(force){
  if(SQL||sqlBusy||SQL===false&&!force)return;
  sqlBusy=true;SQL=null;
  const done=x=>{sqlBusy=false;SQL=x;if(route().startsWith('task-'))draw()};
  const next=i=>{
    if(i>=SQL_SRC.length)return done(false);
    const s=document.createElement('script');
    s.src=SQL_SRC[i];
    s.onerror=()=>{s.remove();next(i+1)};
    s.onload=()=>initSqlJs().then(done).catch(()=>next(i+1));
    document.head.append(s);
  };
  next(0);
}

const openDb=(t,alt)=>{const d=new SQL.Database();d.run(t.db);if(alt)d.run(ALT.get(t.db));return d};
const columns=t=>{const d=openDb(t),o=t.tb.map(n=>[n,d.exec(`PRAGMA table_info(${n})`)[0].values.map(r=>r[1])]);d.close();return o};
const schema=t=>{const d=openDb(t),h=t.tb.map(n=>{const r=d.exec('SELECT * FROM '+n)[0];return`<div class="card"><b>${n}</b>${table(r.columns,r.values)}</div>`}).join('');d.close();return h};

function sqlTask(t){
  const id=t.id,keys=SQL?[...new Set(columns(t).flatMap(([n,c])=>[n,...c]))]:[];
  const kw=['SELECT','FROM','WHERE','JOIN','ON','GROUP BY','ORDER BY','DESC','LIMIT','COUNT(*)','SUM(','AVG(','AS','AND',"'",',','.','=','<','>','*','(',')'];
  const key=(v,c)=>`<button type="button" tabindex="-1" class="${c}" data-ins="${esc(v)}">${esc(v)}</button>`;
  return`<p>${t.q}</p><div class="g2"><div class="stk"><label for="sq"><b>SQL sorğun</b></label><textarea id="sq" class="code" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off">${esc(S.code[id]??t.st)}</textarea>
<div class="keys" aria-label="Sürətli yazı">${keys.map(k=>key(k,'nm')).join('')}</div><div class="keys" aria-label="SQL sözləri və işarələr">${kw.map(k=>key(k,'')).join('')}</div>
<div class="row"><button class="pri" data-a="run" data-i="${id}" ${SQL?'':'disabled'}>${SQL?'İşə sal və yoxla':SQL===false?'SQL mühərriki yüklənmədi':'SQL yüklənir…'}</button><button data-a="hint">İpucu</button><button data-a="sol" data-i="${id}">Həllə bax</button><button data-a="sqreset" data-i="${id}">Başlanğıca qaytar</button></div>${SQL===false?'<p class="msg no">SQL mühərriki yüklənmədi. İnternet bağlantısını yoxla.</p><button data-a="sqretry">Yenidən yüklə</button>':''}
<div class="stk" id="out" aria-live="polite">${res&&res.id===id?res.h:''}</div></div><div class="stk" id="sch">${SQL?schema(t):'<p class="mut">Cədvəllər yüklənir…</p>'}</div></div>`;
}

const cleanSQL=s=>s.replace(/[\u2018\u2019\u201A\u201B\u02BC\u00B4\u0060]/g,"'").replace(/[\u201C\u201D\u201E]/g,'"').replace(/[\u2013\u2014]/g,'--').replace(/[\u00A0\u200B\uFEFF]/g,' ');
const bareSQL=s=>s.replace(/--.*$/gm,' ').replace(/\/\*[\s\S]*?\*\//g,' ');
const noText=s=>bareSQL(s).replace(/'(?:[^']|'')*'/g,"''").replace(/"[^"]*"/g,'""');
const fold=s=>String(s).toLocaleLowerCase('az').replace(/[ıəşçğöüi̇]/g,x=>({'ı':'i','ə':'e','ş':'s','ç':'c','ğ':'g','ö':'o','ü':'u'})[x]||x);
const dist=(a,b)=>{
  const m=Array.from({length:a.length+1},(_,i)=>[i]);
  for(let j=1;j<=b.length;j++)m[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
    m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])m[i][j]=Math.min(m[i][j],m[i-2][j-2]+1);
  }
  return m[a.length][b.length];
};
const nearest=(w,list)=>{const f=fold(w),h=f.length>3&&list.find(x=>fold(x).startsWith(f));if(h)return h;const r=list.map(x=>[dist(f,fold(x)),x]).sort((a,b)=>a[0]-b[0])[0];return r&&r[0]<=Math.max(1,Math.floor(w.length/3))?r[1]:null};

function typo(src,t){
  const names=columns(t).flat(2).map(fold),words=noText(src).match(/[\p{L}_]+/gu)||[];
  for(const w of words){
    const u=w.toUpperCase();
    if(w.length<4||SQL_KW.includes(u)||names.includes(fold(w))||['ELSE','LIKE','OVER','NULL','RANK','WITH','FULL','CAST','DATE','UNION','OUTER','RIGHT','CROSS','EXCEPT','EXISTS','SUBSTR','LAG','LEAD','UPPER','LOWER','TRIM','COALESCE','IFNULL','PARTITION','STRFTIME','CONCAT'].includes(u))continue;
    const k=SQL_KW.find(x=>x.length>=4&&dist(u,x)===1);
    if(k)return`"${w}" yazmısan. Yəqin ki, ${k} olmalıdır.`;
  }
  return'';
}

function clauseOrder(src){
  const s=noText(src).replace(/\([^()]*\)/g,'()'),o=[['WHERE',/\bWHERE\b/i],['GROUP BY',/\bGROUP\s+BY\b/i],['HAVING',/\bHAVING\b/i],['ORDER BY',/\bORDER\s+BY\b/i],['LIMIT',/\bLIMIT\b/i]].map(([n,r])=>[n,s.search(r)]).filter(x=>x[1]>=0);
  for(let i=1;i<o.length;i++)if(o[i][1]<o[i-1][1])return`${o[i-1][0]} hissəsi ${o[i][0]} hissəsindən əvvəl yazılmalıdır.`;
  return'';
}

function explainError(m,src,t){
  const cs=columns(t),all=[...new Set(cs.flatMap(x=>x[1]))];let x;
  if(x=m.match(/no such column: (.+)/)){
    const full=x[1],n=full.split('.').pop(),k=nearest(n,all),has=all.includes(n);
    if(full.includes('.')&&has)return`"${full}" tapılmadı. Nöqtədən əvvəlki qısa adı yoxla: FROM və ya JOIN-də cədvələ həmin adı verməlisən.`;
    return`"${n}" adlı sütun yoxdur.${k&&k!==n?` Bəlkə "${k}" yazmaq istəyirdin?`:''} Sütunlar: ${all.join(', ')}. Mətn yazırsansa, onu tək dırnağa al.`;
  }
  if(x=m.match(/no such table: (.+)/)){const k=nearest(x[1],t.tb);return`"${x[1]}" adlı cədvəl yoxdur.${k?` Bəlkə "${k}" yazmaq istəyirdin?`:''} Bu tapşırıqda: ${t.tb.join(', ')}.`}
  if(x=m.match(/ambiguous column name: (.+)/))return`"${x[1]}" sütunu iki cədvəldə də var. Hansını istədiyini göstər: məsələn, m.${x[1].split('.').pop()}.`;
  if(x=m.match(/no such function: (.+)/)){const k=nearest(x[1],['COUNT','SUM','AVG','MIN','MAX','ROUND','SUBSTR','STRFTIME','RANK','LAG']);return`"${x[1]}" adlı funksiya yoxdur.${k?` Bəlkə ${k} yazmaq istəyirdin?`:''}`}
  if(x=m.match(/wrong number of arguments to function (\w+)/))return`${x[1]} funksiyasının mötərizəsində dəyərlərin sayı düz deyil.`;
  if(/misuse of aggregate/.test(m))return'COUNT, SUM, AVG kimi funksiyalar WHERE-də işləmir. Qrupu süzmək üçün GROUP BY-dan sonra HAVING yaz.';
  if(/misuse of window function/.test(m))return'Pəncərə funksiyasını WHERE-də işlətmək olmur. Onu alt sorğuda hesabla, sonra kənarda süz.';
  if(/GROUP BY clause is required before HAVING/.test(m))return'HAVING-dən əvvəl GROUP BY yazılmalıdır.';
  if(/sub-select returns/.test(m))return'Mötərizədəki alt sorğu yalnız bir sütun qaytarmalıdır.';
  if(/no tables specified/.test(m))return'Cədvəl göstərilməyib. FROM və cədvəlin adını yaz.';
  if(/unrecognized token/.test(m))return(bareSQL(src).match(/'/g)||[]).length%2?'Tək dırnaq bağlanmayıb. Mətnin hər iki tərəfində dırnaq olmalıdır: \'Bakı\'.':`Sorğuda tanınmayan işarə var: ${m.split('token:')[1]?.trim()||''}`;
  const p=noText(src),o=(p.match(/\(/g)||[]).length-(p.match(/\)/g)||[]).length,ty=typo(src,t),cl=clauseOrder(src);
  if(ty)return ty;
  if(o>0)return'Mötərizə bağlanmayıb. Hər açılan mötərizə üçün bağlanan olmalıdır.';
  if(o<0)return'Artıq bağlanan mötərizə var.';
  if(/incomplete input/.test(m)&&/\bBETWEEN\b(?![\s\S]*\bAND\b)/i.test(p))return'BETWEEN iki ucu AND ilə yazmağı tələb edir: BETWEEN 100 AND 900.';
  if(/incomplete input/.test(m))return'Sorğu yarımçıqdır. Sonuncu hissəni tamamla.';
  if(x=m.match(/near "(.+?)": syntax error/)){
    if(cl)return cl;
    if(/\bBETWEEN\b(?![\s\S]*\bAND\b)/i.test(p))return'BETWEEN iki ucu AND ilə yazmağı tələb edir: BETWEEN 100 AND 900.';
    if(/,\s*(FROM|WHERE|GROUP|ORDER)\b/i.test(p))return`${x[1]} sözündən əvvəl artıq vergül var.`;
    if(/\b(GROUP|ORDER)\s+(?!BY\b)/i.test(p))return`${/\bGROUP\s+(?!BY\b)/i.test(p)?'GROUP':'ORDER'} sözündən sonra BY yazılmalıdır.`;
    return`"${x[1]}" sözünün yanında yazılış səhvi var. Ondan əvvəlki hissəni yoxla: vergül, boşluq və ya açar söz çatışmaya bilər.`;
  }
  return'Sorğu işləmədi. Yazılışı yoxla və ya İpucu düyməsinə bas.';
}

const cell=v=>typeof v==='number'?String(Math.round(v*1e6)/1e6):v===null?'\u0000':'s'+v;
const rowKey=r=>r.map(cell).join('\u0001');
const showRow=r=>r.map(v=>v===null?'NULL':typeof v==='number'?+v.toFixed(2):v).join(', ');
const minus=(a,b)=>{const m=new Map();b.forEach(r=>{const k=rowKey(r);m.set(k,(m.get(k)||0)+1)});return a.filter(r=>{const k=rowKey(r),n=m.get(k)||0;if(n)m.set(k,n-1);return!n})};
const perms=n=>n<2?[[0].slice(0,n)]:perms(n-1).flatMap(p=>Array.from({length:n},(_,i)=>[...p.slice(0,i),n-1,...p.slice(i)]));

function compare(t,r,e){
  const x=r.columns.length,y=e.columns.length;
  if(x!==y)return{why:'cols',x,y};
  const extra=minus(r.values,e.values),miss=minus(e.values,r.values);
  if(!extra.length&&!miss.length)return!t.ord||r.values.every((v,i)=>rowKey(v)===rowKey(e.values[i]))?null:{why:'order'};
  if(y>1&&y<5&&r.values.length===e.values.length&&perms(y).some(p=>{const s=r.values.map(v=>p.map(i=>v[i]));return!minus(s,e.values).length}))return{why:'swap'};
  return{why:'rows',extra,miss};
}

function advice(t,src,d){
  const s=noText(src),sol=noText(t.sol),L=[],has=r=>r.test(s),need=r=>r.test(sol)&&!r.test(s);
  if(/(=|<>|!=)\s*NULL\b/i.test(s))L.push('NULL ilə = müqayisəsi işləmir. IS NULL və ya IS NOT NULL yaz.');
  const vals=new Set(t.tb.flatMap(n=>d.exec('SELECT * FROM '+n)[0].values.flat()).filter(v=>typeof v==='string'));
  for(const q of bareSQL(src).match(/'(?:[^']|'')*'/g)||[]){const w=q.slice(1,-1),v=[...vals].find(z=>z!==w&&fold(z)===fold(w));if(v&&!vals.has(w)){L.push(`Cədvəldə "${v}" yazılıb, səndə isə "${w}". Hərflər eyni olmalıdır.`);break}}
  if(has(/\bJOIN\b/i)&&!has(/\b(ON|USING)\b/i)||/\bFROM\s+\w+(\s+\w+)?\s*,\s*\w+/i.test(s)&&!has(/\bWHERE\b/i))L.push('Cədvəlləri bağlayan şərt yoxdur, ona görə hər sətir hər sətirlə birləşib. ON ilə şərti yaz.');
  const key=(sol.match(/\b\w+_id\b/i)||[])[0];
  if(key&&has(/\bJOIN\b/i)&&!s.toLowerCase().includes(key))L.push(`Cədvəllər ${key} sütunu ilə bağlanmalıdır, ON şərtini yoxla.`);
  if(need(/\bLEFT\b/i)&&has(/\bJOIN\b/i))L.push('Adi JOIN uyğunluğu olmayan sətirləri silir. Onları saxlamaq üçün LEFT JOIN lazımdır.');
  if(need(/\bGROUP\s+BY\b/i)&&AGG.test(s))L.push('GROUP BY yoxdur, ona görə bütün sətirlər bir qrup sayılıb.');
  else if(need(/\bGROUP\s+BY\b/i))L.push('Hər qrup üçün bir sətir lazımdır: GROUP BY və hesablama funksiyası işlət.');
  if(need(/\bDISTINCT\b/i)&&!has(/\bGROUP\s+BY\b/i))L.push('Təkrarları silmək üçün DISTINCT lazımdır.');
  if(need(/\bHAVING\b/i))L.push('Qrupları şərtə görə süzmək üçün HAVING lazımdır.');
  if(need(/\bWHERE\b/i)&&!has(/\bHAVING\b/i))L.push('Sətirləri şərtə görə süzmək üçün WHERE lazımdır.');
  if(need(/\bLIMIT\b/i))L.push('Sətirlərin sayını məhdudlaşdırmaq üçün LIMIT lazımdır.');
  if(need(/\bCASE\b/i))L.push('Şərtə görə dəyər vermək üçün CASE WHEN lazımdır.');
  if(need(/\bLIKE\b/i)&&has(/\bWHERE\b/i))L.push('Mətnin bir hissəsini axtarmaq üçün LIKE lazımdır.');
  if(need(/\bOVER\b/i))L.push('Hər sətirdə başqa sətirləri də nəzərə almaq üçün pəncərə funksiyası lazımdır: OVER (ORDER BY …).');
  const F={SUM:'Cəm üçün SUM',COUNT:'Saymaq üçün COUNT',AVG:'Ortalama üçün AVG',MAX:'Ən böyük dəyər üçün MAX',MIN:'Ən kiçik dəyər üçün MIN'};
  for(const f in F)if(need(new RegExp('\\b'+f+'\\s*\\(','i')))L.push(F[f]+' lazımdır.');
  if(need(/\bROUND\b/i))L.push('Nəticəni yuvarlaqlaşdırmaq üçün ROUND lazımdır.');
  const lits=x=>(bareSQL(x).match(/'(?:[^']|'')*'|"[^"]*"/g)||[]).map(q=>q.slice(1,-1)),mine=lits(src),lit=lits(t.sol).find(x=>!x.includes('%')&&!mine.includes(x));
  if(lit)L.push(`Tapşırıqdakı "${lit}" sorğunda yoxdur.`);
  const ops=x=>x.match(/<>|!=|<=|>=|<|>/g)||[],uo=ops(s),op=ops(sol).find(x=>!uo.includes(x));
  if(op&&uo.length)L.push(`Müqayisə işarəsini yoxla: burada ${op} lazımdır, səndə ${uo[0]} yazılıb.`);
  if(need(/\bAND\b/i)&&has(/\bOR\b/i))L.push('OR ilə şərtlərdən birinin ödənməsi bəsdir. İkisi də ödənsin deyə AND yaz.');
  if((sol.match(/\bSELECT\b/gi)||[]).length>(s.match(/\bSELECT\b/gi)||[]).length&&!has(/\bOVER\b/i))L.push('Bir sorğunun nəticəsini digərində işlətmək üçün mötərizədə alt sorğu yaz.');
  const nums=x=>x.match(/\b\d+(\.\d+)?\b/g)||[],un=nums(s),nm=nums(sol).find(x=>!un.includes(x));
  if(nm&&!/\bCASE\b/i.test(sol))L.push(`Tapşırıqdakı ${nm} ədədi sorğunda yoxdur.`);
  return L[0]||t.hint;
}

function judge(t,src,alt){
  const d=openDb(t,alt);
  try{
    const e=d.exec(t.sol)[0],all=d.exec(src),r=all[all.length-1]||{columns:[],values:[]};
    let flat=noText(src);while(/\([^()]*\)/.test(flat))flat=flat.replace(/\([^()]*\)/g,' ');
    const bad=r.columns.length?compare(t,r,e)||(t.ord&&!/\bORDER\s+BY\b/i.test(flat)?{why:'order',luck:1}:null):{why:'empty',y:e.values.length};
    return{r,e,bad,tip:bad?advice(t,src,d):''};
  }finally{d.close()}
}

function reason(t,src,j){
  const b=j.bad,ex=a=>[...new Set(a.map(showRow))].slice(0,2).map(r=>`"${r}"`).join(' və ');
  if(b.why==='empty')return[`Sorğu işlədi, amma heç bir sətir tapılmadı. Nəticədə ${b.y} sətir olmalıdır.`,j.tip];
  if(b.why==='cols')return[`Nəticədə ${b.y} sütun olmalıdır, səndə ${b.x} sütun var.`,b.x<b.y?'SELECT-dən sonra çatışmayan sütunu əlavə et, sütunların arasına vergül qoy.':'SELECT-dən sonra yalnız tapşırıqda istənilən sütunları saxla.'];
  if(b.why==='swap')return['Dəyərlər düzdür, amma sütunların yeri qarışıb.','SELECT-dən sonra sütunları tapşırıqdakı ardıcıllıqla yaz.'];
  if(b.why==='order')return[b.luck?'Sətirlər düzdür, amma sıra təsadüfən alınıb: sorğuda ORDER BY yoxdur.':'Sətirlər düzdür, sıralama isə yox.',/ORDER BY[^)]*DESC\s*(LIMIT.*)?$/i.test(t.sol)?'Böyükdən kiçiyə sıralamaq üçün ORDER BY … DESC yaz.':'Kiçikdən böyüyə sıralamaq üçün ORDER BY yaz, DESC yazma.'];
  const n=j.r.values.length,m=j.e.values.length,p=[];
  p.push(n!==m?`Nəticədə ${m} sətir olmalıdır, səndə ${n} sətir var.`:'Sətirlərin sayı düzdür, amma dəyərlər fərqlidir.');
  if(b.extra.length)p.push(n===m?`Səndə belə çıxıb: ${ex(b.extra)}. Bu düz deyil.`:`Olmamalı sətir: ${ex(b.extra)}.`);
  else if(b.miss.length)p.push(`Çatışmayan sətir: ${ex(b.miss)}.`);
  return[p.join(' '),j.tip];
}

function runSQL(t){
  const src=cleanSQL(S.code[t.id]??t.st),box=(c,a,b)=>`<div class="msg ${c}" role="status"><b>${esc(a)}</b>${b?`<p>${esc(b)}</p>`:''}</div>`;
  const show=r=>r.columns.length?`<div class="card"><p class="mut sm">Sənin nəticən: ${r.values.length} sətir</p>${table(r.columns,r.values.slice(0,50))}</div>`:'';
  let h,ok=false;
  const body=noText(src).replace(/;\s*$/,'').trim();
  if(!body)h=box('no','Sorğu boşdur.','SELECT ilə başlayan sorğu yaz.');
  else if(/;/.test(body))h=box('no','Bir dəfəyə yalnız bir sorğu işləyir.','Nöqtəli vergüldən sonrakı hissəni sil.');
  else if(!/^\(?\s*(SELECT|WITH)\b/i.test(body)){const w=body.split(/[\s(]/)[0],k=nearest(w,['SELECT','WITH']);h=box('no','Sorğu SELECT ilə başlamalıdır.',k?`"${w}" yazmısan. Yəqin ki, ${k} olmalıdır.`:/^(insert|update|delete|drop|alter|create)$/i.test(w)?'Bu tapşırıqda məlumat dəyişdirilmir, yalnız seçilir.':'')}
  else try{
    const j=judge(t,src);
    if(j.bad){const[a,b]=reason(t,src,j);h=box('no',a,b)+show(j.r)}
    else{
      const k=judge(t,src,true);
      if(k.bad){const b=k.bad,x=(b.extra||[])[0]||(b.miss||[])[0];h=box('no','Nəticə bu cədvəldə düz çıxır, amma yeni məlumat əlavə olunsa, sorğu səhv işləyəcək.',`${k.tip}${x?` Yoxlamada səhv çıxan sətir: "${showRow(x)}".`:''}`)+show(j.r)}
      else{ok=true;h=box('ok','Düzdür! Sorğun gözlənilən nəticəni verdi.','Sorğu yeni məlumatla da yoxlanıldı və düz işlədi.')+show(j.r)}
    }
  }catch(e){h=box('no','Sorğuda səhv var.',explainError(e.message,src,t))}
  res={id:t.id,h};
  if(ok)award(t.id,S.done['sol-'+t.id]?Math.round(t.xp/2):t.xp,100,1);
}

document.addEventListener('pointerdown',e=>{if(e.target.closest('[data-ins]')&&document.activeElement?.id==='sq')e.preventDefault()});
document.addEventListener('mousedown',e=>{if(e.target.closest('[data-ins]'))e.preventDefault()});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-ins]'),q=$('#sq');
  if(!b||!q)return;
  const v=b.dataset.ins,p=q.selectionStart,l=q.value.slice(0,p),r=q.value.slice(q.selectionEnd),word=/^[\p{L}_]/u.test(v);
  const a=(word&&l&&!/[\s(.']$/.test(l)?' ':'')+v+(word&&!v.endsWith('(')&&!/^[\s,.)']/.test(r)?' ':'');
  q.value=l+a+r;q.setSelectionRange(p+a.length,p+a.length);
  q.dispatchEvent(new Event('input',{bubbles:true}));q.focus({preventScroll:true});
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&e.target.id==='sq'){e.preventDefault();$('[data-a=run]:not([disabled])')?.click()}});
