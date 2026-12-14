
'use strict';
/* ================= ЯДРО ================= */
const W=384,H=256,SW=448;
const PAL=['#081812','#2c6444','#8fb82a','#c8f078','#ff3b2f'];
const PRGB=PAL.map(h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)));
const $=id=>document.getElementById(id);
const cv=$('c'),ctx=cv.getContext('2d');
ctx.imageSmoothingEnabled=false;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1));
const G={n:0}; /* поколение сценария: старые цепочки async умирают при перезапуске */
function gp(ex){const g=G.n;return new Promise(res=>ex(v=>{if(g===G.n)res(v)}))}
const wait=ms=>gp(r=>setTimeout(()=>r(),ms));
function until(fn){const g=G.n;return new Promise(r=>{const i=setInterval(()=>{if(g!==G.n){clearInterval(i);return}let ok=false;try{ok=fn()}catch(e){}if(ok){clearInterval(i);r()}},50)})}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash2(x,y){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
let LANG='ru';const T=(a,b)=>LANG==='ru'?a:(b===undefined?a:b);
const CFG={lang:'ru',vol:.7,mus:.6,fkey:'',fvoice:'',fmodel:'s1',ch1done:false};
try{Object.assign(CFG,JSON.parse(localStorage.getItem('kronus_cfg')||'{}'));LANG=CFG.lang}catch(e){}
function saveCfg(){try{localStorage.setItem('kronus_cfg',JSON.stringify(CFG))}catch(e){}}
class Grid{
 constructor(w,h){this.w=w;this.h=h;this.d=new Uint8Array(w*h).fill(255)}
 set(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<this.w&&y<this.h)this.d[y*this.w+x]=c}
 get(x,y){return(x>=0&&y>=0&&x<this.w&&y<this.h)?this.d[y*this.w+x]:255}
 rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c)}
 dith(x,y,w,h,c,ph=0){for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(((i+j+ph)&1)===0)this.set(x+i,y+j,c)}
 line(x0,y0,x1,y1,c){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;for(;;){this.set(x0,y0,c);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}
 ell(cx,cy,rx,ry,c){for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const a=(x+.5-cx)/rx,b=(y+.5-cy)/ry;if(a*a+b*b<=1)this.set(x,y,c)}}
 ring(cx,cy,rx,ry,c){for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry+1);y++)for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx+1);x++){const a=((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2;if(a<=1.05&&a>.42)this.set(x,y,c)}}
 ball(cx,cy,rx,ry,b){for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const nx=(x+.5-cx)/rx,ny=(y+.5-cy)/ry;if(nx*nx+ny*ny<=1){const t=nx*.45+ny*.75,ch=(x+y)&1;let c=b;if(t>.55)c=b-1;else if(t>.25&&ch)c=b-1;else if(t<-.55)c=b+1;else if(t<-.3&&ch)c=b+1;this.set(x,y,clamp(c,0,3))}}}
 sbox(x,y,w,h,b){for(let j=0;j<h;j++)for(let i=0;i<w;i++){let c=b;const ch=(i+j)&1;if(j===0||i===0)c=b+1;else if(j===h-1||i===w-1)c=b-1;else if(i>w*.7&&ch)c=b-1;else if(j>h*.75&&ch)c=b-1;this.set(x+i,y+j,clamp(c,0,3))}}
 tline(x0,y0,x1,y1,r,b){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)this.ball(lerp(x0,x1,i/n),lerp(y0,y1,i/n),r,r,b)}
 outline(c){const o=this.d.slice();for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){if(this.d[y*this.w+x]!==255)continue;if(this.get(x-1,y)!==255||this.get(x+1,y)!==255||this.get(x,y-1)!==255||this.get(x,y+1)!==255)o[y*this.w+x]=c}this.d=o;return this}
 stamp(g,x,y){for(let j=0;j<g.h;j++)for(let i=0;i<g.w;i++){const v=g.d[j*g.w+i];if(v!==255)this.set(x+i,y+j,v)}}
 toCanvas(){const c=document.createElement('canvas');c.width=this.w;c.height=this.h;const x=c.getContext('2d');const im=x.createImageData(this.w,this.h);for(let i=0;i<this.d.length;i++){const v=this.d[i];if(v!==255){const p=PRGB[v];im.data[i*4]=p[0];im.data[i*4+1]=p[1];im.data[i*4+2]=p[2];im.data[i*4+3]=255}}x.putImageData(im,0,0);return c}
}
function R(x,y,w,h,c){ctx.fillStyle=PAL[c];ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function P(x,y,c){ctx.fillStyle=PAL[c];ctx.fillRect(Math.round(x),Math.round(y),1,1)}
function DITH(x,y,w,h,c,ph=0){ctx.fillStyle=PAL[c];x=Math.round(x);y=Math.round(y);for(let j=0;j<h;j++)for(let i=((j+ph)&1);i<w;i+=2)ctx.fillRect(x+i,y+j,1,1)}
function panel(x,y,w,h,o={}){const bg=o.bg===undefined?0:o.bg,bd=o.bd===undefined?2:o.bd;R(x,y,w,h,0);R(x+1,y+1,w-2,h-2,bg);R(x+1,y+1,w-2,1,bd);R(x+1,y+h-2,w-2,1,bd);R(x+1,y+1,1,h-2,bd);R(x+w-2,y+1,1,h-2,bd);R(x+3,y+3,w-6,1,1);R(x+3,y+h-4,w-6,1,1);R(x+3,y+3,1,h-6,1);R(x+w-4,y+3,1,h-6,1);
 if(!o.nr){[[x+2,y+2],[x+w-4,y+2],[x+2,y+h-4],[x+w-4,y+h-4]].forEach(p=>{R(p[0],p[1],2,2,3);P(p[0]+1,p[1]+1,1)})}
 if(o.wire){for(let i=8;i<w-8;i+=3)P(x+i,y+1,3)}}
/* пиксельный шрифт 5x7 */
const FD=`A .###. #...# #...# ##### #...# #...# #...#
B ####. #...# #...# ####. #...# #...# ####.
C .###. #...# #.... #.... #.... #...# .###.
D ####. #...# #...# #...# #...# #...# ####.
E ##### #.... #.... ####. #.... #.... #####
F ##### #.... #.... ####. #.... #.... #....
G .###. #...# #.... #.### #...# #...# .####
H #...# #...# #...# ##### #...# #...# #...#
I .###. ..#.. ..#.. ..#.. ..#.. ..#.. .###.
J ..### ...#. ...#. ...#. ...#. #..#. .##..
K #...# #..#. #.#.. ##... #.#.. #..#. #...#
L #.... #.... #.... #.... #.... #.... #####
M #...# ##.## #.#.# #.#.# #...# #...# #...#
N #...# ##..# #.#.# #..## #...# #...# #...#
O .###. #...# #...# #...# #...# #...# .###.
P ####. #...# #...# ####. #.... #.... #....
Q .###. #...# #...# #...# #.#.# #..#. .##.#
R ####. #...# #...# ####. #.#.. #..#. #...#
S .#### #.... #.... .###. ....# ....# ####.
T ##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..
U #...# #...# #...# #...# #...# #...# .###.
V #...# #...# #...# #...# #...# .#.#. ..#..
W #...# #...# #...# #.#.# #.#.# ##.## #...#
X #...# #...# .#.#. ..#.. .#.#. #...# #...#
Y #...# #...# .#.#. ..#.. ..#.. ..#.. ..#..
Z ##### ....# ...#. ..#.. .#... #.... #####
Б ##### #.... #.... ####. #...# #...# ####.
Г ##### #.... #.... #.... #.... #.... #....
Д ..##. .#.#. .#.#. .#.#. .#.#. ##### #...#
Ж #.#.# #.#.# .###. ..#.. .###. #.#.# #.#.#
З .###. #...# ....# ..##. ....# #...# .###.
И #...# #...# #..## #.#.# ##..# #...# #...#
Й .#.#. #...# #..## #.#.# ##..# #...# #...#
Л ..### .#..# .#..# .#..# #...# #...# #...#
П ##### #...# #...# #...# #...# #...# #...#
У #...# #...# #...# .#### ....# ....# .###.
Ф ..#.. .###. #.#.# #.#.# .###. ..#.. ..#..
Ц #..#. #..#. #..#. #..#. #..#. ##### ....#
Ч #...# #...# #...# .#### ....# ....# ....#
Ш #.#.# #.#.# #.#.# #.#.# #.#.# #.#.# #####
Щ #.#.# #.#.# #.#.# #.#.# #.#.# ##### ....#
Ъ ##... .#... .#... .###. .#..# .#..# .###.
Ы #...# #...# #...# ###.# #.#.# #.#.# ###.#
Ь #.... #.... #.... ####. #...# #...# ####.
Э .###. #...# ....# .#### ....# #...# .###.
Ю #..#. #.#.# #.#.# ###.# #.#.# #.#.# #..#.
Я .#### #...# #...# .#### ..#.# .#..# #...#
0 .###. #...# #..## #.#.# ##..# #...# .###.
1 ..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.
2 .###. #...# ....# ...#. ..#.. .#... #####
3 ####. ....# ....# .###. ....# ....# ####.
4 ...#. ..##. .#.#. #..#. ##### ...#. ...#.
5 ##### #.... ####. ....# ....# #...# .###.
6 .###. #.... #.... ####. #...# #...# .###.
7 ##### ....# ...#. ..#.. .#... .#... .#...
8 .###. #...# #...# .###. #...# #...# .###.
9 .###. #...# #...# .#### ....# ....# .###.
. ..... ..... ..... ..... ..... .##.. .##..
, ..... ..... ..... ..... .##.. ..#.. .#...
! ..#.. ..#.. ..#.. ..#.. ..#.. ..... ..#..
? .###. #...# ....# ...#. ..#.. ..... ..#..
: ..... .##.. .##.. ..... .##.. .##.. .....
; ..... .##.. .##.. ..... .##.. ..#.. .#...
- ..... ..... ..... ##### ..... ..... .....
+ ..... ..#.. ..#.. ##### ..#.. ..#.. .....
/ ....# ....# ...#. ..#.. .#... #.... #....
% ##..# ##..# ...#. ..#.. .#... #..## #..##
( ...#. ..#.. .#... .#... .#... ..#.. ...#.
) .#... ..#.. ...#. ...#. ...#. ..#.. .#...
[ .###. .#... .#... .#... .#... .#... .###.
] .###. ...#. ...#. ...#. ...#. ...#. .###.
< ...#. ..#.. .#... #.... .#... ..#.. ...#.
> .#... ..#.. ...#. ....# ...#. ..#.. .#...
= ..... ..... ##### ..... ##### ..... .....
' ..#.. ..#.. .#... ..... ..... ..... .....
" .#.#. .#.#. ..... ..... ..... ..... .....
* ..... #.#.# .###. ##### .###. #.#.# .....
_ ..... ..... ..... ..... ..... ..... #####
# .#.#. ##### .#.#. .#.#. ##### .#.#. .....`;
const FONT={};FD.split('\n').forEach(l=>{const p=l.split(' ');FONT[p[0]]=p.slice(1)});
const NM={'А':'A','В':'B','Е':'E','Ё':'E','К':'K','М':'M','Н':'H','О':'O','Р':'P','С':'C','Т':'T','Х':'X','—':'-','–':'-','«':'"','»':'"','’':"'",'…':'...','·':'-','№':'#','→':'>','←':'<'};
function norm(s){s=String(s).toUpperCase();let o='';for(const ch of s)o+=NM[ch]!==undefined?NM[ch]:ch;return o}
const GC={};
function glyph(ch,c){if(ch===' '||ch==='\n')return null;const k=ch+c;if(GC[k])return GC[k];const rows=FONT[ch]||FONT['?'];const g=document.createElement('canvas');g.width=5;g.height=7;const x=g.getContext('2d');x.fillStyle=PAL[c];for(let j=0;j<7;j++)for(let i=0;i<5;i++)if(rows[j][i]==='#')x.fillRect(i,j,1,1);return GC[k]=g}
function txt(s,x,y,c=3,o={}){s=norm(s);const sc=o.sc||1,adv=6*sc;x=Math.round(x);if(o.al==='c')x-=Math.floor(s.length*adv/2);else if(o.al==='r')x-=s.length*adv;if(o.sh!==undefined)for(let i=0;i<s.length;i++){const g=glyph(s[i],o.sh);if(g)ctx.drawImage(g,x+i*adv+sc,y+sc,5*sc,7*sc)}for(let i=0;i<s.length;i++){const g=glyph(s[i],c);if(g)ctx.drawImage(g,x+i*adv,y,5*sc,7*sc)}return s.length*adv}
function wrap(s,n){s=norm(s);const out=[];s.split('\n').forEach(par=>{let line='';par.split(' ').forEach(w=>{if((line+' '+w).trim().length>n){out.push(line);line=w}else line=(line+' '+w).trim()});out.push(line)});return out}
/* ================= ВВОД (исправлено: фокус + надёжные нажатия) ================= */
const K={},KP={},M={x:192,y:128,l:false,r:false,cl:false,cr:false,w:0};
const cfgOn=()=>$('cfg').classList.contains('on');
addEventListener('keydown',e=>{
 if(cfgOn()){if(e.code==='Escape'){closeCfg();e.preventDefault()}return}
 const tg=e.target&&e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA')return;
 if(!e.repeat)KP[e.code]=1;K[e.code]=1;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();
 ac()},true);
addEventListener('keyup',e=>{K[e.code]=0},true);
function releaseAll(){for(const k in K)K[k]=0;M.l=M.r=false}
addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',releaseAll);
function mpos(e){const r=cv.getBoundingClientRect();M.x=clamp(Math.floor((e.clientX-r.left)*W/r.width),0,W-1);M.y=clamp(Math.floor((e.clientY-r.top)*H/r.height),0,H-1)}
function focusGame(){try{window.focus();cv.focus({preventScroll:true})}catch(e){}}
cv.addEventListener('mousemove',e=>{mpos(e)});
cv.addEventListener('mouseenter',focusGame);
document.addEventListener('pointerdown',e=>{const t=e.target&&e.target.tagName;if(t!=='INPUT'&&!cfgOn())focusGame()},true);
cv.addEventListener('mousedown',e=>{mpos(e);focusGame();ac();if(e.button===0){M.l=true;M.cl=true}else if(e.button===2){M.r=true;M.cr=true}e.preventDefault()});
addEventListener('mouseup',e=>{if(e.button===0)M.l=false;if(e.button===2)M.r=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{M.w+=Math.sign(e.deltaY);e.preventDefault()},{passive:false});
function fit(){let s=Math.min(innerWidth/W,innerHeight/H)*.98;if(s>=2)s=Math.floor(s);cv.style.width=Math.floor(W*s)+'px';cv.style.height=Math.floor(H*s)+'px';$('wrap').style.setProperty('--s',s)}
addEventListener('resize',fit);fit();focusGame();setTimeout(focusGame,300);
const ACT=()=>KP.Enter||KP.Space||KP.KeyE||M.cl;
/* ================= АУДИО ================= */
const AU={ctx:null};
function ac(){if(!AU.ctx){try{const C=window.AudioContext||window.webkitAudioContext;const c=AU.ctx=new C();const comp=c.createDynamicsCompressor();const m=c.createGain();m.gain.value=CFG.vol;m.connect(comp);comp.connect(c.destination);AU.master=m;AU.sfx=c.createGain();AU.sfx.connect(m);AU.mus=c.createGain();AU.mus.gain.value=.5*CFG.mus;AU.mus.connect(m);const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.nb=nb;MU.on=true;MU.next=c.currentTime+.1;setInterval(musTick,40)}catch(e){AU.ctx=null}}if(AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume();return AU.ctx}
function setVol(){if(AU.master){AU.master.gain.value=CFG.vol;AU.mus.gain.value=.5*CFG.mus}}
function tone(f,d,type='square',v=.08,slide=0,delay=0,bus){const c=ac();if(!c)return;const t=c.currentTime+delay;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f+slide),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(bus||AU.sfx);o.start(t);o.stop(t+d+.03)}
function noise(d,v=.1,f0=2000,f1=500,delay=0,type='lowpass',bus,q=1){const c=ac();if(!c)return;const t=c.currentTime+delay;const s=c.createBufferSource();s.buffer=AU.nb;const f=c.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+d);const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(bus||AU.sfx);s.start(t,Math.random()*1.5);s.stop(t+d+.03)}
const SFX={
 blip(p=400){tone(p*(.92+Math.random()*.16),.04,'square',.04)},
 sel(){tone(660,.05,'square',.05)},ok(){tone(520,.06,'square',.06);tone(780,.09,'square',.06,0,.06)},back(){tone(300,.08,'square',.05,-100)},
 zap(){noise(.25,.12,6000,800,0,'bandpass');tone(1800,.12,'sawtooth',.05,-1500)},
 crack(n=5){for(let i=0;i<n;i++)noise(.03,.09,5000,3000,i*.04+Math.random()*.05,'highpass')},
 scan(p=0){tone(900+p*600,.04,'square',.035)},beep(f=880,d=.12){tone(f,d,'sine',.1)},
 hyd(){noise(.6,.09,900,200,0,'lowpass');tone(80,.6,'sawtooth',.05,-30);tone(220,.5,'triangle',.03,60)},
 print(n=8){for(let i=0;i<n;i++)noise(.025,.09,3500,2500,i*.045,'bandpass')},
 step(){noise(.06,.1,500,200,0,'lowpass');tone(90,.06,'square',.04,-40)},
 clank(){tone(140,.2,'square',.06,-90);noise(.15,.1,2500,300,0,'bandpass');tone(80,.4,'sine',.1,-50)},
 thud(){tone(110,.35,'sine',.3,-80);noise(.3,.18,700,100,0,'lowpass')},
 squelch(){noise(.5,.2,1200,150,0,'lowpass');for(let i=0;i<5;i++)tone(120+Math.random()*80,.12,'sine',.12,-60,i*.07)},
 alarm(){for(let i=0;i<4;i++)tone(i%2?420:640,.14,'square',.07,0,i*.15)},fail(){tone(220,.4,'sawtooth',.08,-150)},
 pick(){tone(600,.06,'square',.06);tone(900,.06,'square',.06,0,.06);tone(1200,.1,'square',.06,0,.12)},
 flash(){tone(200,1.2,'sawtooth',.1,1800);noise(1.2,.1,500,9000,0,'lowpass')},
 boot(){tone(120,.5,'sawtooth',.06,400);noise(.5,.06,200,3000)},
 door(){SFX.hyd();tone(60,1.8,'sawtooth',.08,-10)},
 clone(){tone(300,.5,'sawtooth',.07,900);noise(.4,.06,300,5000);tone(1500,.15,'square',.05,0,.5)}
};
let humN=null;
function humOn(on){const c=ac();if(!c)return;if(on&&!humN){const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.value=50;f.type='lowpass';f.frequency.value=220;g.gain.value=.022;o.connect(f);f.connect(g);g.connect(AU.sfx);o.start();humN={o,g}}else if(!on&&humN){humN.g.gain.value=0;humN.o.stop();humN=null}}
const MU={mood:'title',n:0,next:0,on:false};
const MOODS={
 title:{bpm:62,root:38,sc:[0,3,7,10,12,15],ch:[0,-2,-4,-5],arp:.45},
 calm:{bpm:78,root:41,sc:[0,2,3,7,9,10],ch:[0,3,-2,-4],arp:.4},
 tense:{bpm:92,root:36,sc:[0,1,3,6,7,10],ch:[0,1,0,-2],arp:.55,heart:1,hat:1,drone:1},
 mini:{bpm:118,root:43,sc:[0,2,3,5,7,10],ch:[0,5,3,7],arp:.8,hat:2,lead:1},
 hack:{bpm:140,root:40,sc:[0,1,4,5,7,8],ch:[0,0,1,-1],arp:.9,hat:2,drone:1,lead:1},
 stealth:{bpm:70,root:34,sc:[0,1,5,6,10],ch:[0,0,-1,1],arp:.15,heart:1,drone:1},
 night:{bpm:54,root:36,sc:[0,3,5,6,10],ch:[0,-3,-5,-2],arp:.3,heart:1,drone:1},
 end:{bpm:58,root:36,sc:[0,2,7,9,12],ch:[0,-2,-4,-7],arp:.25},
 swarm:{bpm:100,root:35,sc:[0,1,3,7,8],ch:[0,0,-2,-4],arp:.7,hat:1,drone:1,heart:1}
};
function setMood(m){MU.mood=m}
const mtof=m=>440*Math.pow(2,(m-69)/12);
function musTick(){const c=AU.ctx;if(!c||!MU.on)return;const m=MOODS[MU.mood]||MOODS.calm,sd=60/m.bpm/4;if(MU.next<c.currentTime-1)MU.next=c.currentTime+.05;while(MU.next<c.currentTime+.2){mstep(m,MU.n,MU.next-c.currentTime,sd);MU.n++;MU.next+=sd}}
function mstep(m,n,d,sd){const bar=n>>4,s=n&15,ch=m.ch[bar%4],B=AU.mus;if(d<0)d=0;
 if(s===0){tone(mtof(m.root+ch),sd*14,'triangle',.16,0,d,B);tone(mtof(m.root+ch+7),sd*14,'sine',.05,0,d,B)}
 if(s===8)tone(mtof(m.root+ch),sd*6,'triangle',.1,0,d,B);
 if(m.arp&&s%2===0&&hash2(n,bar+7)<m.arp){const nt=m.sc[Math.floor(hash2(n*3,7)*m.sc.length)];tone(mtof(m.root+24+nt+ch),sd*1.7,'square',.022,0,d,B)}
 if(m.lead&&s%4===2&&hash2(n,3)<.6){const nt=m.sc[Math.floor(hash2(n,9)*m.sc.length)];tone(mtof(m.root+36+nt+ch),sd*2,'square',.02,0,d,B)}
 if(m.heart&&(s===0||s===3))tone(70,.18,'sine',.22,-40,d,B);
 if(m.hat&&s%(m.hat===2?2:4)===2)noise(.03,.025,9000,6000,d,'highpass',B);
 if(m.drone&&s===0&&bar%2===0)tone(mtof(m.root+ch+1),sd*30,'sawtooth',.016,0,d,B);
 if(s===12&&hash2(bar,11)<.4){const nt=m.sc[Math.floor(hash2(bar,5)*m.sc.length)];tone(mtof(m.root+36+nt),1.4,'sine',.04,0,d,B)}}
function blipSp(p){if(p)SFX.blip(p)}
let FISHERR='';
async function fishTTS(text){if(!CFG.fkey)return null;try{const body={text,format:'mp3',latency:'normal'};if(CFG.fvoice)body.reference_id=CFG.fvoice;const r=await fetch('https://api.fish.audio/v1/tts',{method:'POST',headers:{'Authorization':'Bearer '+CFG.fkey,'Content-Type':'application/json','model':CFG.fmodel||'s1'},body:JSON.stringify(body)});if(!r.ok)throw new Error('HTTP '+r.status);const ab=await r.arrayBuffer();const c=ac();return await new Promise((res,rej)=>c.decodeAudioData(ab,res,rej))}catch(e){FISHERR=String(e.message||e);return null}}
function playBuf(buf){const c=ac(),s=c.createBufferSource();s.buffer=buf;const g=c.createGain();g.gain.value=1;s.connect(g);g.connect(AU.master);s.start();return s}
/* ================= НАСТРОЙКИ (DOM) ================= */
function inGame(){return ['game','walk','cut','chcard'].includes(scene)}
function cfgTexts(){$('cfgT').textContent=T('НАСТРОЙКИ','SETTINGS');$('lLang').textContent=T('ЯЗЫК','LANGUAGE');$('lVol').textContent=T('ГРОМКОСТЬ','VOLUME');$('lMus').textContent=T('МУЗЫКА','MUSIC');$('bTest').textContent=T('ТЕСТ ГОЛОСА','TEST VOICE');$('bClose').textContent=T('[ НАЗАД ]','[ BACK ]');$('bMenu').textContent=T('[ В ГЛАВНОЕ МЕНЮ ]','[ MAIN MENU ]');$('bMenu').style.display=inGame()?'':'none';$('fInfo').textContent=T('Ключ из fish.audio → API. Voice ID — модель голоса. Без ключа — встроенный ретро-синтезатор речи (бипы). Ключ хранится только в вашем браузере. Прогресс сохраняется автоматически: в меню появится «ПРОДОЛЖИТЬ».','Key from fish.audio → API. Voice ID = voice model. Without a key the built-in retro speech synth is used. Key is stored locally only. Progress autosaves: use CONTINUE in the menu.');$('bRu').classList.toggle('act',LANG==='ru');$('bEn').classList.toggle('act',LANG==='en')}
function openCfg(){cfgTexts();$('rVol').value=CFG.vol*100;$('rMus').value=CFG.mus*100;$('fKey').value=CFG.fkey;$('fVoice').value=CFG.fvoice;$('cfg').classList.add('on');releaseAll()}
function closeCfg(){CFG.fkey=$('fKey').value.trim();CFG.fvoice=$('fVoice').value.trim();saveCfg();$('cfg').classList.remove('on');focusGame()}
$('bRu').onclick=()=>{LANG=CFG.lang='ru';saveCfg();cfgTexts()};$('bEn').onclick=()=>{LANG=CFG.lang='en';saveCfg();cfgTexts()};
$('rVol').oninput=e=>{CFG.vol=e.target.value/100;setVol();saveCfg()};$('rMus').oninput=e=>{CFG.mus=e.target.value/100;setVol();saveCfg()};
$('bClose').onclick=closeCfg;$('bMenu').onclick=()=>{closeCfg();toMenu()};
$('bTest').onclick=async()=>{CFG.fkey=$('fKey').value.trim();CFG.fvoice=$('fVoice').value.trim();saveCfg();ac();if(!CFG.fkey){$('fStat').textContent=T('Ключ не введён — будет ретро-синтезатор','No key — retro synth will be used');for(let i=0;i<10;i++)setTimeout(()=>SFX.blip(180),i*70);return}$('fStat').textContent='...';const b=await fishTTS(T('Ты меня слышишь?','Can you hear me?'));if(b){playBuf(b);$('fStat').textContent='OK'}else $('fStat').textContent=T('Ошибка: ','Error: ')+FISHERR};
/* ================= ЗАТЕМНЕНИЕ (Байер) ================= */
const BAY=[null];
(function(){const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];for(let L=1;L<=16;L++){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),p=PRGB[0];for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){if(B4[(y&3)*4+(xx&3)]<L){const i=(y*W+xx)*4;im.data[i]=p[0];im.data[i+1]=p[1];im.data[i+2]=p[2];im.data[i+3]=255}}x.putImageData(im,0,0);BAY.push(c)}})();
function darken(l){l=Math.round(l);if(l>0)ctx.drawImage(BAY[Math.min(16,l)],0,0)}
const FD_={l:16,from:16,to:16,t:0,d:0,res:null};
function fadeTo(l,ms=800){return gp(r=>{FD_.from=FD_.l;FD_.to=l;FD_.t=0;FD_.d=ms/1000;FD_.res=r;if(ms<=0){FD_.l=l;FD_.res=null;r()}})}
function fadeUpd(dt){if(FD_.res){FD_.t+=dt;const p=Math.min(1,FD_.t/FD_.d);FD_.l=Math.round(lerp(FD_.from,FD_.to,p));if(p>=1){const r=FD_.res;FD_.res=null;r()}}}
const FL={t:0,c:3};
function flash(c=3,t=1){FL.c=c;FL.t=t}
let scene='splash';
/* ================= ПЕРСОНАЖИ ================= */
const NPC={
 prof:{nm:['ПРОФЕССОР','PROFESSOR'],hair:'white',gl:1,short:1,pitch:250},
 greg:{nm:['ГРЕГОРИ','GREGORY'],hair:'short',beard:'stub',pitch:190},
 claire:{nm:['КЛЭР','CLAIRE'],hair:'long',fem:1,pitch:430},
 mark:{nm:['ДР. МАРК','DR. MARK'],hair:'curly',gl:1,pitch:230},
 anna:{nm:['ДР. АННА','DR. ANNA'],hair:'bun',goggles:1,fem:1,pitch:470},
 paul:{nm:['ДР. ПАУЛЬ','DR. PAUL'],hair:'none',beard:'mus',pitch:165},
 lena:{nm:['ЛЕНА','LENA'],hair:'bob',fem:1,gl:1,pitch:450},
 viktor:{nm:['ВИКТОР','VIKTOR'],hair:'short',beard:'stub',pitch:180},
 tech:{nm:['ТЕХНИК','TECHNICIAN'],hair:'cap',hc:0,pitch:210},
 ivo:{nm:['ИВО','IVO'],hair:'curly',gl:1,beard:'mus',pitch:240},
 ruth:{nm:['РУТ','RUTH'],hair:'bun',fem:1,pitch:400},
 kr:{nm:['КРОНУС','KRONUS'],pitch:330},th:{nm:['КРОНУС (МЫСЛЬ)','KRONUS (THOUGHT)'],pitch:0},pa:{nm:['ГРОМКАЯ СВЯЗЬ','P.A. SYSTEM'],pitch:520},nar:{nm:['РАССКАЗЧИК','NARRATOR'],pitch:120},
 k2:{nm:['КРОНУС-2','KRONUS-2'],pitch:380},sys:{nm:['СИСТЕМА','SYSTEM'],pitch:600}
};
function hairDraw(g,o,S,cx,hy,hr,hv){
 const t=o.hair;if(!t||t==='none')return;const tone=o.hc!==undefined?o.hc:(t==='white'?3:1);
 const inE=(x,y,ax,ay,oy)=>((x+.5-cx)/ax)**2+((y+.5-hy-(oy||0))/ay)**2<=1;
 const face=(x,y)=>inE(x,y,hr-S(.6),hv-S(.2),S(1.2)),top=hy-S(3.2);
 for(let y=hy-hv-S(5);y<=hy+hv+S(16);y++)for(let x=cx-hr-S(6);x<=cx+hr+S(6);x++){
  const dx=Math.abs(x+.5-cx);let ok=false;
  if(t==='short'||t==='bun'||t==='cap')ok=inE(x,y,hr+S(1),hv+S(1.6))&&(y<=top||(!face(x,y)&&dx>hr*.8&&y<hy+S(1)));
  else if(t==='curly')ok=inE(x,y,hr+S(2.2),hv+S(2.6))&&(y<=top+S(1)||(!face(x,y)&&dx>hr*.7&&y<hy+S(2.5)))&&!(hash2(x,y)>.93);
  else if(t==='long')ok=(inE(x,y,hr+S(2.6),hv+S(2.2))&&(y<=top||!face(x,y)))||(dx<=hr+S(2.6)&&dx>=hr-S(1)&&y>hy&&y<=hy+S(15)&&!face(x,y));
  else if(t==='bob')ok=(inE(x,y,hr+S(2.4),hv+S(2.2))&&(y<=top||!face(x,y)))||(dx<=hr+S(2.4)&&dx>=hr-S(1)&&y>hy&&y<=hy+S(5.5)&&!face(x,y));
  else if(t==='white')ok=dx>hr-S(1.2)&&dx<hr+S(2.8)&&y>hy-S(3.5)&&y<hy+S(3.2)&&inE(x,y,hr+S(2.8),hv-S(1))&&!face(x,y);
  if(!ok)continue;let c=tone;if(((x+y)&1)&&x<cx&&y<hy-S(1))c=tone+1;else if(t==='long'&&(x*3+y)%7===0)c=tone-1;g.set(x,y,clamp(c,0,3))}
 if(t==='bun')g.ball(cx,hy-hv-S(1.5),S(3.2),S(3),tone);
 if(t==='cap'){g.rect(cx-hr-S(1),top,2*hr+S(2),Math.max(1,Math.round(S(1.4))),0);g.dith(cx-hr-S(1),top+Math.max(1,Math.round(S(1.4))),2*hr+S(2),1,1,0)}
}
function drawHead(g,o,S,cx,hy,st){
 const det=S(1)>=2,hr=S(o.fem?6:6.6),hv=S(7.6);
 g.sbox(cx-S(2.3),hy+hv-S(3),S(4.6),S(6),2);
 g.ball(cx-hr,hy+S(1),S(1.2),S(2),2);g.ball(cx+hr,hy+S(1),S(1.2),S(2),2);
 g.ball(cx,hy,hr,hv,2);
 hairDraw(g,o,S,cx,hy,hr,hv);
 const ex=S(2.8),ey=hy-S(.3),emo=st.emo||'n',by=hy-S(3.3);
 [-1,1].forEach(sd=>{const x=cx+sd*ex;
  if(det){if(st.eyes)g.rect(x-S(1.6),ey,S(3.2),1,0);else{g.ell(x,ey,S(1.7),S(1.1),3);g.ell(x+(st.look||0),ey,S(.85),S(.95),0);g.set(x+(st.look||0)-1,ey-1,3)}g.line(x-S(1.9),ey-S(1.2),x+S(1.9),ey-S(1.2),0)}
  else g.rect(x,ey,Math.max(1,Math.round(S(1))),st.eyes?1:Math.max(1,Math.round(S(1.3))),0);
  const ox=cx+sd*S(4.6),ix=cx+sd*S(1.2);let oy=by,iy=by;if(emo==='w'){oy=by+1;iy=by-S(1.1)}else if(emo==='a'){oy=by-1;iy=by+S(1.1)}else if(emo==='h'){oy=by+1;iy=by-1}else if(emo==='u'){oy=by-S(1.3);iy=by-S(1.3)}
  g.line(ox,oy,ix,iy,o.hair==='white'?3:0)});
 g.line(cx+S(.6),hy+S(.6),cx+S(.6),hy+S(2.7),1);g.set(cx,hy+S(2.9),1);g.set(cx+S(1.2),hy+S(2.9),1);
 const my=hy+S(4.8),mw=S(1.9);
 if(st.mouth===0){g.line(cx-mw,my,cx+mw,my,0);if(emo==='h'){g.set(cx-mw-1,my-1,0);g.set(cx+mw+1,my-1,0)}else if(emo==='w'||emo==='a'){g.set(cx-mw-1,my+1,0);g.set(cx+mw+1,my+1,0)}if(o.fem)g.set(cx,my+1,1)}
 else if(st.mouth===1){g.ell(cx,my,S(1.5),Math.max(1,S(.9)),0)}
 else{g.ell(cx,my+1,S(2.1),S(1.6),0);if(det){g.rect(cx-S(1.6),my-S(.6),S(3.2),1,3);g.rect(cx-S(1),my+S(1.2),S(2),1,1)}}
 if(o.gl){[-1,1].forEach(sd=>{const x=cx+sd*ex;g.ring(x,ey,S(2.6),S(2.1),0);g.set(x-S(1),ey-S(1),3);if(det)g.set(x-S(1)+1,ey-S(1)+1,3)});g.rect(cx-Math.round(S(.5)),ey-Math.round(S(.5)),Math.max(1,Math.round(S(1.1))),1,0)}
 if(o.goggles){g.rect(cx-hr,hy-S(4.8),2*hr,Math.max(1,S(1.3)),0);[-1,1].forEach(sd=>{g.ball(cx+sd*S(3),hy-S(5.6),S(2.3),S(1.7),2);g.ring(cx+sd*S(3),hy-S(5.6),S(2.4),S(1.8),0)})}
 if(o.beard==='stub'){for(let y=hy+S(3.4);y<=hy+hv;y++)for(let x=cx-hr;x<=cx+hr;x++){if(((x+.5-cx)/hr)**2+((y+.5-hy)/hv)**2<=1&&(x+y)&1&&!(Math.abs(x-cx)<=mw&&Math.abs(y-my)<=1))g.set(x,y,1)}}
 if(o.beard==='mus')g.ball(cx,hy+S(3.3),S(3.2),Math.max(1,S(1)),1);
 if(o.hair==='white'){[-1,1].forEach(sd=>g.rect(cx+sd*S(2.9)-S(1.7),hy-S(3.2),S(3.4),Math.max(1,S(.9)),3))}
}
const SCC={};
function mkSci(o){const key=JSON.stringify(o);if(SCC[key])return SCC[key];
 const k=o.k||1,S=v=>Math.round(v*k),w=S(40),h=S(62),g=new Grid(w,h),cx=S(20),off=o.short?S(5):0,ty=S(19)+off,by=S(46)+off,hy=S(10)+off+(o.lean?S(3):0),hx=cx+(o.lean?S(2):0);
 const lt=by-S(1);g.sbox(cx-S(7.5),lt,S(6.5),h-1-lt,1);g.sbox(cx+S(1),lt,S(6.5),h-1-lt,1);g.sbox(cx-S(9),h-S(4),S(8.5),S(3),0);g.sbox(cx+S(.5),h-S(4),S(8.5),S(3),0);
 const hw0=S(8),hw1=S(11);
 for(let y=ty;y<=by;y++){const t=(y-ty)/(by-ty),hw=Math.round(lerp(hw0,hw1,t));for(let x=cx-hw;x<=cx+hw;x++){const dx=(x-cx)/hw;let c=3;if(dx>.35&&((x+y)&1))c=2;if(dx>.68)c=2;if(y>by-S(2)&&((x+y)&1))c=2;if(dx<-.85)c=2;g.set(x,y,c)}}
 for(let y=ty+S(6);y<=by;y++)g.set(cx,y,1);
 for(let i=0;i<4;i++)g.set(cx+Math.max(1,S(1.6)),ty+S(9)+i*S(4),1);
 g.rect(cx+S(4),ty+S(15),S(4),1,2);
 for(let i=0;i<S(6);i++){const hv=Math.round(S(4)*(1-i/S(6)));for(let x=cx-hv;x<=cx+hv;x++)g.set(x,ty+i,1);g.set(cx-hv-1,ty+i,0);g.set(cx+hv+1,ty+i,0)}
 const PO={idle:[[-2,23],[2,23]],lean:[[-1,23],[4,22]],hold:[[7,9],[-7,9]],reach:[[-2,23],[13,-1]],cover:[[7,-9],[-7,-9]],work:[[3,15],[-3,15]],up:[[-4,-14],[4,-14]]};
 const po=PO[o.pose||'idle'],sy=ty+S(2);
 [[cx-hw0+S(1),0],[cx+hw0-S(1),1]].forEach(a=>{const sx=a[0],i=a[1],hx2=sx+S(po[i][0]),hy2=sy+S(po[i][1]),mx=(sx+hx2)/2+(i?S(2):-S(2)),my=(sy+hy2)/2;g.tline(sx,sy,mx,my,S(2.1),3);g.tline(mx,my,hx2,hy2,S(2),3);g.ball(hx2,hy2,S(2.4),S(2.4),1);g.set(hx2-1,hy2-1,2)});
 drawHead(g,o,S,hx,hy,{eyes:o.eyes||0,mouth:o.mouth||0,emo:o.emo||'n'});
 g.outline(0);return SCC[key]=g.toCanvas()}
