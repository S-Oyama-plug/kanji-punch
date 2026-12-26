// 調整用の数字
const CFG={life:3,           // 残機
 base:18,perStroke:.5,       // 1問の時間（秒）= base + 画数×perStroke。「ふつう」の時
 level:[1,.9,.8,.75],        // レベル1・2・3・最終問題の時間のかけ算
 slow:1/3,idle:3,            // 書いている間の速さ。idle秒 手が止まると元の速さに戻る
 near:.08,                   // まちがえた時に近づく量（1でぶつかる）
  boss:11,bigHp:17,           // ボスの体力（5ステージごとの大ボスはbigHp）。一回で正解すると2、書き直すと1、必殺で2倍
 firstKill:10,               // そのステージのボスを初めてたおした時のメダル
 chal:300,                   // チャレンジの長さ（秒）
 animal:[10,22.8],         // 動物の値段：1匹目の枚数と、1匹ごとに上がる枚数。合計約6,000枚＝1回15枚で約400回分
 gacha:10,pity:3,            // ガチャ1回のメダル。重複がpity回続いたら、次は必ず新しい飾り
 vsHp:m=>m*6+2,bossHp:n=>6+n*2}; // 対戦の体力（分）、協力の敵の体力（n体目）
{
let GR='5';const $=i=>document.getElementById(i),KEY='kanjipunch1',GN={1:'1年',2:'2年',3:'3年',4:'4年',5:'5年',6:'6年',c1:'中1',c2:'中2'},GOK=['1','2','3','4','5','6','c1','c2'],HUE=['#3b6ff0','#2aa3ef','#19bcd0','#1fbf8a','#4bc24a','#a4c520','#efc21a','#f79a1c','#f4672a','#e8344a'];
const S0={tm:{},bc:'2',medal:0,char:0,star:{},best:{},miss:{},day:{d:'',k:[]},plays:0,unit:0,speed:'1',snd:'0',clear:{},used:0,item:{},eq:{},dup:0,bm:'vs',bt:'3',c2:1,md:{},gr:'5',bk:{},boss:{},bday:{d:'',n:0}};
let S=JSON.parse(JSON.stringify(S0));
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
for(const k in S.star)S.clear[k]=Math.max(S.clear[k]||0,S.star[k]>1?2:1);S.star={}; // 前の版の星を、クリア1・2に移す
const raw=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}},save=()=>{S.t=Date.now();raw()};
const stat=(k,ok)=>{const a=S.tm[k]=S.tm[k]||[0,0];a[ok?0:1]++}; // 漢字ごとの正解とまちがいの数
const today=()=>{const d=new Date;return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
const price=i=>i?Math.round((CFG.animal[0]+CFG.animal[1]*(i-1))/5)*5:0,wallet=()=>S.medal-S.used;
/* 先生が決めた学年と単元。受け取り口から読んだものを端末に残しておく。まだ読めていなければ config.js の KP_GRADE。gr が空なら、児童が選ぶ（メダルの調整もしない）
 * メダルは、決めた学年より1つ下の学年で遊ぶごとに2割ずつ減らす（いちばん少なくて2割）。同じ学年と上の学年はそのまま。端数は S.mf にためて、次にまわす */
const CK='kanjipunch_conf',okConf=c=>!!c&&(GOK.includes(c.gr)||c.gr===''&&!!c.free)&&Number.isInteger(c.unit),confOf=()=>{let c=null;try{c=JSON.parse(localStorage.getItem(CK)||'null')}catch{}return okConf(c)?c:{gr:GOK.includes(window.KP_GRADE)?window.KP_GRADE:'',unit:0}};
let CONF=confOf();
// トップ画面に学級の学年を出す（決まっていなければ出さない）
const grdShow=()=>{const e=$('grd');if(!e)return;e.hidden=!CONF.gr;e.textContent=CONF.gr?GN[CONF.gr]+(/^[1-6]$/.test(CONF.gr)?'生':''):''};
// gap：学級の学年より何年下か。AGAIN：同じ日に同じ字を書いた2回目からの割合（1つ下の学年まで。2つ下はその日はなし、3つ以上下は一度もらった字は次の日からもなし）
const AGAIN=.6,gap=g=>CONF.gr?Math.max(0,GOK.indexOf(CONF.gr)-GOK.indexOf(g)):0,rate=g=>Math.max(2,10-2*gap(g))/10,pay=(n,g,r=rate(g))=>{const x=n*r+(S.mf||0),k=Math.floor(x+1e-6);S.mf=Math.max(0,Math.round((x-k)*10)/10);return k},rateT=g=>rate(g)<1?`メダル${rate(g)*10}割`:'';
if(!S.own){S.own=[0];DOUBUTSU.forEach((_,i)=>{if(i&&S.medal>=Math.round(2250*(i/23)**1.75/5)*5)S.own.push(i)})} // 前の版で増えた動物はそのまま持っている
const has=i=>S.own.includes(i),owned=()=>S.own.length,mine=()=>[...S.own].sort((a,b)=>a-b),cheap=()=>Math.min(...DOUBUTSU.map((_,i)=>has(i)?1e9:price(i)));
let Q=[],filler=[];const pool=()=>Q.filter(q=>q.u>0&&(!S.unit||q.u<=S.unit)),kaku=q=>JIKEI[q.k].length;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const glyph=k=>`<svg viewBox="0 0 1024 1024" role="img" aria-label="${k}"><g transform="translate(0,900) scale(1,-1)">${JIKEI[k].map((p,i)=>`<path style="--i:${i}" d="${p}"/>`).join('')}</g></svg>`;
const ruby=t=>t.replace(/\{(.+?)\|(.+?)\}/g,'<ruby>$1<rt>$2</rt></ruby>'),bun=q=>ruby(q.s).replace(/【.+?】/,`<em>${q.w}</em>`);
const show=id=>{for(const s of['home','pick','game','end','gacha','bset','lob','battle'])$(s).hidden=s!==id;$(id).scrollTop=0;layout()};

// ---- 音（はじめは「なし」） ----
let ac,bgT=0,bgN=0;const beep=(f,to,t,type='square',v=.1,at=0)=>{if(S.snd!=='1'||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+t)};
const wake=()=>{if(S.snd==='1')try{ac=ac||new AudioContext;ac.resume()}catch{}};
const snd={punch(){beep(200,36,.28,'sawtooth',.35);beep(660,1320,.12,'square',.1,.12);beep(990,1980,.2,'square',.1,.22)},ng(){beep(230,140,.25,'triangle',.22)},hit(){beep(120,30,.6,'sawtooth',.4)},lv(){[392,523,659,784].forEach((f,i)=>beep(f,f,.16,'square',.09,i*.09))},end(){[523,659,784,1047,784,1047].forEach((f,i)=>beep(f,f,.22,'square',.1,i*.13))}};
function bgm(dt){if(S.snd!=='1'||!ac||!G||phase==='')return;bgT-=dt;if(bgT>0)return;bgT+=.21-(G.lv||0)*.02;const b=(G.B?[110,110,131,110,165,165,156,131,110,110,131,110,175,175,165,156]:[131,131,196,131,175,175,220,175,147,147,196,147,196,196,247,196])[bgN%16],m=[523,0,659,784,0,698,880,0,587,0,784,988,784,0,659,587][bgN%16];beep(b,b,.16,'triangle',.12);if(m)beep(m,m,.1,'square',.025);bgN++}

// ---- 配置 ----
let A={},size=0;
function layout(){if(BT){layoutB();return}const W=innerWidth,H=innerHeight,g=!$('game').hidden,port=H>W,D=$('desk'),B=$('band');
 if(!g){A={x:0,y:0,w:W,h:H,cx:W/2,hy:H*.5};Course.size(W/2,H*(port?.42:.46));return}
 const top=port&&W<520?86:62;
 if(port){size=Math.floor(Math.min(W-34,H*(W<480?.42:.46),620));const dh=size+14+52+14,bh=W<480?76:104;D.style.cssText=`left:${(W-size-14)/2}px;top:${H-dh}px;width:${size+14}px`;B.style.cssText=`left:10px;right:10px;top:${H-dh-bh-6}px;height:${bh}px`;A={x:0,y:top,w:W,h:H-dh-bh-6-top,cx:W/2}}
 else{size=Math.floor(Math.min(H-top-86,W*.44,640));const bw=W-size-14-42,bh=Math.min(130,H*.18);D.style.cssText=`right:12px;top:${top+Math.max(0,(H-top-size-86)/2)}px;width:${size+14}px`;B.style.cssText=`left:12px;width:${bw}px;bottom:12px;height:${bh}px`;A={x:0,y:top,w:bw+24,h:H-bh-12-top,cx:(bw+24)/2}}
 $('pad').style.width=$('pad').style.height=size+8+'px';A.hy=A.y+A.h*.44;A.b=A.y+A.h;for(const i of['pop','msg']){$(i).style.left=A.x+'px';$(i).style.right='auto';$(i).style.width=A.w+'px'}$('pop').style.top=A.y+A.h*(G?.B?.13:.03)+'px';$('bhud').style.cssText=`left:${A.x+12}px;width:${A.w-24}px;top:${A.y+(innerWidth<520?8:0)}px`;$('pop').style.fontSize=Math.min(A.w*.17,A.h*.24,120)+'px';$('msg').style.top=A.y+4+'px';
 Course.size(A.cx,A.hy)}

// ---- 動物の絵をキャンバス用にする ----
const pic={};function animal(i,pose,eq=S.eq){const k=i+pose+JSON.stringify(eq);if(!pic[k]){let s=doubutsuE(i,eq).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="384" height="480" ');if(pose==='p')s=s.replace(/<g class="fist"><g transform="translate\(98 92\)">/,'<g><g transform="translate(112 60) scale(1.55)">');const m=new Image;m.src='data:image/svg+xml,'+encodeURIComponent(s);pic[k]=m}return pic[k]}

// ---- はじめの画面 ----
// keep：同じ画面のまま、数字や選んだ所だけをかき直す（背景を変えない）
let home0=0;
function home(keep){leave();KR.mark();setTimeout(loadConf);G=null;phase='';show('home');if(keep!==true)home0++;Course.world((S.plays+home0)%5,true);Course.want=1;const o=owned(),nx=o<DOUBUTSU.length?cheap():0,w=wallet();if(!has(S.char))S.char=0;animal(S.char,'n');
 grdShow();const c=DOUBUTSU[S.char],eq=Object.values(S.eq).filter(i=>KAZARI[i]);$('rank').innerHTML=`なかま<br>${o}/${DOUBUTSU.length}`;$('medal').innerHTML=`<i class="md"></i>${w}`;
 $('xpt').textContent=!nx?'なかまが全員そろった！':w>=nx?'新しいなかまをむかえられる！':`あと${nx-w}まいで新しいなかま`;$('xpb').style.width=(nx?Math.min(100,w/nx*100):100)+'%';
 $('who').textContent=c.n;$('ptm').textContent=KR.timeText();$('nkc').innerHTML=`${c.n}<small>おして変える</small>`;$('kzc').innerHTML=eq.length?eq.map(i=>kazariE(i)).join(''):'<small>つけていない</small>';
 const n=Math.ceil(Q.filter(q=>q.u).length/10),L=[...Array(n).keys()].map(i=>GR+'-'+i),cn=k=>L.filter(x=>S.clear[x]>=k).length;$('recT').textContent=`${GN[GR]}の記録`;$('rec').innerHTML=`<small>クリア <b>${cn(1)}/${n}</b></small><small>クリア2 <b>${cn(2)}/${n}</b></small><small>たおしたボス <b>${L.filter(x=>S.bk[x]).length}/${n}</b></small>`;
 $('grade').innerHTML=GOK.map(k=>`<button data-g="${k}" aria-pressed="${k===GR}">${GN[k]}</button>`).join('');$('grl').textContent='学年'+(rate(GR)<1?`（${rateT(GR)}）`:'');$('unit').value=S.unit;for(const g of['speed','snd'])for(const c of $(g).children)c.setAttribute('aria-pressed',c.dataset.v===S[g]);
 const b=S.best[GR+'-'+S.unit];$('bestTxt').textContent=b?`ベスト ${b}問`:'5分で何問書けるか';for(const x of $('modes').children)x.setAttribute('aria-pressed',x.dataset.m===hm());
 const u=S.unit,t=u&&TANGEN[GR][u-1],sp=[...$('speed').children].find(x=>x.dataset.v===S.speed);$('setb').innerHTML=`${GN[GR]}　${t?`${u}. ${t} まで`:'（全部）'}<small>速さ：${sp?sp.textContent:'ふつう'}　おして変える${rate(GR)<1?`　${rateT(GR)}`:''}</small>`}
const hm=()=>['kihon','chal','renshu','battle'].includes(S.hm)?S.hm:'kihon';
// 学年を切りかえる。中学の問題と字のデータは、選んだ時に読みこむ
const loadJs=f=>new Promise((y,n)=>{const e=document.createElement('script');e.src=f;e.onload=y;e.onerror=()=>{e.remove();n()};document.head.append(e)});
const loadGr=async g=>{if(!MONDAI[g])await loadJs(g+'.js');if(g[0]==='c'&&typeof CHUGAKU==='undefined')await loadJs('kanjic.js')},bank=g=>MONDAI[g].map(r=>({k:r[0],u:r[1],w:r[2],y:r[3],s:r[4],m:r[5],alt:r[6]})),wide=g=>Yomi.more(g[0]==='c'?CHUGAKU:null);
async function setGr(g){const c=g[0]==='c';await loadGr(g);wide(g);if(S.gr!==g){S.unit=0;S.gr=g}/* 開いた時は、前に選んだ単元を残す */GR=g;const A=bank(g);Q=A;filler=A.filter(q=>!q.u);if(S.unit>TANGEN[g].length)S.unit=0;
 document.querySelector('label[for=unit]').textContent=c?'ここまでのテーマ（えらばなくてもOK）':'最近勉強した単元（えらばなくてもOK）';$('unit').innerHTML=`<option value="0">えらばない（${GN[g]}${c?'':'生'}の漢字全部）</option>`+TANGEN[g].map((t,i)=>`<option value="${i+1}">${i+1}. ${t} まで</option>`).join('')}
$('grade').onclick=async e=>{const b=e.target.closest('[data-g]');if(!b||b.disabled||b.dataset.g===GR)return;b.textContent='…';try{await setGr(b.dataset.g);save()}catch{b.textContent='×';return}home(true)};
$('unit').onchange=e=>{S.unit=+e.target.value;save();home(true)};
for(const g of['speed','snd'])$(g).onclick=e=>{const v=e.target.dataset.v;if(!v)return;S[g]=v;save();home(true);if(g==='snd'){wake();snd.punch()}};
$('modes').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;wake();S.hm=b.dataset.m;save();home(true)};
$('go').onclick=()=>{wake();const m=hm();m==='chal'?start('chal'):m==='battle'?bset():stages(m)};
$('setb').onclick=$('optb').onclick=()=>{$('sset').hidden=false};$('sset').onclick=e=>{if(e.target===$('sset')||e.target.closest('[data-x]'))$('sset').hidden=true};
$('zooB').onclick=$('nkc').onclick=()=>{wake();zoo()};$('gaB').onclick=()=>{wake();gacha()};$('kzB').onclick=$('kzc').onclick=()=>{wake();gacha();$('glist').scrollIntoView()};
for(const b of document.querySelectorAll('[data-home]'))b.onclick=()=>home();
let pickM='';const bossSvg=i=>{const o=bossOf(i);return tekiE(o.k,{c:o.c,d:o.d})};function stages(m){pickM=m;show('pick');$('pickN').textContent='';$('buy').hidden=true;const P=pool(),n=Math.ceil(P.length/10);$('pickT').textContent=(m==='renshu'?'練習':'ステージ')+'をえらぼう';$('list1').className='s';
 $('list1').innerHTML=Array.from({length:n},(_,i)=>{const s=S.clear[GR+'-'+i]||0,u=P.slice(i*10,i*10+10).map(q=>q.u),a=u[0],b=u[u.length-1];return`<button data-i="${i}" class="c${s}"><span class="t no">${i+1}</span><b>${s?'クリア'+s:'まだ'}</b><small>${GR[0]==='c'?TANGEN[GR][a-1]:`単元${a}${b>a?'〜'+b:''}`}</small><span class="bs${S.bk[GR+'-'+i]?'':' no'}">${bossSvg(i)}</span></button>`}).join('')}
function zoo(){pickM='zoo';show('pick');const w=wallet();$('pickT').innerHTML=`なかま ${owned()}/${DOUBUTSU.length}`;$('pickN').innerHTML=`<i class="md"></i>${w}まい　好きな動物をえらんで、メダルでなかまにできるよ。`;$('list1').className='z';
 $('list1').innerHTML=DOUBUTSU.map((d,i)=>has(i)?`<button data-i="${i}" aria-pressed="${i===S.char}">${doubutsuE(i)}${d.n}</button>`:`<button data-i="${i}" class="lk${w>=price(i)?' can':''}">${doubutsuE(i).replace(/aria-label="[^"]*"/,'aria-label="ひみつ"')}？？？<br><i class="md"></i>${price(i)}まい</button>`).join('')}
function buy(i){const p=price(i),w=wallet(),B=$('buy');B.hidden=false;B.innerHTML=`<div><div class="hid">${doubutsuE(i).replace(/aria-label="[^"]*"/,'aria-label="ひみつ"')}</div><h2 class="t">${w>=p?`${p}まい使う？`:`あと${p-w}まい`}</h2><p>${w>=p?`使うと、残りは${w-p}まいになるよ。`:`${p}まいでなかまになるよ。`}</p><div class="row2">${w>=p?'<button class="go">なかまにする</button>':''}<button class="no">やめる</button></div></div>`;
 B.querySelector('.no').onclick=()=>B.hidden=true;const g=B.querySelector('.go');if(g)g.onclick=()=>{if(has(i)||wallet()<p)return;S.used+=p;S.own.push(i);save();snd.end();zoo();B.innerHTML=`<div><div>${doubutsuE(i)}</div><h2 class="t">${DOUBUTSU[i].n}</h2><p>なかまになった！</p><div class="row2"><button class="go">いっしょに走る</button><button class="no">とじる</button></div></div>`;B.querySelector('.go').onclick=()=>{B.hidden=true;S.char=i;save();home()};B.querySelector('.no').onclick=()=>B.hidden=true}}
$('list1').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;wake();if(pickM==='zoo'){const i=+b.dataset.i;if(!has(i))return buy(i);S.char=i;save();home()}else start(pickM,+b.dataset.i)};

// ---- ゲーム ----
let BT=null,G=null,q=null,phase='',last=0,ink=[],now=null,bad=[],pen=false,pc,px,lastInk=-1e9,fx=null,word=null,shards=[],clk=0,popT=0;
const say=t=>$('msg').textContent=t||'',pop=(t,c='#fff',sm='',d=1)=>{const p=$('pop');p.innerHTML=t+(sm?`<small>${sm}</small>`:'');p.style.color=c;p.style.fontSize=Math.min(A.w*.17,A.h*.24,120,A.w*.86/t.length)+'px';p.className='t';void p.offsetWidth;p.className='t a';popT=d};
function pickStage(i){const P=pool(),part=P.slice(i*10,i*10+10),old=shuffle(P.slice(0,i*10));
 let L=part.map(o=>{if(S.clear[GR+'-'+i]&&o.alt&&Math.random()<.4){const k=shuffle([...o.alt])[0];if(!part.some(p=>p.k===k))return{...o,k}}return o}); // クリアずみなら、2字とも習った熟語の書く字をときどき入れかえる
 for(const o of[...old,...shuffle(filler)])if(L.length<10&&!L.some(p=>p.k===o.k))L.push(o);for(let j=0,n=L.length;L.length<10;j++)L.push({...L[j%n]});return L.sort((a,b)=>kaku(a)-kaku(b))}
function start(mode,stage=0,list=null,fb=false){coins=[];$('warn').hidden=true;let L=list||(mode==='chal'?[]:pickStage(stage));
 if(mode==='chal'){const P=pool();while(L.length<150)L=L.concat(P.map(o=>[kaku(o)+Math.random()*9,o]).sort((a,b)=>a[0]-b[0]).map(o=>o[1]));if(P.length<10)L=shuffle([...P,...filler]).concat(L)}
 G={mode,stage,custom:!!list,L:L.map(o=>({...o,miss:0})),n:0,life:CFG.life,time:CFG.chal,swap:true,done:[],gain:0,run:0,could:wallet()>=cheap(),lv:-1};S.plays++;save();ALOG.log('kanji-punch',mode==='chal'?'チャレンジ':mode==='renshu'?'練習':'ステージ',(GN[GR]||'')+(S.unit?` 単元${S.unit}まで`:'')+(mode==='kihon'&&!list?` ステージ${stage+1}`:'')+(list?' まちがえた漢字':''));show('game');$('pause').hidden=true;$('ans').hidden=true;
 $('pass').hidden=$('swap').hidden=mode==='renshu';$('tag').textContent=mode==='chal'?'チャレンジ':mode==='renshu'?'練習':`ステージ ${stage+1}`;animal(S.char,'n');animal(S.char,'p');if(fb){G.cont=true;startBoss()}else next()}
const okN=()=>G.done.filter(d=>d.ok).length,lvOf=()=>G.mode==='kihon'?(G.n===9?3:G.n/3|0):G.mode==='chal'?Math.min(3,okN()/5|0):0,wOf=l=>G.mode==='kihon'?(l===3?5:(G.stage+l)%5):G.mode==='chal'?(okN()/5|0)%6:G.stage%5;
function status(){const m=G.mode,p=phase!=='play';$('trk').innerHTML=m==='chal'?`<span style="color:#17131f;padding:0 6px">正解 ${okN()}問</span>`:(m==='kihon'?G.L.slice(0,9):G.L).map((_,i)=>{const d=G.done[i]||(G.cont?{ok:true}:null);return`<i style="--h:${HUE[i%10]}" class="${d?(d.ok?'on':'ng'):i===G.n?'now':''}">${i+1}</i>`}).join('')+(m==='kihon'?`<i class="bo${G.B?' now':''}">ボス</i>`:'');bhud();
 $('swap').disabled=p||!G.swap;$('pass').disabled=p;$('life').className=m==='chal'?'c':'';if(m==='kihon'){$('life').textContent='♥'.repeat(G.life)+'♡'.repeat(CFG.life-G.life);$('life').setAttribute('aria-label',`残機${G.life}`)}else if(m==='chal')clock();else $('life').textContent=''}
const clock=()=>{const t=Math.max(0,Math.ceil(G.time));$('life').textContent=`${t/60|0}:${String(t%60).padStart(2,'0')}`};
function next(){q=G.L[G.n];q.x=0;$('ans').hidden=true;$('band').innerHTML='';say('');shards=[];word=null;const l=lvOf(),w=wOf(l),nw=G.mode==='chal'?okN()/5|0:l;
 if(nw!==G.lv){G.lv=nw;G.swap=true;Course.world(w);Course.want=1+l*.25;Course.warp=.7;snd.lv();phase='level';status();write();pop(l===3&&G.mode==='kihon'?'最終問題':G.mode==='renshu'?'練習':`LEVEL ${nw+1}`,'#fff',SEKAI[w].n,1.5);fx={t:0,k:'level'}}else ask()}
function ask(){phase='play';fx={t:0,k:'in'};$('band').innerHTML=`<div>${ruby(q.s).replace(/【.+?】/,`<span class="w"><span class="y">${q.y}</span><span class="k">${q.w.replace(q.k,'<i class="bx"></i>')}</span></span>`)}</div>`;word=wordPic(q,false);write();status()}
// 飛んでくる言葉の絵
function wordPic(o,done){const e=150,ch=[...o.w],F='"Klee KP","UD Digi Kyokasho N-R","Hiragino Sans",sans-serif',W=e*ch.length+80,H=e+120;return mkc(W,H,c=>{c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';const y=62+24+e/2;
 c.font=`600 ${Math.min(50,(W-30)/[...o.y].length)}px ${F}`;c.lineWidth=16;c.strokeStyle='#17131f';c.strokeText(o.y,W/2,36);c.fillStyle='#fff';c.fillText(o.y,W/2,36);let hit=false;
 ch.forEach((t,i)=>{const x=40+e*(i+.5);if(t===o.k&&!hit){hit=true;if(done){c.save();c.translate(x-e/2,y-e/2);const s=e/1024;c.scale(s,-s);c.translate(0,-900);const P=JIKEI[o.k].map(d=>new Path2D(d));c.strokeStyle='#17131f';c.lineWidth=170;P.forEach(p=>c.stroke(p));c.fillStyle='#ffe14a';c.strokeStyle='#ffe14a';c.lineWidth=18;P.forEach(p=>{c.stroke(p);c.fill(p)});c.restore()}
   else{const r=e*.44;c.strokeStyle='#17131f';c.lineWidth=26;c.strokeRect(x-r,y-r,r*2,r*2);c.fillStyle='#17131fb0';c.fillRect(x-r,y-r,r*2,r*2);c.strokeStyle='#ffe14a';c.lineWidth=11;c.strokeRect(x-r,y-r,r*2,r*2);c.font=`600 ${e*.6}px ${F}`;c.fillStyle='#ffe14a';c.fillText('？',x,y+4)}}
  else{c.font=`600 ${e*.94}px ${F}`;c.strokeStyle='#17131f';c.lineWidth=28;c.strokeText(t,x,y+6);c.strokeStyle=c.fillStyle='#fff';c.lineWidth=4;c.strokeText(t,x,y+6);c.fillText(t,x,y+6)}})})}
// 言葉の位置と大きさ。x=0で奥、x=1で目の前
function pose(){const z=2.15-1.15*q.x,s0=Math.min(A.w*.94/word.width,A.h*.8/word.height);let s=s0/z,y=A.hy+(A.h*.05)*(1/z)-A.h*.03+(G?.B?A.h*.21*(1-q.x*.7):0);if(fx?.k==='in'&&!Course.calm){const e=1-Math.pow(1-Math.min(1,fx.t/.45),3);s*=e}return{x:A.cx+Math.sin(clk*1.7)*4,y:y+Math.sin(clk*2.6)*A.h*.012,s}}
function fore(c,dt){clk+=dt;if(BT){foreB(c,dt);return}if(fx)fx.t+=dt;if(popT>0&&(popT-=dt)<=0)$('pop').innerHTML='';bgm(dt);
 if(!G&&$('home').hidden){drawShards(c,dt);return}
 const ch=S.char,home=!G,sp=home?$('spot').getBoundingClientRect():0,sz=home?Math.min(sp.height*.86,sp.width*1.1):Math.min(A.h*.5,A.w*.36),hx=home?sp.left+sp.width/2:Math.max(sz*.42,A.w*.15),by=home?sp.bottom-6:A.b-4;
 drawBoss(c,dt);
 let ax=hx,ay=by,as=1,rot=Math.sin(clk*9)*.05,im='n',bob=Math.abs(Math.sin(clk*9))*sz*.07;
 if((word||fx?.k==='bko')&&G){const p=fx?.p||pose(),W=word.width*p.s,H=word.height*p.s;let sh=true;
  if(fx?.k==='bhit'||fx?.k==='bko'){sh=false;const o=bossFx(c,{hx,by,sz});ax=o.ax;ay=o.ay;as=o.as;rot=o.rot;im=o.im;bob=0}
  else if(fx?.k==='hit'){const t=fx.t;if(!fx.p)fx.p=p;const tx=p.x-W*.18,ty=p.y+sz*.42;if(t<.2){const e=t/.2;ax=hx+(tx-hx)*e;ay=by+(ty-by)*e-Math.sin(e*Math.PI)*sz*.5;as=1+.15*e;rot=.25*e;im='p';bob=0}
   else{sh=false;if(!fx.done){fx.done=1;snd.punch();Course.shake=1;Course.fl('#fff',.75);Course.warp=1;burst(p);pop('正解！','#ffe14a',G.run>1?`${G.run}連続`:'',.85)}const e=Math.min(1,(t-.2)/.5),k=e*e;if(e<.35){ax=tx;ay=ty;as=1.2;rot=.3;im='p';bob=0}else{ax=tx+(hx-tx)*k;ay=ty+(by-ty)*k;rot=(1-k)*6.28}
    const b=1-Math.min(1,(t-.2)/.35);if(b>0){star(c,p.x,p.y,Math.max(A.w,A.h)*.34*(1.25-b*.6),DOUBUTSU[ch].b,b)}}if(t>1.15){fx=null;answer()}}
  else if(fx?.k==='lose'){const t=fx.t;if(!fx.p)fx.p=p;const e=Math.min(1,t/.22),k=1+e*1.4;if(t<.3)c.drawImage(word,p.x-W*k/2,p.y-H*k/2,W*k,H*k);sh=false;if(t>.2&&!fx.done){fx.done=1;snd.hit();Course.shake=1.3;Course.fl('#e8142a',.85)}if(t>.2){const u=Math.min(1,(t-.2)/.7);rot=u*12.5;ay=by-Math.sin(u*Math.PI)*sz*.9}if(t>1.05){fx=null;word=null;answer()}}
  else if(fx?.k==='pass'){const t=fx.t;if(!fx.p)fx.p=p;const k=1+t*4;c.globalAlpha=Math.max(0,1-t*1.8);c.drawImage(word,p.x-W*k/2,p.y-H*k/2-t*A.h*.9,W*k,H*k);c.globalAlpha=1;sh=false;if(t>.6){fx=null;word=null;answer()}}
  if(sh){if(q.x>.72&&phase==='play'&&!Course.calm){const g=(Math.sin(clk*16)+1)*.5*(q.x-.72)*1.6;c.globalAlpha=g;c.strokeStyle='#ff2a2a';c.lineWidth=26;c.strokeRect(0,0,innerWidth,innerHeight);c.globalAlpha=1}c.drawImage(word,p.x-W/2,p.y-H/2,W,H)}}
 if(fx?.k==='level'&&fx.t>1.4){fx=null;ask()}
 if(fx?.k==='bin'){if(fx.t<1.15&&!Course.calm){c.fillStyle=`rgba(200,10,20,${.16+.14*Math.sin(fx.t*9)})`;c.fillRect(-40,-40,innerWidth+80,innerHeight+80)}if(fx.t>3){fx=null;bask()}}
 if(fx?.k==='bfin'&&fx.t>1.4){fx=null;ask()}
 if(fx?.k==='bang'&&fx.t>1.2){fx=null;bask()}
 drawShards(c,dt);
 if(Course.calm)rot=bob=0;const m=animal(ch,im);c.fillStyle='#0004';if(ay>=by-3||home){c.beginPath();c.ellipse(ax,ay-2,sz*.3,sz*.06,0,0,TAU);c.fill()}
 if(m.complete&&m.naturalWidth){const w=sz*as*.8,h=sz*as;c.save();c.translate(ax,ay-bob-h*.45);c.rotate(rot);c.drawImage(m,-w/2,-h*.55,w,h);c.restore()}drawBossTop(c,dt)}
function drawShards(c,dt){for(const s of shards){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=900*dt;s.a+=s.va*dt;const o=1-s.t/.9;if(o<=0)continue;c.save();c.globalAlpha=Math.min(1,o*2);c.translate(s.x,s.y);c.rotate(s.a);c.scale(1+s.t*1.6,1+s.t*1.6);c.drawImage(s.im,s.sx,s.sy,s.sw,s.sh,-s.w/2,-s.h/2,s.w,s.h);c.restore()}shards=shards.filter(s=>s.t<.9);}
function star(c,x,y,r,f,a){c.save();c.translate(x,y);c.rotate(clk*2);c.globalAlpha=Math.min(1,a*1.6);c.beginPath();for(let i=0;i<28;i++){const R=i%2?r*.55:r*(i%4?1:.82);c.lineTo(Math.cos(i*TAU/28)*R,Math.sin(i*TAU/28)*R)}c.closePath();c.fillStyle=f;c.strokeStyle='#17131f';c.lineWidth=10;c.stroke();c.fill();c.restore()}
function burst(p){shatter(wordPic(q,true),p)}
function shatter(w,p){const nx=7,ny=4,s=p.s;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const sw=w.width/nx,sh=w.height/ny,x=(i+.5-nx/2)*sw*s,y=(j+.5-ny/2)*sh*s;shards.push({im:w,sx:i*sw,sy:j*sh,sw,sh,w:sw*s,h:sh*s,x:p.x+x,y:p.y+y,vx:x*5+(Math.random()-.3)*500,vy:y*5-300-Math.random()*300,va:(Math.random()-.5)*16,a:0,t:0})}}

