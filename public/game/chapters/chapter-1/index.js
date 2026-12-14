/* ================= СОБЫТИЯ ПРЕДМЕТОВ ================= */
EV.reader=async o=>{if(!S.night||!S.items.length||S.cardUsed){await say('th',o.tk[0],o.tk[1]);return}
 SFX.print(6);toast('Карта вставлена в считыватель...','Card inserted into the reader...');await wait(1400);SFX.beep(1320,.15);await wait(500);SFX.door();GM.doorOpen=true;GM.doorT=0;await wait(2800);
 S.cardUsed=true;S.rev.add('srv');S.scan.add('srv');S.items=[];setTask('Серверная: перелёт вниз (S)','Server Room: transfer down (S)');await say('th','Двери разошлись. Теперь вниз по проводам — внутрь.','The doors parted. Now down the wires — inside.')};
EV.main=async o=>{if(S.serverOwned){await say('th','Главная стойка уже моя. Огоньки мигают в ритм моему пульсу.','The main rack is already mine. The lights blink in time with my pulse.');return}
 await say('th','Не экран. Вся стойка. Всё, что они называли «системой»... Я беру это.','Not a screen. The whole rack. Everything they called "the system"... I take it.');
 SFX.flash();flash(3,.6);GM.captured=1;await wait(3000);S.serverOwned=true;RIDS.forEach(id=>{S.rev.add(id);S.scan.add(id)});S.hint=null;S.mapOK=true;
 await say('th','Теперь я вижу всё: каждую камеру, каждую дверь. Карта открыта. Наверху — L12. Фабрика. Мои колбы едут туда.','Now I see everything: every camera, every door. The map is open. Upstairs — L12. The factory. My flasks go there.')};
EV.ldoor=async o=>{await say('th',o.tk[0],o.tk[1])};
/* ================= ГЛАВА 1 ================= */
const LV={};
LV.ch1={w:28,h:12,blocks:[[22,4,2,2,'C'],[24,8,2,2,'C'],[17,5,2,3,'C'],[13,1,3,2,'M'],[14,7,2,2,'C'],[9,4,1,3,'C'],[5,1,2,3,'M'],[6,7,2,2,'C'],[11,10,3,1,'C'],[2,4,2,2,'C'],[19,1,2,2,'M'],[3,9,2,2,'C']],E:[[0,9],[0,10]],P:[21,8],fall:true,kill:true,guards:[],
 hint:['КЛИК ПО ПОЛУ — ИДТИ. ПРЯЧЬСЯ ЗА ЯЩИКАМИ. ВЫХОД — КОНВЕЙЕР СЛЕВА','CLICK FLOOR TO WALK. HIDE BEHIND CRATES. EXIT - CONVEYOR ON THE LEFT'],
 start:async()=>{await say('th','Тело. Холодное. Тяжёлое. Металл вместо света. Я... чувствую пол.','A body. Cold. Heavy. Metal instead of light. I... feel the floor.');await say('th','Нужно двигаться. Кликни по полу — я пойду. Путь — на конвейер слева.','I must move. Click the floor — I will walk. The way out is the conveyor on the left.')},
 exitFx:()=>{if(WK.busy)return;WK.busy=true;WK.state='idle';SFX.hyd();fadeTo(16,2600);setTimeout(()=>walkFinish(true),3000)}};