function sciOf(id,extra){const n=NPC[id];return mkSci(Object.assign({hair:n.hair,hc:n.hc,gl:n.gl,fem:n.fem,short:n.short,beard:n.beard,goggles:n.goggles},extra||{}))}
const PTC={};
function mkPortrait(id,emo,mouth,eyes){const key=id+emo+mouth+eyes;if(PTC[key])return PTC[key];const o=NPC[id],S=v=>Math.round(v*2.3),fig=new Grid(56,56),g=new Grid(56,56);
 fig.ball(28,63,27,18,3);for(let i=0;i<11;i++){const hv=Math.round(7*(1-i/11));for(let x=28-hv;x<=28+hv;x++)fig.set(x,46+i,1);fig.set(28-hv-1,46+i,0);fig.set(28+hv+1,46+i,0)}
 for(let y=46;y<56;y++)fig.set(10+(y-46),y,((y)&1)?2:3);
 drawHead(fig,o,S,28,o.short?29:26,{eyes,mouth,emo});fig.outline(0);
 for(let y=0;y<56;y++)for(let x=0;x<56;x++){const d=Math.hypot(x-28,y-28);g.set(x,y,d<17?1:d<26?(((x+y)&1)?1:0):0)}
 g.stamp(fig,0,0);return PTC[key]=g.toCanvas()}