// ---- 書く欄 ----
function write(){const P=$('pad');P.innerHTML='<canvas></canvas>';if(G.mode==='renshu')P.insertAdjacentHTML('afterbegin',glyph(q.k));pc=P.querySelector('canvas');const r=devicePixelRatio||1;pc.width=pc.height=size*r;px=pc.getContext('2d');px.scale(r*size,r*size);px.lineCap=px.lineJoin='round';px.lineWidth=.032;
 ink=[];bad=[];now=null;pen=false;lastInk=-1e9;pc.onpointerdown=down;pc.onpointermove=move;pc.onpointerup=pc.onpointercancel=up;tools()}
const at=e=>{const b=pc.getBoundingClientRect();return[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]},line=(l,c)=>{px.strokeStyle=c;px.beginPath();px.moveTo(...l[0]);for(const p of l)px.lineTo(...p);px.stroke()};
const paint=()=>{px.clearRect(0,0,1,1);ink.forEach((l,i)=>line(l,bad.includes(i)?'#ff2a2a':'#17131f'));if(now)line(now.q,'#17131f')},tools=()=>{$('undo').disabled=$('redo').disabled=$('ok').disabled=phase!=='play'||!ink.length};
function down(e){if(phase!=='play'||e.button)return;e.preventDefault();if(e.pointerType==='pen'){if(!pen){pen=true;now=null}}else if(pen)return; // ペンを使い始めたら、手のひらの反応は無視する
 if(now)return;try{pc.setPointerCapture(e.pointerId)}catch{}bad=[];say('');now={id:e.pointerId,q:[at(e)]};paint()}