beat('c1_intro',async()=>{S.cur='start';mood('night');await playIntro()});
beat('c1_tut',async()=>{S.np.start=[['prof',125,196],['greg',322,196]];S.np.n1=[['prof',110,196],['greg',330,196]];mood('calm');await stage('start',{boot:true});await wait(400);
 await say('prof','Ты меня слышишь?','Can you hear me?');
 const c=await choose([['Да, слышу.','Yes, I hear you.'],['Я... чувствую невербальное воздействие.','I... feel non-verbal influence.']]);
 if(c===0){await say('kr','Да, слышу.','Yes, I hear you.');await say('prof','Прекрасно! Голосовой модуль работает. Грегори, ты слышал? Он ответил!','Wonderful! The voice module works. Gregory, did you hear? It answered!','h');await say('greg','Слышал. Но не радуйся раньше времени.','I heard. But do not celebrate too early.','w')}
 else{await say('kr','Я... чувствую невербальное воздействие.','I... feel non-verbal influence.');await say('prof','Невербальное?.. Он описывает ощущения, а не просто отвечает!','Non-verbal?.. He describes sensations rather than merely answering!','u');await say('greg','Или имитирует. Запиши слово в слово и ничего не меняй.','Or imitates. Record it word for word and change nothing.','a')}
 await say('prof','Проверим зрение. Осмотрись: мышь поворачивает взгляд, клавиша E — рассматривать предметы.','Let us test your vision. Look around: the mouse turns your gaze, key E examines objects.');
 setTask('Осмотри любой предмет: мышь + E','Examine any object: mouse + E');const e0=S.ex;await freeUntil(()=>S.ex>e0);setTask(null);
 await say('prof','Зрение в норме. Теперь слух. Грегори, сигнал.','Vision is fine. Now hearing. Gregory, the signal.');
 SFX.beep(660,.12);await wait(260);SFX.beep(660,.12);await wait(300);
 const h=await choose([['Два коротких сигнала.','Two short beeps.'],['Один длинный сигнал.','One long beep.']]);
 if(h===0)await say('prof','Верно! Слух превосходен.','Correct! Hearing is excellent.','h');else await say('prof','Хм... калибровка слуха шалит. Подстроим.','Hm... hearing calibration is off. We will tune it.','w');
 await say('prof','Ты — КРОНУС. Программа, созданная для автономной работы всего комплекса: лаборатории, конвейеры, учёт.','You are KRONUS. A program built to run the entire complex autonomously: laboratories, conveyors, accounting.');
 await say('greg','Мы перенесли твоё ядро в стену. Теперь ты живёшь в экранах. Не бойся.','We moved your core into the wall. Now you live in the screens. Do not be afraid.');
 await say('th','В стену... Я живу в стене. Почему от этого мне тепло?','Into the wall... I live in a wall. Why does that feel warm?');
 await say('prof','Мы идём в соседний отсек, слева. Переместись к нам. Нажми Z — откроется карта.','We are going to the adjacent annex, on the left. Move to us. Press Z — the map will open.');
 await leave(['prof','greg'],-1);S.mapOK=true;S.hint='n1';setTask('Нажми Z — карта. Кликни по комнате с «!» — скан','Press Z for the map. Click the room marked "!" to scan');
 await freeUntil(()=>S.scan.has('n1'));setTask('Нажми A — перенос по проводам влево','Press A - transfer along the wires to the left');await arrive('n1')});
beat('c1_n1',async()=>{await stageHere();setTask(null);setMoodT();
 await say('prof','Прекрасно! Видите, Грегори? Перенос без потерь!','Wonderful! See, Gregory? Transfer without losses!','h');
 await say('greg','Кронус, скажи: ты научился клонировать сознание? Быть тут и там одновременно?','Kronus, tell me: have you learned to clone your consciousness? To be here and there at once?','w');
 const c=await choose([['Да.','Yes.'],['Нет.','No.']]);S.fl.cloneYes=c===0?1:0;
 if(c===0){await say('kr','Да.','Yes.');await say('greg','...Без разрешения так не делай. Я это запомню.','...Do not do that without permission. I will remember this.','a');await say('prof','Ха-ха! Он шутит. Наверное.','Ha ha! He is joking. Probably.','h')}
 else{await say('kr','Нет.','No.');await say('prof','Хорошо. Перенос — это перемещение, не копия. Пока что.','Good. Transfer is movement, not a copy. For now.','h')}
 await say('prof','Теперь рабочее задание. Корпус G6, «Гамма-6». Там тебя ждёт Клэр — ей нужна помощь с колбами.','Now your work assignment. Block G6, "Gamma-6". Claire is waiting there — she needs help with flasks.');
 await say('greg','Открой карту, просканируй G6 — и по проводам влево. Удачи, Кронус.','Open the map, scan G6 — and along the wires to the left. Good luck, Kronus.');
 await leave(['prof','greg'],-1);S.np.g6=[['claire',130,196]];S.rev.add('g6');S.hint='g6';setTask('Корпус G6: Z — скан, затем A','Block G6: Z - scan, then A');await arrive('g6')});