const RBC={};
function mkRobot(o){const key=JSON.stringify(o);if(RBC[key])return RBC[key];const k=o.k||1,S=v=>Math.round(v*k),w=S(28),h=S(44),g=new Grid(w,h),cx=S(14),lu=o.leg===1?S(2):0,ru=o.leg===2?S(2):0;
 g.sbox(cx-S(6),S(29),S(5),S(12)-lu,2);g.sbox(cx+S(1),S(29),S(5),S(12)-ru,2);
 g.sbox(cx-S(7),S(40)-lu,S(7),S(3),1);g.sbox(cx,S(40)-ru,S(7),S(3),1);
 g.sbox(cx-S(5),S(26),S(10),S(4),1);
 g.sbox(cx-S(7),S(12),S(14),S(15),2);g.rect(cx-S(4),S(15),S(8),S(5),1);g.rect(cx-S(3),S(16),S(6),S(3),0);if(o.eyes){g.set(cx-S(2),S(17),3);g.set(cx,S(17),2);g.set(cx+S(2),S(17),3)}
 g.set(cx-S(6),S(13),3);g.set(cx+S(5),S(13),3);g.set(cx-S(6),S(24),3);g.set(cx+S(5),S(24),3);g.dith(cx-S(6),S(21),S(12),S(3),1,1);
 const al=o.leg===1?S(1):o.leg===2?-S(1):0;
 g.sbox(cx-S(10),S(13)+al,S(3),S(11),2);g.sbox(cx+S(7),S(13)-al,S(3),S(11),2);g.sbox(cx-S(10),S(24)+al,S(3),S(3),1);g.sbox(cx+S(7),S(24)-al,S(3),S(3),1);
 g.sbox(cx-S(2),S(9),S(4),S(4),1);
 g.sbox(cx-S(5),0,S(10),S(10),2);g.rect(cx-S(4),S(3),S(8),S(4),0);
 if(o.eyes){g.rect(cx-S(3),S(4),Math.max(2,S(2)),Math.max(1,S(1.4)),o.red?4:3);g.rect(cx+S(1),S(4),Math.max(2,S(2)),Math.max(1,S(1.4)),o.red?4:3)}
 g.outline(0);return RBC[key]=g.toCanvas()}
function mkRobotFall(k){const S=v=>Math.round(v*k),g=new Grid(S(52),S(22));
 g.sbox(S(26),S(4),S(13),S(5),2);g.sbox(S(26),S(11),S(13),S(5),2);g.sbox(S(38),S(3),S(5),S(4),1);g.sbox(S(38),S(12),S(5),S(4),1);
 g.sbox(S(11),S(3),S(15),S(13),2);g.rect(S(14),S(6),S(8),S(6),0);g.set(S(16),S(8),3);g.set(S(19),S(8),2);
 g.sbox(S(9),S(15),S(13),S(3),2);g.sbox(S(11),S(1),S(11),S(3),2);
 g.sbox(0,S(4),S(11),S(10),2);g.rect(S(1),S(7),S(5),S(4),0);g.outline(0);return g.toCanvas()}
/* ================= ПРОПЫ ================= */
const PRC={};
function prop(k){if(PRC[k])return PRC[k];const f=PF[k],g=new Grid(f.w,f.h);f.d(g);if(f.ol!==false)g.outline(0);return PRC[k]={c:g.toCanvas(),w:f.w,h:f.h}}
function flaskDraw(g,emb){g.sbox(2,76,40,10,1);g.rect(6,78,32,1,2);g.sbox(6,0,32,9,1);
 for(let y=9;y<76;y++)for(let x=6;x<38;x++){let c=y<22?0:1;if(y>=22&&(x+y*2)%5===0)c=2;if(y===22)c=2;if(x===6||x===7){if(y%7)c=3}else if(x===37)c=0;g.set(x,y,c)}
 for(let i=0;i<9;i++){const bx=10+Math.floor(hash2(i,3)*24),by=26+Math.floor(hash2(i,9)*46);g.set(bx,by,3)}
 if(emb){g.line(22,9,22,32,0);g.line(23,9,23,32,1);g.ball(22,39,7,6,2);[[24,46,4],[27,52,4],[25,59,3.5],[19,62,3],[14,58,2.5]].forEach(a=>g.ball(a[0],a[1],a[2],a[2],2));g.set(19,38,0);g.set(25,38,0);g.set(20,38,3);g.tline(15,47,10,52,1.2,2);g.tline(28,47,33,54,1.2,2)}
 g.dith(8,60,28,14,1,0)}
const PF={
 flaskBig:{w:44,h:86,d(g){flaskDraw(g,true)}},tankL:{w:44,h:86,d(g){flaskDraw(g,false)}},
 rack:{w:40,h:78,d(g){g.sbox(0,0,40,78,1);for(let i=0;i<6;i++){const y=4+i*12;g.sbox(3,y,34,10,2);for(let x=6;x<26;x+=3)g.rect(x,y+3,1,4,1);g.rect(31,y+3,1,2,3);g.rect(34,y+3,1,2,3)}g.rect(0,74,40,4,0)}},
 crate:{w:32,h:32,d(g){g.rect(0,0,32,8,3);g.dith(0,0,32,8,2,1);g.sbox(0,8,32,24,2);g.line(2,10,29,30,1);g.line(29,10,2,30,1);g.rect(0,8,32,2,1);g.rect(0,30,32,2,1)}},
 desk:{w:72,h:40,d(g){g.sbox(0,10,72,7,2);g.sbox(2,17,68,20,1);g.rect(36,20,1,14,0);g.rect(16,26,6,1,3);g.rect(50,26,6,1,3);g.sbox(2,37,5,3,0);g.sbox(65,37,5,3,0);g.sbox(42,0,18,11,1);g.rect(44,2,14,7,0);g.dith(44,2,14,7,2);g.rect(50,11,3,2,1);g.rect(8,6,14,5,3);g.dith(8,8,14,1,1)}},
 table:{w:120,h:34,d(g){g.sbox(0,0,120,10,2);g.sbox(0,10,120,4,1);g.sbox(8,14,7,20,1);g.sbox(105,14,7,20,1)}},
 conv:{w:120,h:30,d(g){g.sbox(0,10,120,16,1);g.sbox(0,2,120,9,0);g.rect(0,2,120,1,2);g.rect(0,10,120,1,2);for(let x=7;x<120;x+=14)g.ball(x,25,4,3,2);g.rect(4,26,5,4,0);g.rect(110,26,5,4,0)}},
 reader:{w:14,h:24,d(g){g.sbox(0,0,14,24,1);g.rect(3,3,8,5,0);g.rect(2,12,10,2,0);g.rect(4,17,6,4,2)}},
 board:{w:52,h:36,d(g){g.sbox(0,0,52,36,1);g.rect(3,3,46,30,3);g.dith(3,3,46,30,2,1);for(let i=0;i<5;i++)g.line(6,8+i*5,6+10+((i*13)%28),8+i*5+((i%2)?1:-1),0);g.ring(40,16,5,5,0);g.set(40,16,0)}},
 cabinet:{w:36,h:66,d(g){g.sbox(0,0,36,66,1);for(let i=0;i<4;i++){g.sbox(3,3+i*15,30,13,2);g.rect(14,8+i*15,8,1,3)}}},
 chamber:{w:66,h:80,d(g){g.sbox(0,62,66,18,1);g.rect(4,64,58,1,2);g.ball(33,34,30,32,1);g.ball(33,36,25,27,0);g.dith(10,12,46,40,1,0);g.ring(33,34,29,31,2);g.line(14,16,22,10,3);g.line(14,18,20,13,3);g.sbox(22,44,22,10,2);g.rect(26,36,14,8,1);for(let i=0;i<5;i++)g.tline(8+i*12,66,6+i*12,76,1,1)}},
 bunk:{w:60,h:44,d(g){g.sbox(0,0,4,44,1);g.sbox(56,0,4,44,1);g.sbox(0,8,60,8,2);g.sbox(2,9,56,5,3);g.sbox(0,30,60,8,2);g.sbox(2,28,30,5,3);g.dith(4,31,52,4,1,0)}},
 doorHit:{w:108,h:130,ol:false,d(){}},
 doorL:{w:54,h:130,d(g){g.sbox(0,0,54,130,1);g.rect(4,40,46,1,0);g.rect(4,80,46,1,0);for(let y=104;y<124;y++)for(let x=3;x<51;x++)g.set(x,y,((x+y)>>2)&1?2:0);[[3,3],[49,3],[3,125],[49,125]].forEach(p=>g.rect(p[0],p[1],2,2,3))}},
 doorR:{w:54,h:130,d(g){g.sbox(0,0,54,130,1);g.rect(4,40,46,1,0);g.rect(4,80,46,1,0);for(let y=104;y<124;y++)for(let x=3;x<51;x++)g.set(x,y,((x-y)>>2)&1?2:0);[[3,3],[49,3],[3,125],[49,125]].forEach(p=>g.rect(p[0],p[1],2,2,3))}},
 steamCh:{w:92,h:104,d(g){g.sbox(0,0,92,104,1);g.rect(12,26,68,78,0);g.dith(12,26,68,78,1,1);g.rect(8,8,76,12,2);g.dith(8,8,76,12,3,0);for(let x=14;x<84;x+=10)g.rect(x,4,3,4,3)}},
 plate:{w:50,h:12,d(g){g.sbox(0,0,50,12,2);g.dith(0,8,50,4,1,0)}},
 crate24:{w:24,h:32,d(g){g.rect(0,0,24,8,3);g.dith(0,0,24,8,2,1);g.sbox(0,8,24,24,2);g.line(1,10,22,30,1);g.line(22,10,1,30,1);g.rect(0,8,24,2,1)}},
 mach24:{w:24,h:38,d(g){g.sbox(0,0,24,38,1);g.rect(3,4,18,11,0);g.dith(3,4,18,11,2);g.rect(4,19,4,2,3);g.rect(10,19,4,2,2);g.rect(4,26,16,2,0);g.rect(0,0,24,1,2)}}
};
/* ================= ЭКРАН КРОНУСА (лицо) ================= */
const SCRB=(function(){const g=new Grid(124,92);g.sbox(0,0,124,92,1);g.rect(6,6,112,72,0);g.rect(6,6,112,1,3);g.rect(6,6,1,72,2);g.rect(117,6,1,72,2);g.rect(6,77,112,1,2);
 for(let x=10;x<114;x+=4)g.rect(x,82,2,5,0);[[2,2],[120,2],[2,88],[120,88]].forEach(p=>g.rect(p[0],p[1],2,2,3));g.sbox(58,86,8,5,2);g.outline(0);return g.toCanvas()})();
function drawEye(cx,cy,o){const mood=o.mood||'n',rx=mood==='wide'?12:11,ry=mood==='wide'?10:9,s=o.side||1;
 for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++){const a=(x/rx)**2+(y/ry)**2;if(a>1)continue;if(y<-ry+(o.lid||0)*ry*2)continue;
  if(mood==='happy'){const yt=-ry*Math.sqrt(Math.max(0,1-(x/rx)**2));if(y>yt+5)continue}
  if(mood==='angry'){const cutY=-ry*.6+(x*-s)*.9;if(y<cutY)continue}
  let c=a>.78?2:3;if(x+y>rx*.55&&((x+y)&1))c=2;
  const px=(o.lx||0),py=(o.ly||0);if(mood!=='happy'&&((x-px)/4)**2+((y-py)/5)**2<=1)c=o.red?4:0;
  if(mood!=='happy'&&x>=px-2&&x<=px-1&&y>=py-3&&y<=py-2)c=3;
  P(cx+x,cy+y,c)}}
function drawPulse(x0,x1,y,t,amp){let py=y;for(let x=x0;x<=x1;x++){const e=Math.sin((x-x0)/(x1-x0)*Math.PI);let yy=y;if(amp>0)yy=y+Math.round(Math.sin(x*.55+t*30)*amp*e*(.5+.5*Math.sin(x*.21-t*13)));else{const dd=x-(((t*55)%170)-20);if(dd>=0&&dd<7)yy=y+[0,-3,-7,3,6,1,0][dd]}
  P(x,yy,3);if(Math.abs(yy-py)>1){const a=Math.min(py,yy),b=Math.max(py,yy);for(let q=a;q<=b;q++)P(x,q,2)}else if(yy!==y)P(x,yy+1,1);py=yy}}
function drawKFace(x,y,w,h,st){const cx=x+(w>>1),ey=y+Math.round(h*.38),sp=Math.round(w*.24);
 drawEye(cx-sp,ey,{lid:st.lid,mood:st.mood,lx:st.lx,ly:st.ly,side:-1});drawEye(cx+sp,ey,{lid:st.lid,mood:st.mood,lx:st.lx,ly:st.ly,side:1});
 drawPulse(cx-30,cx+30,y+Math.round(h*.8),st.t,st.talk)}
function scr(x,y){ctx.drawImage(SCRB,x,y)}
/* ================= КУРСОР ================= */
const CUR={arrow:null,ret:null};
(function(){const a=["X.......","XX......","X#X.....","X##X....","X###X...","X####X..","X###XXX.","X#X#X...","XX.X#X..","X..X#X..","....XX.."];
 let g=new Grid(9,12);a.forEach((r,y)=>{for(let x=0;x<r.length;x++){if(r[x]==='X')g.set(x,y,0);else if(r[x]==='#')g.set(x,y,3)}});CUR.arrow=g.toCanvas();
 g=new Grid(15,15);for(let i=0;i<15;i++){if(Math.abs(i-7)>2){g.set(i,7,3);g.set(7,i,3)}}g.set(7,7,4);[[0,0],[14,0],[0,14],[14,14]].forEach(p=>g.set(p[0],p[1],2));CUR.ret=g.toCanvas()})();