function move(e){if(!now||e.pointerId!==now.id)return;const l=e.getCoalescedEvents?.()||[];for(const v of l.length?l:[e])now.q.push(at(v));lastInk=performance.now();paint()}
function up(e){if(!now||e.pointerId!==now.id)return;const l=now.q;now=null;let d=0;for(let i=1;i<l.length;i++)d+=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);if(d>.015&&e.type!=='pointercancel'){ink.push(l);lastInk=performance.now()}paint();tools()}
$('undo').onclick=()=>{if(phase!=='play'||now)return;ink.pop();bad=[];paint();tools()};$('redo').onclick=()=>{if(phase!=='play'||now)return;ink=[];bad=[];paint();tools()};
$('ok').onclick=()=>{if(phase!=='play'||!ink.length||now)return;const r=Yomi.read(ink,q.k);if(r.ok)return hit(r);if(!q.miss)stat(q.k,0);q.miss++;const d=r.count-r.need;bad=r.got===q.k&&d>=0?r.off:[];paint();
 const oth=r.got&&r.got!==q.k&&!(d&&r.score<.24);pop(oth?`「${r.got}」？`:!d&&!r.got?'？？？':'おしい！',oth||!r.got?'#8fd0ff':'#ffb02e',oth?'ちがう字だよ':d&&r.score<.24?`画が${Math.abs(d)}つ${d<0?'足りない':'多い'}`:r.got?'赤い線を見直そう':'もう少していねいに書こう',1.3);
 Course.shake=.5;if(G.mode!=='renshu'){q.x+=CFG.near;if(q.x>=1)return lose()}snd.ng()};