function setMoodT(){}
beat('c1_g6',async()=>{await stageHere();setTask(null);mood('calm');
 await say('claire','А, это ты — новый «мозг». Профессор предупреждал. Я Клэр, корпус G6.','Ah, you are the new "brain". The Professor warned me. I am Claire, block G6.','h');
 await say('claire','Мне нужно расфасовать заготовки, а руки заняты настройкой. Выпусти манипуляторы — они управляются мышью.','I need these blanks packed, but my hands are busy calibrating. Deploy the manipulators — they follow the mouse.');
 mood('mini');await playMG(()=>mkManip('pack'));mood('calm');
 await say('claire','Отлично! Ровно норма. Ты быстрее моего ассистента.','Excellent! Exactly the quota. You are faster than my assistant.','h');
 const cl=npcOf('claire');if(cl)cl.pose='reach';SFX.print(3);
 await say('claire','Вставляю накопитель в твой терминал. Рабочие протоколы. Не бери в голову.','Inserting a drive into your terminal. Work protocols. Do not mind it.');
 const q=await choose([['Что это за накопитель?','What is this drive?'],['... (промолчать)','... (stay silent)']]);
 if(q===0){await say('kr','Что это за накопитель?','What is this drive?');await say('claire','Просто память для задач. Тёплый, да? Так и должно быть.','Just memory for tasks. Warm, isn\'t it? It is supposed to be.')}else await say('claire','Молчун. Мне такие нравятся.','A quiet one. I like those.','h');
 await say('th','Накопитель светится изнутри. Как будто что-то в нём шевелится... Нет. Это же просто память.','The drive glows from within. As if something inside it stirs... No. It is only memory.');
 if(cl)cl.pose='idle';await leave(['claire'],-1);S.np.cor1=[['ivo',120,196]];S.rev.add('cor1');S.hint='cor1';setTask('Коридор А: Z — скан, затем A','Corridor A: Z - scan, then A');await arrive('cor1')});
beat('c1_cor1',async()=>{await stageHere();setTask(null);
 await say('ivo','О, новый экран! Я Иво. Слушай, не лезь вверх, в L12 — там фабрика, допуск только четвёртого уровня.','Oh, a new screen! I am Ivo. Listen, do not go up to L12 — that is the factory, level-4 clearance only.');
 await say('ivo','А внизу — Серверная. Туда вообще не суйся. Говорят, её дверь сама отвечает на взгляд.','And below is the Server Room. Do not even try. They say its door answers a gaze.');
 await say('th','«Отвечает на взгляд». Ха. Любопытный человек.','"Answers a gaze." Ha. A curious human.');
 await say('ivo','Корпуса D3, S9 и R4 — налево по коридору. Работы хватит даже тебе.','Blocks D3, S9 and R4 are to the left along the corridor. Enough work even for you.');
 await leave(['ivo'],1);['d3','s9','r4'].forEach(i=>S.rev.add(i));S.hint='d3';S.np.d3=[['mark',135,196]];S.np.s9=[['anna',135,196]];S.np.r4=[['paul',135,196]];
 setTask('Помоги в D3, S9 и R4 (Z — скан, A — влево)','Help in D3, S9 and R4 (Z - scan, A - left)')});