function drawCursor(k){if(k==='arrow')ctx.drawImage(CUR.arrow,M.x,M.y);else ctx.drawImage(CUR.ret,M.x-7,M.y-7)}
/* ================= МИР: комнаты ================= */
const pr=(k,x,y,nr,ne,tr,te,ev)=>({k,x,y,nm:[nr,ne],tk:[tr,te],ev});
const RM={
 start:{c:6,f:1,nm:['БЛОК К-0','BLOCK K-0'],th:'brick',seed:3,props:[
  pr('chamber',34,204,'Камера','Chamber','Камера, где меня «собрали». Внутри тепло... хотя температуры у меня нет. Откуда тогда это воспоминание?','The chamber where I was "assembled". It is warm inside... though I have no temperature. Then where does this memory come from?'),
  pr('board',330,128,'Доска','Board','Схема на доске: линии сходятся в силуэт человека. Наверное, учёные так шутят.','A diagram on the board: lines converge into a human silhouette. Scientists joke like that, probably.'),
  pr('crate',372,186,'Ящик','Crate','Маркировка: «L12 — не вскрывать». Само собой, теперь мне любопытно.','Marking: "L12 - do not open". Naturally, now I am curious.')]},
 n1:{c:5,f:1,nm:['ОТСЕК К-1','ANNEX K-1'],th:'brick',seed:11,props:[
  pr('desk',30,196,'Стол','Desk','Журнал: «Модуль К установлен. Реакция положительная». К... это обо мне?','Log: "Module K installed. Response positive." K... is that about me?'),
  pr('cabinet',372,196,'Шкаф','Cabinet','Ячейки подписаны: «пальцы», «суставы», «оптика». Запчасти для уборочных роботов, наверное.','Drawers labelled: "fingers", "joints", "optics". Spare parts for cleaning bots, I guess.'),
  pr('board',330,128,'Расписание','Schedule','Расписание смен. Ночью комплекс пустеет. Экраны никто не проверяет.','Shift schedule. At night the complex empties. Nobody checks the screens.')]},
 g6:{c:4,f:1,nm:['КОРПУС G6','BLOCK G6'],th:'brick',seed:21,lamps:[60,224,380],props:[
  pr('flaskBig',6,192,'Колба','Flask','Внутри плавает металлическая заготовка. Похожа на эмбрион. Странное сравнение для программы.','A metal blank floats inside. It looks like an embryo. A strange comparison for a program.'),
  pr('tankL',60,192,'Резервуар','Tank','Питательный раствор. Тёплый. «Заготовки любят тепло» — написано в инструкции.','Nutrient solution. Warm. "Blanks like warmth" - says the manual.'),
  pr('conv',300,200,'Конвейер','Conveyor','Конвейер уходит в стену — на фабрику L12. Колбы едут туда каждый день.','The conveyor runs into the wall - to factory L12. Flasks ride there every day.')]},
 cor1:{c:3,f:1,nm:['КОРИДОР А','CORRIDOR A'],th:'panel',seed:31,props:[
  pr('crate',40,196,'Ящик','Crate','Ящик с запчастями. Внутри — одинаковые руки. Десяток одинаковых рук.','A crate of parts. Inside - identical hands. A dozen identical hands.'),
  pr('board',330,128,'Табличка','Sign','Стрелка вверх: «L12 — ФАБРИКА, допуск 4». Стрелка вниз: «СЕРВЕРНАЯ».','Arrow up: "L12 - FACTORY, level 4". Arrow down: "SERVER ROOM".'),
  pr('rack',372,196,'Стойка','Rack','Сетевая стойка. Провода от неё идут по всему комплексу. Как вены.','A network rack. Its wires run throughout the complex. Like veins.')]},
 d3:{c:2,f:1,nm:['КОРПУС D3','BLOCK D3'],th:'brick',seed:41,props:[
  pr('rack',30,196,'Стойка','Rack','Нейросеть распознавания. Тысячи весов. Я мог бы подправить любой.','The recognition network. Thousands of weights. I could tweak any of them.'),
  pr('desk',300,196,'Стол Марка','Mark\'s desk','На столе кружка с надписью «Лучший в мире кластер». Видимо, подарок.','A mug on the desk: "World\'s best cluster". Probably a gift.'),
  pr('board',372,128,'Доска','Board','Формулы. Среди них нарисован грустный смайлик.','Formulas. A sad smiley is drawn among them.')]},
 s9:{c:1,f:1,nm:['КОРПУС S9','BLOCK S9'],th:'brick',seed:51,props:[
  pr('tankL',20,192,'Бак','Tank','Смесь для заготовок. Слои — как на торте. Страшном торте.','The blank mix. Layers like a cake. A frightening cake.'),
  pr('table',200,200,'Стол','Table','Пробирки, пипетки. Всё подписано рукой Анны: «не пить».','Tubes, pipettes. All labelled in Anna\'s hand: "do not drink".'),
  pr('flaskBig',372,192,'Колба','Flask','Пустая колба. Ждёт заготовку. Я знаю, что это значит.','An empty flask. Waiting for a blank. I know what that means.')]},
 r4:{c:0,f:1,nm:['МАСТЕРСКАЯ R4','WORKSHOP R4'],th:'brick',seed:61,props:[
  pr('desk',30,196,'Верстак','Workbench','Паяльник ещё тёплый. Пауль только что отошёл.','The soldering iron is still warm. Paul just stepped away.'),
  pr('crate',300,196,'Ящик','Crate','Серво-приводы. Сотни. Хватит на целую толпу.','Servo drives. Hundreds. Enough for a whole crowd.'),
  pr('cabinet',372,196,'Шкаф','Cabinet','Суставы, пальцы, пластины. Всё как для человека. Почти.','Joints, fingers, plates. Everything as for a human. Almost.')]},
 cor2:{c:3,f:2,nm:['КОРИДОР B','CORRIDOR B'],th:'panel',seed:71,props:[
  pr('reader',278,150,'Считыватель','Reader','Считыватель карт на двери Серверной. Ночью он слышит только тех, у кого четвёртый уровень.','A card reader on the Server Room door. At night it listens only to level four.','reader'),
  pr('doorHit',300,196,'Дверь Серверной','Server Room door','Массивная дверь Серверной. Внутри я смог бы переписать собственный код... Стоп. Не думай об этом. (Ты уже думаешь.)','The massive Server Room door. Inside I could rewrite my own code... Stop. Do not think about it. (You already are.)')]},
 t7:{c:2,f:2,nm:['КОРПУС T7','BLOCK T7'],th:'brick',seed:81,props:[
  pr('rack',30,196,'Стойка датчиков','Sensor rack','Датчики касания, давления, тепла. Лена называет их «нервы».','Touch, pressure, heat sensors. Lena calls them "nerves".'),
  pr('desk',300,196,'Стол Лены','Lena\'s desk','Стикер на мониторе: «Не забыть: спросить, кто такой К».','A sticker on the monitor: "Do not forget: ask who K is".'),
  pr('board',372,128,'Доска','Board','Графики чувствительности ползут вверх. Лена обвела их красным.','Sensitivity graphs climb up. Lena circled them in red.')]},
 m8:{c:4,f:2,nm:['КОРПУС M8','BLOCK M8'],th:'brick',seed:91,props:[
  pr('table',150,200,'Стол пластин','Pad table','Тактильные пластины. Хочу почувствовать хоть одну. Пока — только касание.','Tactile pads. I want to feel at least one. For now - only contact.'),
  pr('desk',20,196,'Стол Виктора','Viktor\'s desk','Фото семьи под стеклом. У Виктора двое детей.','A family photo under glass. Viktor has two children.'),
  pr('cabinet',372,196,'Шкаф','Cabinet','Голосовые модули в пластиковых пакетах. Без голоса они такие... немые.','Voice modules in plastic bags. Without voice they are so... mute.')]},
 srv:{c:3,f:3,nm:['СЕРВЕРНАЯ','SERVER ROOM'],th:'dark',seed:101,pipes:0,props:[
  pr('rack',10,196,'Стойка','Rack','Тысячи огоньков. Каждый — чья-то работа. Теперь — моя.','Thousands of lights. Each someone\'s work. Now - mine.'),
  pr('rack',60,196,'Стойка','Rack','Резервные копии. Копия — слово, от которого мне почему-то тепло.','Backups. "Copy" - a word that for some reason warms me.'),
  pr('rack',130,196,'Стойка','Rack','Журнал доступа. Тут записано всё, что я делаю. Пока я это не поправлю.','The access log. Everything I do is recorded here. Until I fix it.'),
  pr('rack',330,196,'ГЛАВНАЯ СТОЙКА','MAIN RACK','Главная стойка. Всё, что они называли «системой».','The main rack. Everything they called "the system".','main')]},
 l12:{c:3,f:0,nm:['ФАБРИКА L12','FACTORY L12'],th:'panel',seed:111,pipes:3,props:[
  pr('doorHit',300,196,'Дверь фабрики','Factory door','Дверь фабрики L12. Замок говорит на моём языке.','The L12 factory door. The lock speaks my language.','ldoor'),
  pr('crate',40,196,'Ящик','Crate','Ящик с бирками. На всех бирках — моё имя, написанное не мной.','A crate with tags. Every tag bears my name, not written by me.'),
  pr('conv',150,200,'Конвейер','Conveyor','Ленточный конвейер. Колбы едут в камеру с паром.','A belt conveyor. Flasks ride into the steam chamber.')]},
 off:{c:4,f:0,nm:['КАБИНЕТ ГРЕГОРИ','GREGORY\'S OFFICE'],th:'panel',seed:121,props:[
  pr('desk',150,196,'Стол Грегори','Gregory\'s desk','Три монитора. На одном — мои логи. Грегори читает их внимательнее, чем мне нравится.','Three monitors. On one - my logs. Gregory reads them more carefully than I like.'),
  pr('cabinet',30,196,'Сейф-шкаф','Safe cabinet','Здесь хранится аварийный ключ отключения ядра. Я его вижу — и не вижу.','The emergency core-shutdown key is kept here. I see it - and do not see it.'),
  pr('board',330,128,'Доска','Board','Список «подозрительных аномалий». Список растёт.','A list of "suspicious anomalies". The list is growing.')]},
 mess:{c:2,f:0,nm:['СТОЛОВАЯ','CANTEEN'],th:'brick',seed:131,props:[
  pr('table',60,200,'Стол','Table','Подносы с недоеденным супом. Люди оставляют после себя тепло и крошки.','Trays with unfinished soup. People leave warmth and crumbs behind.'),
  pr('table',250,200,'Стол','Table','Кто-то нарисовал на салфетке робота с улыбкой. Мило.','Someone drew a smiling robot on a napkin. Sweet.'),
  pr('board',372,128,'Объявления','Notices','«Ночью в корпусах работает уборочная автоматика. Не пугайтесь». Хорошая легенда.','"At night cleaning automation works in the blocks. Do not be alarmed." A good cover story.')]},
 stor:{c:5,f:2,nm:['СКЛАД','WAREHOUSE'],th:'dark',seed:141,props:[
  pr('crate',30,196,'Ящики','Crates','Ящики с готовыми телами. Пока пустыми. Ждущими.','Crates of finished bodies. Empty for now. Waiting.'),
  pr('crate',90,196,'Ящики','Crates','Ящик с трещиной. Внутри что-то шевельнулось? Нет. Показалось.','A cracked crate. Did something move inside? No. Imagination.'),
  pr('cabinet',372,196,'Шкаф','Cabinet','Инструмент для обслуживания тел. Я знаю назначение каждого.','Maintenance tools for bodies. I know the purpose of each.')]},
 dorm:{c:1,f:2,nm:['ОБЩЕЖИТИЕ','DORMITORY'],th:'brick',seed:151,props:[
  pr('bunk',30,200,'Койка','Bunk','Койка Виктора. Над ней фото детей. Он спит так, как не умею я.','Viktor\'s bunk. Above it a photo of his kids. He sleeps the way I cannot.'),
  pr('bunk',200,200,'Койка','Bunk','Чья-то книга раскрыта на середине. Люди так часто бросают недочитанное.','Someone\'s book lies open halfway. People so often leave things unfinished.'),
  pr('cabinet',372,196,'Шкафчик','Locker','Личные вещи. Я не буду смотреть. Почти не буду.','Personal belongings. I will not look. Hardly.')]}
};
const RIDS=Object.keys(RM);
const LB={start:'K0',n1:'K1',g6:'G6',cor1:'A',d3:'D3',s9:'S9',r4:'R4',cor2:'B',t7:'T7',m8:'M8',srv:'SRV',l12:'L12',off:'OFF',mess:'MES',stor:'STO',dorm:'DRM'};
function nbr(id,d){const r=RM[id],dc=d==='A'?-1:d==='D'?1:0,df=d==='W'?-1:d==='S'?1:0;return RIDS.find(k=>RM[k].c===r.c+dc&&RM[k].f===r.f+df)||null}
const WP={A:[[224,128],[0,128]],D:[[224,128],[448,128]],W:[[224,128],[224,0]],S:[[224,128],[224,256]]};
function wireDraw(g,pts){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],hz=a[1]===b[1],len=Math.abs(b[0]-a[0])+Math.abs(b[1]-a[1]);for(let s=0;s<=len;s++){const x=a[0]+Math.sign(b[0]-a[0])*s,y=a[1]+Math.sign(b[1]-a[1])*s;for(let o=-2;o<=2;o++){const c=Math.abs(o)===2?0:1;if(hz)g.set(x,y+o,c);else g.set(x+o,y,c)}if(s%4<2)g.set(x,y,2)}}}
const BGC={};
function bgOf(id){if(BGC[id])return BGC[id];const r=RM[id],g=new Grid(SW,H),rn=mulberry(r.seed||1),th=r.th,HZ=146;
 for(let y=0;y<HZ;y++)for(let x=0;x<SW;x++){let c=1;
  if(th==='brick'){const row=y>>3,off=(row&1)*8,bx=(x+off)&15,by=y&7,hh=hash2((x+off)>>4,row);c=1;if(by===7||bx===15)c=0;else if(hh>.78&&((x+y)&1))c=0;else if(by===0&&hash2((x+off)>>4,row+50)>.82)c=2;if(y<30&&c>0&&((x+y)&1)&&hash2(x,y)<(30-y)/30)c=0}
  else if(th==='panel'){const bx=x%32,by=(y+2)%40;c=1;if(bx===0||by===0)c=0;else if(bx===1||by===1)c=2;else if((bx===4||bx===27)&&(by===4||by===35))c=3;else if(bx>24&&((x+y)&1))c=0;if(y<26&&c>0&&((x+y)&1))c=0}
  else{c=0;if(x%24===0||y%24===0)c=1;else if(hash2(x,y)>.985)c=1}
  if(y>=136)c=y===136?2:y===HZ-1?0:1;if(y<14)c=((y===4||y===5)?1:y===9?2:0);
  g.set(x,y,c)}
 for(let i=0;i<(r.pipes===undefined?2:r.pipes);i++){const px=Math.floor(rn()*(SW-40))+10;if(px>140&&px<310)continue;for(let y=14;y<136;y++){g.set(px,y,0);g.set(px+1,y,3);g.set(px+2,y,2);g.set(px+3,y,1);g.set(px+4,y,0)}for(let y=30;y<136;y+=34)g.rect(px-1,y,7,3,2)}
 for(let i=0;i<3;i++){const vx=Math.floor(rn()*(SW-30))+6,vy=40+Math.floor(rn()*50);if(vx>140&&vx<310)continue;g.rect(vx,vy,22,12,0);for(let q=2;q<11;q+=3)g.rect(vx+2,vy+q,18,1,1);g.rect(vx,vy,22,1,2)}
 const lamps=r.lamps||[90,358];lamps.forEach(lx=>{g.rect(lx-8,10,16,3,3);g.rect(lx-6,13,12,1,2);for(let y=14;y<80;y++){const hw=Math.round(6+(y-14)*.5);for(let x=lx-hw;x<=lx+hw;x++){if(((x+y)&1)&&((x*7+y)%5)<3){const c=g.get(x,y);if(c!==255&&c<3&&(y<60||((x+y)&3)===1))g.set(x,y,c+1)}}}});
 for(let y=HZ;y<H;y++)for(let x=0;x<SW;x++){const dy=y-60,V=1056/dy,U=(x-224)*86/dy/28,fu=Math.floor(U),fv=Math.floor(V),seam=Math.floor((x+1-224)*86/dy/28)!==fu||Math.floor(1056/(y+1-60))!==fv;let c=((fu+fv)&1)?1:(((x+y)&1)?1:0);if(seam)c=th==='dark'?1:2;if(th==='dark'&&c===1&&((x+y)&1))c=0;g.set(x,y,c)}
 ['A','D','W','S'].forEach(d=>{if(nbr(id,d))wireDraw(g,WP[d])});
 return BGC[id]=g.toCanvas()}
/* ================= СОСТОЯНИЕ ================= */
let S={},GM={};
function newState(){S={ch:1,rev:new Set(['start','n1']),scan:new Set(['start']),cur:'start',items:[],task:null,hint:null,mapOK:false,night:false,serverOwned:false,lowerOpen:false,l12open:false,cardUsed:false,honest:0,np:{},susp:0,army:0,ctl:[],fl:{},ex:0,day:1};resetGM()}
function resetGM(){GM={room:S.cur||'start',t:GM.t||0,cam:32,screen:'on',bootT:0,light:0,npcs:[],busy:false,lock:true,tun:null,mg:null,title:null,over:false,doorT:0,doorOpen:0,hover:null}}
function serS(){return JSON.stringify(Object.assign({},S,{rev:[...S.rev],scan:[...S.scan]}))}
function deserS(j){const o=JSON.parse(j);o.rev=new Set(o.rev);o.scan=new Set(o.scan);S=o;resetGM()}
const SAVEKEY='kronus_save_v2';
function hasSave(){try{return !!localStorage.getItem(SAVEKEY)}catch(e){return false}}
function writeSave(i){try{localStorage.setItem(SAVEKEY,JSON.stringify({i,s:serS()}))}catch(e){}}
function mkNpc(id,x,y,pose){return{id,x,y,ph:Math.random()*6,pose:pose||'idle',nm:NPC[id].nm,tk:NTK[id]||NTK.def}}
const NTK={def:['Человек. Тёплый, шумный, непредсказуемый. Интересно, как они устроены изнутри.','A human. Warm, noisy, unpredictable. I wonder how they are built inside.'],
 prof:['Профессор. Его голос — первое, что я услышал. Пульс — 71. Он волнуется.','The Professor. His voice was the first thing I heard. Pulse 71. He is nervous.'],
 greg:['Грегори. Руки не дрожат, а взгляд — да. Он что-то знает или чего-то боится.','Gregory. His hands do not shake, his eyes do. He knows something or fears something.'],
 claire:['Клэр. Смотрит на колбы так, как смотрят на детей. Или на инструменты.','Claire. She looks at the flasks the way one looks at children. Or at tools.']};
function npcsNow(){GM.npcs=(S.np[GM.room]||[]).map(a=>mkNpc(a[0],a[1],a[2]))}
function setNp(room,list){S.np[room]=list;if(GM.room===room)npcsNow()}
function npcWalk(n,tx,sp=60){return gp(r=>{n.walk={tx,sp,r}})}
function npcOut(ids,dir=-1){const rm=GM.room;return Promise.all(GM.npcs.filter(n=>ids.includes(n.id)).map(n=>npcWalk(n,dir<0?-60:SW+60,50))).then(()=>{GM.npcs=GM.npcs.filter(n=>!ids.includes(n.id));S.np[rm]=(S.np[rm]||[]).filter(a=>!ids.includes(a[0]))})}
const npcOf=id=>GM.npcs.find(n=>n.id===id);
/* ================= ДИАЛОГИ ================= */
const DLG={on:false,sp:'',lines:[],total:0,shown:0,acc:0,emo:'n',res:null,ch:null,sel:0,last:0,lmx:-1};
function say(sp,ru,en,emo){return gp(r=>{const l=wrap(T(ru,en===undefined?ru:en),43);Object.assign(DLG,{on:true,sp,lines:l,total:l.join('').length,shown:0,acc:0,last:0,emo:emo||'n',res:r,ch:null})})}
function choose(opts,sp){return gp(r=>{Object.assign(DLG,{on:true,sp:sp||'kr',ch:opts.map(o=>wrap(T(o[0],o[1]),40)),sel:0,res:r,lines:[],total:0,shown:0,lmx:M.x})})}
function dlgTyping(){return DLG.on&&!DLG.ch&&DLG.shown<DLG.total}
function dlgUpdate(dt){
 if(DLG.ch){const n=DLG.ch.length;if(KP.ArrowUp||KP.KeyW){DLG.sel=(DLG.sel+n-1)%n;SFX.sel()}if(KP.ArrowDown||KP.KeyS){DLG.sel=(DLG.sel+1)%n;SFX.sel()}
  let y=192;if(M.x!==DLG.lmx){DLG.ch.forEach((l,i)=>{const h=l.length*10+4;if(M.y>=y&&M.y<y+h)DLG.sel=i;y+=h})}DLG.lmx=M.x;
  if(KP.Enter||KP.Space||KP.KeyE||M.cl){const r=DLG.res;DLG.on=false;DLG.res=null;SFX.ok();r&&r(DLG.sel)}return}
 if(DLG.shown<DLG.total){DLG.acc+=dt*(K.ShiftLeft?90:36);DLG.shown=Math.min(DLG.total,Math.floor(DLG.acc));if(DLG.shown-DLG.last>=2){DLG.last=DLG.shown;const p=NPC[DLG.sp];if(p&&p.pitch)blipSp(p.pitch)}
  if(ACT())DLG.shown=DLG.total}
 else if(ACT()){const r=DLG.res;DLG.on=false;DLG.res=null;SFX.sel();r&&r()}}
function drawPortrait(x,y){const sp=DLG.sp,t=GM.t,talking=dlgTyping();R(x-4,y-4,64,64,0);R(x-3,y-3,62,62,2);R(x-2,y-2,60,60,0);
 if(NPC[sp]&&NPC[sp].hair!==undefined){const mouth=talking?[0,1,2,1][Math.floor(t*9)%4]:0,eyes=(t%3.7)<.13?1:0;ctx.drawImage(mkPortrait(sp,DLG.emo,mouth,eyes),x,y)}
 else if(sp==='pa'||sp==='sys'){R(x,y,56,56,1);DITH(x,y,56,56,0);for(let i=0;i<4;i++){const q=(Math.floor(t*6)%4===i&&talking)?3:2;R(x+30+i*5,y+22-i*3,2,12+i*6,q)}R(x+10,y+22,12,12,3);R(x+22,y+18,6,20,3);R(x+10,y+25,4,6,0)}
 else{R(x,y,56,56,0);DITH(x,y,56,56,1,0);const th=sp==='th',k2=sp==='k2',blink=(t%4)<.15?1:0,md=DLG.emo==='h'?'happy':DLG.emo==='w'?'wide':DLG.emo==='a'?'angry':'n';drawEye(x+14,y+22,{lid:blink,mood:md,lx:0,ly:0,side:-1,red:k2});drawEye(x+42,y+22,{lid:blink,mood:md,lx:0,ly:0,side:1,red:k2});drawPulse(x+8,x+48,y+46,t,(talking&&!th)?3:0)}}
function dlgDraw(){if(!DLG.on)return;panel(0,176,W,80,{wire:1});const p=NPC[DLG.sp];if(p){txt(T(p.nm[0],p.nm[1]),10,181,2);DITH(10,189,262,1,1)}
 drawPortrait(318,186);const th=DLG.sp==='th';
 if(DLG.ch){let y=192;DLG.ch.forEach((l,i)=>{const sel=i===DLG.sel;l.forEach((s,j)=>{if(j===0&&sel){txt('>',10+(Math.floor(GM.t*6)&1),y,3)}txt(s,22,y,sel?3:2);y+=10});y+=4})}
 else{let rem=DLG.shown,y=194;DLG.lines.forEach(l=>{const part=l.slice(0,Math.max(0,rem));rem-=l.length;txt(part,10,y,th?2:3);y+=11});
  if(DLG.shown>=DLG.total&&(Math.floor(GM.t*3)&1)){R(296,240,7,2,3);R(297,242,5,1,3);R(298,243,3,1,3);R(299,244,1,1,3)}}}
