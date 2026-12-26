// ガチャの飾り。{n:名前, s:つける場所, d:絵, g:グローブの色}。最後の1つはコンプリートのごほうび
const KZ_S='stroke="#1b1714" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const kzP=(d,f,s=KZ_S)=>`<path d="${d}" fill="${f}" ${s}/>`,kzE=(x,y,a,b,f,s=KZ_S)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${s}/>`;
const kzStar=(x,y,r)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return d+'z'};
const KAZARI=[
{n:'赤いリボン',s:'head',d:kzP('M84 12L64 0Q60 12 64 24zM84 12L104 0Q108 12 104 24z','#ff4f6d')+kzE(84,12,6,7,'#ff8fa3')},
{n:'麦わらぼうし',s:'head',d:kzP('M34 14Q34 -16 60 -16T86 14z','#f2cf72')+kzP('M33 6Q60 14 87 6V14H33z','#e8344a')+kzE(60,15,48,8,'#f2cf72')},
{n:'シルクハット',s:'head',t:1,d:kzP('M40 12V-28H80V12z','#2b2740')+kzP('M40 0H80V10H40z','#e8344a')+kzE(60,12,34,6,'#2b2740')},
{n:'コックぼう',s:'head',t:1,d:kzP('M40 14V-4Q22 -8 30 -22Q38 -32 48 -26Q60 -40 72 -26Q84 -32 90 -20Q96 -6 80 -4V14z','#fff')+kzP('M40 4H80V14H40z','#eef2f8')},
{n:'はちまき',s:'head',d:kzP('M94 26L112 14L114 24L98 34zM94 30L112 32L108 42L95 36z','#fff')+kzP('M24 27Q60 10 96 27L97 36Q60 20 23 36z','#fff')+kzE(62,23,6,6,'#e8344a','')},
{n:'パーティーぼう',s:'head',t:1,d:kzP('M40 14L60 -30 80 14Q60 20 40 14z','#3fb6ff')+kzP('M51 -10L69 -10 73 -1 47 -1zM43 7L77 7 80 14Q60 20 40 14z','#ffe14a','')+kzE(60,-29,7,6,'#ff5da2')},
{n:'ヘルメット',s:'head',d:kzP('M23 26Q22 -12 60 -12T97 26z','#ffc21a')+kzP('M54 -12H66V26H54z','#fff')+kzP('M18 24H102V31H18z','#f2a900')},
{n:'花かざり',s:'head',d:[[34,18,'#ff7fb0'],[50,8,'#fff'],[67,6,'#ffcf3c'],[84,12,'#8fb8ff'],[95,24,'#ff7fb0']].map(([x,y,f])=>[0,1,2,3,4].map(i=>kzE((x+6*Math.cos(i*1.257)).toFixed(1),(y+6*Math.sin(i*1.257)).toFixed(1),4.6,4.6,f,'stroke="#1b1714" stroke-width="1.4"')).join('')+kzE(x,y,3.6,3.6,'#ffb02e','')).join('')},
{n:'まほうのぼうし',s:'head',t:1,d:kzP('M36 14Q48 -10 62 -32Q74 -34 82 -22Q74 -22 76 -12L86 14z','#6a3fc4')+kzP(kzStar(62,-4,8),'#ffe14a','')+kzE(60,15,44,8,'#7d52d6')},
{n:'ヘッドホン',s:'head',d:kzP('M23 44Q16 0 60 0T97 44','none','stroke="#1b1714" stroke-width="11" stroke-linecap="round"')+kzP('M23 44Q16 0 60 0T97 44','none','stroke="#3a3f55" stroke-width="6" stroke-linecap="round"')+kzE(23,46,9,14,'#ff5a3c')+kzE(97,46,9,14,'#ff5a3c')},
{n:'まるめがね',s:'face',d:kzE(47,42,12,12,'#ffffff55')+kzE(77,42,12,12,'#ffffff55')+kzP('M59 41q3 -4 6 0','none')},
{n:'サングラス',s:'face',d:kzP('M32 34H92V42Q92 54 78 54Q66 54 64 43H60Q58 54 46 54Q32 54 32 42z','#17131f')+kzP('M38 38L46 38 40 48z','#fff6','')+kzP('M70 38L78 38 72 48z','#fff6','')},
{n:'星のめがね',s:'face',d:kzP(kzStar(47,42,17),'#ff5da2bb')+kzP(kzStar(77,42,17),'#ff5da2bb')+kzP('M60 40H64','none')},
{n:'りっぱなひげ',s:'face',d:kzP('M63 62Q54 54 44 62Q36 68 30 60Q32 76 46 74Q58 74 63 66Q68 74 80 74Q94 76 96 60Q90 68 82 62Q72 54 63 62z','#4a2d1c')},
{n:'かいぞくの眼帯',s:'face',d:kzP('M26 26L98 50','none','stroke="#17131f" stroke-width="4"')+kzP('M66 34Q78 30 89 38Q88 54 77 54Q66 50 66 34z','#17131f')},
{n:'赤いマフラー',s:'neck',d:kzP('M78 80L90 108 78 112 70 84z','#d92c3c')+kzP('M34 74Q60 90 86 74L88 84Q60 100 32 84z','#ff4a4a')},
{n:'ちょうネクタイ',s:'neck',d:kzP('M61 83L42 74V94zM61 83L80 74V94z','#3569e0')+kzE(61,83,5,5,'#7ea6ff')},
{n:'きらきらメダル',s:'neck',d:kzP('M44 76L61 98 78 76','none','stroke="#e8344a" stroke-width="6"')+kzE(61,102,11,11,'#ffd23c')+kzP(kzStar(61,102,7),'#fff','')},
{n:'すずの首わ',s:'neck',d:kzP('M35 76Q60 90 85 76L86 82Q60 97 34 82z','#e8344a')+kzE(61,94,8,8,'#ffd23c')+kzP('M55 94H67M61 96V101','none')},
{n:'青いグローブ',s:'hand',g:'#2f7bff'},{n:'みどりのグローブ',s:'hand',g:'#23a455'},{n:'むらさきのグローブ',s:'hand',g:'#9b4dff'},
{n:'ヒーローのマント',s:'back',d:kzP('M36 78Q12 100 8 122Q34 116 60 122Q86 116 112 122Q108 100 84 78z','#e8344a')},
{n:'天使のはね',s:'back',d:kzP('M40 88Q8 56 2 78Q-2 92 12 96Q4 106 20 108Q30 112 42 102z','#fff')+kzP('M80 88Q112 56 118 78Q122 92 108 96Q116 106 100 108Q90 112 78 102z','#fff')},
{n:'伝説のおうかん',s:'head',t:1,sp:1,d:kzP('M34 14L28 -18 45 -4 60 -28 75 -4 92 -18 86 14Q60 20 34 14z','#ffd23c')+kzE(60,8,5,5,'#ff3b30')+kzE(43,7,3.6,3.6,'#3fb6ff')+kzE(77,7,3.6,3.6,'#3fb6ff')+kzE(28,-20,4,4,'#fff')+kzE(60,-30,4.5,4.5,'#fff')+kzE(92,-20,4,4,'#fff'),a:Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30} 60 52)" d="M52 52L60 -34 68 52z" fill="${i%2?'#ffe14a':'#ffb02e'}" opacity=".55"/>`).join('')}];
const kzOf=(eq,s)=>eq&&eq[s]!=null?KAZARI[eq[s]]:null;
// 飾りだけの絵（コレクション用）
const kazariE=i=>{const k=KAZARI[i];return k.g?`<svg viewBox="0 0 60 60"><g transform="translate(30 32) scale(1.45)"><rect x="-13" y="6" width="9" height="13" rx="3" fill="#fff" ${KZ_S} transform="rotate(40 -8 12)"/><path d="M-9 -10Q8 -18 16 -4Q18 14 2 15Q-14 14 -12 0z" fill="${k.g}" ${KZ_S}/></g></svg>`:`<svg viewBox="${{head:'8 -42 104 92',face:'22 10 82 70',neck:'20 62 80 56',back:'-8 46 136 86'}[k.s]}">${k.d}</svg>`};
// 大きな敵（協力プレイ）
const TEKI=[{n:'モジャオニ',c:'#6b3fb0',d:'#8f63d6',h:2,e:2},{n:'イシゴロン',c:'#5f6b7a',d:'#8896a8',h:0,e:1,r:1},{n:'モエドラ',c:'#d8391f',d:'#ff8a3c',h:3,e:2,s:1},{n:'オバケイカ',c:'#0f7f8c',d:'#45c2c9',h:0,e:2,t:1},{n:'ヤミダイオウ',c:'#231a3a',d:'#5a3f96',h:4,e:3,s:1}];
function tekiE(i,o={}){const m={...TEKI[i%TEKI.length],...(o.c?{c:o.c,d:o.d}:{})},ey=o.ang?'#ff3b30':'#17131f',W='stroke="#17131f" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"',P=(d,f)=>`<path d="${d}" fill="${f}" ${W}/>`,C=(x,y,r,f,w=W)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${w}/>`;
 const horn=[[],[],[[86,-1],[234,1]],[[70,-1],[160,0],[250,1]],[[60,-1],[120,-.4],[200,.4],[260,1]]][m.h]||[],ex={1:[[160,140,40]],2:[[112,140,28],[208,140,28]],3:[[96,150,24],[224,150,24],[160,104,28]]}[m.e];
 const vein=o.ang?'<path d="M226 64l22 10M240 52l-4 28M252 82l-18 6" stroke="#ff3b30" stroke-width="9" stroke-linecap="round" fill="none"/>':'';return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 320 320">${m.s?P('M40 200L6 150 44 156 20 100 70 126zM280 200L314 150 276 156 300 100 250 126z',m.d):''}${horn.map(([x,s])=>P(`M${x-24} 74Q${x+s*18} 40 ${x+s*34} 2Q${x+s*44+16} 50 ${x+26} 78z`,'#fff3d6')).join('')}${m.t?[60,105,215,260].map((x,j)=>P(`M${x-18} 230Q${x-30+j*4} 290 ${x-10} 312Q${x+14} 316 ${x+10} 290Q${x+4} 262 ${x+22} 232z`,m.d)).join(''):P('M78 270v34h54v-34zM188 270v34h54v-34z',m.c)}${P('M36 190Q-6 190 6 236Q14 262 50 246zM284 190Q326 190 314 236Q306 262 270 246z',m.c)}${m.r?P('M60 90L110 44 200 38 266 88 292 180 268 262 180 288 84 276 34 200z',m.c)+P('M120 60L104 96 134 112M250 200L226 224 240 250','none'):P('M160 40Q290 40 288 176T160 290T32 176T160 40z',m.c)}<ellipse cx="160" cy="228" rx="78" ry="44" fill="${m.d}"/>${ex.map(([x,y,r])=>C(x,y,r,'#fff')+C(x+r*.12,y+r*.2,r*.42,ey,'')).join('')}${m.e===1?P('M108 100L212 100 200 118H120z','#3f4854'):P('M74 104L140 126M246 104L180 126','none')}${P('M92 204Q160 184 228 204Q218 262 160 262T92 204z','#7a0f1c')}<path d="M100 203l12 20 14-24 14 22 20-24 20 24 14-22 14 24 12-20Q160 184 100 203z" fill="#fff"/>${vein}</svg>`}