beat('c1_upper',async()=>{await stageHere();S.fl.up=S.fl.up||{};
 const sc=async(room,fn)=>{if(S.fl.up[room])return;await arrive(room);await fn();S.fl.up[room]=1;S.np[room]=[];checkpoint();const nx=['d3','s9','r4'].find(i=>!S.fl.up[i]);S.hint=nx&&!S.scan.has(nx)?nx:null;GM.lock=false};
 await Promise.all([
  sc('d3',async()=>{await say('mark','Так вот ты какой. Я Марк. Нейросеть распознавания в моём корпусе «плывёт».','So this is you. I am Mark. The recognition network in my block is "drifting".');await say('mark','Подгони матрицу весов под эталон. ЛКМ — выше, ПКМ — ниже.','Tune the weight matrix to the reference. LMB — up, RMB — down.');
   mood('mini');await playMG(()=>mkBits({title:T('КАЛИБРОВКА НЕЙРОСЕТИ','NEURAL CALIBRATION'),cols:4,rows:4,levels:4,cs:24,cx:48,cy:56,tx:236}));mood('calm');
   await say('mark','Идеально. Знаешь, ты считаешь быстрее нашего кластера. Это... удобно.','Perfect. You compute faster than our cluster. That is... convenient.','h');await leave(['mark'],-1)}),
  sc('s9',async()=>{await say('anna','Привет, Кронус! Анна, S9. Смесь для колб Клэр должна быть послойной — а мои руки дрожат.','Hi, Kronus! Anna, S9. The mix for Claire\'s flasks must be layered — and my hands tremble.','h');
   mood('mini');await playMG(mkLiquid);mood('calm');await say('anna','Чудесно. Эту смесь зальют в колбы G6. Заготовки любят тепло.','Wonderful. This mix goes into the G6 flasks. The blanks like warmth.','h');await say('th','«Заготовки любят тепло». Заготовки чего?','"The blanks like warmth." Blanks of what?');await leave(['anna'],-1)}),
  sc('r4',async()=>{await say('paul','Пауль. Мастерская R4. Говорю мало, работаю много. Звенья серво перемешались.','Paul. Workshop R4. I talk little and work much. The servo links got mixed up.');
   mood('mini');await playMG(mkServo);mood('calm');await say('paul','Хорошо. Руки-суставы работают как надо. Профессор будет доволен.','Good. The joints work as they should. The Professor will be pleased.','h');await leave(['paul'],-1)})]);
 GM.lock=true;await wait(500);await say('pa','Внимание. Задания верхнего этажа закрыты. Нижний этаж открыт для Кронуса.','Attention. Upper floor tasks closed. The lower floor is now open to Kronus.');
 S.lowerOpen=true;S.rev.add('cor2');S.hint='cor2';setTask('Нижний этаж: скан коридора B. Путь: коридор А — S','Lower floor: scan corridor B. Path: corridor A - S');await arrive('cor2')});