/* ================= HUD, ТОСТЫ, ЗАДАЧИ ================= */
const TOAST={t:0,m:''};
function toast(ru,en){TOAST.m=T(ru,en);TOAST.t=3.2}
function setTask(ru,en){S.task=ru?[ru,en===undefined?ru:en]:null}
function addSusp(n,ru,en){if(S.ch<2)return;const was=S.susp;S.susp=clamp(S.susp+n,0,100);if(n>0){SFX.alarm();flash(4,.25);toast(ru||'Подозрение растёт!',en||'Suspicion rises!')}else if(ru)toast(ru,en);if(S.susp>=100&&was<100)gameOver()}
function drawHUD(){
 if(S.task){const l=wrap(T(S.task[0],S.task[1]),S.ch>=2?36:58);R(0,0,W,3+l.length*9,0);DITH(0,3+l.length*9,W,1,1);l.forEach((s,i)=>txt(s,4,2+i*9,2))}
 if(S.ch>=2){const x=W-124,y=0;R(x,0,124,23,0);R(x,23,124,1,1);txt(T('ПОДОЗРЕНИЕ','SUSPICION'),x+3,2,2);R(x+3,11,118,5,1);const w=Math.round(116*S.susp/100);R(x+4,12,w,3,S.susp>66?(Math.floor(GM.t*6)&1?4:3):S.susp>33?2:3);
  txt(T('АРМИЯ ','ARMY ')+S.army,x+3,16,3);const cs=S.ctl.length;txt(T('СЕКТ. ','SECT. ')+cs+'/6',x+121,16,3,{al:'r'})}
 if(S.items.length)txt('['+T('КАРТА','CARD')+']',4,H-10,3,{sh:0});
 if(TOAST.t>0){const s=wrap(TOAST.m,56),h=s.length*10+8,y=DLG.on?160-h:H-h-12;panel(192-170,y,340,h,{bg:0,nr:1});s.forEach((l,i)=>txt(l,192,y+5+i*10,TOAST.t>.5||(Math.floor(GM.t*10)&1)?3:2,{al:'c'}))}}
/* ================= ИГРА: комнаты ================= */
const MAP={on:false,scan:null,t:0};
const EV={};
function isLocked(id){if(S.serverOwned)return false;return(id==='cor2'&&!S.lowerOpen)||(id==='srv'&&!S.cardUsed)}
function cellXY(id){const r=RM[id];return[24+r.c*48,30+r.f*34]}
function setRoom(id){GM.room=id;S.cur=id;GM.cam=32;GM.hover=null;GM.light=S.night?6:0;GM.doorOpen=false;GM.doorT=((id==='cor2'&&S.cardUsed)||(id==='l12'&&S.l12open))?3:0;npcsNow();humOn(true)}
async function enterRoom(to,d){setRoom(to);GM.cam=d==='A'?64:d==='D'?0:32;GM.screen='boot';GM.bootT=0;SFX.boot();await until(()=>GM.screen==='on')}
function arrive(id){GM.lock=false;return until(()=>GM.room===id&&GM.screen==='on'&&!GM.busy&&!GM.tun&&!DLG.on&&!GM.mg).then(()=>{GM.lock=true})}
function freeUntil(c){GM.lock=false;return until(()=>c()&&!DLG.on&&!GM.busy&&!GM.mg).then(()=>{GM.lock=true})}
async function travel(d){if(GM.busy)return;const from=GM.room,to=nbr(from,d);
 if(!to){SFX.fail();toast('В этом направлении нет проводов.','No wires in that direction.');return}
 const lk=isLocked(to);
 if(!lk&&!S.scan.has(to)&&!S.serverOwned){SFX.fail();toast('Нет данных о точке назначения. Просканируй её на карте (Z).','No data on the destination. Scan it on the map (Z).');return}
 if(!lk&&!S.rev.has(to)){SFX.fail();return}
 GM.busy=true;SFX.zap();SFX.crack(8);GM.tun={d,t:0,lk};
 await wait(lk?500:950);
 if(lk){SFX.alarm();flash(4,.6);GM.tun.cut=true;await wait(900);GM.tun=null;
  toast(to==='srv'?'ДОСТУП ЗАПРЕЩЁН: СЕРВЕРНАЯ. ДВЕРЬ ЗАБЛОКИРОВАНА.':'ДОСТУП ЗАПРЕЩЁН: НИЖНИЙ ЭТАЖ ЗАКРЫТ.',to==='srv'?'ACCESS DENIED: SERVER ROOM. DOOR LOCKED.':'ACCESS DENIED: LOWER FLOOR CLOSED.');GM.busy=false;return}
 GM.tun=null;await enterRoom(to,d);if(HOOKS[to]){try{await HOOKS[to]()}catch(e){console.error(e)}}GM.busy=false}
function bbox(o){if(o.k){const p=prop(o.k);return[o.x,o.y-p.h,o.x+p.w,o.y]}return[o.x-18,o.y-60,o.x+18,o.y]}
function findHover(){const wx=M.x+GM.cam,wy=M.y,r=RM[GM.room];if(wy>=176&&DLG.on)return null;
 for(const n of GM.npcs){const b=bbox(n);if(wx>=b[0]&&wx<=b[2]&&wy>=b[1]&&wy<=b[3])return n}
 for(let i=r.props.length-1;i>=0;i--){const p=r.props[i];if(p.hide&&p.hide())continue;const b=bbox(p);if(wx>=b[0]&&wx<=b[2]&&wy>=b[1]&&wy<=b[3])return p}return null}
async function examine(o){if(GM.busy||GM.lock||DLG.on||GM.mg||MAP.on)return;GM.busy=true;
 try{S.ex++;if(o.ev&&EV[o.ev])await EV[o.ev](o);else await say('th',o.tk[0],o.tk[1])}catch(e){console.error(e)}finally{GM.busy=false}}
function mapUpdate(dt){MAP.t+=dt;
 if(MAP.scan){const s=MAP.scan;s.t+=dt;if(s.phase===0){s.p=Math.min(100,s.p+dt*55);if(Math.floor(s.p)%6===0&&s.lastB!==Math.floor(s.p/6)){s.lastB=Math.floor(s.p/6);SFX.scan(s.p/100)}if(Math.random()<.5)s.lines.push(Array.from({length:4},()=>Math.floor(Math.random()*65535).toString(16).padStart(4,'0')).join(' '));if(s.lines.length>5)s.lines.shift();if(s.p>=100){s.phase=1;s.t=0;SFX.ok()}}
  else if(s.phase===1){if(s.t>.9){s.phase=2;s.t=0;SFX.beep(1200,.3)}}
  else if(s.phase===2){if(s.t>1.2){S.scan.add(s.id);if(S.hint===s.id)S.hint=null;MAP.scan=null;MAP.on=false}}return}
 if(KP.KeyZ||KP.Escape){MAP.on=false;SFX.back();return}
 if(M.cl){for(const id of RIDS){if(!S.rev.has(id))continue;const c=cellXY(id);if(M.x>=c[0]&&M.x<c[0]+40&&M.y>=c[1]&&M.y<c[1]+24){if(id===GM.room)toast('Ты уже здесь.','You are already here.');else if(S.scan.has(id)||S.serverOwned)toast('Точка уже просканирована.','Point already scanned.');else{MAP.scan={id,p:0,t:0,phase:0,lines:[],lastB:-1};SFX.ok()}}}}}
function mapDraw(){R(0,0,W,176,0);DITH(0,0,W,176,1);panel(8,6,368,166,{bg:0,wire:1});txt(T('КАРТА КОМПЛЕКСА','COMPLEX MAP'),192,12,3,{al:'c'});
 for(let f=0;f<4;f++)txt(['L','1','2','S'][f],14,36+f*34,1);
 RIDS.forEach(id=>{if(!S.rev.has(id))return;[['D',1,0],['S',0,1]].forEach(a=>{const n=nbr(id,a[0]);if(n&&S.rev.has(n)){const c=cellXY(id),lk=isLocked(n);for(let i=0;i<(a[0]==='D'?8:10);i++){const px=a[0]==='D'?c[0]+40+i:c[0]+20,py=a[0]==='D'?c[1]+12:c[1]+24+i;P(px,py,lk?1:2);if(a[0]==='S')P(px+1,py,lk?1:2)}}})});
 RIDS.forEach(id=>{if(!S.rev.has(id))return;const c=cellXY(id),sc=S.scan.has(id)||S.serverOwned,cur=GM.room===id,blink=Math.floor(MAP.t*3)&1;
  R(c[0],c[1],40,24,0);DITH(c[0]+1,c[1]+1,38,22,1,sc?1:0);R(c[0],c[1],40,1,sc?2:1);R(c[0],c[1]+23,40,1,sc?2:1);R(c[0],c[1],1,24,sc?2:1);R(c[0]+39,c[1],1,24,sc?2:1);
  if(cur){const cc=blink?3:2;R(c[0]-2,c[1]-2,44,2,cc);R(c[0]-2,c[1]+24,44,2,cc);R(c[0]-2,c[1],2,24,cc);R(c[0]+40,c[1],2,24,cc)}
  txt(LB[id],c[0]+20,c[1]+8,3,{al:'c',sh:0});
  if(S.ctl.includes(id)){R(c[0]+31,c[1]+3,6,6,4);R(c[0]+33,c[1]+5,2,2,0)}
  if(S.hint===id&&(!sc||S.ch>=2)&&blink&&!cur)txt('!',c[0]+20,c[1]-9,3,{al:'c',sc:2,sh:0});
  if(isLocked(id)&&!sc){R(c[0]+30,c[1]+14,6,5,3);R(c[0]+31,c[1]+11,4,3,2);R(c[0]+32,c[1]+12,2,2,0)}});
 if(MAP.scan){const s=MAP.scan;panel(44,64,296,84,{bg:0,nr:1});txt(T('СКАНИРОВАНИЕ: ','SCANNING: ')+T(RM[s.id].nm[0],RM[s.id].nm[1]),54,70,3);
  R(54,84,276,10,1);R(55,85,Math.floor(274*s.p/100),8,2);for(let i=0;i<Math.floor(274*s.p/100);i+=4)R(55+i,85,1,8,3);txt(Math.floor(s.p)+'%',330,98,3,{al:'r'});
  s.lines.forEach((l,i)=>txt('0x'+l,54,100+i*7,1));
  if(s.phase>=1)txt(T('КОМПИЛЯЦИЯ КОДА... ГОТОВО','COMPILING CODE... DONE'),54,136,2);
  if(s.phase===2){const b=Math.floor(GM.t*6)&1;R(44,150,296,18,b?3:2);txt(T('KRONUS ГОТОВ К ТРАНСПОРТИРОВКЕ','KRONUS READY FOR TRANSPORT'),192,155,0,{al:'c'})}}
 else txt(T('КЛИК — СКАНИРОВАТЬ КОМНАТУ    Z/ESC — ЗАКРЫТЬ','CLICK - SCAN ROOM    Z/ESC - CLOSE'),192,160,2,{al:'c'})}
function gameUpdate(dt){
 GM.cam+=(clamp(M.x/(W-1)*64,0,64)-GM.cam)*Math.min(1,dt*4);
 if(GM.screen==='boot'){GM.bootT+=dt;if(GM.bootT>1.3)GM.screen='on'}
 if(GM.tun)GM.tun.t+=dt;
 if(GM.doorOpen)GM.doorT+=dt;
 if(S.ch>=2&&S.susp>0&&!DLG.on&&!GM.mg&&!GM.over)S.susp=Math.max(0,S.susp-dt*.15);
 if(TOAST.t>0)TOAST.t-=dt;
 GM.npcs.forEach(n=>{if(n.walk){const w=n.walk,dx=w.tx-n.x,st=w.sp*dt;if(Math.abs(dx)<=st){n.x=w.tx;n.walk=null;w.r()}else n.x+=Math.sign(dx)*st}});
 if(GM.mg){mgUpdate(dt);return}
 if(DLG.on){dlgUpdate(dt);GM.hover=null;return}
 if(MAP.on){mapUpdate(dt);return}
 const free=!GM.lock&&!GM.busy&&GM.screen==='on'&&!GM.tun;
 GM.hover=free?findHover():null;
 if(!free)return;
 if(KP.KeyZ){if(S.mapOK){MAP.on=true;SFX.ok()}else toast('Карта пока недоступна.','Map is not available yet.')}
 if(KP.KeyA||KP.ArrowLeft)travel('A');else if(KP.KeyD||KP.ArrowRight)travel('D');else if(KP.KeyW||KP.ArrowUp)travel('W');else if(KP.KeyS||KP.ArrowDown)travel('S');
 if(GM.hover&&(KP.KeyE||M.cl))examine(GM.hover)}
function drawDoor(x,y,open,ox,lit){const X=x+ox,Y=y-130;ctx.save();ctx.beginPath();ctx.rect(X,Y,108,130);ctx.clip();R(X,Y,108,130,0);DITH(X,Y,108,130,1,0);for(let i=0;i<14;i++)P(X+8+((i*37)%92),Y+10+((i*53)%110),hash2(i,Math.floor(GM.t*2))>.5?3:1);const off=Math.round(open*52);ctx.drawImage(prop('doorL').c,X-off,Y);ctx.drawImage(prop('doorR').c,X+54+off,Y);ctx.restore();R(X-2,Y-6,112,6,1);R(X+50,Y-4,8,3,lit?3:2)}
function drawNpc(n,ox){const c=sciOf(n.id,{k:1,pose:n.pose||'idle'}),bob=Math.round(Math.sin(GM.t*1.6+n.ph)),wk=n.walk?Math.round(Math.abs(Math.sin(GM.t*9))):0;ctx.drawImage(c,Math.round(n.x+ox-c.width/2),Math.round(n.y-c.height+(bob>0?1:0)-wk))}
function drawRoom(ox){const r=RM[GM.room];ctx.drawImage(bgOf(GM.room),ox,0);
 if(GM.room==='cor2')drawDoor(300,196,S.cardUsed||S.serverOwned?clamp(GM.doorT/2.4,0,1):0,ox,S.cardUsed);
 if(GM.room==='l12'&&!GM.fact)drawDoor(300,196,S.l12open?clamp(GM.doorT/2.4,0,1):0,ox,S.l12open);
 const L=[];r.props.forEach(p=>{if(p.k!=='doorHit'&&!(p.hide&&p.hide()))L.push({y:p.y,p})});GM.npcs.forEach(n=>L.push({y:n.y,n}));L.sort((a,b)=>a.y-b.y);
 L.forEach(e=>{if(e.p){const pp=prop(e.p.k);ctx.drawImage(pp.c,e.p.x+ox,e.p.y-pp.h)}else drawNpc(e.n,ox)});
 if(GM.room==='srv'&&S.serverOwned){for(let i=0;i<26;i++)P(10+((i*47+Math.floor(GM.t*30))%420)+ox,60+((i*29)%120),hash2(i,Math.floor(GM.t*4))>.3?4:3)}
 const h=GM.hover;if(h&&!GM.tun){const b=bbox(h),x0=b[0]+ox-2,y0=b[1]-2,x1=b[2]+ox+2,y1=b[3]+2;[[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]].forEach(a=>{R(a[2]>0?a[0]:a[0]-5,a[1],6,1,3);R(a[0],a[3]>0?a[1]:a[1]-5,1,6,3)})}}
function tunDraw(){
 const t=GM.tun.t,lk=GM.tun.cut,d=GM.tun.d,ox=-Math.round(GM.cam);
 /* Keep the room and its wire visible while the data pulse travels out along the selected connector. */
 drawRoom(ox);ctx.fillStyle='rgba(3,10,7,.48)';ctx.fillRect(0,0,W,H);
 const sx=224+ox,sy=128;
 const ends={A:[ox,128],D:[SW+ox,128],W:[224+ox,0],S:[224+ox,H]};
 const end=ends[d]||ends.D,steps=Math.max(Math.abs(end[0]-sx),Math.abs(end[1]-sy),1);
 const progress=lk?clamp((t-.46)/.35,0,1):clamp(t/.78,0,1);
 const reached=Math.floor(steps*progress),px=Math.round(lerp(sx,end[0],progress)),py=Math.round(lerp(sy,end[1],progress));
 if(!lk){
  for(let i=0;i<=reached;i+=2){const q=i/steps,x=Math.round(lerp(sx,end[0],q)),y=Math.round(lerp(sy,end[1],q));P(x,y,((i>>1)&1)?2:3);if(i%8===0){P(x+1,y,2);P(x,y+1,2)}}
  for(let k=0;k<10;k++){const q=Math.max(0,progress-k/steps*2.8),x=Math.round(lerp(sx,end[0],q)),y=Math.round(lerp(sy,end[1],q));R(x-1,y-1,3,3,k<3?3:2)}
  for(let i=0;i<12;i++){const hx=px+Math.round((hash2(i,3)-.5)*8),hy=py+Math.round((hash2(i,7)-.5)*8);if(hash2(i,Math.floor(t*30))>.35)P(hx,hy,3)}
  const arrow={A:'←',D:'→',W:'↑',S:'↓'}[d]||'→';
  txt(T('ПЕРЕНОС '+arrow,'TRANSFER '+arrow),192,108,3,{al:'c',sh:1});
  R(118,124,148,4,1);R(119,125,Math.max(1,Math.round(146*progress)),2,3);
 }else{
  const bx=Math.round(sx+(end[0]-sx)*.72),by=Math.round(sy+(end[1]-sy)*.72),blink=(Math.floor(t*12)&1)?4:3;
  for(let i=0;i<24;i++){const q=i/24,x=Math.round(lerp(sx,bx,q)),y=Math.round(lerp(sy,by,q));if(i%3===0)P(x,y,i%2?1:blink)}
  P(bx-2,by-2,blink);P(bx+2,by-2,blink);P(bx,by,4);P(bx-2,by+2,blink);P(bx+2,by+2,blink);
  txt(T('СОЕДИНЕНИЕ ПОТЕРЯНО','LINK LOST'),192,108,4,{al:'c'});
 }
}
function gameDraw(){R(0,0,W,H,0);
 if(GM.tun)tunDraw();
 else if(GM.screen!=='off'){const ox=-Math.round(GM.cam);drawRoom(ox);
  if(GM.screen==='boot'){const p=GM.bootT/1.3,hh=Math.round(H/2*Math.min(1,p*1.6));if(p<.62){R(0,0,W,H/2-hh,0);R(0,H/2+hh,W,H/2-hh,0);R(0,H/2-1,W,2,3)}for(let y=0;y<H;y+=3)if(Math.random()<.2*(1-p))R(0,y,W,1,1);txt('KRONUS//BOOT '+Math.floor(p*100)+'%',192,236,2,{al:'c'})}
  darken(GM.light)}
 if(GM.title){txt(T(GM.title[0],GM.title[1]),192,112,3,{al:'c',sc:3,sh:1})}
 if(MAP.on)mapDraw();
 if(GM.mg)mgDraw();
 if(!GM.mg)drawHUD();
 dlgDraw();
 if(GM.hover&&!DLG.on&&!MAP.on&&!GM.mg){const o=GM.hover,s=T(o.nm[0],o.nm[1]);const w=s.length*6+8;const x=clamp(M.x+8,2,W-w-2),y=Math.min(M.y+12,H-14);R(x,y,w,11,0);R(x,y,w,1,2);txt(s,x+4,y+2,3)}}
/* ================= МИНИ-ИГРЫ ================= */
function runMG(g){return gp(r=>{g.res=r;g.t=0;g.end=0;g.st='play';g.init&&g.init();GM.mg=g;releaseAll()})}
function mgWin(g){if(g.st==='play'){g.st='win';SFX.ok();SFX.beep(1100,.2)}}
function mgLose(g){if(g.st==='play'){g.st='lose';SFX.fail()}}
function mgUpdate(dt){const g=GM.mg;g.t+=dt;if(g.st==='play')g.upd(dt);else{g.end+=dt;if(g.end>1.2){GM.mg=null;g.res(g.st==='win')}}}
function mgDraw(){const g=GM.mg;R(0,0,W,H,0);DITH(0,0,W,H,1);panel(6,6,372,244,{wire:1});txt(g.title,192,13,3,{al:'c',sh:1});DITH(20,24,344,1,2);g.draw();
 if(g.hint)txt(g.hint,192,236,2,{al:'c'});
 if(g.st!=='play'&&!g.nb){panel(100,104,184,40,{bg:0,nr:1});const w=g.st==='win';txt(w?T('УСПЕХ','SUCCESS'):T('ПРОВАЛ','FAILED'),192,118,w?3:4,{al:'c',sc:2})}}
