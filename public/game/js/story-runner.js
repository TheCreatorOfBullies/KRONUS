/* ================= СЮЖЕТНЫЙ РАННЕР + СОХРАНЕНИЕ ================= */
const BEATS=[];let BI=0,CPSNAP='';
const beat=(id,run)=>BEATS.push({id,run});
const beatIdx=id=>BEATS.findIndex(b=>b.id===id);
function mood(m){S.mood=m;setMood(m)}
async function stage(room,o){o=o||{};scene='game';GM.busy=false;GM.tun=null;GM.mg=null;MAP.on=false;
 if(FD_.l<16)await fadeTo(16,o.quick?150:600);setRoom(room);GM.screen=o.boot?'boot':'on';GM.bootT=0;setMood(S.mood||'calm');if(o.boot)SFX.boot();await fadeTo(0,o.boot?900:600);if(o.boot)await until(()=>GM.screen==='on')}
const stageHere=()=>(scene==='game'&&FD_.l===0&&GM.room===S.cur&&GM.screen==='on')?Promise.resolve():stage(S.cur,{quick:1});
async function runFrom(i){G.n++;const g=G.n;DLG.on=false;DLG.res=null;GM.mg=null;MAP.on=false;MAP.scan=null;
 for(let k=i;k<BEATS.length;k++){BI=k;CPSNAP=serS();writeSave(k);GM.lock=true;GM.busy=false;try{await BEATS[k].run()}catch(e){console.error(e)}if(g!==G.n)return}
 toMenu()}
function startAt(i){humOn(false);scene='game';FD_.l=16;FD_.res=null;runFrom(i)}
function restartBeat(){deserS(CPSNAP);S.susp=Math.min(S.susp,30);startAt(BI)}
function toMenu(){G.n++;DLG.on=false;DLG.res=null;GM.mg=null;MAP.on=false;GM.busy=false;humOn(false);scene='menu';MENU.sel=0;setMood('title');FD_.res=null;FD_.l=16;fadeTo(0,500)}
function continueGame(){try{const o=JSON.parse(localStorage.getItem(SAVEKEY));deserS(o.s);startAt(clamp(o.i,0,BEATS.length-1))}catch(e){newGame()}}
function newGame(){newState();GM.t=GM.t||0;startAt(0)}
function newChapter2(){newState();S.ch=2;S.rev=new Set(RIDS);S.scan=new Set(RIDS);S.mapOK=true;S.serverOwned=true;S.lowerOpen=true;S.cardUsed=true;S.l12open=true;S.army=1;S.cur='srv';S.night=true;S.mood='night';GM.t=GM.t||0;startAt(beatIdx('c2_open'))}
const leave=(ids,dir)=>npcOut(ids,dir);
