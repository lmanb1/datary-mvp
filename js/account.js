let ME=null;
const G={n:'',c:0,g:'',e:''},AVC=['#264fd9','#147a48','#a8500a','#6335b5','#b0306a','#0b6b7a'],AIM=['İşə başlamaq','Universitet','Karyeramı dəyişmək','Maraq üçün'];
const readLS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},writeLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},dropLS=k=>{try{localStorage.removeItem(k)}catch(e){}};
let USERS=readLS('datary-accounts',[]);
if(!Array.isArray(USERS))USERS=[];
const initials=n=>n.trim().split(/\s+/).slice(0,2).map(x=>[...x][0]).join('').toLocaleUpperCase('az');
const face=(u,s='')=>`<span class="av" style="background:${AVC[u.c]||AVC[0]};${s}" aria-hidden="true">${esc(initials(u.n))}</span>`;
const colors=(c,a)=>`<div class="clr" role="group" aria-label="Rəng seç">${AVC.map((x,i)=>`<button type="button" style="background:${x}" class="${i===c?'on':''}" aria-pressed="${i===c}" aria-label="Rəng ${i+1}" data-a="${a}" data-v="${i}">${i===c?I('check'):''}</button>`).join('')}</div>`;
const goodName=n=>n.length<2?'Ad ən azı 2 hərf olmalıdır.':'';
const taken=(n,id)=>USERS.some(u=>u.id!==id&&u.n.toLocaleLowerCase('az')===n.toLocaleLowerCase('az'));

function gate(){
  const n=G.n.trim()||'?';
  return`<div class="gt"><div class="stk" style="justify-items:center;text-align:center">${LOGO}<div class="gp">${pal('#264fd9','#fff')}</div><h1 tabindex="-1">Hesabını yarat</h1><p class="mut">Hamı 0 xaldan başlayır. Dərsləri keç, tapşırıqları həll et və nəticəni profilində izlə.</p></div>
${USERS.length?`<section class="card stk"><h2>Bu cihazdakı hesablar</h2>${USERS.map(u=>`<button data-a="acin" data-v="${u.id}" class="us">${face(u)}<span><b>${esc(u.n)}</b><br><span class="mut sm">${readLS('datary-u-'+u.id,{}).xp||0} xal</span></span><b aria-hidden="true">→</b></button>`).join('')}</section>`:''}
<form id="acf" class="card stk" novalidate>${USERS.length?'<h2>Yeni hesab</h2>':''}<div class="row" style="flex-wrap:nowrap"><span id="acv">${face({n,c:G.c},'width:56px;height:56px;font-size:20px')}</span><label style="flex:1"><b class="sm">Adın</b><input id="acn" maxlength="30" autocomplete="name" placeholder="Məsələn: Aysel Quliyeva" value="${esc(G.n)}" ${G.e?'aria-invalid="true" aria-describedby="ace"':''}></label></div><p id="ace" class="msg no" role="alert" ${G.e?'':'hidden'}>${esc(G.e)}</p>${colors(G.c,'acc')}
<div class="stk" style="gap:8px"><b class="sm">Nə üçün öyrənirsən? <span class="mut" style="font-weight:400">(istəyə bağlı)</span></b><div class="chip">${AIM.map(x=>`<button type="button" class="${G.g===x?'on':''}" aria-pressed="${G.g===x}" data-a="acg" data-v="${x}">${x}</button>`).join('')}</div></div>
<button class="pri press" style="min-height:52px;font-size:17px">Hesab yarat</button><p class="mut sm">E-mail və şifrə lazım deyil. Hesab və nəticələr yalnız bu cihazın brauzerində saxlanır.</p></form></div>`;
}

const draw3=draw;
draw=function(nav){
  document.body.classList.toggle('gate',!ME);
  if(ME){if(route()==='progress')try{history.replaceState(null,'','#profile')}catch(e){}return draw3(nav)}
  document.body.classList.remove('play');
  const id=document.activeElement?.id,p=id==='acn'?$('#acn').selectionStart:0;
  $('#nav').innerHTML='';$('#main').innerHTML=gate();
  if(id==='acn'){$('#acn').focus({preventScroll:true});$('#acn').setSelectionRange(p,p)}
};

function enter(u){
  ME=u;writeLS('datary-me',u.id);S=null;res=null;err='';cur='';
  Object.assign(G,{n:'',c:0,g:'',e:''});start();save();
}
function leave(){save();ME=null;dropLS('datary-me');S=seed();try{history.replaceState(null,'','#home')}catch(e){}}