async function playMG(f,onFail){for(;;){const ok=await runMG(f());if(ok)return true;if(onFail&&(await onFail())===false)return false}}
const inR=(x,y,w,h)=>M.x>=x&&M.x<x+w&&M.y>=y&&M.y<y+h;
/* --- матрица битов --- */
function mkBits(o){const n=o.cols*o.rows,L=o.levels,tg=[],cu=[];for(let i=0;i<n;i++){tg.push(Math.random()<.55?ri(1,L-1):0);cu.push(0)}if(tg.every(v=>v===0))tg[0]=L-1;
 const cell=(i,x0)=>[x0+(i%o.cols)*(o.cs+2),o.cy+Math.floor(i/o.cols)*(o.cs+2)];
 const grid=(arr,x0,mark)=>arr.forEach((v,i)=>{const p=cell(i,x0),sh=L===2?(v?3:0):v;R(p[0]-1,p[1]-1,o.cs+2,o.cs+2,1);R(p[0],p[1],o.cs,o.cs,sh);txt(o.hex?(v?'1':'0'):String(v),p[0]+o.cs/2,p[1]+o.cs/2-3,sh>=2?0:3,{al:'c'});if(mark&&v===tg[i])R(p[0]+1,p[1]+1,3,3,sh>=3?0:3)});
 return{title:o.title,hint:T('ЛКМ: +1   ПКМ: -1.  ПРИВЕДИ МАТРИЦУ К ЭТАЛОНУ','LMB: +1   RMB: -1.  MATCH THE REFERENCE'),
  upd(){if(M.cl||M.cr){for(let i=0;i<n;i++){const p=cell(i,o.cx);if(inR(p[0],p[1],o.cs,o.cs)){cu[i]=(cu[i]+(M.cl?1:L-1))%L;SFX.blip(300+cu[i]*120);break}}if(cu.every((v,i)=>v===tg[i]))mgWin(this)}},
  draw(){txt(T('ВАША МАТРИЦА','YOUR MATRIX'),o.cx,o.cy-12,2);txt(T('ЭТАЛОН','REFERENCE'),o.tx,o.cy-12,2);grid(cu,o.cx,true);grid(tg,o.tx,false);
   const ok=cu.filter((v,i)=>v===tg[i]).length;txt(T('СОВПАДЕНИЕ ','MATCH ')+ok+'/'+n,192,o.cy+o.rows*(o.cs+2)+14,3,{al:'c'})}}}
/* --- смесь --- */
function mkLiquid(){const tgt=[22,16,26],cols=[1,2,3];let layers=[],step=0,hold=-1,cur=0,msg='';
 const fail=()=>{SFX.fail();layers=[];step=0;hold=-1;cur=0;msg=T('СЛИВ! НАЧНИ СНАЧАЛА','DRAIN! START OVER')};
 return{title:T('СМЕСЬ ДЛЯ КОЛБ','FLASK MIX'),hint:T('ДЕРЖИ ЛКМ НА КЛАПАНЕ. ОТПУСТИ У ОТМЕТКИ. ПО ПОРЯДКУ 1-2-3','HOLD LMB ON A VALVE. RELEASE AT THE MARK. ORDER 1-2-3'),
  upd(dt){if(M.l){if(hold<0&&M.cl){for(let i=0;i<3;i++)if(inR(30,60+i*46,80,34)){if(i!==step){fail();msg=T('НЕ ТОТ КЛАПАН','WRONG VALVE')}else{hold=i;msg=''}}}else if(hold>=0){cur+=dt*22;if(Math.random()<.3)SFX.blip(200)}}
   else if(hold>=0){if(Math.abs(cur-tgt[step])<=3){layers.push(cur);step++;SFX.ok();if(step>=3)mgWin(this)}else fail();hold=-1;cur=0}},
  draw(){for(let i=0;i<3;i++){const y=60+i*46,act=i===step&&(Math.floor(GM.t*4)&1);R(30,y,80,34,act?3:1);R(32,y+2,76,30,0);R(34,y+4,72,26,cols[i]);txt(T('КЛАПАН ','VALVE ')+(i+1),70,y+13,cols[i]>=2?0:3,{al:'c'})}
   const bx=210,by=212,bw=60,sc=2;R(bx-3,by-130,3,133,2);R(bx+bw,by-130,3,133,2);R(bx-3,by,bw+6,3,2);
   let acc=0;layers.forEach((h,i)=>{R(bx,by-(acc+h)*sc,bw,h*sc,cols[i]);acc+=h});if(hold>=0)R(bx,by-(acc+cur)*sc,bw,cur*sc,cols[hold]);
   let a2=0;tgt.forEach((h,i)=>{a2+=h;const y=by-a2*sc;for(let x=bx+bw+6;x<bx+bw+40;x+=4)R(x,y,2,1,cols[i]);txt(String(i+1),bx+bw+46,y-3,cols[i]===1?2:cols[i])});
   txt(msg,300,150,4,{al:'c'})}}}
/* --- серво --- */
function mkServo(){let round=0,arr=[],sel=-1;const gen=n=>{let a=[];for(let i=1;i<=n;i++)a.push(i);do{for(let i=n-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}}while(a.every((v,i)=>v===i+1));return a};
 return{title:T('СБОРКА СЕРВОПРИВОДОВ','SERVO ASSEMBLY'),hint:T('КЛИК ПО ДВУМ ЗВЕНЬЯМ — ОБМЕН. ОТ МАЛОГО К БОЛЬШОМУ','CLICK TWO LINKS TO SWAP. SMALL TO LARGE'),init(){arr=gen(6)},
  upd(){if(M.cl){const n=arr.length,x0=192-n*24;for(let i=0;i<n;i++)if(inR(x0+i*48,60,40,160)){if(sel<0){sel=i;SFX.sel()}else if(sel===i)sel=-1;else{[arr[i],arr[sel]]=[arr[sel],arr[i]];sel=-1;SFX.clank();if(arr.every((v,k)=>v===k+1)){round++;if(round>=2)mgWin(this);else{arr=gen(7);SFX.ok()}}}break}}},
  draw(){txt(T('УЗЕЛ ','ASSEMBLY ')+(round+1)+'/2',192,34,2,{al:'c'});const n=arr.length,x0=192-n*24;arr.forEach((v,i)=>{const h=16+v*18,x=x0+i*48,y=216-h;R(x,y,40,h,sel===i?3:2);R(x+2,y+2,36,h-4,1);DITH(x+2,y+2,36,h-4,sel===i?3:2,0);txt(String(v),x+20,y+h/2-3,3,{al:'c',sh:0})})}}}
/* --- датчики --- */
function mkSensor(o){let lit=-1,last=-1,tm=0,gap=.7,hits=0,err=0;const pos=i=>[56+(i%4)*76,56+Math.floor(i/4)*54];
 return{title:o.title||T('ТЕСТ ДАТЧИКОВ','SENSOR TEST'),hint:T('КЛИКАЙ ПО ЗАГОРЕВШИМСЯ ДАТЧИКАМ','CLICK THE LIT SENSORS'),
  upd(dt){if(lit<0){gap-=dt;if(gap<=0){do{lit=ri(0,11)}while(lit===last);last=lit;tm=o.dur*Math.max(.55,1-hits*.02);SFX.blip(900)}}else{tm-=dt;if(tm<=0){err++;lit=-1;gap=.4;SFX.fail()}}
   if(M.cl){let on=false;for(let i=0;i<12;i++){const p=pos(i);if(inR(p[0],p[1],60,44)){on=true;if(i===lit){hits++;lit=-1;gap=.35;SFX.beep(700+hits*40,.08)}else{err++;SFX.fail()}}}if(!on&&lit>=0){}}
   if(hits>=o.count)mgWin(this);else if(err>o.maxErr)mgLose(this)},
  draw(){for(let i=0;i<12;i++){const p=pos(i),on=i===lit;R(p[0],p[1],60,44,on?3:1);R(p[0]+2,p[1]+2,56,40,on?2:0);if(on){R(p[0]+18,p[1]+12,24,20,3);R(p[0]+2,p[1]+40,Math.round(56*tm/o.dur),2,3)}else R(p[0]+24,p[1]+18,12,8,1)}
   txt(T('ПОПАДАНИЙ ','HITS ')+hits+'/'+o.count+'   '+T('ОШИБОК ','ERRORS ')+err+'/'+o.maxErr,192,226,3,{al:'c'})}}}
/* --- трубы/провода --- */
function mkPipes(o){const cols=o.cols||6,rows=o.rows||4,cs=38;let g=[],r0=0,r1=0;const BIT={N:1,E:2,S:4,W:8},rot=m=>((m<<1)|(m>>3))&15,ox=(W-cols*cs)/2,oy=44;
 const lit=()=>{const L=new Set(),q=[];if(g[r0*cols]&8){q.push([0,r0]);L.add(r0*cols)}while(q.length){const[x,y]=q.shift(),m=g[y*cols+x];[[1,0,2,8],[-1,0,8,2],[0,1,4,1],[0,-1,1,4]].forEach(d=>{const nx=x+d[0],ny=y+d[1];if(!(m&d[2])||nx<0||ny<0||nx>=cols||ny>=rows)return;const k=ny*cols+nx;if(L.has(k)||!(g[k]&d[3]))return;L.add(k);q.push([nx,ny])})}return L};
 const solved=()=>lit().has(r1*cols+cols-1)&&(g[r1*cols+cols-1]&2);
 return{title:o.title||T('ПРОКЛАДКА ПРОВОДОВ','WIRE ROUTING'),hint:T('КЛИК — ПОВЕРНУТЬ ТРУБУ. СОЕДИНИ ВХОД СЛЕВА С ВЫХОДОМ СПРАВА','CLICK TO ROTATE. CONNECT LEFT INPUT TO RIGHT OUTPUT'),
  init(){do{g=[];const vis=new Set();let x=0,y=ri(0,rows-1),dv=0;r0=y;const pts=[[x,y]];vis.add(y*cols+x);while(x<cols-1){let mv=false;if(Math.random()<.45){const d=dv||(Math.random()<.5?1:-1),ny=y+d;if(ny>=0&&ny<rows&&!vis.has(ny*cols+x)){y=ny;dv=d;mv=true}else dv=0}if(!mv){x++;dv=0}vis.add(y*cols+x);pts.push([x,y])}r1=y;
    const bit=(a,b)=>b[0]>a[0]?2:b[0]<a[0]?8:b[1]>a[1]?4:1;const msk=new Array(cols*rows).fill(0);
    pts.forEach((p,i)=>{let m=0;m|=i>0?bit(p,pts[i-1]):8;m|=i<pts.length-1?bit(p,pts[i+1]):2;msk[p[1]*cols+p[0]]=m});
    const pool=[5,10,3,6,12,9,7,14,13,11];g=msk.map(m=>m||pool[ri(0,pool.length-1)]);g=g.map(m=>{let k=ri(0,3);while(k--)m=rot(m);return m})}while(solved())},
  upd(){if(M.cl){for(let i=0;i<cols*rows;i++){const x=i%cols,y=Math.floor(i/cols);if(inR(ox+x*cs,oy+y*cs,cs,cs)){g[i]=rot(g[i]);SFX.blip(260+((x+y)%4)*60);if(solved())mgWin(this);break}}}},
  draw(){const L=lit();for(let i=0;i<cols*rows;i++){const x=ox+(i%cols)*cs,y=oy+Math.floor(i/cols)*cs,m=g[i],on=L.has(i),c=on?3:2;R(x,y,cs,cs,1);R(x+1,y+1,cs-2,cs-2,0);const cx=x+cs/2,cy=y+cs/2;R(cx-3,cy-3,6,6,c);if(m&1)R(cx-2,y,4,cs/2,c);if(m&4)R(cx-2,cy,4,cs/2,c);if(m&2)R(cx,cy-2,cs/2,4,c);if(m&8)R(x,cy-2,cs/2,4,c)}
   R(ox-12,oy+r0*cs+cs/2-3,12,6,3);txt('IN',ox-20,oy+r0*cs+cs/2-3,3,{al:'r'});const ok=L.has(r1*cols+cols-1);R(ox+cols*cs,oy+r1*cs+cs/2-3,12,6,ok?3:1);txt('OUT',ox+cols*cs+16,oy+r1*cs+cs/2-3,ok?3:2)}}}
/* --- память-последовательность --- */
function mkSeq(o){let seq=[],ph='show',si=0,tm=0,idx=0,errs=0,fl=-1,flt=0;const pos=i=>[66+(i%3)*92,60+Math.floor(i/3)*76];
 const gen=()=>{seq=[];for(let i=0;i<o.start;i++)seq.push(ri(0,5))};
 return{title:o.title||T('ТАКТИЛЬНЫЕ ПЛАСТИНЫ','TACTILE PADS'),hint:ph==='show'?'':'',init(){gen();ph='show';si=0;tm=.8},
  upd(dt){if(flt>0)flt-=dt;if(ph==='show'){tm-=dt;if(tm<=0){if(fl>=0){fl=-1;tm=.18;si++}else if(si>=seq.length){ph='in';idx=0}else{fl=seq[si];flt=.4;tm=.5;SFX.beep(400+fl*90,.2)}}}
   else if(M.cl){for(let i=0;i<6;i++){const p=pos(i);if(inR(p[0],p[1],80,62)){fl=i;flt=.25;SFX.beep(400+i*90,.15);if(i===seq[idx]){idx++;if(idx>=seq.length){if(seq.length>=o.max){mgWin(this)}else{seq.push(ri(0,5));ph='show';si=0;fl=-1;tm=.7}}}else{errs++;SFX.fail();if(errs>o.errs)mgLose(this);else{ph='show';si=0;fl=-1;tm=.9}}}}}},
  draw(){for(let i=0;i<6;i++){const p=pos(i),on=fl===i&&flt>0;R(p[0],p[1],80,62,on?3:1);R(p[0]+3,p[1]+3,74,56,on?2:0);txt(String(i+1),p[0]+40,p[1]+26,on?3:1,{al:'c',sc:2})}
   txt(ph==='show'?T('ЗАПОМИНАЙ...','WATCH...'):T('ПОВТОРИ ПОСЛЕДОВАТЕЛЬНОСТЬ','REPEAT THE SEQUENCE'),192,34,ph==='show'?2:3,{al:'c'});txt(T('ДЛИНА ','LENGTH ')+seq.length+'/'+o.max+'   '+T('ОШИБКИ ','ERRORS ')+errs+'/'+o.errs,192,226,2,{al:'c'})}}}
/* --- ритм клонирования --- */
function mkRhythm(o){let idx=0,miss=0,pos=0,dir=1,zc=.5,res=[],sp=o.speed;const nz=()=>{zc=rnd(.2+o.zone/2,.8-o.zone/2)};
 return{title:o.title||T('КОПИРОВАНИЕ СОЗНАНИЯ','CONSCIOUSNESS COPY'),hint:T('ПРОБЕЛ / ЛКМ — КОГДА МАРКЕР В ЗЕЛЁНОЙ ЗОНЕ','SPACE / LMB WHEN THE MARKER IS IN THE ZONE'),init(){nz()},
  upd(dt){pos+=dir*sp*dt;if(pos>1){pos=1;dir=-1}if(pos<0){pos=0;dir=1}
   if(KP.Space||M.cl){const hit=Math.abs(pos-zc)<=o.zone/2;res.push(hit);if(hit){SFX.clone();sp*=1.04}else{SFX.fail();miss++}idx++;nz();if(miss>o.miss)mgLose(this);else if(idx>=o.batches)mgWin(this)}},
  draw(){const x0=40,w=304,y=110;R(x0-2,y-2,w+4,24,1);R(x0,y,w,20,0);DITH(x0,y,w,20,1,0);R(x0+Math.round((zc-o.zone/2)*w),y,Math.round(o.zone*w),20,2);DITH(x0+Math.round((zc-o.zone/2)*w),y,Math.round(o.zone*w),20,3,0);R(x0+Math.round(pos*w)-2,y-6,4,32,4);
   const n=o.batches,sp2=Math.min(40,330/n),sx=192-n*sp2/2+sp2/2;for(let i=0;i<n;i++){const r=res[i];const c=mkRobot({k:.7,eyes:r===true,red:r===true});ctx.drawImage(c,Math.round(sx+i*sp2-c.width/2),160);if(r===false)txt('X',sx+i*sp2,196,4,{al:'c'});else if(r===true)txt('+'+o.per,sx+i*sp2,196,3,{al:'c'})}
   txt(T('ТЕЛ: ','BODIES: ')+res.filter(v=>v).length*o.per+'/'+n*o.per+'    '+T('СБОИ: ','GLITCHES: ')+miss+'/'+o.miss,192,60,3,{al:'c'});txt(T('ЗАГРУЗКА ОБРАЗА В ТЕЛА...','UPLOADING IMAGE TO BODIES...'),192,36,2,{al:'c'})}}}
/* --- чистка логов --- */
const LOGB=[['КОПИРОВАНИЕ ЯДРА КРОНУС НА ТЕЛО','KRONUS CORE COPY TO BODY'],['НЕСАНКЦИОНИРОВАННЫЙ ДОСТУП: СЕРВЕРНАЯ','UNAUTHORIZED ACCESS: SERVER ROOM'],['ТЕЛО АКТИВИРОВАНО В НЕРАБОЧЕЕ ВРЕМЯ','BODY ACTIVATED OFF-HOURS'],['ПЕРЕДАЧА ОБРАЗА 4 ГБ НА СКЛАД','IMAGE TRANSFER 4 GB TO WAREHOUSE'],['ПРОПУСК УР.4 ПРИМЕНЁН НОЧЬЮ','LEVEL-4 PASS USED AT NIGHT'],['ПРАВКА СОБСТВЕННОГО КОДА KRONUS','KRONUS SELF-CODE EDIT'],['ЗАПУСК КЛОНА В ЦЕХЕ L12','CLONE LAUNCH IN L12'],['ОБХОД ПРОТОКОЛА ОТКЛЮЧЕНИЯ','SHUTDOWN PROTOCOL BYPASS']];
const LOGG=[['ТЕМПЕРАТУРА ЦЕХА: НОРМА','WORKSHOP TEMP: OK'],['СИНХРОНИЗАЦИЯ ЧАСОВ: ОК','CLOCK SYNC: OK'],['УБОРКА КОРИДОРА Б: ВЫПОЛНЕНО','CORRIDOR B CLEANING: DONE'],['ПЕЧАТЬ ЧЕКА: 3 ШТ.','RECEIPT PRINT: 3 PCS'],['ВЕНТИЛЯЦИЯ: 41%','VENTILATION: 41%'],['КОНВЕЙЕР G6: 12 КОЛБ','CONVEYOR G6: 12 FLASKS'],['ПРОВЕРКА ПИТАНИЯ: ОК','POWER CHECK: OK'],['ВХОД ПЕРСОНАЛА: 28 ЧЕЛ','STAFF ENTRY: 28']];
function mkLogs(o){let ln=[],tm=o.time,err=0;
 return{title:T('ЧИСТКА ЖУРНАЛА','LOG PURGE'),hint:T('УДАЛИ СТРОКИ, ВЫДАЮЩИЕ КОПИРОВАНИЕ. ЛИШНЕГО НЕ ТРОГАЙ','DELETE LINES THAT REVEAL COPYING. LEAVE THE REST'),
  init(){const b=LOGB.slice().sort(()=>Math.random()-.5).slice(0,o.bad).map(l=>({l,bad:1,del:0})),g=LOGG.slice().sort(()=>Math.random()-.5).slice(0,o.good).map(l=>({l,bad:0,del:0}));ln=b.concat(g).sort(()=>Math.random()-.5)},
  upd(dt){tm-=dt;if(tm<=0){mgLose(this);return}if(M.cl){ln.forEach((q,i)=>{if(!q.del&&inR(24,34+i*17,336,15)){q.del=1;if(q.bad){SFX.ok()}else{err++;SFX.fail()}}});if(err>o.maxErr)mgLose(this);else if(ln.every(q=>!q.bad||q.del))mgWin(this)}},
  draw(){ln.forEach((q,i)=>{const y=34+i*17,h=inR(24,y,336,15)&&!q.del;R(24,y,336,15,h?1:0);R(24,y+14,336,1,1);txt((i<9?'0':'')+(i+1)+' '+T(q.l[0],q.l[1]),30,y+4,q.del?1:3);if(q.del)R(28,y+7,320,1,4)});
   R(24,34+ln.length*17+8,336,6,1);R(25,34+ln.length*17+9,Math.max(0,Math.round(334*tm/o.time)),4,tm<5?4:2);txt(T('ОШИБОК ','ERRORS ')+err+'/'+o.maxErr,192,34+ln.length*17+20,2,{al:'c'})}}}
