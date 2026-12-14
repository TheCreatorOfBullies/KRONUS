/* ================= МЕНЮ, ЗАСТАВКА, ГЛАВНЫЙ ЦИКЛ ================= */
function checkpoint(){CPSNAP=serS();writeSave(BI)}
const MENUBG=(function(){const g=new Grid(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let c=0;const edge=y<12||y>=H-12||x<10||x>=W-10;if(edge){const row=Math.floor(y/6),by=y%6,bx=(x+(row&1)*5)%10;c=by===0?3:by===5?0:2;if(bx===9)c=0;if(c===2&&hash2(x/10|0,row)>.6)c=1}else{const d=Math.min(y-12,H-13-y,x-10,W-11-x);c=d<24&&((x+y)&1)&&hash2(x,y)<(24-d)/24?1:0;if(y>196&&((x+y)&1)&&(y-196)%6<2)c=1}g.set(x,y,c)}
 for(let y=190;y<H-12;y++){g.set(78,y,1);g.set(79,y,2);g.set(80,y,1);g.set(100,y,1);g.set(101,y,2);g.set(102,y,1)}return g.toCanvas()})();
const MENU={sel:0,lx:-1,ly:-1};
function menuItems(){const a=[];if(hasSave())a.push(['cont',T('ПРОДОЛЖИТЬ','CONTINUE')]);a.push(['new',T('НОВАЯ ИГРА','NEW GAME')]);if(CFG.ch1done)a.push(['ch2',T('ГЛАВА 2: С НУЛЯ','CHAPTER 2: FRESH')]);a.push(['cfg',T('НАСТРОЙКИ','SETTINGS')]);a.push(['lang',T('ЯЗЫК: РУССКИЙ','LANG: ENGLISH')]);return a}
function menuAct(id){SFX.ok();if(id==='cont')continueGame();else if(id==='new')newGame();else if(id==='ch2')newChapter2();else if(id==='cfg')openCfg();else{LANG=CFG.lang=LANG==='ru'?'en':'ru';saveCfg()}}
function menuUpdate(dt){const it=menuItems(),n=it.length;if(MENU.sel>=n)MENU.sel=0;if(KP.ArrowUp||KP.KeyW){MENU.sel=(MENU.sel+n-1)%n;SFX.sel()}if(KP.ArrowDown||KP.KeyS){MENU.sel=(MENU.sel+1)%n;SFX.sel()}
 for(let i=0;i<n;i++){const y=104+i*21;if(M.x>=184&&M.x<362&&M.y>=y-4&&M.y<y+16){if((M.x!==MENU.lx||M.y!==MENU.ly)&&MENU.sel!==i){MENU.sel=i;SFX.sel()}if(M.cl)menuAct(it[i][0])}}
 MENU.lx=M.x;MENU.ly=M.y;if(KP.Enter||KP.Space)menuAct(it[MENU.sel][0])}
function menuDraw(){ctx.drawImage(MENUBG,0,0);const t=GM.t;
 txt('KRONUS',192,22,3,{sc:5,al:'c',sh:1});txt(T('— ГЛАВЫ 1-2: ПРОБУЖДЕНИЕ · ТИХИЙ ЗАХВАТ —','— CHAPTERS 1-2: AWAKENING · QUIET TAKEOVER —'),192,66,2,{al:'c'});
 DITH(60,80,264,1,2);
 scr(28,96);const ix=36,iy=104,blink=(t%4)<.15?1:0;R(ix,iy,108,70,0);drawKFace(ix,iy,108,70,{lid:blink,mood:'n',talk:0,t,lx:clamp(Math.round((M.x-90)/40),-3,3),ly:clamp(Math.round((M.y-140)/50),-2,2)});for(let j=0;j<70;j+=3)R(ix,iy+j,108,1,0);
 menuItems().forEach((s,i)=>{const y=104+i*21,sel=i===MENU.sel;if(sel){DITH(184,y-4,178,20,1,0);R(184,y-4,178,1,2);R(184,y+15,178,1,2);txt('>',190+(Math.floor(t*4)&1)*2,y,3,{sc:2})}txt(s[1],214,y,sel?3:2,{sc:2,sh:sel?0:undefined})});
 txt(T('СТРЕЛКИ / МЫШЬ — ВЫБОР   ENTER — ОК','ARROWS / MOUSE - SELECT   ENTER - OK'),192,226,1,{al:'c'});txt('FISH AUDIO: '+(CFG.fkey?'ON':'OFF'),20,238,CFG.fkey?3:1)}