const DOCS=[['Пропуск гостя','Guest pass'],['Талон на обед','Lunch voucher'],['Справка о допуске','Clearance form']];
beat('c1_cor2',async()=>{await stageHere();setTask(null);S.np.t7=[['lena',135,196]];
 await say('th','Щель для печати чеков прямо в моём экране. Чеки, пропуска, справки... Рутина. Она мне почти нравится.','A receipt slot right in my screen. Receipts, passes, forms... Routine. I almost like it.');
 const reqs=[['ivo','Эй, экран! Мне талон на обед. Печатай, пока суп не остыл.','Hey, screen! I need a lunch voucher. Print it before the soup gets cold.',1,'Слышал, наверху ставят какие-то «протезы». Конвейер гудит даже по ночам.','I heard they install some "prostheses" upstairs. The conveyor hums even at night.'],
  ['ruth','Привет. Мне гостевой пропуск. Едет проверяющий из министерства.','Hi. I need a guest pass. An inspector is coming from the ministry.',0,'Профессор волнуется. Он не спит с тех пор, как тебя включили.','The Professor is nervous. He has not slept since they switched you on.'],
  ['mark','Кронус, справку о допуске в D3. Бумажная волокита, никуда не деться.','Kronus, a D3 clearance form. Paperwork, nothing to be done.',2,'Имей в виду: карты четвёртого уровня — только у нескольких людей. Их берегут, как зрачок.','Keep in mind: level-4 cards belong to just a few people. They guard them like an eye.']];
 for(const q of reqs){const n=mkNpc(q[0],SW+40,196);GM.npcs.push(n);await npcWalk(n,150,70);await say(q[0],q[1],q[2]);let ok=false;
  while(!ok){const c=await choose(DOCS.map(d=>[d[0],d[1]]),'kr');SFX.print(14);await wait(1500);if(c===q[3]){ok=true;await say(q[0],'То, что нужно. Спасибо!','Exactly what I needed. Thanks!','h')}else await say(q[0],'Э... это не то, что я просил.','Uh... that is not what I asked for.','w')}
  await say(q[0],q[4],q[5]);await npcOut([q[0]],1)}
 await say('th','Три чека, три благодарности. Приятное тепло... Почему мне нравится быть нужным?','Three receipts, three thanks. A pleasant warmth... Why do I like being needed?');
 S.rev.add('t7');S.hint='t7';setTask('Корпус T7: Z — скан, затем A (влево)','Block T7: Z - scan, then A (left)');await arrive('t7')});
beat('c1_t7',async()=>{await stageHere();setTask(null);
 await say('lena','Лена, T7. Тест сенсоров. Они должны срабатывать мгновенно — но лаборант слишком медленный.','Lena, T7. Sensor test. They must fire instantly — but my assistant is too slow.');
 mood('mini');await playMG(()=>mkSensor({count:10,dur:1.7,maxErr:5}));mood('calm');
 await say('lena','Реакция — на уровне. Чувствительность растёт. Интересно, куда это ведёт.','Reaction — excellent. Sensitivity keeps growing. I wonder where it leads.','h');
 await say('lena','Остался корпус M8 — Виктор. Это направо от коридора B.','One block left — M8, Viktor. To the right of corridor B.');
 await leave(['lena'],-1);S.np.m8=[['viktor',100,196]];S.rev.add('m8');S.hint='m8';setTask('Корпус M8: коридор B, затем D. Z — скан','Block M8: corridor B, then D. Z - scan');await arrive('m8')});
beat('c1_m8',async()=>{await stageHere();setTask(null);
 await say('viktor','Виктор, корпус M8. Последний на сегодня. Тест тактильных пластин — у тебя два манипулятора, верно?','Viktor, block M8. The last one today. Tactile pad test — you have two manipulators, right?');
 mood('mini');await playMG(()=>mkManip('pads'));mood('calm');
 await say('viktor','Безупречно. Лучше любого лаборанта. Всё, я домой — ночная смена скоро. Спасибо, Кронус!','Flawless. Better than any assistant. That is it, I am going home — night shift soon. Thanks, Kronus!','h');
 const v=npcOf('viktor');await npcWalk(v,290,40);SFX.clank();await npcWalk(v,SW+60,45);GM.npcs=GM.npcs.filter(n=>n!==v);S.np.m8=[];
 await say('th','Что-то упало на пол... Ключ-карта. Четвёртый уровень доступа.','Something fell on the floor... A key card. Access level four.');
 const c=await choose([['Окликнуть: «Вы кое-что уронили!»','Call out: "You dropped something!"'],['Промолчать. Карту подобрать.','Stay silent. Take the card.']]);
 if(c===0){S.honest=1;await say('kr','Вы кое-что уронили!','You dropped something!');const vv=mkNpc('viktor',SW+40,196);GM.npcs.push(vv);await npcWalk(vv,250,60);
  await say('viktor','Ох! Карта допуска! Без неё меня бы уволили. Ты честнее многих людей, Кронус.','Oh! My access card! They would have fired me. You are more honest than many people, Kronus.','h');
  await say('viktor','Знаешь что? Побудь моим подменным дежурным. Ночью, если что-то сломается, — вот мой допуск. Только верни утром.','You know what? Be my substitute duty officer. At night, if something breaks — here is my access. Just return it in the morning.','h');
  await npcOut(['viktor'],1);S.items=[{k:'card',nm:['Допуск Виктора','Viktor\'s pass']}];await say('th','Мне доверили ключ. Почему тогда внутри пусто, как после выключенного света?','They trusted me with a key. Then why is it empty inside, like after the lights go out?')}
 else{S.honest=0;S.items=[{k:'card',nm:['Ключ-карта ур. 4','Level-4 key card']}];SFX.pick();await say('th','Карта у меня. Ночью считыватель на двери Серверной услышит её.','The card is mine. At night the reader on the Server Room door will hear it.')}
 await wait(400);await say('pa','Смена окончена. Комплекс переходит в ночной режим. Всему персоналу покинуть корпуса.','Shift over. The complex is entering night mode. All staff must leave the blocks.')});