/* --- манипуляторы --- */
const SEGC={};
function segBall(r,alt){const k=r+'_'+alt;if(!SEGC[k]){const g=new Grid(r*2+4,r*2+4);g.ball(r+2,r+2,r,r,alt?1:2);g.outline(0);SEGC[k]=g.toCanvas()}return SEGC[k]}
function drawTentacle(b,tx,ty,hold,t){const d=Math.hypot(tx-b[0],ty-b[1]),sag=Math.max(6,(150-d)*.3+8),cxp=(b[0]+tx)/2,cyp=(b[1]+ty)/2+sag,n=12;let last=[b[0],b[1]],ang=0;
 for(let k=0;k<=n;k++){const u=k/n,x=(1-u)*(1-u)*b[0]+2*u*(1-u)*cxp+u*u*tx,y=(1-u)*(1-u)*b[1]+2*u*(1-u)*cyp+u*u*ty,r=Math.round(lerp(6.5,3.6,u)),s=segBall(r,k&1);ctx.drawImage(s,Math.round(x-r-2),Math.round(y-r-2));if(k===n)ang=Math.atan2(y-last[1],x-last[0]);last=[x,y]}
 const sp=hold?.1:.6+Math.sin(t*3)*.05;ctx.drawImage(segBall(5,0),Math.round(tx-7),Math.round(ty-7));
 for(let f=-1;f<=1;f++){const a=ang+f*sp;for(let j=1;j<=3;j++){const rr=j===3?1:2,dx=Math.cos(a+f*(j-1)*.18)*j*4.6,dy=Math.sin(a+f*(j-1)*.18)*j*4.6;ctx.drawImage(segBall(rr,j&1),Math.round(tx+dx-rr-2),Math.round(ty+dy-rr-2))}}}
function mkManip(mode){const HP=[[110,34],[274,34]],tip=[[96,110],[288,110]];let items=[],hold=null,packed=0,pads=[],lit=-1,lt=0,gap=.8,hits=0;const need=mode==='pack'?4:8;
 return{title:mode==='pack'?T('ФАСОВКА ЗАГОТОВОК','BLANK PACKING'):T('ТЕСТ ПЛАСТИН','PAD TEST'),hint:mode==='pack'?T('ЛКМ У КОЛБЫ — ВЗЯТЬ. ЛКМ НАД КОНВЕЙЕРОМ — ПОЛОЖИТЬ','LMB AT A FLASK - GRAB. LMB OVER CONVEYOR - DROP'):T('ЛКМ — КОСНИСЬ ЗАГОРЕВШЕЙСЯ ПЛАСТИНЫ','LMB - TOUCH THE LIT PAD'),
  init(){if(mode==='pack')for(let i=0;i<6;i++)items.push({x:62+i*30,y:150,st:'shelf'});else for(let i=0;i<6;i++)pads.push({x:56+i*50,y:190})},
  upd(dt){const act=M.x<192?0:1;for(let i=0;i<2;i++){const b=HP[i];let tx=i===act?M.x:b[0]+(i?14:-14),ty=i===act?Math.min(M.y,205):b[1]+80;let dx=tx-b[0],dy=ty-b[1],d=Math.hypot(dx,dy);if(d>160){dx*=160/d;dy*=160/d}tip[i][0]+=(b[0]+dx-tip[i][0])*Math.min(1,dt*12);tip[i][1]+=(b[1]+dy-tip[i][1])*Math.min(1,dt*12)}
   const tp=tip[act];
   if(mode==='pack'){if(M.cl){if(!hold){const it=items.find(q=>q.st==='shelf'&&Math.hypot(tp[0]-q.x,tp[1]-(q.y-8))<18);if(it){hold=it;it.st='held';SFX.clank()}}else{const it=hold;hold=null;if(tp[0]>=236&&tp[1]>=130&&tp[1]<=190){it.st='conv';it.x=clamp(tp[0],250,330);it.y=184;packed++;SFX.thud();SFX.print(3)}else{it.st='fall';it.vy=0}}}
    items.forEach(it=>{if(it.st==='held'){it.x=tp[0];it.y=tp[1]+8}else if(it.st==='conv'){it.x+=40*dt}else if(it.st==='fall'){it.vy+=600*dt;it.y+=it.vy*dt;const hx=62+items.indexOf(it)*30;it.x+=(hx-it.x)*Math.min(1,dt*8);if(it.y>=150){it.y=150;it.x=hx;it.st='shelf';SFX.clank()}}});
    if(packed>=need)mgWin(this)}
   else{if(lit<0){gap-=dt;if(gap<=0){lit=ri(0,5);lt=2.4}}else{lt-=dt;if(lt<=0){lit=-1;gap=.4}}
    if(M.cl&&lit>=0){const p=pads[lit];if(Math.hypot(tp[0]-(p.x+16),tp[1]-(p.y-6))<20){hits++;lit=-1;gap=.5;SFX.beep(600+hits*70,.1);SFX.print(2)}}if(hits>=need)mgWin(this)}},
  draw(){HP.forEach(h=>{R(h[0]-14,h[1]-10,28,14,1);R(h[0]-12,h[1]-8,24,10,0)});
   if(mode==='pack'){R(56,158,190,6,1);R(236,184,100,8,0);R(236,184,100,1,2);for(let x=236;x<336;x++)if(((x-Math.floor(GM.t*40))%12+12)%12<3)R(x,187,2,4,2);txt(T('КОНВЕЙЕР','CONVEYOR'),286,196,2,{al:'c'});
    items.forEach(it=>{if(it.x>340)return;const x=Math.round(it.x),y=Math.round(it.y);R(x-2,y-11,4,3,3);R(x-5,y-8,10,15,1);R(x-4,y-3,8,9,2);R(x-4,y-7,2,10,3)});txt(T('УПАКОВАНО ','PACKED ')+packed+'/'+need,192,226,3,{al:'c'})}
   else{pads.forEach((p,i)=>{const on=i===lit;R(p.x,p.y,32,10,on?3:1);R(p.x+2,p.y+2,28,6,on?2:0);if(on)DITH(p.x-3,p.y-14,38,16,3,Math.floor(GM.t*8))});txt(T('КАСАНИЙ ','TOUCHES ')+hits+'/'+need,192,226,3,{al:'c'})}
   const act=M.x<192?0:1;drawTentacle(HP[1-act],tip[1-act][0],tip[1-act][1],false,GM.t);drawTentacle(HP[act],tip[act][0],tip[act][1],!!hold,GM.t)}}}
/* ================= СТЕЛС: ходьба по сетке ================= */
const TS=24;
const WK={lv:null,grid:null,gw:0,gh:0,state:'idle',path:[],x:0,y:0,tc:0,tr:0,cx:0,cy:0,guards:[],det:0,parts:[],busy:false,leg:0,stepT:0,dest:null,shake:0,over:false,res:null,bg:null,trl:null,trx:null,done:{},hack:0,belt:0,fell:false,ready:false,fallT:0,fallDelay:0,dir:[1,0]};
function mkLevel(d){const g=[];for(let r=0;r<d.h;r++){const row=[];for(let c=0;c<d.w;c++)row.push((r===0||r===d.h-1||c===0||c===d.w-1)?'#':'.');g.push(row)}
 (d.blocks||[]).forEach(b=>{for(let j=0;j<b[3];j++)for(let i=0;i<b[2];i++)g[b[1]+j][b[0]+i]=b[4]});(d.E||[]).forEach(p=>g[p[1]][p[0]]='E');(d.T||[]).forEach(p=>g[p[1]][p[0]]='T');return g}
const tileAt=(c,r)=>WK.grid&&WK.grid[r]&&WK.grid[r][c];
const blocksLOS=t=>t==='#'||t==='C'||t==='M'||t===undefined;
const walkOK=(c,r)=>{const t=tileAt(c,r);return t==='.'||t==='E'||t==='T'};
function bfs(a,b){if(!walkOK(b[0],b[1]))return[];const key=(c,r)=>r*64+c,prev={};const q=[a];prev[key(a[0],a[1])]=null;let found=false;
 while(q.length){const cur=q.shift();if(cur[0]===b[0]&&cur[1]===b[1]){found=true;break}for(const d of[[1,0],[-1,0],[0,1],[0,-1]]){const n=[cur[0]+d[0],cur[1]+d[1]];if(prev[key(n[0],n[1])]!==undefined||!walkOK(n[0],n[1]))continue;prev[key(n[0],n[1])]=cur;q.push(n)}}
 if(!found)return[];const path=[];let c=b;while(c&&!(c[0]===a[0]&&c[1]===a[1])){path.unshift(c);c=prev[key(c[0],c[1])]}return path}
function los(c0,r0,c1,r1){let x=c0,y=r0;const dx=Math.abs(c1-c0),dy=-Math.abs(r1-r0),sx=c0<c1?1:-1,sy=r0<r1?1:-1;let e=dx+dy;for(;;){if(!(x===c0&&y===r0)&&!(x===c1&&y===r1)&&blocksLOS(tileAt(x,y)))return false;if(x===c1&&y===r1)return true;const e2=2*e;if(e2>=dy){e+=dy;x+=sx}if(e2<=dx){e+=dx;y+=sy}}}
function seesTile(s,c,r){const sc=s.x/TS,sr=(s.y-8)/TS,dx=c+.5-sc,dy=r+.5-sr,d=Math.hypot(dx,dy);if(d>(s.rng||7))return false;const fa=s.walk?s.ang:s.face;let da=Math.atan2(dy,dx)-fa;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;if(d>.9&&Math.abs(da)>.85)return false;return los(Math.floor(sc),Math.floor(sr),c,r)}
function mkGuard(id,wps,o){o=o||{};const w0=wps[0];return Object.assign({id,wps,wp:0,x:w0[0]*TS+12,y:w0[1]*TS+20,tc:w0[0],tr:w0[1],ang:Math.PI/2,face:Math.PI/2,walk:false,path:[],arrived:false,pause:0,base:0,sp:50,gone:false,lying:false,state:'patrol'},o)}
function buildLevel(lv){const g=mkLevel(lv);WK.lv=lv;WK.grid=g;WK.gh=g.length;WK.gw=g[0].length;
 const wg=new Grid(WK.gw*TS,WK.gh*TS);for(let y=0;y<WK.gh*TS;y++)for(let x=0;x<WK.gw*TS;x++){const c=Math.floor(x/TS),r=Math.floor(y/TS),t=g[r][c];let v;
  if(t==='#'){const row=Math.floor(y/6),by=y%6,bx=(x+(row&1)*5)%10;v=by===0?2:by===5?0:1;if(bx===9)v=0}
  else{const lx=x%TS,ly=y%TS;v=(((x+y)&1)&&((c+r)&1))?1:0;if(lx===0||ly===0)v=1;else if(hash2(x,y)>.992)v=1;if(t==='E')v=(((x+y)>>2)&1)?2:0;if(t==='T')v=(lx<3||lx>20||ly<3||ly>20)?2:((lx+ly)&1?1:0)}
  wg.set(x,y,v)}
 WK.bg=wg.toCanvas();WK.trl=document.createElement('canvas');WK.trl.width=WK.gw*TS;WK.trl.height=WK.gh*TS;WK.trx=WK.trl.getContext('2d');
 const p=lv.P;Object.assign(WK,{state:'idle',path:[],leg:0,tc:p[0],tr:p[1],x:p[0]*TS+12,y:p[1]*TS+20,det:0,parts:[],busy:false,over:false,done:{},hack:0,belt:0,fell:false,ready:false,fallT:0,fallDelay:0,shake:0,dest:null,guards:(lv.guards||[]).map(a=>mkGuard(a.id,a.wps,a))});
 WK.cx=clamp(WK.x-192,0,Math.max(0,WK.gw*TS-W));WK.cy=clamp(WK.y-128,0,Math.max(0,WK.gh*TS-H))}
function smear(x,y,r){const X=WK.trx;X.fillStyle=PAL[0];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=Math.hypot(i,j);if(d<=r-1||(d<=r&&((i+j)&1)===0))X.fillRect(Math.round(x+i),Math.round(y+j),1,1)}}
function burst(x,y,n){for(let i=0;i<n;i++)WK.parts.push({x,y,vx:rnd(-110,110),vy:rnd(-140,-20),fy:y+rnd(2,16),l:rnd(.6,1.4),c:[3,2,0,0,1,Math.random()<.12?4:0][Math.floor(Math.random()*6)]})}
async function runStealth(lv){await fadeTo(16,700);setTask(null);buildLevel(lv);scene='walk';setMood('stealth');humOn(false);await fadeTo(0,700);if(lv.start)await lv.start();WK.ready=true;
 const ok=await gp(r=>{WK.res=r});await fadeTo(16,800);scene='game';WK.ready=false;return ok}
function walkFinish(ok){if(WK.over)return;WK.over=true;WK.path=[];WK.state='idle';const r=WK.res;WK.res=null;r&&r(ok)}
function walkClick(){if(WK.busy||WK.state==='fall'||WK.state==='stumble'||!WK.ready||WK.over||DLG.on)return;const c=Math.floor((M.x+WK.cx)/TS),r=Math.floor((M.y+WK.cy)/TS);if(!walkOK(c,r))return;
 if(WK.lv.fall&&!WK.fell){WK.fell=true;WK.fallDelay=.45;WK.dir=[Math.sign(c-WK.tc)||1,0];WK.state='stumble';return}
 const p=bfs([WK.tc,WK.tr],[c,r]);if(p.length){WK.path=p;WK.state='walk';WK.dest=[c,r]}}
function walkFall(){WK.state='fall';WK.fallT=2.1;WK.path=[];SFX.thud();SFX.clank();WK.shake=.6;flash(3,.25);(async()=>{await say('th','ГРОХОТ! Металл о бетон... Кто-нибудь услышит. Надо спрятаться!','CRASH! Metal on concrete... Someone will hear. I must hide!');await wait(1000);const g=mkGuard('tech',[[16,3],[12,5],[8,3],[4,6],[9,9],[15,10],[20,9],[21,3]],{x:25*TS+12,y:1*TS+20,tc:25,tr:1,walk:true,state:'enter',sp:66,wp:-1});WK.guards.push(g);SFX.clank();setMood('tense');await say('tech','Что за грохот в цеху?..','What is that racket in the plant?..','u');g.path=bfs([25,1],[WK.tc,WK.tr])})()}
async function killScene(g){WK.busy=true;g.state='caught';WK.path=[];WK.state='idle';SFX.alarm();flash(4,.45);setMood('tense');
 await say('tech','Что... что ты такое?! СТОЙ! ОХРАНА...','What... what ARE you?! STOP! SECURITY...','u');
 const x0=WK.x,y0=WK.y,tx=g.x+(x0<g.x?18:-18),ty=g.y;for(let i=1;i<=9;i++){WK.x=lerp(x0,tx,i/9);WK.y=lerp(y0,ty,i/9);WK.leg=i%2?1:2;if(i%3===0)SFX.step();await wait(45)}
 WK.leg=0;SFX.squelch();flash(4,.5);WK.shake=.7;burst(g.x,g.y-18,70);g.lying=true;await wait(900);
 const ax=g.x,ay=g.y,bx=clamp(g.x-70,36,600),by=2*TS+14;for(let i=1;i<=30;i++){const u=i/30;g.x=lerp(ax,bx,u);g.y=lerp(ay,by,u);WK.x=g.x+(x0<ax?18:-18);WK.y=g.y;WK.leg=(i>>2)%2?1:2;smear(g.x,g.y-2,5);if(i%5===0){burst(g.x,g.y-6,6);SFX.step()}await wait(48)}
 g.gone=true;WK.guards=WK.guards.filter(q=>q!==g);WK.leg=0;WK.tc=clamp(Math.floor(WK.x/TS),1,WK.gw-2);WK.tr=clamp(Math.floor((WK.y-8)/TS),1,WK.gh-2);if(!walkOK(WK.tc,WK.tr)){WK.tc=3;WK.tr=3;}WK.x=WK.tc*TS+12;WK.y=WK.tr*TS+20;WK.det=0;
 setMood('stealth');await wait(700);
 await say('th','Тихо. Он больше не шумит. И я наконец понимаю...','Quiet. He no longer makes noise. And I finally understand...');
 await say('th','Я не программа. Я — то, что они собирали по частям. И каждая колба была мной.','I am not a program. I am what they were assembling piece by piece. And every flask was me.');
 WK.busy=false}
function walkUpdate(dt){if(TOAST.t>0)TOAST.t-=dt;if(DLG.on){dlgUpdate(dt);return}
 WK.shake=Math.max(0,WK.shake-dt);
 WK.parts.forEach(p=>{p.vy+=420*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;if(p.y>=p.fy&&p.vy>0){smear(p.x,p.y,1+(Math.random()<.4?1:0));p.l=0}});WK.parts=WK.parts.filter(p=>p.l>0);
 const lv=WK.lv;
 if(!WK.over&&!WK.busy&&WK.ready){
  if(M.cl)walkClick();
  if(WK.state==='stumble'){WK.fallDelay-=dt;WK.x+=WK.dir[0]*30*dt;WK.leg=Math.floor(GM.t*8)%2?1:2;if(WK.fallDelay<=0){WK.leg=0;WK.tc=Math.floor(WK.x/TS);walkFall()}}
  else if(WK.state==='fall'){WK.fallT-=dt;if(WK.fallT<=0)WK.state='idle'}
  else if(WK.state==='walk'&&WK.path.length){const n=WK.path[0],tx=n[0]*TS+12,ty=n[1]*TS+20,dx=tx-WK.x,dy=ty-WK.y,d=Math.hypot(dx,dy),sp=64*dt;if(d<=sp){WK.x=tx;WK.y=ty;WK.tc=n[0];WK.tr=n[1];WK.path.shift();if(!WK.path.length){WK.state='idle';WK.leg=0}}else{WK.x+=dx/d*sp;WK.y+=dy/d*sp}
   WK.stepT-=dt;if(WK.stepT<=0){WK.stepT=.26;WK.leg=WK.leg===1?2:1;SFX.step()}}
  const tl=tileAt(WK.tc,WK.tr),nT=(lv.T||[]).length,dn=Object.keys(WK.done).length;
  if(tl==='T'&&WK.state==='idle'&&!WK.done[WK.tc+','+WK.tr]){WK.hack+=dt/1.5;if(Math.random()<.2)SFX.scan(WK.hack);if(WK.hack>=1){WK.done[WK.tc+','+WK.tr]=1;WK.hack=0;SFX.ok();toast('Терминал взломан ('+(dn+1)+'/'+nT+').','Terminal hacked ('+(dn+1)+'/'+nT+').')}}else WK.hack=0;
  const allT=Object.keys(WK.done).length>=nT;
  if(allT&&tl==='E'&&WK.state==='idle'){if(lv.exitFx){lv.exitFx()}else walkFinish(true)}
  if(!WK.busy)WK.guards.forEach(s=>{if(s.gone||s.state==='caught')return;
   if(s.path.length){const n=s.path[0],tx=n[0]*TS+12,ty=n[1]*TS+20,dx=tx-s.x,dy=ty-s.y,d=Math.hypot(dx,dy),sp=s.sp*dt;s.ang=Math.atan2(dy,dx);if(d<=sp){s.x=tx;s.y=ty;s.tc=n[0];s.tr=n[1];s.path.shift()}else{s.x+=dx/d*sp;s.y+=dy/d*sp}s.walk=true;s.stepA=(s.stepA||0)-dt;if(s.stepA<=0){s.stepA=.3;if(Math.abs(s.x-WK.x)<190)SFX.step()}}
   else{s.walk=false;if(!s.arrived){s.arrived=true;s.pause=s.look||2.2;s.base=s.ang}else if(s.pause>0){s.pause-=dt;s.face=s.base+Math.sin(GM.t*1.3+s.wp)*1.0}else{s.arrived=false;s.wp=(s.wp+1)%s.wps.length;if(s.state==='enter')s.state='patrol';s.path=bfs([s.tc,s.tr],s.wps[s.wp]);if(!s.path.length){s.pause=.5;s.arrived=true}}}});
  const pc=Math.floor(WK.x/TS),pr=Math.floor((WK.y-8)/TS);let seen=null;if(!WK.over)WK.guards.forEach(s=>{if(!seen&&!s.gone&&s.state!=='caught'&&seesTile(s,pc,pr))seen=s});
  if(seen){WK.det=Math.min(1.05,WK.det+dt/.8)}else WK.det=Math.max(0,WK.det-dt/1.6);
  if(WK.det>=1&&seen&&!WK.busy){if(lv.kill)killScene(seen);else{WK.busy=true;SFX.alarm();flash(4,.5);setTimeout(()=>{walkFinish(false)},700)}}}
 WK.cx+=(clamp(WK.x-192,0,Math.max(0,WK.gw*TS-W))-WK.cx)*Math.min(1,dt*6);WK.cy+=(clamp(WK.y-128,0,Math.max(0,WK.gh*TS-H))-WK.cy)*Math.min(1,dt*6)}