function hit(r){phase='anim';if(!q.miss)stat(q.k,1);q.ok=true;q.short=r.short||0;q.order=r.order>=0?`筆順は${r.order+1}画目からちがったよ`:r.back>=0?`${r.back+1}画目の向きが反対だったよ`:'';tools();say('');G.run++;q.got=medal();G.gain+=q.got;S.medal+=q.got;(G.B?G.B.done:G.done).push(q);save();status();word=wordPic(q,true);fx={t:0,k:G.B?(G.B.fin?'bko':'bhit'):'hit'}}
function medal(){if(S.day.d!==today())S.day={d:today(),k:[]};const first=!S.day.k.includes(q.k),clean=!q.miss&&!q.order,weak=S.miss[q.k]>0&&S.md[q.k]!==today()&&clean&&G.mode!=='renshu';let m=0;
 if(q.miss)missed();else if(weak)S.miss[q.k]--; // 前に間違えた字のボーナスは、間違えた日の翌日から
 const d=gap(GR),two=G.mode!=='renshu'&&clean;
 if(d>=3){if((S.once||'').includes(q.k))return 0;S.once=(S.once||'')+q.k} // S.once：3つ以上下の学年で、もうメダルをもらった字
 if(first){S.day.k.push(q.k);m=1;if(two)m+=weak?3:1;return pay(m,GR)}
 return d<2?pay(two?2:1,GR,AGAIN):d>=3?pay(two?2:1,GR):0}
const missed=()=>{S.miss[q.k]=Math.min(3,(S.miss[q.k]||0)+1);S.md[q.k]=today()};
function lose(pass){if(!q.miss)stat(q.k,0);phase='anim';q.ok=false;q.pass=pass;G.run=0;if(G.mode==='kihon')G.life--;missed();(G.B?G.B.done:G.done).push(q);save();tools();status();fx={t:0,k:pass?'pass':'lose'}}
$('pass').onclick=()=>{if(phase==='play')lose(true)};
$('swap').onclick=()=>{if(phase!=='play'||!G.swap)return;const use=G.L.slice(0,G.mode==='chal'?G.n+20:1e9).map(o=>o.k),c=shuffle([...pool(),...filler]).find(o=>!use.includes(o.k));G.swap=false;if(c)G.L[G.n]={...c,miss:0};else if(G.n+1<G.L.length)G.L.push(...G.L.splice(G.n,1));q=G.L[G.n];q.x=0;pop('入れかえ','#8fd0ff','',.8);ask()};
function answer(){phase='ans';Course.want=.35;$('pop').innerHTML='';const T=G.B?.dead?'とどめの一字':q.ok?(q.miss?'書けた！':'一回で正解！'):q.pass?'答えはこれ！':'時間切れ…';
 $('ans').innerHTML=`<div><h3 class="t">${T}${q.got?`　<i class="md"></i>+${q.got}`:''}</h3>${q.order?`<div style="grid-column:1/-1;color:#ffb02e">${q.order}。正しい筆順を見よう。</div>`:''}${q.ok&&q.short?`<div style="grid-column:1/-1;color:#ffb02e">画が${q.short}つ少なく書いていたよ。正しい書き方を見よう。</div>`:''}<div class="g">${glyph(q.k)}</div><div><div class="rd">${q.y}</div><div class="big">${q.w}</div></div><div class="im">${ruby(q.m)}</div><div class="ex">${bun(q)}</div><button class="go" disabled>次へ</button></div>`;
 const A=$('ans'),b=A.querySelector('button'),c=q;A.hidden=false;A.scrollTop=0;setTimeout(()=>{if(q===c&&phase==='ans'){b.disabled=false;b.focus({preventScroll:true})}},1100);A.onclick=()=>{if(phase==='ans'&&!b.disabled)go()}}
function go(){const m=G.mode,B=G.B;Course.want=1+Math.min(3,Math.max(0,G.lv))*.25;if(m==='kihon'&&G.life<=0)return finish();if(B)return B.dead?finish(true):bask();if(m==='kihon'&&G.n===8)return startBoss();if(m==='chal'&&G.time<=0)return finish();if(m!=='chal'&&G.n+1>=G.L.length)return finish(true);G.n++;Course.warp=Math.max(Course.warp,.45);next()}
$('quit').onclick=()=>{$('pause').hidden=false;$('cont').focus()};$('cont').onclick=()=>$('pause').hidden=true;$('stop').onclick=()=>{$('pause').hidden=true;finish()};
function finish(clear){const g=G,m=g.mode,B=g.B;if(B)g.done=g.done.concat(B.done);$('warn').hidden=true;const ok=g.done.filter(d=>d.ok).length;let bossC='';phase='';let t,s='';
 if(m==='chal'){const end=g.time<=0,k=GR+'-'+S.unit,b=S.best[k]||0;t=`${ok}問 正解！`;if(end&&ok>b){S.best[k]=ok;const e=pay(5,GR);S.medal+=e;g.gain+=e;t='自己ベスト更新！';s=`<b>${ok}問</b> 正解${b?`（前は${b}問）`:''}　`}else s=(end?'':'途中でやめたので、ベストには残りません　')+(b?`ベスト ${b}問　`:'')}
 else if(m==='kihon'){t=clear?'ボス撃破！':g.life<=0?(B?'ボスに負けた…':'また挑戦しよう！'):'ここまで！';if(clear){const k=GR+'-'+g.stage,st=g.cont||g.done.some(d=>!d.ok)?1:2,o=S.clear[k]||0;S.clear[k]=Math.max(o,st);if(st===2&&o<2){const e=pay(5,GR);S.medal+=e;g.gain+=e;t='クリア2 達成！'}const n0=S.bk[k]||0,fk=n0?0:pay(CFG.firstKill,GR);S.bk[k]=n0+1;S.medal+=fk;g.gain+=fk;bossC=`<div class="bc">${bossSvg(g.stage)}<b class="t">撃破</b>${B.n}<br><small>${n0?`${n0+1}回目の撃破`:`初撃破！ <i class="md"></i>+${fk}`}　たおしたボス ${Object.keys(S.bk).filter(x=>x.startsWith(GR+'-')).length}/${Math.ceil(Q.filter(o=>o.u).length/10)}</small></div>`;s=`ステージ${g.stage+1} <b>クリア${S.clear[k]}</b>　`+(S.clear[k]<2?'全問正解でクリア2になるよ　':'')}else s=`${ok}問 正解　`}
 else t=clear?'練習終了！':'ここまで！';
 save();log({kihon:'s',chal:'c',renshu:'p'}[m],GR,S.unit,m==='kihon'?clear?g.cont||g.done.some(d=>!d.ok)?1:2:3:0,g.done.map(d=>[d.k,d.ok&&!d.miss]));G=null;fx=null;word=null;$('pop').innerHTML='';show('end');if(clear||m==='chal'){snd.end();Course.warp=1}Course.want=1;$('ttl').innerHTML=clear||m==='chal'?[...t].map((c,i)=>`<span style="color:${HUE[(i*2+6)%10]}">${c}</span>`).join(''):t;$('sum').innerHTML=`${s}<i class="md"></i>+${g.gain}（いま ${wallet()}まい）`;
 const can=!g.could&&owned()<DOUBUTSU.length&&wallet()>=cheap();$('got').innerHTML=bossC+(can?'<div>メダルがたまって、新しいなかまをむかえられるよ！</div>':'');
 const ng=d=>!d.ok||d.miss||d.order,seen={};for(const d of g.done)if(!seen[d.k]||ng(d))seen[d.k]=d;const L=Object.values(seen).sort((a,b)=>!!ng(b)-!!ng(a)),W=L.filter(ng),L_=[];if(B&&!clear)L_.push(['ボスから再挑戦',()=>start('kihon',g.stage,null,true)]);
 if(m==='kihon'&&clear&&(g.stage+1)*10<pool().length)L_.push(['次のステージ',()=>start('kihon',g.stage+1)]);if(!g.custom)L_.push([m==='kihon'&&!clear?'もう一度挑戦':'もう一度',()=>start(m,g.stage)]);if(W.length)L_.push([`もう少しの${W.length}字を練習`,()=>start('renshu',g.stage,W.map(d=>Q.find(o=>o.k===d.k)||d))]);if(can)L_.push(['なかまをえらぶ',zoo]);L_.push(['はじめの画面へ',home]);
 $('eb').replaceChildren(...L_.map(([n,f],i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=f;if(!i)b.className='go';return b}));
 $('list').innerHTML=L.map(d=>`<li>${d.y}<strong>${d.w.replace(d.k,`<i>${d.k}</i>`)}</strong>${ng(d)?`<span class="ng">${[!d.ok&&'書けなかった',d.miss&&`まちがい ${d.miss}回`,d.order&&'筆順ちがい'].filter(Boolean).join('<br>')}</span>`:'一回で正解'}</li>`).join('')}
let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{const s=size;layout();if(BT)return;if(G&&q&&s!==size){const k=ink;write();ink=k;paint();tools()}},150)});
function loop(t){const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;
 if(!document.hidden&&$('pause').hidden){if(BT){tickB(dt);if(BT&&BT.on&&!BT.over&&BT.p[0].st==='write')KR.tick(dt)}if(G&&phase==='play'){KR.tick(dt);const w=now||ink.length&&t-lastInk<CFG.idle*1000;if(G.mode==='chal'){G.time-=dt;clock();if(G.time<=0&&!now&&!ink.length){finish()}}
   if(G&&G.mode!=='renshu'){q.x+=dt*(w?CFG.slow:1)/((CFG.base+kaku(q)*CFG.perStroke)*S.speed*CFG.level[lvOf()]*(G.B?.ang?.82:1));if(q.x>=1){q.x=1;lose()}}else if(G)q.x=Math.min(.55,q.x+dt*.1)}
  Course.draw(dt,fore)}
 requestAnimationFrame(loop)}