const prog=V.progress;
V.profile=()=>{
  const d=new Date(ME.t),q=k=>T.filter(t=>t.k===k),ks=['SQL','Excel','Python','Power BI','Statistika'],lv=Math.floor(S.xp/250)+1,left=lv*250-S.xp;
  const head=`<div class="row sp"><h1 tabindex="-1">Profil</h1></div>
<section class="card stk"><div class="row" style="flex-wrap:nowrap">${face(ME,'width:68px;height:68px;font-size:24px')}<div style="flex:1"><h2 style="overflow-wrap:anywhere">${esc(ME.n)}</h2><p class="mut sm">${d.getDate()} ${MN[d.getMonth()]} ${d.getFullYear()} tarixindən${ME.g?` · Məqsəd: ${esc(ME.g)}`:''}</p></div></div>
<div class="stk" style="gap:6px"><div class="row sp sm"><b>Səviyyə ${lv}</b><span class="mut">Növbəti səviyyəyə ${left} xal</span></div><div class="bar"><i style="width:${(S.xp%250)/2.5}%"></i></div></div>
<details class="ed" ${S.ed?'open':''}><summary>Profili redaktə et</summary><form id="acd" class="stk" style="margin-top:12px" novalidate><label><b class="sm">Adın</b><input id="acm" maxlength="30" autocomplete="name" value="${esc(ME.n)}"></label><p id="acx" class="msg no" role="alert" hidden></p>${colors(ME.c,'acr')}<button class="pri">Yadda saxla</button></form></details></section>
${S.n||S.tasks?'':`<a class="card soft golink" href="#learn-1"><span class="av">${I('challenge')}</span><span><b>İlk dərsinə başla</b><span class="mut sm">Hələ nəticən yoxdur. 5 qısa sualla ilk 20 xalını qazan.</span></span><b aria-hidden="true">→</b></a>`}`;
  const by=`<div class="card stk"><h2>Mövzular üzrə tapşırıqlar</h2>${ks.map(k=>{const a=q(k),n=a.filter(t=>S.done[t.id]).length;return`<div class="hb"><span>${k}</span><span class="bar"><i style="width:${n/a.length*100}%"></i></span><b>${n} / ${a.length}</b></div>`}).join('')}</div>`;
  const end=`<section class="card stk"><h2>Hesab</h2><p class="mut sm">Hesab və nəticələr yalnız bu cihazın brauzerində saxlanır.</p><div class="row"><button data-a="acout">Hesabdan çıx</button><button data-a="reset">${err==='reset'?'Əminsən? Bir də bas':'Nəticələri sıfırla'}</button><button data-a="acdel" style="color:var(--bad)">${err==='del'?'Geri qaytarmaq olmur. Bir də bas':'Hesabı sil'}</button></div></section>`;
  const [a,b]=prog().split('<section class="stk"><div class="row sp"><h2>Nailiyyətlər');
  return head+a+by+'<section class="stk"><div class="row sp"><h2>Nailiyyətlər'+b+end;
};
Object.assign(A,{
  acc(d){G.c=+d.v},acg(d){G.g=G.g===d.v?'':d.v},
  acin(d){const u=USERS.find(x=>x.id===d.v);if(u)enter(u)},
  acr(d){ME.c=+d.v;S.ed=1;writeLS('datary-accounts',USERS)},
  acout(){leave()},
  acdel(){if(err!=='del'){err='del';return}const id=ME.id;USERS=USERS.filter(u=>u.id!==id);writeLS('datary-accounts',USERS);leave();dropLS('datary-u-'+id);toast('Hesab silindi')}
});
addEventListener('submit',e=>{
  const f=e.target.id;if(f!=='acf'&&f!=='acd')return;
  e.preventDefault();e.stopImmediatePropagation();
  const n=$(f==='acf'?'#acn':'#acm').value.trim().replace(/\s+/g,' '),id=f==='acd'?ME.id:'',m=goodName(n)||(taken(n,id)?`Bu cihazda "${n}" adlı hesab var. ${id?'Başqa ad yaz.':'Onu siyahıdan seç və ya başqa ad yaz.'}`:'');
  if(f==='acd'){
    if(m){const x=$('#acx');x.textContent=m;x.hidden=false;return}
    ME.n=n;S.ed=0;writeLS('datary-accounts',USERS);toast('Yadda saxlandı');draw();return;
  }
  G.n=n;G.e=m;if(m){draw();$('#acn').focus();return}
  const u={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),n,c:G.c,g:G.g,t:Date.now()};
  USERS.push(u);writeLS('datary-accounts',USERS);enter(u);toast('Hesabın hazırdır. Uğurlar!');
},true);
document.addEventListener('input',e=>{if(e.target.id!=='acn')return;G.n=e.target.value;$('#acv').innerHTML=face({n:G.n.trim()||'?',c:G.c},'width:56px;height:56px;font-size:20px');if(G.e){G.e='';$('#ace').hidden=true;e.target.removeAttribute('aria-invalid')}});

dropLS('datary-demo');
S=seed();
ME=USERS.find(u=>u.id===readLS('datary-me',''))||null;
if(ME)start();else draw(1);