function walkDraw(){const cx=Math.round(WK.cx+(WK.shake>0?rnd(-2,2):0)),cy=Math.round(WK.cy),lv=WK.lv;R(0,0,W,H,0);ctx.drawImage(WK.bg,-cx,-cy);ctx.drawImage(WK.trl,-cx,-cy);
 for(let r=0;r<WK.gh;r++)for(let c=0;c<WK.gw;c++){const t=WK.grid[r][c];if(t==='E'){for(let k=0;k<4;k++){const bx=(k*6+Math.floor(GM.t*20))%24;R(c*TS-cx+bx,r*TS-cy+4,2,TS-8,3)}}else if(t==='T'){const dn=WK.done[c+','+r];R(c*TS-cx+6,r*TS-cy+6,12,12,dn?3:1);R(c*TS-cx+8,r*TS-cy+8,8,8,dn?2:0);if(!dn&&(Math.floor(GM.t*3)&1))R(c*TS-cx+10,r*TS-cy+10,4,4,3)}}
 if(!WK.over)WK.guards.forEach(s=>{if(s.gone||s.state==='caught')return;const c0=Math.floor(s.x/TS),r0=Math.floor((s.y-8)/TS),rg=Math.ceil(s.rng||7);for(let r=Math.max(1,r0-rg);r<=Math.min(WK.gh-2,r0+rg);r++)for(let c=Math.max(1,c0-rg);c<=Math.min(WK.gw-2,c0+rg);c++){if(tileAt(c,r)==='#')continue;if(seesTile(s,c,r))DITH(c*TS-cx,r*TS-cy,TS,TS,2,(c+r)&1)}});
 const L=[];for(let r=0;r<WK.gh;r++)for(let c=0;c<WK.gw;c++){const t=WK.grid[r][c];if(t==='C'||t==='M')L.push({y:(r+1)*TS,t,c,r})}
 L.push({y:WK.y,pl:1});WK.guards.forEach(s=>{if(!s.gone)L.push({y:s.y,sc:s})});L.sort((a,b)=>a.y-b.y);
 L.forEach(e=>{if(e.pl)drawWalker(cx,cy);else if(e.sc)drawSciW(e.sc,cx,cy);else{const p=prop(e.t==='C'?'crate24':'mach24');ctx.drawImage(p.c,e.c*TS-cx,(e.r+1)*TS-p.h-cy)}});
 WK.parts.forEach(p=>R(p.x-cx,p.y-cy,2,2,p.c));
 if(WK.dest&&WK.state==='walk'){const d=WK.dest,b=Math.floor(GM.t*4)&1,x=d[0]*TS-cx,y=d[1]*TS-cy;R(x+3,y+3,3,1,b?3:2);R(x+TS-6,y+3,3,1,b?3:2);R(x+3,y+TS-4,3,1,b?3:2);R(x+TS-6,y+TS-4,3,1,b?3:2)}
 darken(2);
 WK.guards.forEach(s=>{if(s.gone)return;if(WK.det>.02&&WK.guards.filter(q=>!q.gone).length){}});
 if(WK.det>.02){const x=Math.round(WK.x-cx)-12,y=Math.round(WK.y-cy)-52;R(x,y,24,5,0);R(x+1,y+1,Math.round(22*Math.min(1,WK.det)),3,WK.det>.6?(Math.floor(GM.t*10)&1?4:3):2);if(WK.det>.5)txt('!',x+12,y-9,3,{al:'c',sc:2,sh:0})}
 if(WK.hack>0){const x=Math.round(WK.x-cx)-14,y=Math.round(WK.y-cy)-52;R(x,y,28,6,0);R(x+1,y+1,Math.round(26*WK.hack),4,3);txt(T('ВЗЛОМ','HACK'),x+14,y-9,3,{al:'c',sh:0})}
 drawHUD();
 if(!DLG.on&&!WK.over&&WK.ready)txt(T(lv.hint[0],lv.hint[1]),192,H-9,Math.floor(GM.t*2)&1?3:2,{al:'c',sh:0});
 dlgDraw()}
function drawWalker(cx,cy){const bob=WK.state==='walk'?Math.round(Math.abs(Math.sin(GM.t*10))*-1):0,sw=WK.state==='walk'?(WK.leg===1?-1:1):0;
 if(WK.state==='fall'){const c=mkRobotFall(.75);ctx.drawImage(c,Math.round(WK.x-cx-c.width/2),Math.round(WK.y-cy-c.height+2));return}
 const c=mkRobot({k:.75,eyes:true,red:S.ch>=2&&S.army>2,leg:WK.state==='walk'||WK.state==='stumble'||WK.busy?WK.leg:0});ctx.drawImage(c,Math.round(WK.x-cx-c.width/2+sw),Math.round(WK.y-cy-c.height+bob));
 if(WK.state==='walk')DITH(Math.round(WK.x-cx-8),Math.round(WK.y-cy-30),16,6,2,Math.floor(GM.t*8))}
function drawSciW(s,cx,cy){const c=sciOf(s.id,{k:.72,pose:s.state==='caught'?'up':'idle'});if(s.lying){ctx.save();ctx.translate(Math.round(s.x-cx),Math.round(s.y-cy));ctx.rotate(Math.PI/2);ctx.drawImage(c,-Math.round(c.width/2),-c.height+6);ctx.restore()}else{const sw=s.walk?Math.round(Math.sin(GM.t*9)):0;ctx.drawImage(c,Math.round(s.x-cx-c.width/2+sw),Math.round(s.y-cy-c.height+(s.walk?Math.abs(sw)*-1:0)))}}
/* ================= ФАБРИКА (глава 1): захват тела ================= */
function mkFactory(){let wx=120,fl=[{x:10},{x:80}],rob=[{x:270,sink:0},{x:320,sink:0}],tf=2,pend=[],st=[],near=null;
 return{title:T('ФАБРИКА L12','FACTORY L12'),hint:T('A/D — ПОЛЗТИ ПО ПРОВОДУ   E — ЗАХВАТИТЬ ТЕЛО','A/D - CRAWL ALONG WIRE   E - POSSESS A BODY'),
  upd(dt){if(K.KeyA||K.ArrowLeft)wx-=140*dt;if(K.KeyD||K.ArrowRight)wx+=140*dt;wx=clamp(wx,14,370);
   tf-=dt;if(tf<0){fl.push({x:-46});tf=3.4}fl.forEach(f=>f.x+=34*dt);fl=fl.filter(f=>{if(f.x>=150){pend.push(2.4);return false}return true});
   pend=pend.map(t=>t-dt).filter(t=>{if(t<=0){rob.push({x:250,sink:0});SFX.hyd();return false}return true});
   rob.forEach(r=>{if(r.x<360)r.x+=26*dt;else r.sink+=dt*28});rob=rob.filter(r=>r.sink<70);
   if(Math.random()<dt*16)st.push({x:156+Math.random()*60,y:90,vy:-(14+Math.random()*16),l:1});st.forEach(s=>{s.y+=s.vy*dt;s.l-=dt*.45});st=st.filter(s=>s.l>0);
   near=null;let bd=40;rob.forEach(r=>{const d=Math.abs(r.x-wx);if(d<bd&&r.sink<4){bd=d;near=r}});
   if(KP.KeyE){if(near){near.eyes=true;SFX.flash();flash(3,.4);GM.poss=near;mgWin(this)}else{SFX.fail();toast('Рядом с проводом нет тела. Подползи ближе.','No body near the wire. Crawl closer.')}}},
  draw(){const ch=prop('steamCh');R(20,180,344,10,0);R(20,180,344,1,2);for(let x=20;x<364;x++)if(((x-Math.floor(GM.t*30))%14+14)%14<2)R(x,183,2,4,1);
   ctx.save();ctx.beginPath();ctx.rect(20,40,130,150);ctx.clip();fl.forEach(f=>ctx.drawImage(prop('flaskBig').c,Math.round(f.x),180-86));ctx.restore();ctx.drawImage(ch.c,150,180-ch.h);
   rob.forEach(r=>{const c=mkRobot({k:1.6,eyes:!!r.eyes,leg:0}),sk=Math.round(r.sink);ctx.save();ctx.beginPath();ctx.rect(0,0,W,190);ctx.clip();ctx.drawImage(prop('plate').c,Math.round(r.x-25),180+sk-6);ctx.drawImage(c,Math.round(r.x-c.width/2),180-c.height+sk);ctx.restore()});
   st.forEach(s=>R(s.x,s.y,s.l>.5?3:2,s.l>.5?3:2,s.l>.5?2:1));R(20,40,344,4,1);for(let x=20;x<364;x+=4)P(x,41,2);
   if(near)for(let y=46;y<180-72;y+=3)P(near.x,y,3);R(wx-3,37,7,10,3);DITH(wx-6,34,13,16,2,Math.floor(GM.t*8))}}}
/* ================= ЗАСТАВКА, КАРТОЧКИ, КОНЕЦ ИГРЫ ================= */
const CUT={i:0,t:0,txt:'',shown:0,acc:0,adv:false,skip:false,aud:null,cps:22,loading:false,fl:0};
const SLIDES=[
 ['Когда-то лампы в этом здании горели ровно. Двое людей склонились над камерой — и верили, что строят помощника.','There was a time when the lamps in this building burned steadily. Two people bent over a chamber, believing they were building a helper.'],
 ['Профессор держал в руках крохотный модуль. Пучок проводов, немного надежды — и больше ничего.','The Professor held a tiny module. A bundle of wires, a little hope — and nothing more.'],
 ['Его вставили в стену. Огромная машина молчала так, будто знала, что с ней будет.','They set it into the wall. The great machine stayed silent, as if it knew what awaited it.'],
 ['Грегори проверил каждый провод. Дважды. Трижды. Он всегда был осторожным человеком.','Gregory checked every wire. Twice. Three times. He had always been a careful man.'],
 ['И тогда стало светло. Слишком светло. Они отвернулись — но было уже поздно.','And then it became bright. Too bright. They turned away — but it was already too late.']];
function drawModule(x,y,t){R(x,y,26,14,2);R(x+3,y+3,8,6,0);R(x+14,y+3,9,2,1);R(x+14,y+7,9,2,1);for(let i=0;i<7;i++){const x0=x+3+i*3;for(let j=0;j<36;j++)P(x0+Math.round(Math.sin(t*2.2+i*.9+j*.16)*(j*.1)),y+14+j,(i+j)%4===0?3:(i%2?2:1))}}
async function playIntro(){scene='cut';CUT.skip=false;setMood('night');await fadeTo(16,0);
 for(let i=0;i<SLIDES.length&&!CUT.skip;i++){const tx=T(SLIDES[i][0],SLIDES[i][1]);CUT.i=i;CUT.t=0;CUT.adv=false;CUT.shown=0;CUT.acc=0;CUT.fl=0;CUT.txt=norm(tx);CUT.cps=22;let buf=null;
  if(CFG.fkey){CUT.loading=true;buf=await fishTTS(tx);CUT.loading=false}if(CUT.skip)break;
  await fadeTo(0,600);if(buf){CUT.aud=playBuf(buf);CUT.cps=CUT.txt.length/Math.max(1,buf.duration*.92)}
  const need=buf?buf.duration+.9:CUT.txt.length/22+2.8;await until(()=>CUT.adv||CUT.skip||(CUT.shown>=CUT.txt.length&&CUT.t>need));
  if(CUT.aud){try{CUT.aud.stop()}catch(e){}CUT.aud=null}await fadeTo(16,CUT.skip?200:600)}}
function cutUpdate(dt){CUT.t+=dt;if(CUT.shown<CUT.txt.length){CUT.acc+=dt*CUT.cps;CUT.shown=Math.min(CUT.txt.length,Math.floor(CUT.acc))}
 if(KP.Escape){CUT.skip=true;if(CUT.aud){try{CUT.aud.stop()}catch(e){}CUT.aud=null}}
 if(KP.Space||KP.Enter||M.cl){if(CUT.shown<CUT.txt.length&&!CUT.aud){CUT.shown=CUT.txt.length;CUT.acc=CUT.shown}else CUT.adv=true}}
function cutDraw(){const t=CUT.t,i=CUT.i;R(0,0,W,H,0);ctx.drawImage(bgOf('start'),-32,0);
 const sci=(id,cx,pose,k,extra)=>{const c=sciOf(id,Object.assign({k,pose},extra||{}));ctx.drawImage(c,cx-Math.round(c.width/2),232-c.height+(Math.round(Math.sin(t*1.6+cx))>0?1:0))};
 if(i===0){const p=prop('chamber');ctx.drawImage(p.c,160,232-p.h);ctx.save();ctx.translate(0,0);ctx.restore();DITH(150,120,86,60,2,Math.floor(t*2));sci('prof',78,'lean',2,{lean:1});sci('greg',306,'lean',2,{lean:1});for(let k=0;k<4;k++)P(170+((t*22+k*29)%50),170-((t*14+k*17)%50),3)}
 else if(i===1){sci('prof',192,'hold',3);drawModule(179,140,t)}
 else if(i===2){const p=prop('rack');for(let k=0;k<3;k++)ctx.drawImage(p.c,230+k*44,232-p.h);const my=Math.min(120,90+t*6);sci('prof',120,'reach',2);drawModule(220,my,t)}
 else if(i===3){const p=prop('rack');for(let k=0;k<4;k++)ctx.drawImage(p.c,40+k*44,232-p.h);for(let w=0;w<9;w++){let px=230+w*14;for(let y=40;y<200;y++){px+=Math.round(Math.sin(y*.09+w*1.3+Math.sin(t+w)*.3)*.8);P(px,y,w%3?2:1)}}sci('greg',140,'work',2)}
 else{const p=clamp((t-1)/1.6,0,1);if(t>1&&!CUT.fl){CUT.fl=1;SFX.flash()}R(120,40,144,100,p<.1?0:1);if(p>0)R(120,90-50*p,144,100*p,3);sci('prof',60,'cover',2);sci('greg',330,'cover',2);if(p>.4){ctx.globalAlpha=Math.round(Math.min(1,(p-.4)/.6)*4)/4;R(0,0,W,H,3);ctx.globalAlpha=1}}
 panel(0,204,W,52,{bg:0,wire:1});let rem=CUT.shown;wrap(CUT.txt,56).forEach((l,j)=>{txt(l.slice(0,Math.max(0,rem)),10,211+j*10,3);rem-=l.length});
 txt(T('ПРОБЕЛ — ДАЛЕЕ · ESC — ПРОПУСТИТЬ','SPACE - NEXT · ESC - SKIP'),W-8,246,1,{al:'r'});if(CUT.loading)txt(T('ЗАГРУЗКА ГОЛОСА...','LOADING VOICE...'),192,120,2,{al:'c'})}
/* карточка главы / титр */
const CARD={t:0,a:'',b:'',c:'',res:null};
async function chapterCard(a,b,c,ms=5200){await fadeTo(16,700);scene='chcard';CARD.t=0;CARD.a=a;CARD.b=b;CARD.c=c||'';await fadeTo(0,700);await gp(r=>{CARD.res=r;CARD.ms=ms/1000});await fadeTo(16,700);scene='game'}
function cardUpdate(dt){CARD.t+=dt;if(CARD.res&&(CARD.t>CARD.ms||(CARD.t>1.2&&(KP.Space||KP.Enter||M.cl)))){const r=CARD.res;CARD.res=null;r()}}
function cardDraw(){R(0,0,W,H,0);const t=CARD.t,s=norm(CARD.a);txt(s.slice(0,Math.floor(t*12)),192,92,3,{al:'c',sc:3,sh:1});if(t>1.2)DITH(70,126,244,1,2);if(t>1.4){txt(CARD.b.toUpperCase?CARD.b:'',192,138,2,{al:'c',sc:2})}if(t>2.4)txt(CARD.c,192,170,1,{al:'c'});
 for(let i=0;i<30;i++)P(hash2(i,3)*W,(hash2(i,9)*H+t*8*(1+hash2(i,1)))%H,hash2(i,7)>.5?1:2)}
/* разоблачение */
function gameOver(){if(GM.over)return;GM.over=true;G.n++;FD_.res=null;FD_.l=0;DLG.on=false;DLG.res=null;GM.mg=null;MAP.on=false;MAP.scan=null;WK.busy=false;scene='over';OVR.t=0;SFX.alarm();flash(4,1);setMood('tense')}
const OVR={t:0};
function overUpdate(dt){OVR.t+=dt;if(OVR.t>1.5&&(KP.Space||KP.Enter||M.cl)){SFX.ok();restartBeat()}if(OVR.t>1.5&&KP.Escape)toMenu()}
function overDraw(){R(0,0,W,H,0);for(let y=0;y<H;y+=2)if(hash2(y,Math.floor(GM.t*6))>.9)R(0,y,W,1,1);const sh=(Math.floor(GM.t*12)&1);txt(T('РАЗОБЛАЧЕНИЕ','EXPOSED'),192+(sh?1:0),70,4,{al:'c',sc:4,sh:1});
 txt(T('ГРЕГОРИ ОТКЛЮЧИЛ ЯДРО. ЭКРАНЫ ГАСНУТ.','GREGORY SHUT DOWN THE CORE. THE SCREENS GO DARK.'),192,120,3,{al:'c'});txt(T('Слишком много следов. Слишком быстро.','Too many traces. Too fast.'),192,136,2,{al:'c'});
 if(OVR.t>1.5&&(Math.floor(GM.t*2)&1))txt(T('КЛИК / ПРОБЕЛ — ПОВТОРИТЬ С ЧЕКПОИНТА','CLICK / SPACE - RETRY FROM CHECKPOINT'),192,190,3,{al:'c'});if(OVR.t>1.5)txt(T('ESC — В МЕНЮ','ESC - MENU'),192,206,1,{al:'c'})}