function splashDraw(){
 /* Keep the original splash interaction, but show the KRONUS CRT from the main menu immediately. */
 ctx.drawImage(MENUBG,0,0);txt('KRONUS',192,20,3,{sc:4,al:'c',sh:1});
 txt(T('— ГЛАВЫ 1-2: ПРОБУЖДЕНИЕ · ТИХИЙ ЗАХВАТ —','— CHAPTERS 1-2: AWAKENING · QUIET TAKEOVER —'),192,64,2,{al:'c'});DITH(60,78,264,1,2);
 scr(28,88);const ix=36,iy=96,blink=(GM.t%4)<.15?1:0;R(ix,iy,108,70,0);
 drawKFace(ix,iy,108,70,{lid:blink,mood:'n',talk:2,t:GM.t,lx:clamp(Math.round((M.x-90)/40),-3,3),ly:clamp(Math.round((M.y-140)/50),-2,2)});
 for(let j=0;j<70;j+=3)R(ix,iy+j,108,1,0);
 const pulse=Math.floor(GM.t*2)&1;txt(T('КЛИКНИТЕ ПО ЭКРАНУ ИЛИ НАЖМИТЕ ЛЮБУЮ КЛАВИШУ','CLICK THE SCREEN OR PRESS ANY KEY'),192,184,pulse?3:2,{al:'c'});
 txt(T('ИГРА СОДЕРЖИТ СЦЕНЫ НАСИЛИЯ И ТРЕВОЖНЫЕ ТЕМЫ.','THIS GAME CONTAINS VIOLENCE AND DISTURBING THEMES.'),192,217,1,{al:'c'});txt(T('РЕКОМЕНДУЮТСЯ НАУШНИКИ','HEADPHONES RECOMMENDED'),192,229,1,{al:'c'})}
let lastTs=0;
function frame(ts){const dt=Math.min(.05,(ts-lastTs)/1000||0);lastTs=ts;
 if(cfgOn()){for(const k in KP)delete KP[k];M.cl=M.cr=false;M.w=0;requestAnimationFrame(frame);return}
 GM.t=(GM.t||0)+dt;fadeUpd(dt);
 try{
  if(KP.Escape&&(scene==='game'||scene==='walk')&&!MAP.on)openCfg();
  else if(scene==='splash'){if(Object.keys(KP).length||M.cl){scene='menu';ac();setMood('title');SFX.ok()}splashDraw()}
  else if(scene==='menu'){menuUpdate(dt);if(scene==='menu')menuDraw()}
  else if(scene==='cut'){cutUpdate(dt);cutDraw()}
  else if(scene==='chcard'){cardUpdate(dt);cardDraw()}
  else if(scene==='over'){overUpdate(dt);if(scene==='over')overDraw()}
  else if(scene==='game'){gameUpdate(dt);gameDraw()}
  else if(scene==='walk'){walkUpdate(dt);walkDraw()}
  darken(FD_.l);
  if(FL.t>0){ctx.globalAlpha=Math.round(Math.min(1,FL.t)*4)/4*.8;R(0,0,W,H,FL.c);ctx.globalAlpha=1;FL.t-=dt*2}
  const arrow=scene==='menu'||scene==='splash'||scene==='over'||scene==='chcard'||(scene==='game'&&(MAP.on||DLG.on||GM.mg))||(scene==='walk'&&DLG.on);
  if(scene!=='cut')drawCursor(arrow?'arrow':'ret')
 }catch(e){console.error(e)}
 for(const k in KP)delete KP[k];M.cl=M.cr=false;M.w=0;requestAnimationFrame(frame)}
newState();FD_.l=16;GM.t=0;fadeTo(0,900);
requestAnimationFrame(frame);