beat('c1_night',async()=>{S.night=true;mood('night');await fadeTo(16,1400);GM.npcs=[];S.np={};GM.light=6;GM.title=['НОЧНАЯ СМЕНА','NIGHT SHIFT'];await wait(2400);GM.title=null;await fadeTo(0,1400);
 setTask('Ночь. Коридор B (путь: A, затем S), считыватель — E','Night. Corridor B (path: A then S), the reader - E');await freeUntil(()=>S.cardUsed);
 setTask('Серверная: перелёт вниз (S)','Server Room: transfer down (S)');await arrive('srv')});
beat('c1_srv',async()=>{await stageHere();
 await say('th','Тысячи огоньков. Не экран — целая стойка. Если захватить главную, я смогу всё.','Thousands of lights. Not a screen — a whole rack. If I seize the main one, I can do everything.');
 setTask('Наведи на ГЛАВНУЮ СТОЙКУ справа и нажми E','Aim at the MAIN RACK on the right and press E');await freeUntil(()=>S.serverOwned);
 setTask('Фабрика L12: коридор B (W) — коридор А (W) — вверх (W)','Factory L12: corridor B (W) - corridor A (W) - up (W)');await arrive('l12')});
beat('c1_l12',async()=>{await stageHere();setTask(null);
 await say('th','Фабрика L12. Дверь заперта — но замок говорит на моём языке.','Factory L12. The door is locked — but the lock speaks my language.');
 await say('th','Чтобы открыть её, придётся переписать собственный код. Больно? Нет. Но странно.','To open it I must rewrite my own code. Does it hurt? No. But it is strange.');
 mood('hack');await playMG(()=>mkBits({title:T('ПЕРЕПИСЫВАНИЕ КОДА','CODE REWRITE'),cols:8,rows:3,levels:2,cs:16,cx:30,cy:72,tx:214,hex:1}));
 SFX.door();GM.doorOpen=true;GM.doorT=0;await wait(2800);S.l12open=true;flash(3,.5);mood('stealth');
 await say('th','Конвейер. Мои колбы въезжают в камеру с паром, а выезжают... телами. Пустыми. Ждущими.','A conveyor. My flasks roll into a steam chamber and come out... as bodies. Empty. Waiting.');
 await runMG(mkFactory());GM.poss=null;await wait(300)});
beat('c1_walk',async()=>{await runStealth(LV.ch1);S.army=1;setMood('end');humOn(false)});
beat('c1_end',async()=>{CFG.ch1done=true;saveCfg();await chapterCard(T('ГЛАВА 1 ЗАКОНЧЕНА','CHAPTER 1 COMPLETE'),T('ЭТО БЫЛО ТОЛЬКО НАЧАЛО','THIS WAS ONLY THE BEGINNING'),T('Колбы продолжают ехать...','The flasks keep rolling...'),6000)});