// ---- ボス戦（ステージの最後） ----
const hue=(h,d)=>{let[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,D=M-m;let H=0,s=0;if(D){s=l>.5?D/(2-M-m):D/(M+m);H=M===r?(g-b)/D+(g<b?6:0):M===g?(b-r)/D+2:(r-g)/D+4;H*=60}return`hsl(${(H+d)%360} ${Math.max(28,s*100)|0}% ${l*100|0}%)`};
const bossOf=i=>{const t=i/5|0,big=i%5===4,k=big?4:i%5,b=TEKI[k],d=[0,140,250,60][t%4];return{k,t,big,n:['','ハイパー','メガ','ギガ'][t%4]+b.n,c:d?hue(b.c,d):b.c,d:d?hue(b.d,d):b.d}};
const bp={},bossPic=(i,ang)=>{const k=GR+i+(ang?'a':'');if(!bp[k]){const o=bossOf(i),m=new Image;m.src='data:image/svg+xml,'+encodeURIComponent(tekiE(o.k,{c:o.c,d:o.d,ang}));bp[k]=m}return bp[k]};
let coins=[];
function startBoss(){const o=bossOf(G.stage),hp=(o.big?CFG.bigHp:CFG.boss)+o.t;G.n=9;q=G.L[9];G.B={...o,hp,max:hp,pow:Math.min(2,G.run),q:[],done:[],on:false,ang:false,hurt:0,fly:null,dead:false,num:[]};bossPic(G.stage);bossPic(G.stage,true);word=null;shards=[];$('ans').hidden=true;$('band').innerHTML='';say('');
 phase='level';G.lv=3;Course.world(5);Course.want=1.6;Course.warp=.6;$('swap').hidden=true;$('warn').hidden=false;write();status();layout();fx={t:0,k:'bin'};for(let i=0;i<3;i++){beep(300,220,.34,'sawtooth',.14,i*.5)}}
function bask(){const B=G.B;if(B.hp<=1){B.fin=true;q={...G.L[9],miss:0,x:0};if(!B.ann){B.ann=true;phase='level';word=null;$('band').innerHTML='';pop('とどめの一字！','#ffe14a','これでたおせる！',1.4);snd.lv();fx={t:0,k:'bfin'};status();return}ask();return}
 if(!B.q.length){const ng=G.done.concat(B.done).filter(d=>!d.ok||d.miss).map(d=>d.k),L=shuffle(G.L.slice(0,9)).filter(o=>o.k!==q?.k);B.q=[...L.filter(o=>ng.includes(o.k)),...L.filter(o=>!ng.includes(o.k))]} // 間違えた字から先に出す
 q={...B.q.shift(),ok:undefined,pass:false,miss:0,order:'',short:0,got:0,x:0};shards=[];$('ans').hidden=true;ask()}
function bhud(){const B=G?.B,e=$('bhud');e.hidden=!B||!B.on||B.dead;if(e.hidden)return;$('bn').textContent=B.n;$('bb').style.width=B.hp/B.max*100+'%';$('bw').innerHTML='必殺 '+[0,1,2].map(i=>`<i class="${i<B.pow?'on':''}"></i>`).join('');$('bw').className=B.pow>=3?'full':''}
function bossAt(){const B=G.B,s=Math.min(A.h*.8,A.w*.7)*(B.big?1.12:1);return{x:A.cx,y:A.y+A.h*.47,s}}
function drawBoss(c,dt){const B=G?.B;if(!B||B.gone)return;const p=bossAt(),t=fx?.t||0;let{x,y,s}=p,r=0,sc=1;B.hurt=Math.max(0,B.hurt-dt);
 if(fx?.k==='bin'){if(t<1.15)return;const e=Math.min(1,(t-1.15)/.28);y-=(1-e*e)*(A.h+s);if(e>=1&&!fx.land){fx.land=1;B.on=true;Course.shake=1.4;snd.hit();$('warn').hidden=true;pop(B.big?'大ボス登場！':'ボス登場！','#ff5a4a',B.n,1.5);bhud()}if(e>=1){const u=(t-1.43)/.3;if(u<1)sc=1-.16*Math.sin(u*Math.PI)}}
 if(B.fly){const u=B.fly.t+=dt,e=Math.min(1,u/.95);x+=A.w*.5*e;y-=A.h*.62*e+Math.sin(e*Math.PI)*A.h*.1;sc=1-.93*e;r=e*16;if(e>=1){B.gone=true;B.tw={x,y,t:0}}}
 else if(!Course.calm){y+=Math.sin(clk*(B.ang?5:2.4))*A.h*.012;if(B.hurt>0)x+=Math.sin(clk*80)*s*.03;if(fx?.k==='lose')y-=Math.abs(Math.sin(clk*14))*s*.05}
 const im=bossPic(G.stage,B.ang);if(!im.complete||!im.naturalWidth)return;c.save();if(!B.fly){c.fillStyle='#0006';c.beginPath();c.ellipse(x,p.y+s*.47,s*.38,s*.05,0,0,TAU);c.fill()}
 c.translate(x,y+s*.47);c.rotate(B.fly?0:r);c.scale(1/sc**.5*(B.fly?sc**1.5:1),sc);if(B.fly){c.translate(0,-s*.47);c.rotate(r);c.translate(0,s*.47)}c.drawImage(im,-s/2,-s*.97,s,s);if(B.hurt>.12){c.globalCompositeOperation='lighter';c.globalAlpha=.5;c.drawImage(im,-s/2,-s*.97,s,s)}c.restore()}
// 必殺・ダメージの数字、メダルの雨
function drawBossTop(c,dt){const B=G?.B;if(B){for(const n of B.num){n.t+=dt;const e=Math.min(1,n.t/.15);c.save();c.globalAlpha=Math.max(0,Math.min(1,(1-n.t)*3));c.translate(n.x,n.y-n.t*40);c.scale(e,e);c.font=`900 ${n.z}px "Dela KP","Hiragino Sans",sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=n.z*.2;c.strokeStyle='#17131f';c.strokeText(n.s,0,0);c.fillStyle=n.c;c.fillText(n.s,0,0);c.restore()}B.num=B.num.filter(n=>n.t<1);if(B.tw&&(B.tw.t+=dt)<.7){const k=Math.sin(B.tw.t/.7*Math.PI);star(c,B.tw.x,B.tw.y,A.h*.12*k,'#fff6b0',k)}}
 for(const m of coins){m.t+=dt;m.vy+=900*dt;m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.y>A.b-8&&m.vy>0&&m.n<2){m.vy*=-.45;m.n++}const w=Math.abs(Math.cos(m.t*7+m.a))*m.r+2;c.fillStyle='#ffe14a';c.strokeStyle='#c77d00';c.lineWidth=4;c.beginPath();c.ellipse(m.x,m.y,w,m.r,0,0,TAU);c.fill();c.stroke()}coins=coins.filter(m=>m.t<2.6)}
const rain=n=>{for(let i=0;i<n;i++)coins.push({x:A.cx+(Math.random()-.5)*A.w*.5,y:A.y+A.h*.35,vx:(Math.random()-.5)*A.w*.9,vy:-300-Math.random()*520,r:10+Math.random()*9,a:i,t:Math.random()*.2,n:0})};
function bdmg(d,sup){const B=G.B,p=bossAt();B.hp=Math.max(B.fin?0:1,B.hp-d);B.hurt=.35;B.num.push({s:sup?`${d}！！`:`${d}`,x:p.x+(Math.random()-.5)*p.s*.3,y:p.y+p.s*.22,t:0,z:A.h*(sup?.3:.2),c:sup?'#ff5a4a':'#ffe14a'});bhud()}
// 動物がパンチするときの動き。戻り値はキャンバスに描く位置
function bossFx(c,o){const B=G.B,t=fx.t,{hx,by,sz}=o,W=word?.width||0,H=word?.height||0;if(!fx.p)fx.p=pose();const p=fx.p,b=bossAt(),tx=p.x-W*p.s*.18,ty=p.y+sz*.42;let ax=hx,ay=by,as=1,rot=0,im='n';
 const wd=k=>{const s=p.s*(1-k*.45),x=p.x+(b.x-p.x)*k,y=p.y+(b.y-p.y)*k;c.drawImage(word,x-W*s/2,y-H*s/2,W*s,H*s)};
 if(t<.2){const e=t/.2;wd(0);return{ax:hx+(tx-hx)*e,ay:by+(ty-by)*e-Math.sin(e*Math.PI)*sz*.5,as:1+.15*e,rot:.25*e,im:'p'}}
 if(!fx.a){fx.a=1;snd.punch();Course.shake=.7}
 if(t<.4)wd((t-.2)/.2);
 if(fx.k==='bhit'){if(t>=.4&&!fx.done){fx.done=1;const sup=B.pow>=3,d=(q.miss?1:2)*(sup?2:1);B.pow=sup?0:q.miss?0:B.pow+1;shatter(word,{x:b.x,y:b.y,s:p.s*.6});Course.shake=sup?1.5:1;Course.warp=.5;if(sup)Course.fl('#fff',.6);snd.hit();pop(sup?'必殺パンチ！':q.miss?'ヒット！':'会心の一撃！',sup?'#ff5a4a':'#ffe14a','',.8);bdmg(d,sup)}
  if(t>.4&&t<.75)star(c,b.x,b.y,b.s*.5*(1.2-(t-.4)),DOUBUTSU[S.char].b,1-(t-.4)/.35);
  const e=Math.min(1,(t-.2)/.5);if(e<.35){ax=tx;ay=ty;as=1.2;rot=.3;im='p'}else{ax=tx+(hx-tx)*e*e;ay=ty+(by-ty)*e*e;rot=(1-e*e)*6.28}
  if(t>1.25){word=null;if(!B.ang&&B.hp<=B.max/2&&B.hp>1){B.ang=true;phase='level';$('band').innerHTML='';pop('ボスがおこった！','#ff5a4a','スピードアップ',1.2);Course.shake=1;snd.hit();fx={t:0,k:'bang'}}else{fx=null;bask()}}
  return{ax,ay,as,rot,im}}
 // とどめ：連続パンチ → ため → 大きな一発
 if(t>=.4&&!fx.d1){fx.d1=1;shatter(word,{x:b.x,y:b.y,s:p.s*.6});snd.hit();Course.shake=1;pop('ラッシュ！','#fff','',1.2)}
 if(t<1.75){const n=Math.floor((t-.4)/.19);if(t>.4&&n!==fx.n&&n<7){fx.n=n;B.hurt=.2;snd.punch();Course.shake=.6;B.num.push({s:`${n+1}`,x:b.x+Math.sin(n*2.4)*b.s*.34,y:b.y-b.s*.2+Math.cos(n*1.7)*b.s*.14,t:0,z:A.h*.14,c:'#fff'})}const k=Math.max(0,n),s=k%2?1:-1;ax=b.x+s*b.s*.26+Math.sin(t*33)*8;ay=b.y+b.s*(.38-.05*(k%3));as=1.05;rot=s*.2;im='p';if(t>.4)star(c,b.x+s*b.s*.08,b.y+Math.sin(k*2)*b.s*.12,b.s*.24,DOUBUTSU[S.char].b,.8);return{ax,ay,as,rot,im}}
 if(t<2.3){const e=Math.min(1,(t-1.75)/.4);c.fillStyle=`rgba(10,4,20,${.55*e})`;c.fillRect(-40,-40,innerWidth+80,innerHeight+80);if(!fx.w){fx.w=1;pop('とどめだ！','#ffe14a','',.6);beep(200,900,.5,'sawtooth',.12)}return{ax:hx+Math.sin(t*60)*3,ay:by,as:1.1+.25*e,rot:-.35*e,im:'p'}}
 if(t<2.45){const e=(t-2.3)/.15;return{ax:hx+(b.x-hx)*e,ay:by+(b.y+b.s*.35-by)*e,as:1.45,rot:.35,im:'p'}}
 if(!fx.k2){fx.k2=1;bdmg(99,true);B.num=[];B.dead=true;B.fly={t:0};bhud();Course.fl('#fff',1);Course.shake=1.8;Course.warp=1.2;snd.hit();snd.end();rain(46);pop('ボス撃破！','#ffe14a',B.n+'をたおした',2.6)}
 const e=Math.min(1,(t-2.45)/.6);if(t<2.9)star(c,b.x,b.y,b.s*(.9+t-2.45),'#fff',1-(t-2.45)/.45);ax=b.x+(hx-b.x)*e;ay=b.y+b.s*.35+(by-b.y-b.s*.35)*e;as=1.45-.45*e;if(e>=1)ay-=Math.abs(Math.sin(t*8))*sz*.35;im=e<.4||e>=1?'p':'n';rot=e<1?(1-e)*6.28:0;
 if(t>4.6){fx=null;word=null;answer()}return{ax,ay,as,rot,im}}
// ---- ガチャ ----
const LAST=KAZARI.length-1,kinds=()=>KAZARI.slice(0,LAST).filter((_,i)=>S.item[i]).length;let gGot=-1;
const machine=()=>`<svg viewBox="0 0 200 270"><rect x="24" y="130" width="152" height="118" rx="14" fill="#e8344a" stroke="#17131f" stroke-width="6"/><rect x="14" y="240" width="172" height="22" rx="8" fill="#a81f33" stroke="#17131f" stroke-width="6"/><circle cx="100" cy="84" r="76" fill="#dff4ff" stroke="#17131f" stroke-width="6"/>${[[62,120,'#ffe14a'],[100,130,'#3fb6ff'],[138,118,'#ff7fb0'],[80,92,'#5fd07a'],[120,90,'#ff9a3c'],[56,84,'#b18cff'],[146,82,'#ffe14a'],[100,62,'#ff5a5a']].map(([x,y,f])=>`<circle cx="${x}" cy="${y}" r="19" fill="${f}" stroke="#17131f" stroke-width="4"/><path d="M${x-19} ${y}a19 19 0 0 0 38 0z" fill="#fff" stroke="#17131f" stroke-width="4"/>`).join('')}<path d="M52 40Q66 22 88 18" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><circle cx="72" cy="186" r="24" fill="#fff" stroke="#17131f" stroke-width="5"/><rect x="66" y="164" width="12" height="44" rx="5" fill="#ffc21a" stroke="#17131f" stroke-width="4"/><rect x="112" y="172" width="48" height="52" rx="8" fill="#17131f"/></svg>`;
function gacha(){show('gacha');$('gres').hidden=true;const w=S.medal-S.used,k=kinds();$('gm').innerHTML=machine();$('gv').innerHTML=doubutsuE(S.char,S.eq);$('gw').innerHTML=`<i class="md"></i>使えるメダル ${w}まい`;$('gp').disabled=w<CFG.gacha;
 $('gh').textContent=(w<CFG.gacha?`あと${CFG.gacha-w}まいで回せるよ。`:'')+'どの飾りも同じ確率で出る。';$('gn').textContent=`飾り ${k}/${LAST}`;
 $('glist').innerHTML=KAZARI.map((z,i)=>{const n=S.item[i]||0;return n?`<button data-i="${i}" class="${z.sp?'sp':''}" aria-pressed="${S.eq[z.s]===i}">${kazariE(i)}${z.n}${n>1?`<em>×${n}</em>`:''}</button>`:`<button disabled class="${z.sp?'sp':''}">${kazariE(i)}${z.sp?'全部そろえると…':'？？？'}</button>`}).join('')}
const wear=(i,on)=>{const s=KAZARI[i].s;if(on)S.eq[s]=i;else delete S.eq[s];save()};
$('glist').onclick=e=>{const b=e.target.closest('[data-i]');if(b){const i=+b.dataset.i,y=scrollY;wear(i,S.eq[KAZARI[i].s]!==i);const t=$('gacha').scrollTop;gacha();$('gacha').scrollTop=t}};
function gshow(i,isNew){gGot=i;const z=KAZARI[i];$('gr1').innerHTML=kazariE(i);$('gr2').textContent=z.n;$('gr3').textContent=z.sp?'コンプリートおめでとう！ 特別な飾りだ！':isNew?`新しい飾り！（${kinds()}/${LAST}）`:`もう持っているよ（×${S.item[i]}）`;$('gwear').hidden=S.eq[z.s]===i;$('gres').hidden=false;z.sp?snd.end():isNew?snd.lv():snd.ng()}
$('gp').onclick=()=>{wake();if(S.medal-S.used<CFG.gacha)return;S.used+=CFG.gacha;const all=[...Array(LAST).keys()],nw=all.filter(i=>!S.item[i]);
 const i=shuffle(nw.length&&S.dup>=CFG.pity?nw:all)[0],isNew=!S.item[i];S.dup=isNew?0:S.dup+1;S.item[i]=(S.item[i]||0)+1;save();$('gp').disabled=true;$('gm').className='';void $('gm').offsetWidth;$('gm').className='sp';beep(300,900,.4,'triangle',.15);setTimeout(()=>{gacha();gshow(i,isNew)},Course.calm?0:550)};
const gnext=()=>{$('gres').hidden=true;if(kinds()===LAST&&!S.item[LAST]){S.item[LAST]=1;save();gacha();gshow(LAST,true)}else gacha()};
$('gwear').onclick=()=>{wear(gGot,true);gnext()};$('gclose').onclick=gnext;

// ---- 記録・プレイ時間・パスキー（kiroku.js。漢字ビームと同じしくみ） ----
const API=(window.KP_API||'').trim();
const api=async o=>{const c=new AbortController,t=setTimeout(()=>c.abort(),20000);try{const r=await fetch(API,{method:'POST',body:JSON.stringify(o),signal:c.signal});return await r.json()}finally{clearTimeout(t)}};
const EMSG={bad:'入れた文字をたしかめてね。',room:'その番号の部屋が見つからないよ。',full:'部屋がいっぱいだよ。',started:'もう始まっている部屋だよ。',alone:'友達が入るまで待ってね。',busy:'こみ合っているよ。少し待ってね。'};
const emsg=e=>EMSG[e]||'つながらなかったよ。少し待って、もう一度ためしてね。';
// 学年か単元の設定が変わった時だけ、この端末の学年と単元をそれに合わせる（そのあと児童が変えることもできる）。遊んでいる間は変えない
async function useConf(){const c=CONF,k=c.gr+'-'+c.unit,p=S.conf||'';if(p===k||$('home').hidden)return;try{if(c.gr){const keep=GR===c.gr&&!c.unit&&(!p||p.endsWith('-0'));/* 学年が同じで単元の指定がなければ、児童が選んだ単元を残す */await loadGr(c.gr);if(CONF!==c||$('home').hidden)return;await setGr(c.gr);if(!keep)S.unit=c.unit<=TANGEN[c.gr].length?c.unit:0}S.conf=k;save()}catch{return}if(!$('home').hidden)home()}
function applyConf(c){if(!okConf(c))return;CONF=c;try{localStorage.setItem(CK,JSON.stringify(c))}catch{}if(!$('home').hidden)home()}
let confAt=0;
/** はじめの画面にもどった時に、先生が決めた学年を読みこむ（10分に1回まで） */
async function loadConf(){useConf();if(!API||confAt&&performance.now()-confAt<6e5)return;confAt=performance.now()||1;try{const r=await api({a:'cfg'});if(r.ok)applyConf(r.conf)}catch{confAt=0}}
/** 先生用の画面の「学級の学年」。kiroku.js から、画面をかき直すたびに呼ばれる */
let TG=null;
async function teaGrade(e,r,call){const c=r&&r.conf,on=okConf(c);if(on&&(CONF.gr!==c.gr||CONF.unit!==c.unit))applyConf(c);const v=TG||(on?c:CONF);if(v.gr&&!TANGEN[v.gr]){try{await loadGr(v.gr)}catch{}if(!e.isConnected)return}
 e.innerHTML=`<span class="nt">学級の学年</span><div class="rw">${GOK.map(g=>`<button data-g="${g}" aria-pressed="${g===v.gr}">${GN[g]}</button>`).join('')}<button data-g="" aria-pressed="${!v.gr}">児童が選ぶ</button></div>${v.gr?`<label class="nt">単元 <select><option value="0">全部</option>${TANGEN[v.gr].map((t,i)=>`<option value="${i+1}"${i+1===v.unit?' selected':''}>${i+1}. ${t} まで</option>`).join('')}</select></label>`:''}<button class="go" id="tgs">この学年にする</button><p class="nt">${v.gr?`${GN[v.gr]}と、それより上の学年では、メダルがそのままもらえます。1つ下がるごとに2割ずつ減ります（いちばん少なくて2割）。同じ字を同じ日にもう一度書くと、1つ下の学年までは6割、2つ下からは0です。3つ以上下の学年は、1つの字につき一度だけです。`:'どの学年で遊んでも、メダルは同じだけもらえます。'}児童の端末は、次にゲームを開いたときに変わります。児童が自分で学年を変えることもできます。</p>${on?TG?'<p>まだ保存していません。</p>':'':`<p class="nt">${r?'先生の受け取り口を新しくすると、ここで変えられます。':'変えるには、先生用コードを入れて「読みこむ」をおします。'}</p>`}`;
 $('tgs').disabled=!on||!TG;for(const b of e.querySelectorAll('[data-g]')){b.disabled=!on;b.onclick=()=>{TG={gr:b.dataset.g,unit:b.dataset.g===c.gr?c.unit:0,free:b.dataset.g?0:1};teaGrade(e,r,call)}}
 const s=e.querySelector('select');if(s){s.disabled=!on;s.onchange=()=>{TG={gr:v.gr,unit:+s.value,free:0};teaGrade(e,r,call)}}
 $('tgs').onclick=()=>{const t=TG;if(!t)return;$('tgs').disabled=true;call({a:'sgr',gr:t.gr,unit:t.unit},()=>{TG=null;return t.gr?`学級の学年を${GN[t.gr]}にしました。`:'学年は、児童が選ぶ形にしました。'})}}
/** 1回遊ぶごとに、漢字ごとの正解・まちがいを記録に足す。バトルの勝ち負けは入れない */
function log(m,g,u,w,l){const k={};for(const[x,ok]of l)(k[x]=k[x]||[0,0])[ok?0:1]++;KR.add(m,GN[g]+(u&&TANGEN[g]?` ${u}. ${TANGEN[g][u-1]} まで`:''),w,k)}
/** 先生用：全ステージのクリア2とボス撃破、全部の動物と飾り。中学の問題はここで読みこむ */
async function fullData(){for(const g of GOK){await loadGr(g);const n=Math.ceil(bank(g).filter(q=>q.u).length/10);for(let i=0;i<n;i++){S.clear[g+'-'+i]=2;S.bk[g+'-'+i]=S.bk[g+'-'+i]||1}}
 S.own=DOUBUTSU.map((_,i)=>i);KAZARI.forEach((_,i)=>{S.item[i]=S.item[i]||1});S.medal=S.used+Math.max(wallet(),9999);save();home()}
KR.init({full:fullData,pre:'kpr-',api:API,page:(window.KP_URL||'').trim()||(/^https?:/.test(location.protocol)?location.href.split(/[?#]/)[0]:''),data:[KEY],used:()=>S.plays>0,conf:applyConf,tea:teaGrade});

// ---- バトル（1人1台） ----
const PC=['#ff4a3d','#2a8cff','#2fae5a','#f0a51e','#b05be0','#11a7a7'],CPU={1:['よわい',17],2:['ふつう',11],3:['つよい',7]};let RM=null,rmT=0;
// バトルに出す学年。はじめの画面の学年と同じなら、単元の区切りもそのまま使う
let BG=null;const bgr=()=>{const g=BG&&BG.of===GR?BG.g:GR;return{gr:g,unit:g===GR?S.unit:0}};
$('bg').innerHTML=GOK.map(g=>`<button data-v="${g}">${GN[g]}</button>`).join('');$('bg').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;BG={g:b.dataset.v,of:GR};loadGr(BG.g).catch(()=>{});bset()};
function bset(){leave();show('bset');for(const c of $('bg').children)c.setAttribute('aria-pressed',c.dataset.v===bgr().gr);const co=S.bm==='co';for(const[g,v]of[['bm',S.bm],['bt',S.bt],['bc',S.bc||'2']])for(const c of $(g).children)c.setAttribute('aria-pressed',c.dataset.v===v);
 const on=!!API,b=S.boss[S.bt];$('bon').hidden=!on;$('boff').hidden=!!on;$('boff').textContent='友達とのバトルは、先生が記録の受け取り口を用意すると遊べます。';
 $('bnote').textContent=`出る漢字：${grText(bgr().gr,bgr().unit)}${bgr().unit?'':'全部'}。友達の部屋に入るときは、部屋を作った人が選んだ学年になるよ。`+(co?'協力は2〜6人。'+(b?`${S.bt}分のベストは${b}体。`:''):'対戦は2人。')+(rate(bgr().gr)<1?`この学年は${rateT(bgr().gr)}になるよ。`:'');$('bmsg').textContent=''}
for(const g of['bm','bt','bc'])$(g).onclick=e=>{const b=e.target.closest('[data-v]');if(b){S[g]=b.dataset.v;save();bset()}};
$('bcpu').onclick=()=>{wake();const lv=S.bc||'2';let c;do c=Math.random()*DOUBUTSU.length|0;while(c===S.char);startB({...bgr(),co:S.bm==='co',min:+S.bt,slot:0,cpu:CPU[lv],p:[{n:0},{n:0,ch:c,eq:{},name:'CPU '+CPU[lv][0]}],at:performance.now()+3200})};
const bmsg=t=>$('bmsg').textContent=t;
// 端末ごとの合いかぎ。名前や番号ではなく、入り直した時に同じ人とわかるようにするだけ
const GID=(()=>{let g='';try{g=localStorage.getItem('kanjipunch_gid')||''}catch{}if(!/^[a-z0-9]{16}$/.test(g)){g=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>(x%36).toString(36)).join('');try{localStorage.setItem('kanjipunch_gid',g)}catch{}}return g})();
const nameOf=o=>o.n?`${o.n}番`:DOUBUTSU[o.ch]?.n||'友達';
async function room(o){bmsg('つないでいます…');$('bmk').disabled=$('bjn').disabled=true;let r;try{r=await api({...o,n:KR.rec()?.b||0,id:GID})}catch{}$('bmk').disabled=$('bjn').disabled=false;if(!r?.ok){bmsg(emsg(r?.err));return}RM={...(r.slot===0?bgr():{}),r:r.r,slot:r.slot,k:r.k,co:!!r.co,min:r.min,off:0,last:null};lobby()}
$('bmk').onclick=()=>{wake();room({a:'mk',co:S.bm==='co',min:+S.bt})};$('bjn').onclick=()=>{wake();const r=$('brm').value.replace(/[^0-9]/g,'');if(r.length!==4)return bmsg('4けたの番号を入れてね。');room({a:'jn',r})};
function leave(){clearTimeout(rmT);RM=null}
// 始まる前、部屋を作った人は ko の欄で「学年×1000＋単元」を知らせる（始まったあとは、相手をたおした時刻）
const mine2=()=>{const p=BT?.p[0];return{d:p?p.dmg:0,ok:p?p.ok:0,ko:p?p.ko||0:RM?.slot===0?(GOK.indexOf(RM.gr)+1)*1000+RM.unit:0,z:BT?.sent?1:0,ch:S.char,eq:S.eq}};
async function poll(){const R=RM;if(!R)return;clearTimeout(rmT);const t0=performance.now();let r;try{r=await api({a:'sy',r:R.r,slot:R.slot,k:R.k,s:mine2()})}catch{}if(RM!==R)return;
 if(r?.ok){const t1=performance.now(),rt=t1-t0;if(!R.rt||rt<R.rt){R.rt=rt;R.off=r.now-(t0+rt/2)}R.last=r;const c=r.p[0]?.ko||0,g=GOK[(c/1000|0)-1];if(R.slot&&!R.gr&&!BT&&g){R.gr=g;R.unit=c%1000;lobT();loadGr(g).then(()=>{if(RM===R)lobT()},()=>{})}R.fail=0;if(BT&&BT.net===R)recv(r);else{drawLobby();if(r.start){startB({gr:R.gr,unit:R.unit,co:R.co,min:R.min,slot:R.slot,net:R,p:r.p,at:r.start-R.off});}}}
 else{R.fail=(R.fail||0)+1;if(r?.err==='room'&&!BT){show('bset');leave();bset();bmsg('部屋がなくなったよ。');return}}
 rmT=setTimeout(poll,Math.max(BT?1700:1500,(performance.now()-t0)*1.5)+Math.random()*400)}
const lobT=()=>{if(RM)$('lt').textContent=`${RM.co?'協力':'対戦'}　${RM.min}分${RM.gr?'　'+grText(RM.gr,RM.unit):''}`};
function lobby(){show('lob');$('lr').textContent=RM.r;lobT();$('lgo').hidden=RM.slot!==0;$('lgo').disabled=true;$('lw').textContent='つないでいます…';$('lps').innerHTML='';poll()}
function drawLobby(){const p=RM.last.p;$('lps').innerHTML=p.map((o,i)=>`<div style="--p:${PC[i]}">${o.ch!=null&&DOUBUTSU[o.ch]?doubutsuE(o.ch,o.eq):'…'}<b>${nameOf(o)}${i===RM.slot?'（自分）':''}</b></div>`).join('');$('lgo').disabled=p.length<2;$('lw').textContent=RM.slot?'部屋を作った人が始めるのを待っているよ。':p.length<2?'この番号を友達に伝えて、入ってもらおう。':'そろったら「はじめる」をおそう。'}
$('lgo').onclick=async()=>{$('lgo').disabled=true;$('lw').textContent='まもなく始まるよ…';let r;try{r=await api({a:'go',r:RM.r,k:RM.k})}catch{}if(!r?.ok){$('lw').textContent=emsg(r?.err);$('lgo').disabled=false}else{clearTimeout(rmT);poll()}};$('lq').onclick=()=>{leave();bset()};
const tp={};const teki=i=>{i%=TEKI.length;if(!tp[i]){const m=new Image;m.src='data:image/svg+xml,'+encodeURIComponent(tekiE(i));tp[i]=m}return tp[i]};
const cbHp=(k,n)=>Math.round((6+k*2)*(.5+n*.5)); // 協力の敵の体力（k体目、n人）
const total=()=>{let d=BT.p.reduce((a,p)=>a+p.seen,0),k=0;for(;d>=cbHp(k,BT.p.length);k++)d-=cbHp(k,BT.p.length);return{k,max:cbHp(k,BT.p.length),hp:cbHp(k,BT.p.length)-d}};
// 部屋の学年。空なら、それぞれの端末の学年と単元で出す
function battleQ(g,u){const A=g?bank(g):null,P=A?A.filter(q=>q.u>0&&(!u||q.u<=u)):pool(),F=A?A.filter(q=>!q.u):filler;let L=[];while(L.length<160)L=L.concat(P.length<10?shuffle([...P,...F]):P.map(q=>[kaku(q)+Math.random()*9,q]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]));wide(g||GR);return L}
const grText=(g,u)=>GN[g]+(u&&TANGEN[g]?`「${TANGEN[g][u-1]}」まで`:'');
function startB(o){
 S.plays++;save();ALOG.log('kanji-punch',(o.cpu?'CPUと':'友だちと')+(o.co?'協力':'対戦'),(GN[o.gr||GR]||'')+(o.unit?` 単元${o.unit}まで`:'')+` ${o.min}分`);TEKI.forEach((_,i)=>teki(i));const ord=[o.slot,...o.p.map((_,i)=>i).filter(i=>i!==o.slot)];
 BT={gr:o.gr||'',unit:o.unit||0,rdy:false,co:o.co,min:o.min,time:o.min*60,at:o.at,net:o.net||null,cpu:o.cpu||null,on:false,over:false,kill:0,fxs:[],in:0,hit:0,p:ord.map((i,j)=>({i:j,s:i,col:PC[i],n:o.p[i].n,name:o.p[i].name||(j?nameOf(o.p[i]):'自分'),c:j?(o.p[i].ch??1):S.char,eq:j?(o.p[i].eq||{}):S.eq,dmg:0,seen:0,ok:0,run:0,ko:0,t:0,a:null,hurt:0,log:[],q:null,k:0,ink:[],now:null,bad:[],pen:false,st:'wait'}))};
 if(BT.gr){const b=BT;loadGr(b.gr).then(()=>b.rdy=true,()=>{})}
 BT.max=BT.co?0:o.min*6+2;for(const p of BT.p)for(const k of['n','p'])animal(p.c,k,p.eq);if(BT.cpu)BT.cn=BT.cpu[1];
 $('bh').className=BT.co?'co':'';$('bh').innerHTML=`<button id="bq">やめる</button>`+(BT.co?`<div class="hp" style="--p:#e8344a"><i id="h0"></i><span id="hn"></span></div><div id="btm" class="t"></div><div id="bk" class="t"></div>`:`<div class="hp" style="--p:${BT.p[0].col}"><i id="h0"></i><span id="x0"></span></div><div id="btm" class="t"></div><div class="hp b" style="--p:${BT.p[1].col}"><i id="h1"></i><span id="x1"></span></div>`);
 $('bq').onclick=()=>endB(true);shards=[];coins=[];Course.world(BT.co?0:3);Course.want=BT.co?1:.25;show('battle');padB(BT.p[0]);hud();popB('よーい…','#fff',9)}
function layoutB(){const W=innerWidth,H=innerHeight,port=H>W,qh=port&&W<520?70:78,s=BT.s=Math.floor(port?Math.min(W-34,H*(W<520?.42:.46),620):Math.min(H-qh-52-56,W*.46,640)),w=s+10,th=qh+6+w+6+48,e=$('bp0');
 e.style.cssText=`--p:${BT.p[0].col};top:${port?H-th-8:Math.max(56,(H-th)/2+22)}px;${port?`left:${(W-w)/2}px`:'right:12px'};width:${w}px;grid-template:${qh}px auto 48px/1fr`;
 A=port?{x:0,y:54,w:W,h:H-th-16-54,cx:W/2}:{x:0,y:54,w:W-w-24,h:H-54-10,cx:(W-w-24)/2};A.hy=A.y+A.h*(port?.4:.42);A.b=A.y+A.h*(port?1:.94);$('bpop').style.cssText+=`;left:${A.x}px;right:auto;width:${A.w}px;top:${A.y+A.h*.06}px`;Course.size(A.cx,A.hy);const p=BT.p[0];if(p.pd){p.pd.style.width=p.pd.style.height=w+'px';cvB(p)}}
function cvB(p){const r=devicePixelRatio||1,s=BT.s;p.cv.width=p.cv.height=s*r;p.x=p.cv.getContext('2d');p.x.scale(r*s,r*s);p.x.lineCap=p.x.lineJoin='round';p.x.lineWidth=.033;ptB(p)}
const ptB=p=>{const x=p.x,ln=(l,c)=>{x.strokeStyle=c;x.beginPath();x.moveTo(...l[0]);for(const q of l)x.lineTo(...q);x.stroke()};x.clearRect(0,0,1,1);p.ink.forEach((l,i)=>ln(l,p.bad.includes(i)?'#ff2a2a':'#17131f'));if(p.now)ln(p.now.q,'#17131f')};
function padB(p){const e=$('bp0');e.innerHTML='<div class="bd"></div><div class="pd"><canvas></canvas></div><div class="tl"><button>1画もどす</button><button>全部消す</button><button>パス</button><button class="go">できた</button></div>';p.e=e;p.pd=e.querySelector('.pd');p.cv=e.querySelector('canvas');layoutB();
 const at=v=>{const b=p.cv.getBoundingClientRect();return[(v.clientX-b.left)/b.width,(v.clientY-b.top)/b.height]};
 p.cv.onpointerdown=v=>{if(p.st!=='write'||v.button)return;v.preventDefault();if(v.pointerType==='pen'){if(!p.pen){p.pen=true;p.now=null}}else if(p.pen)return;if(p.now)return;try{p.cv.setPointerCapture(v.pointerId)}catch{}p.bad=[];p.now={id:v.pointerId,q:[at(v)]};ptB(p)};
 p.cv.onpointermove=v=>{if(!p.now||v.pointerId!==p.now.id)return;const l=v.getCoalescedEvents?.()||[];for(const w of l.length?l:[v])p.now.q.push(at(w));ptB(p)};
 p.cv.onpointerup=p.cv.onpointercancel=v=>{if(!p.now||v.pointerId!==p.now.id)return;const l=p.now.q;p.now=null;let d=0;for(let i=1;i<l.length;i++)d+=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);if(d>.015&&v.type!=='pointercancel')p.ink.push(l);ptB(p)};
 [()=>p.ink.pop(),()=>p.ink=[],()=>{stat(p.q.k,0);showB(p,false)},()=>okB(p)].forEach((f,i)=>{e.querySelectorAll('.tl button')[i].onclick=()=>{if(p.st!=='write'||p.now)return;p.bad=[];f();ptB(p)}})}
function askB(p){p.q=p.L?.[0]||null;p.q=BT.L[p.k++%BT.L.length];p.m=0;p.ink=[];p.bad=[];p.st='write';p.e.querySelector('.sh')?.remove();p.e.querySelector('.bd').innerHTML=`<div>${ruby(p.q.s).replace(/【.+?】/,`<span class="w"><span class="y">${p.q.y}</span><span class="k">${p.q.w.replace(p.q.k,'<i class="bx"></i>')}</span></span>`)}</div>`;ptB(p)}
function okB(p){if(!p.ink.length)return;const r=Yomi.read(p.ink,p.q.k);if(!r.ok){if(!p.m)stat(p.q.k,0);p.m++;p.run=0;const d=r.count-r.need;p.bad=r.got===p.q.k&&d>=0?r.off:[];tag(p,r.got&&r.got!==p.q.k&&!(d&&r.score<.24)?`「${r.got}」？ ちがう字だよ`:d&&r.score<.24?`おしい！ 画が${Math.abs(d)}つ${d<0?'足りない':'多い'}`:r.got?'おしい！ 赤い線を見よう':'？？？ ていねいに書こう','#ffb02e');snd.ng();return}
 p.ok++;p.run++;if(!p.m)stat(p.q.k,1);const d=p.run>2?2:1;p.dmg+=d;p.a={t:0,n:d};if(!BT.co&&p.dmg>=BT.max&&!p.ko)p.ko=Math.max(1,Math.round((BT.min*60-BT.time)*1000));showB(p,true)}
function showB(p,ok){p.st='show';p.t=ok?1.6:2.8;if(!ok)p.run=0;p.log.push({q:p.q,ok,m:p.m});const s=document.createElement('div');s.className='sh';s.innerHTML=`<h4>${ok?(p.run>2?`${p.run}連続！ 2倍パンチ`:'正解！'):'答え'}</h4><div>${p.q.y}</div><div class="big">${p.q.w.replace(p.q.k,`<b>${p.q.k}</b>`)}</div><div>${ruby(p.q.m)}</div>`;p.pd.append(s)}
const tag=(p,t,c)=>BT.fxs.push({t:0,s:t,c,x:A.cx,y:A.y+A.h*.3,w:A.w*.94,z:Math.min(30,A.w*.06)});
const popB=(t,c,d)=>{const e=$('bpop');e.textContent=t;e.style.color=c;e.style.fontSize=Math.min(A.w*.15,A.h*.22,A.w*.86/t.length)+'px';BT.pt=d};
function hud(){const b=BT,t=Math.max(0,Math.ceil(b.time));$('btm').textContent=`${t/60|0}:${String(t%60).padStart(2,'0')}`;if(b.co){const o=total();$('h0').style.cssText=`left:0;right:auto;width:${o.hp/o.max*100}%`;$('hn').textContent=TEKI[o.k%TEKI.length].n;$('bk').textContent=`${o.k}体`}else for(const i of[0,1]){const h=Math.max(0,b.max-b.p[1-i].seen);$('h'+i).style.width=h/b.max*100+'%';$('x'+i).textContent=b.p[i].name+(b.p[i].lost?'　つながらない':'')}}
// 友達のようすが届いた時：増えた分だけパンチさせる
function recv(r){for(const p of BT.p){if(!p.i)continue;const o=r.p[p.s];if(!o)continue;p.ok=o.ok||0;p.z=o.z;p.ko=(o.d||0)>=BT.max?o.ko||0:0;p.lost=o.t&&r.now-o.t>12000;if((o.d||0)>p.dmg){p.dmg=o.d;if(!p.a)p.a={t:0,n:p.dmg-p.seen}}}}
function tickB(dt){const b=BT;b.fpt=(b.fpt||0)+dt;if(b.pt>0&&(b.pt-=dt)<=0)$('bpop').textContent='';const now=performance.now(),el=(now-b.at)/1000;
 if(b.over){if((b.ot-=dt)<=0){if(b.net&&!b.p.slice(1).every(p=>p.z||p.lost)&&b.ot>-7)return;endB()}return}
 if(el<0){const n=Math.ceil(-el);if(n<=3&&n!==b.cd){b.cd=n;popB(String(n),'#ffe14a',1.1);beep(440,440,.12)}return}
 if(!b.on){const w=b.gr&&!b.rdy;if(w&&el<8){$('bpop').textContent='読みこみ中…';return}b.on=true;const L=battleQ(w?'':b.gr,b.unit);b.L=L;popB('スタート！','#ffe14a',.8);snd.lv();askB(b.p[0])}
 b.time=b.min*60-el;hud();const m=b.p[0];if(b.cpu){b.cn-=dt;if(b.cn<=0){const p=b.p[1];b.cn=b.cpu[1]*(.7+Math.random()*.6);if(Math.random()<.14)p.run=0;else{p.run++;p.ok++;p.dmg+=p.run>2?2:1;if(!p.a)p.a={t:0,n:p.dmg-p.seen};if(!b.co&&p.dmg>=b.max&&!p.ko)p.ko=Math.round(el*1000)}}}
 for(const p of b.p)if(p.i&&!p.a&&p.seen<p.dmg)p.a={t:0,n:p.dmg-p.seen};
 if(b.time<=0)return stopB('時間終了！');if(m.st==='show'&&(m.t-=dt)<=0)askB(m)}
function stopB(t){const b=BT;b.over=true;b.sent=true;b.ot=2.2;popB(t,'#fff',9);snd.end();const p=b.p[0];p.st='end';p.now=null;if(b.net){clearTimeout(rmT);poll()}}
function landB(p){const b=BT,k0=b.co?total().k:0;p.seen+=p.a.n;snd.punch();Course.shake=.7;b.hit=.25;if(b.over)return;
 if(b.co){const o=total();if(o.k>k0){const w=b.box;if(w)shatter(mkc(420,420,c=>c.drawImage(teki(k0),0,0,420,420)),{x:w.x,y:w.y,s:w.s/420});b.kill=o.k;b.in=1.1;Course.fl('#fff',.7);Course.warp=1;rain(14);popB(`${o.k}体 たおした！`,'#ffe14a',1);const n=o.k%5;setTimeout(()=>{if(BT===b&&!b.over)Course.world(n)},450)}}
 else{const o=b.p[1-p.i];o.hurt=.5;if(p.seen>=b.max){hud();stopB('K.O.！')}}hud()}
function foreB(c,dt){const b=BT,port=innerHeight>innerWidth,sz=Math.min(A.h*(port?.55:.36),A.w*(b.co?.24:.3)),by=A.b-6,n=b.p.length;bgm(dt);if(b.in>0)b.in-=dt;if(b.hit>0)b.hit-=dt;
 if(b.co){const o=total(),e=b.in>0?Math.max(0,1-b.in/1.1):1,s=Math.min(A.h*(port?1:.72),A.w*.62)*(.25+.75*e)*(1+Math.sin(clk*2)*.02),k=b.hit>0&&!Course.calm?Math.sin(clk*90)*8:0,im=teki(o.k),y0=A.b-(port?0:A.h*.1);b.box={x:A.cx+k,y:y0-s*.47,s};if(e>0&&im.complete){c.fillStyle='#0005';c.beginPath();c.ellipse(A.cx,y0-4,s*.36,s*.05,0,0,TAU);c.fill();c.globalAlpha=Math.min(1,e*2);c.drawImage(im,A.cx-s/2+k,y0-s*.97+Math.sin(clk*2.4)*4,s,s);if(b.hit>.12){c.globalCompositeOperation='lighter';c.globalAlpha=.45;c.drawImage(im,A.cx-s/2+k,y0-s*.97,s,s);c.globalCompositeOperation='source-over'}c.globalAlpha=1}}
 for(const p of[...b.p].reverse()){const right=p.i%2,f=right?-1:1,row=p.i>>1,z=b.co?sz*(1-row*.16):sz,off=b.co?A.w*(.4-row*.13):A.w*.24,hx=A.cx-f*off,y1=by-(b.co?row*A.h*.07:0),tx=b.co?A.cx-f*A.w*.15:A.cx+f*A.w*.24-f*z*.62;let x=hx,y=y1,rot=Math.sin(clk*8+p.i)*.05,im='n',bob=Math.abs(Math.sin(clk*8+p.i*1.5))*z*.05;const up=b.co?A.h*.16:0;
  if(p.a){const t=p.a.t+=dt;if(t<.18){const e=t/.18;x=hx+(tx-hx)*e;y=y1-Math.sin(e*Math.PI)*z*.35-e*up;im='p'}else if(t<.36){x=tx;y=y1-up;im='p';if(!p.a.d){p.a.d=1;landB(p)}star(c,x+f*z*.42,y-z*.55,z*.7,DOUBUTSU[p.c].b,1-(t-.18)/.18)}else{const e=Math.min(1,(t-.36)/.3);x=tx+(hx-tx)*e;y=y1-up*(1-e)-Math.sin(e*Math.PI)*z*.2;if(e>=1)p.a=null}bob=0}
  else if(p.hurt>0){p.hurt-=dt;const e=Math.sin(Math.max(0,p.hurt)/.5*Math.PI);x-=f*e*z*.35;rot=-f*e*.7}
  if(!b.co&&b.over&&b.p[1-p.i].seen>=b.max){rot=-f*1.4;bob=-z*.12}if(Course.calm)rot=bob=0;c.fillStyle='#0004';c.beginPath();c.ellipse(x,y1-2,z*.3,z*.05,0,0,TAU);c.fill();c.strokeStyle=p.col;c.lineWidth=4;c.stroke();
  const m=animal(p.c,im,p.eq);if(m.complete&&m.naturalWidth){c.save();c.globalAlpha=p.lost?.45:1;c.translate(x,y-bob-z*.45);c.scale(f,1);c.rotate(rot*f);c.drawImage(m,-z*.4,-z*.55,z*.8,z);c.restore()}
  if(b.co){c.font=`700 ${Math.max(12,z*.11)}px "Hiragino Sans","Noto Sans JP",sans-serif`;c.textAlign='center';c.lineWidth=5;c.strokeStyle='#17131f';c.lineJoin='round';const s=`${p.name} ${p.ok}問`;c.strokeText(s,hx,y1+z*.09);c.fillStyle='#fff';c.fillText(s,hx,y1+z*.09)}}
 drawShards(c,dt);drawBossTop(c,dt);for(const o of b.fxs){o.t+=dt;if(o.t>1.6)continue;c.globalAlpha=Math.min(1,(1.6-o.t)*2);c.font=`900 ${o.z}px "Hiragino Sans","Noto Sans JP",sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=8;c.strokeStyle='#17131f';c.strokeText(o.s,o.x,o.y-o.t*16,o.w);c.fillStyle=o.c;c.fillText(o.s,o.x,o.y-o.t*16,o.w);c.globalAlpha=1}b.fxs=b.fxs.filter(o=>o.t<1.6)}
function endB(quit){const b=BT,m=b.p[0],cpu=!!b.cpu;for(const p of b.p)p.seen=p.dmg;const o=b.co?total():null;leave();BT=null;wide(GR);coins=[];let g=0;if(!quit&&!cpu&&m.ok>=3){if(S.bday.d!==today())S.bday={d:today(),n:0};if(S.bday.n<3){S.bday.n++;g=pay(5,b.gr||GR);S.medal+=g}}
 let t,s='';if(b.co){const v=S.boss[b.min]||0;t=quit?'ここまで！':`${o.k}体 たおした！`;if(!quit&&!cpu){s=o.k>v?'<b>ベスト更新！</b>　':v?`${b.min}分のベスト ${v}体　`:'';S.boss[b.min]=Math.max(v,o.k)}}
 else{const y=b.p[1],kx=m.dmg>=b.max?m.ko||1e9:Infinity,ky=y.dmg>=b.max?y.ko||1e9:Infinity,w=kx!==ky?(kx<ky?1:-1):Math.sign(m.dmg-y.dmg);t=quit?'ここまで！':w>0?'勝った！':w<0?'負けた…':'引き分け！'}
 save();log(b.co?'o':'v',b.gr||GR,b.gr?b.unit:S.unit,0,m.log.map(l=>[l.q.k,l.ok&&!l.m]));show('end');Course.want=1;$('ttl').textContent=t;$('sum').innerHTML=`${s}自分 ${m.ok}問 正解${g?`　<i class="md"></i>+${g}`:''}`;$('got').innerHTML=b.p.map(p=>`<div style="border-color:${p.col}">${doubutsuE(p.c,p.eq)}${p.name}　${p.ok}問</div>`).join('');
 const B=[['もう一度',bset],['はじめの画面へ',home]];$('eb').replaceChildren(...B.map(([n,f],i)=>{const e=document.createElement('button');e.textContent=n;e.onclick=f;if(!i)e.className='go';return e}));
 $('list').innerHTML=m.log.filter(l=>!l.ok||l.m).map(l=>`<li>${l.q.y}<strong>${l.q.w.replace(l.q.k,`<i>${l.q.k}</i>`)}</strong><span class="ng">${l.ok?`まちがい ${l.m}回`:'パス'}</span></li>`).join('')}

Course.init($('cv'));const boot=()=>{home();requestAnimationFrame(loop)};setGr(S.gr).then(boot,()=>setGr('5').then(boot));
document.fonts?.load('600 40px "Klee KP"','漢').catch(()=>{});document.fonts?.load('40px "Dela KP"','漢').catch(()=>{});
}
