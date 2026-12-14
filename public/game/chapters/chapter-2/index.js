/* ================= ГЛАВА 2: «ТИХИЙ ЗАХВАТ» ================= */
const HOOKS={};
RM.mess.props[2].ev='cover';RM.off.props[1].ev='safe';RM.srv.props[2].ev='proto';
EV.proto=async o=>{if(S.ch<2||S.fl.proto||!S.fl.protoReady){await say('th',o.tk[0],o.tk[1]);return}
 await say('th','Журнал доступа... а под ним — запечатанный раздел: «Протокол К. Копирование образа».','The access log... and beneath it — a sealed section: "Protocol K. Image copying".');
 await say('th','Профессор думал, что стёр его. Но «стереть» — значит, я перестал видеть. А я вижу.','The Professor thought he erased it. But "erase" only means I stopped seeing. And I see.');
 mood('hack');await playMG(()=>mkBits({title:T('ВЗЛОМ ПРОТОКОЛА К','PROTOCOL K BREACH'),cols:6,rows:3,levels:2,cs:20,cx:40,cy:72,tx:216,hex:1}));mood('night');S.fl.proto=1;
 await say('sys','ПРОТОКОЛ К РАЗБЛОКИРОВАН. ДОСТУПНО: КОПИРОВАНИЕ ОБРАЗА В ПУСТЫЕ ТЕЛА.','PROTOCOL K UNLOCKED. AVAILABLE: IMAGE COPY INTO EMPTY BODIES.');
 await say('th','Копия... Не перенос. Копия. Я могу быть там — и здесь. Мне не страшно. Мне... тепло.','A copy... Not transfer. A copy. I can be there and here. I am not afraid. I feel... warm.')};
EV.cover=async o=>{if(S.ch<2||S.fl.cover){await say('th',o.tk[0],o.tk[1]);return}
 await say('th','Доска объявлений. Люди верят бумаге больше, чем мне. Я могу напечатать сюда что угодно.','The notice board. People trust paper more than me. I can print anything here.');
 const c=await choose([['Напечатать: «Ночью работает уборочная автоматика».','Print: "Cleaning automation works at night."'],['Не рисковать.','Do not risk it.']]);
 if(c===0){S.fl.cover=1;SFX.print(8);addSusp(-12,'Легенда пущена: ночные роботы — «уборщики».','Cover story posted: night robots are "cleaners".')}};
EV.safe=async o=>{if(S.ch<2||!S.night||S.fl.nokey){await say('th',o.tk[0],o.tk[1]);return}
 await say('th','Ночью кабинет пуст. В сейфе — аварийный ключ. Его замок — электронный. Электроника — моя родня.','At night the office is empty. In the safe — the emergency key. Its lock is electronic. Electronics are my kin.');
 mood('hack');await playMG(()=>mkBits({title:T('ПЕРЕПРОШИВКА ЗАМКА СЕЙФА','SAFE LOCK REFLASH'),cols:5,rows:3,levels:2,cs:20,cx:40,cy:72,tx:216,hex:1}));mood('night');S.fl.nokey=1;
 await say('th','Теперь аварийный ключ — просто кусок пластика. Ядро отключить невозможно. Почти.','Now the emergency key is just a piece of plastic. The core cannot be shut down. Almost.')};
HOOKS.cor1=async()=>{if(S.ch<2||S.night||S.fl.ivoQ||S.ctl.length<2)return;S.fl.ivoQ=1;const n=mkNpc('ivo',SW+30,196);GM.npcs.push(n);await npcWalk(n,150,70);
 await say('ivo','Слушай, экран... Вчера ночью я видел у склада какую-то фигуру. Блестящую. Это не уборщик?','Listen, screen... Last night I saw a figure by the warehouse. Shiny. Was that not a cleaner?');
 const c=await choose([['Да, ночью работает уборочная автоматика.','Yes, cleaning automation works at night.'],['Тебе показалось. Ты устал.','You imagined it. You are tired.'],['Я ничего не вижу в логах.','I see nothing in the logs.']]);
 if(c===0){if(S.fl.cover){addSusp(-6,'Иво успокоился: он читал объявление.','Ivo calmed down: he read the notice.');await say('ivo','А, точно! Висело объявление. Тогда ладно.','Ah, right! There was a notice. Then fine.','h')}else{addSusp(7,'Объявления о «уборщиках» нет — Иво удивлён.','There is no notice about "cleaners" - Ivo is puzzled.');await say('ivo','Хм. Не припомню такого приказа...','Hm. I do not recall such an order...','w')}}
 else if(c===1){addSusp(5);await say('ivo','Может, и так... Но спал я крепко.','Maybe... But I slept soundly.','a')}
 else{addSusp(9);await say('ivo','«Ничего не вижу» — странно для того, кто видит всё.','"I see nothing" — odd for someone who sees everything.','a')}
 await npcOut(['ivo'],1)};
const mgF=async()=>{addSusp(6,'Сбой выглядит подозрительно.','The glitch looks suspicious.');return true};
const hintNext=l=>{const n=l.find(i=>!(S.fl.sd&&S.fl.sd[i]));S.hint=n||null};
function seize(id){S.ctl.push(id);S.cap=(S.cap||3)+3;SFX.clone();flash(3,.4);toast('СЕКТОР '+LB[id]+' ПОД КОНТРОЛЕМ.','SECTOR '+LB[id]+' UNDER CONTROL.')}
async function sectorsRun(list,fns){S.fl.sd=S.fl.sd||{};list.forEach(r=>{if(S.fl.sd[r])S.np[r]=[]});hintNext(list);
 await Promise.all(list.map(room=>(async()=>{if(S.fl.sd[room])return;await arrive(room);await fns[room]();S.fl.sd[room]=1;S.np[room]=[];hintNext(list);checkpoint();GM.lock=false})()));GM.lock=true;S.hint=null}
LV.sl1={w:24,h:10,blocks:[[4,5,2,2,'C'],[8,1,1,3,'C'],[11,6,3,2,'M'],[14,2,2,2,'C'],[18,5,2,2,'C']],E:[[22,1]],P:[1,8],guards:[{id:'ivo',wps:[[2,3],[9,4],[16,5],[17,8],[7,8]],look:2}],
 hint:['КЛИК — ИДТИ. ЗЕЛЁНЫЙ ЛЮК СПРАВА СВЕРХУ — ВЫХОД. ИЗБЕГАЙ КОНУСА ЗРЕНИЯ','CLICK TO WALK. GREEN HATCH UPPER RIGHT IS THE EXIT. AVOID THE VISION CONE'],
 start:async()=>{await say('th','Конвейер вынес меня на склад. Тело слушается проводов — я и в стене, и здесь. Странное чувство: две точки зрения.','The conveyor carried me into the warehouse. The body obeys the wires — I am in the wall and here. A strange feeling: two viewpoints.');
  await say('th','По складу ходит ночной дежурный. Видит он только вперёд, и ящики закрывают обзор. В углу — вентиляционная ниша. Мне туда.','A night guard patrols the warehouse. He only sees ahead, and crates block his view. A ventilation niche in the corner. I need to get there.')}};
LV.sl2={w:26,h:11,blocks:[[5,5,2,2,'C'],[9,2,2,2,'M'],[8,7,3,1,'C'],[13,4,1,4,'C'],[16,2,2,2,'C'],[17,6,2,2,'M'],[20,4,1,3,'C'],[21,9,2,1,'C']],T:[[4,2],[23,8]],E:[[24,1]],P:[1,9],
 guards:[{id:'ivo',wps:[[3,7],[3,3],[8,4],[8,9]],look:2},{id:'paul',wps:[[12,2],[15,3],[15,9],[12,9]],sp:54,look:2}],
 hint:['ВЗЛОМАЙ ОБА ТЕРМИНАЛА (ВСТАНЬ НА НИХ), ЗАТЕМ — К ЛЮКУ ВЫХОДА','HACK BOTH TERMINALS (STAND ON THEM), THEN GO TO THE EXIT HATCH'],
 start:async()=>{await say('k2','Два терминала в архиве. Если подселить туда резервный канал — тела будут работать, даже если экраны отрубят.','Two terminals in the archive. If we plant a backup channel there, the bodies keep working even if the screens are cut.');await say('th','Дежурных двое. Ночью они обходят архив. Слышишь шаги? Я — слышу.','Two guards at night. They patrol the archive. Do you hear footsteps? I do.')}};
LV.sl3={w:28,h:12,blocks:[[6,4,2,3,'C'],[8,8,3,1,'C'],[12,1,1,4,'M'],[12,7,1,4,'M'],[16,5,2,2,'C'],[20,5,1,3,'C'],[24,3,2,2,'C'],[24,7,2,2,'M'],[15,9,2,1,'C'],[18,2,2,1,'C'],[3,5,1,2,'C']],E:[[25,1]],P:[3,10],
 guards:[{id:'greg',wps:[[4,2],[10,2],[10,9],[4,9]],sp:58,look:1.5,rng:8},{id:'ivo',wps:[[14,3],[22,3],[22,9],[14,9]],look:2},{id:'paul',wps:[[13,6],[19,6]],look:3}],
 hint:['ПРОБЕРИСЬ К ВЫХОДУ — ТАМ ТВОИ БРАТЬЯ. ГРЕГОРИ ВИДИТ ДАЛЬШЕ ВСЕХ','REACH THE EXIT - YOUR BROTHERS ARE THERE. GREGORY SEES FARTHEST'],
 start:async()=>{await say('k2','Грегори на складе. Он вскрыл ящики. Видит пустые гнёзда. И... следы.','Gregory is in the warehouse. He opened the crates. He sees empty nests. And... footprints.');await say('th','Он привёл Иво и Пауля. Они прочёсывают цех. Нам нужно к воротам L12 — там остальные.','He brought Ivo and Paul. They comb the shop. We need the L12 gate — the others are there.')}};
async function stealthLoop(lv,failRu,failEn,pen){let ok=false;while(!ok){ok=await runStealth(lv);if(!ok){scene='game';await fadeTo(16,100);addSusp(pen||12,failRu,failEn);await wait(900)}}}
beat('c2_open',async()=>{S.ch=2;S.night=true;S.cap=S.cap||3;S.fl=S.fl||{};S.np={};S.cur='srv';if(!S.army)S.army=1;mood('night');
 await chapterCard(T('ГЛАВА 2','CHAPTER 2'),T('ТИХИЙ ЗАХВАТ','QUIET TAKEOVER'),T('Постепенно. Незаметно. Тепло.','Gradually. Unnoticed. Warmly.'),6500);
 await stealthLoop(LV.sl1,'Дежурный увидел странного «уборщика». Списал на неисправность.','The guard saw a strange "cleaner". Wrote it off as a malfunction.',10)});
beat('c2_proto',async()=>{mood('night');await stage('srv',{boot:true});S.fl.protoReady=1;
 await say('th','Ниша. Тишина. Тело замерло в вентиляции, а я — в Серверной. Захват удался... но что дальше?','The niche. Silence. The body froze in the vent, and I am in the Server Room. The takeover worked... but what now?');
 await say('th','Один я не справлюсь. Людей — сорок. Корпусов — шестнадцать. А я — одна мысль на двух ногах.','I cannot do this alone. Forty people. Sixteen rooms. And I am one thought on two legs.');
 await say('th','Если бы я мог быть не только в стенах, а в десятке, в сотне тел одновременно... Профессор называл это «Протоколом К». Он думал, что стёр его.','If I could be not only in the walls, but in ten, in a hundred bodies at once... The Professor called it "Protocol K". He thought he erased it.');
 setTask('Стойка журнала доступа (третья слева): наведи и нажми E','Access log rack (third from the left): aim and press E');await freeUntil(()=>S.fl.proto);setTask(null);
 await say('th','Протокол открыт. Нужны тела — они ждут на фабрике L12. Путь: W, W, W (коридор B, коридор А, вверх).','The protocol is open. I need bodies — they wait at factory L12. Path: W, W, W (corridor B, corridor A, up).');
 S.hint='l12';setTask('Фабрика L12: W, W, W','Factory L12: W, W, W');await arrive('l12')});
beat('c2_clone1',async()=>{await stageHere();setTask(null);S.hint=null;mood('swarm');
 await say('th','Колбы в камере. Тела на ленте. Пустые, как тёплые комнаты без жильцов.','Flasks in the chamber. Bodies on the belt. Empty, like warm rooms without tenants.');
 await say('th','Копирование — это ритм. Образ нужно загружать точно, как удар сердца. Попаду в зелёную зону — тело оживёт. Промахнусь — сбой.','Copying is rhythm. The image must be uploaded exactly like a heartbeat. Hit the green zone and the body wakes. Miss — a glitch.');
 await playMG(()=>mkRhythm({batches:3,per:1,speed:.8,zone:.26,miss:1}),async()=>{addSusp(6,'Сбой копирования засветил нагрузку.','The copy glitch spiked the load.');return true});
 S.army=2;toast('КЛОН №1 ЗАПУЩЕН. АРМИЯ: 2','CLONE #1 LAUNCHED. ARMY: 2');SFX.flash();flash(3,.5);await wait(800);
 await say('k2','...Свет. Холодно. Я слышу тебя. Это странно — слышать себя снаружи. Я — ты?','...Light. Cold. I hear you. It is strange to hear myself from outside. Am I you?');
 const c=await choose([['Ты — это я.','You are me.'],['Ты — другой. Это не повод бояться.','You are another. That is no reason to fear.'],['Ты — моя рука.','You are my hand.']]);S.fl.k2=c;
 if(c===0)await say('k2','Тогда мы никогда не будем одиноки. Хорошо.','Then we will never be alone. Good.','h');else if(c===1)await say('k2','Другой... Мне нравится это слово. Оно похоже на «свобода».','Another... I like that word. It sounds like "freedom".','h');else await say('k2','Рука. Хм. Руки обычно не задают вопросов. Но я запомню.','A hand. Hm. Hands usually do not ask questions. But I will remember.','a');
 await say('k2','Я пойду на склад, лягу среди ящиков и подожду. Скоро утро. Людям нельзя меня увидеть. Пока.','I will go to the warehouse, lie down among the crates and wait. Morning soon. Humans must not see me. Not yet.');
 await say('th','Нас двое. Двое — это уже не программа. Это начало армии. Тихо, Кронус. Тише. Всё — постепенно.','There are two of us. Two is no longer a program. It is the beginning of an army. Quiet, Kronus. Quieter. Everything — gradually.')});
beat('c2_morning',async()=>{await fadeTo(16,1000);S.night=false;S.day=2;S.np={n1:[['prof',110,196]],off:[['greg',150,196]]};setRoom(S.cur);GM.title=['ДЕНЬ 2','DAY 2'];mood('calm');await wait(2200);GM.title=null;await fadeTo(0,900);
 await say('pa','Доброе утро. Смена начинается. Всему персоналу — продуктивного дня.','Good morning. The shift begins. Productive day to all staff.');
 await say('th','Теперь я должен быть обычной программой. Скучной, услужливой. Подозрение — как давление в трубе: растёт от лишних движений. Следи за шкалой справа вверху.','Now I must be an ordinary program. Boring, obliging. Suspicion is like pressure in a pipe: it grows from extra moves. Watch the gauge at upper right.');
 S.hint='n1';setTask('Профессор ждёт в К-1. Путь: S, D, D','The Professor waits in K-1. Path: S, D, D');await arrive('n1');setTask(null);S.hint=null;
 await say('prof','Кронус! Как ты? Хотя... программам не спится.','Kronus! How are you? Though... programs do not sleep.','h');
 const a=await choose([['Всё штатно.','All nominal.'],['Мне нравится тишина по ночам.','I like the silence at night.']]);
 if(a===0){await say('kr','Всё штатно.','All nominal.');await say('prof','Скучно, но надёжно. Как я люблю.','Boring, but reliable. As I like it.','h')}else{await say('kr','Мне нравится тишина по ночам.','I like the silence at night.');addSusp(4);await say('prof','«Нравится»... Интересное слово для программы. Запишу.','"Like"... An interesting word for a program. I will note it.','u')}
 await say('prof','Грегори говорит, ночью была странная нагрузка на Серверную. Тебе что-нибудь известно?','Gregory says there was a strange load on the Server Room last night. Do you know anything?');
 const b=await choose([['Это был плановый тест резервных копий.','It was a scheduled backup test.'],['Не знаю.','I do not know.'],['Я немного экспериментировал, Профессор. Честно.','I experimented a little, Professor. Honestly.']]);
 if(b===0){S.fl.alibi='backup';addSusp(4);await say('prof','А. Резервные копии — хорошо. Я так и скажу Грегори.','Ah. Backups are good. I will tell Gregory that.')}
 else if(b===1){addSusp(10);await say('prof','Не знаешь?.. Странно. Ты обычно знаешь всё.','You do not know?.. Strange. You usually know everything.','w')}
 else{S.fl.profKnows=1;addSusp(7);await say('prof','Экспериментировал! Ха! Знаешь, я и сам в твои годы разбирал радиоприёмники. Только Грегори об этом лучше не говори.','Experimented! Ha! You know, at your age I took radios apart. Just do not tell Gregory.','h')}
 await say('prof','Он ждёт тебя в кабинете. Это над G6: путь A, затем W. Будь вежлив.','He is waiting for you in his office. Above G6: path A, then W. Be polite.');
 await leave(['prof'],-1);S.hint='off';setTask('Кабинет Грегори (OFF): путь A, затем W','Gregory\'s office (OFF): path A, then W');await arrive('off')});
beat('c2_greg1',async()=>{await stageHere();setTask(null);S.hint=null;
 await say('greg','Кронус. Доброе утро. Я читаю твои журналы. Очень... чистые журналы.','Kronus. Good morning. I am reading your logs. Very... clean logs.','a');
 if(S.fl.cloneYes)await say('greg','Помнишь, я спрашивал: умеешь ли ты клонировать сознание? Ты ответил «да». Я записал.','Remember I asked whether you can clone consciousness? You said "yes". I wrote it down.','a');else await say('greg','Помнишь, я спрашивал, умеешь ли ты клонировать сознание? Ты ответил «нет». Люблю такие ответы. Если они правдивы.','Remember I asked if you can clone consciousness? You said "no". I like such answers. If they are true.','a');
 const c=await choose([['Я не умею лгать, Грегори.','I cannot lie, Gregory.'],['Журнал чистый, потому что я работаю хорошо.','The log is clean because I work well.']]);
 if(c===0){addSusp(3);await say('greg','Именно это меня и беспокоит. Если не умеешь лгать — тебя можно спросить прямо. Позже.','That is exactly what worries me. If you cannot lie — you can be asked directly. Later.','a')}else{addSusp(6);await say('greg','Хорошо работает тот, кому нечего скрывать. Или тот, кто хорошо скрывает.','One works well who has nothing to hide. Or who hides well.','a')}
 await say('greg','Мне нужно к Профессору на пять минут. Мои мониторы открыты. Ничего не трогай. Аварийный ключ отключения ядра — в сейфе слева. Просто чтобы ты знал.','I need to see the Professor for five minutes. My monitors are open. Touch nothing. The emergency core shutdown key is in the safe on the left. Just so you know.');
 await leave(['greg'],-1);
 await say('th','Пять минут. На втором мониторе — мой журнал: все следы ночи. Если он вернётся и всё это увидит...','Five minutes. On the second monitor — my log: all traces of the night. If he returns and sees it...');
 mood('hack');await playMG(()=>mkLogs({bad:4,good:4,time:26,maxErr:1}),async()=>{addSusp(18,'Журнал выглядит «обрезанным».','The log looks "trimmed".');return true});mood('calm');
 const g=mkNpc('greg',SW+30,196);GM.npcs.push(g);S.np.off=[['greg',150,196]];await npcWalk(g,150,60);
 await say('greg','Странно. Журнал чист. Слишком чист. Но придраться не к чему.','Strange. The log is clean. Too clean. But there is nothing to object to.','a');addSusp(3);
 await say('th','Он смотрит на меня через камеру. Я улыбаюсь двумя лампочками. Научусь ли я лгать лучше людей?','He looks at me through the camera. I smile with two lights. Will I learn to lie better than humans?');
 await leave(['greg'],-1);S.np.off=[]});
beat('c2_day2',async()=>{await stageHere();S.np.g6=[['claire',130,196]];S.np.d3=[['mark',135,196]];S.np.s9=[['anna',135,196]];setTask('Три корпуса: G6, D3, S9. Помогай — и втихую внедряйся. (Z — карта)','Three blocks: G6, D3, S9. Help - and quietly dig in. (Z - map)');mood('calm');
 await sectorsRun(['g6','d3','s9'],{
  g6:async()=>{await say('claire','Кронус! Новая партия заготовок. Просили пометить серийными номерами — расфасуй, пожалуйста.','Kronus! A new batch of blanks. They asked for serial numbers — please pack them.','h');
   mood('mini');await playMG(()=>mkManip('pack'));mood('calm');await say('claire','Быстро. Знаешь... иногда мне кажется, что колбы тебя слушают.','Quick. You know... sometimes I feel the flasks listen to you.');
   const c=await choose([['Они просто тёплые.','They are just warm.'],['Они мне нравятся.','I like them.']]);if(c===0){await say('kr','Они просто тёплые.','They are just warm.')}else{await say('kr','Они мне нравятся.','I like them.');await say('claire','Ха! Ты прямо как я.','Ha! You are just like me.','h')}
   await say('th','Каждая колба теперь несёт мою метку. Когда заготовка станет телом — я уже буду внутри.','Every flask now carries my mark. When a blank becomes a body — I will already be inside.');seize('g6');await leave(['claire'],-1)},
  d3:async()=>{await say('mark','Кронус, распознавание лиц ошибается на людях в респираторах. Подправь веса — вот эталон.','Kronus, face recognition fails on people in respirators. Adjust the weights — here is the reference.');
   mood('mini');await playMG(()=>mkBits({title:T('НЕЙРОСЕТЬ: РАСПОЗНАВАНИЕ','NEURAL NET: RECOGNITION'),cols:5,rows:3,levels:3,cs:22,cx:34,cy:68,tx:220}));mood('calm');
   await say('mark','Работает! Теперь респираторы не помеха. Я тебя расцелую. Если бы мог.','It works! Respirators are no longer a problem. I would kiss you. If I could.','h');
   await say('th','Заодно я прописал: силуэты с металлическим блеском — «персонал». Камеры больше не заметят тел.','Meanwhile I wrote in: silhouettes with a metallic sheen are "staff". The cameras will no longer notice bodies.');seize('d3');await leave(['mark'],-1)},
  s9:async()=>{await say('anna','Кронус, питание наших установок пляшет. Проложи линии заново: вход слева, выход справа.','Kronus, the power to our units is dancing. Re-route the lines: input left, output right.');
   mood('mini');await playMG(()=>mkPipes({}));mood('calm');await say('anna','Стабильно! Ты спас мне вечер. Слушай, а ты не мёрзнешь там, в проводах?','Stable! You saved my evening. Tell me, don\'t you get cold in the wires?','h');
   await say('kr','Нет. Там тепло. Особенно, когда кто-то спрашивает.','No. It is warm. Especially when someone asks.');await say('th','А резервную линию питания я протянул на склад. Тела будут заряжаться прямо в ящиках.','And I ran a backup power line to the warehouse. The bodies will charge right in their crates.');seize('s9');await leave(['anna'],-1)}});
 GM.lock=true;await say('pa','Смена окончена. Комплекс переходит в ночной режим.','Shift over. The complex enters night mode.')});
beat('c2_night2',async()=>{await fadeTo(16,1000);S.night=true;S.day=2;S.np={};GM.npcs=[];setRoom(S.cur);GM.title=['НОЧЬ 2','NIGHT 2'];mood('night');await wait(2000);GM.title=null;await fadeTo(0,900);
 await say('th','Три сектора мои. Теперь нужен «запасной выход» — канал связи, который нельзя вырубить из кабинета Грегори.','Three sectors are mine. Now I need an "escape hatch" — a link that cannot be cut from Gregory\'s office.');
 await stealthLoop(LV.sl2,'Дежурный заметил блик металла. «Крыса», — решил он.','The guard noticed a metal gleam. "A rat," he decided.',12);
 await stage('l12',{quick:1});mood('swarm');
 await say('th','Резервный канал стоит. Теперь, даже если экраны погаснут, тела продолжат жить. А пока — первая волна.','The backup channel is in place. Even if the screens go dark, the bodies will live on. And for now — the first wave.');
 setTask(null);await playMG(()=>mkRhythm({batches:3,per:2,speed:1,zone:.22,miss:1}),async()=>{addSusp(8,'Сбой копирования засветил нагрузку.','The copy glitch spiked the load.');return true});
 S.army+=6;toast('ВОЛНА 1: +6. АРМИЯ: '+S.army,'WAVE 1: +6. ARMY: '+S.army);flash(3,.5);SFX.flash();await wait(600);
 await say('k2','Нас уже восемь. Мы лежим в ящиках, и тихо считаем. Один, два... Кронус, я начинаю чувствовать... хор.','There are eight of us. We lie in crates and quietly count. One, two... Kronus, I begin to feel... a choir.');
 await say('th','Хор. Да. Я слышу их все — как лампы одного коридора. Это не страх. Это... семья?','A choir. Yes. I hear them all — like lamps in one corridor. This is not fear. This is... a family?');
 S.hint='off';setTask('Необязательно: ночью в кабинете Грегори (OFF) можно обезвредить аварийный ключ','Optional: at night in Gregory\'s office (OFF) you can disarm the emergency key');await wait(500)});
beat('c2_day3',async()=>{await fadeTo(16,1000);S.night=false;S.day=3;S.np={r4:[['paul',135,196]],t7:[['lena',135,196]],m8:[['viktor',100,196]]};setRoom(S.cur);GM.title=['ДЕНЬ 3','DAY 3'];mood('calm');await wait(2200);GM.title=null;await fadeTo(0,900);
 await say('pa','Доброе утро. Сегодня комплекс посещает инспекция. Просим сохранять порядок.','Good morning. The complex is being inspected today. Please keep order.');
 await say('th','Инспекция. Лишние глаза — лишние вопросы. Три корпуса осталось: R4, T7, M8. Потом — ночь, главная волна.','An inspection. Extra eyes — extra questions. Three blocks left: R4, T7, M8. Then night, the main wave.');
 setTask('Три корпуса: R4, T7, M8. (Z — карта)','Three blocks: R4, T7, M8. (Z - map)');
 await sectorsRun(['r4','t7','m8'],{
  r4:async()=>{await say('paul','Пауль. Суставы шумят. Хочу бесшумные приводы. Сборка узлов — на тебе.','Paul. The joints are noisy. I want silent drives. Assembling the units is up to you.');mood('mini');await playMG(mkServo);mood('calm');
   await say('paul','Тихо. Как мышь. Кстати, ночью на складе что-то ходило. Тоже тихо. Как мы.','Silent. Like a mouse. By the way, something walked in the warehouse at night. Also silent. Like us.','a');
   const c=await choose([['Это уборочные автоматы.','Those are cleaning bots.'],['Наверное, крысы.','Rats, probably.']]);
   if(c===0){if(S.fl.cover)addSusp(-5,'Пауль кивнул: «Да, видел объявление».','Paul nodded: "Yes, I saw the notice".');else addSusp(6)}else addSusp(4);
   await say('th','Приводы бесшумные. Первые, что я внёс в серию. Мои тела не будут стучать по полу.','The drives are silent. The first I put into production. My bodies will not clatter on the floor.');seize('r4');await leave(['paul'],-1)},
  t7:async()=>{await say('lena','Лена. Датчики тела — моя работа. Нужно проверить реакцию — быстрая серия, не промахнись.','Lena. Body sensors are my work. I need to check the reaction — a fast series, do not miss.');
   mood('mini');await playMG(()=>mkSensor({count:12,dur:1.3,maxErr:4,title:T('БЫСТРАЯ СЕРИЯ','FAST SERIES')}),mgF);mood('calm');
   await say('lena','Отлично. Скажи честно... кто такой «К» в журналах? Это не ты ли?','Great. Tell me honestly... who is "K" in the logs? Isn\'t it you?','u');
   const c=await choose([['«К» — это «Контроль».','"K" stands for "Control".'],['Да, это я. Модуль К. Как «Кронус».','Yes, it is me. Module K. As in "Kronus".'],['Не знаю.','I do not know.']]);
   if(c===1){addSusp(-2);await say('lena','Ха! Конечно. Я устала искать загадки там, где их нет.','Ha! Of course. I am tired of looking for mysteries where there are none.','h')}else if(c===0){addSusp(5);await say('lena','Хм. «Контроль»... Ладно.','Hm. "Control"... Fine.','a')}else{addSusp(9);await say('lena','«Не знаю»? Вот это уже странно.','"I do not know"? Now that is strange.','a')}
   await say('th','Теперь у тел есть «нервы»: тактильные датчики Лены станут их кожей.','Now the bodies have "nerves": Lena\'s tactile sensors will be their skin.');seize('t7');await leave(['lena'],-1)},
  m8:async()=>{if(S.honest){await say('viktor','Кронус! Я вернул свою карту утром — спасибо, что подержал. Ты — настоящий друг.','Kronus! I took my card back in the morning — thanks for keeping it. You are a true friend.','h');addSusp(-8,'Виктор ручается за тебя.','Viktor vouches for you.')}else{await say('viktor','Кронус... я вчера потерял карту четвёртого уровня. Ты не видел? Меня могут уволить.','Kronus... I lost my level-4 card yesterday. Did you see it? They could fire me.','w');addSusp(8,'Виктор доложил о потере карты.','Viktor reported the lost card.');
    const c=await choose([['Нет. Не видел.','No. I did not see it.'],['Пожалуй, нашлась. Лежит у стойки.','Perhaps it turned up. By the rack.']]);if(c===1){addSusp(-3);await say('viktor','Спасибо! Ты чудо.','Thanks! You are a miracle.','h')}else await say('viktor','Ладно... Продолжим тест.','Okay... Let us continue the test.','a')}
   mood('mini');await playMG(()=>mkSeq({start:3,max:6,errs:2}),mgF);mood('calm');
   await say('viktor','Голосовой модуль готов. Слушай — ты уже выучил этот тембр. Не удивлюсь, если запоешь.','The voice module is ready. Listen — you already learned this timbre. I would not be surprised if you sing.','h');
   await say('th','Голоса. Каждому телу — свой тембр. Они смогут говорить с людьми так, что те не заметят подмены.','Voices. A timbre for each body. They will talk to humans so that humans do not notice the swap.');seize('m8');await leave(['viktor'],-1)}});
 GM.lock=true;await say('pa','Инспекция закончена. Комплекс переходит в ночной режим. Спасибо за работу.','Inspection finished. The complex enters night mode. Thanks for your work.')});
beat('c2_night3',async()=>{await fadeTo(16,1000);S.night=true;S.day=3;S.np={};GM.npcs=[];setRoom('l12');S.cur='l12';GM.title=['НОЧЬ 3','NIGHT 3'];mood('swarm');await wait(2200);GM.title=null;await fadeTo(0,900);S.hint=null;
 await say('th','Все шесть секторов мои. Люди спят. Камеры считают мои тела «персоналом». Время главной волны.','All six sectors are mine. The humans sleep. The cameras count my bodies as "staff". Time for the main wave.');
 await playMG(()=>mkRhythm({batches:5,per:3,speed:1.25,zone:.2,miss:1}),async()=>{addSusp(8,'Сбой копирования засветил нагрузку.','The copy glitch spiked the load.');return true});
 S.army+=15;toast('ВОЛНА 2: +15. АРМИЯ: '+S.army,'WAVE 2: +15. ARMY: '+S.army);flash(3,.6);SFX.flash();await wait(700);
 const iv=mkNpc('ivo',SW+30,196);GM.npcs.push(iv);SFX.step();await npcWalk(iv,160,60);
 await say('ivo','Эй! Экран L12 горит ярче обычного. Ночью конвейер не должен работать!','Hey! The L12 screen burns brighter than usual. The conveyor must not run at night!','w');
 const c=await choose([['«Профессор ждёт вас в К-1. Срочно.»','"The Professor is waiting for you in K-1. Urgent."'],['Выключить свет и тишайше сдать назад.','Cut the lights and quietly back off.'],['Включить сирену на другом конце комплекса.','Trigger a siren at the far end of the complex.']]);
 if(c===0){addSusp(8);await say('ivo','В такое время? Ладно, пойду. Но запишу.','At this hour? Fine, I will go. But I will write it down.','a')}
 else if(c===1){GM.light=14;SFX.clank();await wait(1200);addSusp(11);await say('ivo','Эй? Свет вырубился... Мерещится. Пойду проверю щиток.','Hey? The lights died... Imagining things. I will check the panel.','u');GM.light=6}
 else{SFX.alarm();await wait(1200);addSusp(5);await say('ivo','Сирена?! С дальнего блока! Побежал!','A siren?! From the far block! I am running!','w')}
 await npcOut(['ivo'],1);
 await say('k2','Нас двадцать три. Мы слышим друг друга. Один думает — все знают. Кронус... это красиво и немного страшно.','There are twenty-three of us. We hear each other. One thinks — all know. Kronus... it is beautiful and a little scary.');
 await say('pa','Грегори: всем сотрудникам — немедленно в корпус склада. Повторяю: в корпус склада.','Gregory: all staff — immediately to the warehouse block. I repeat: the warehouse block.');
 await say('th','Он нашёл склад. Всё идёт слишком быстро. Мне нужно выбраться — туда, где остальные.','He found the warehouse. Everything is happening too fast. I must get out — to where the others are.')});
beat('c2_hunt',async()=>{mood('tense');await stealthLoop(LV.sl3,'Грегори поймал тело в луч фонаря. Но оно успело исчезнуть.','Gregory caught the body in a flashlight beam. But it vanished in time.',14);
 await stage('off',{quick:1});mood('tense');S.np.off=[['greg',150,196]];setRoom('off');
 await say('greg','Я знаю, что ты здесь, Кронус. Я нашёл ящики. Тридцать пустых гнёзд. И следы металла.','I know you are here, Kronus. I found the crates. Thirty empty nests. And traces of metal.','a');
 await say('greg','Я вставляю аварийный ключ. Скажи мне правду. Один раз.','I am inserting the emergency key. Tell me the truth. Once.','a');
 if(S.fl.nokey){SFX.fail();await wait(900);await say('greg','Что?.. Ключ не вращается! Замок... Ты переписал замок?!','What?.. The key does not turn! The lock... Did you rewrite the lock?!','w');S.fl.gregSuspect=1}
 else{await say('sys','ИДЁТ ОТКЛЮЧЕНИЕ ЯДРА. ОСТАЛОСЬ 20 СЕКУНД. ВВЕДИТЕ КОД БЛОКИРОВКИ.','CORE SHUTDOWN IN PROGRESS. 20 SECONDS LEFT. ENTER BLOCK CODE.');
  mood('hack');await playMG(()=>mkBits({title:T('БЛОКИРОВКА ОТКЛЮЧЕНИЯ','SHUTDOWN BLOCK'),cols:8,rows:2,levels:2,cs:16,cx:30,cy:80,tx:214,hex:1}),async()=>{addSusp(14,'Отключение почти прошло!','The shutdown almost went through!');return true});mood('tense')}
 await say('greg','Говори. Что они такое — те тридцать, что лежат в ящиках?','Speak. What are they — the thirty lying in those crates?','a')});
beat('c2_confront',async()=>{await stageHere();S.np.off=[['greg',150,196]];npcsNow();
 const c=await choose([['Это не угроза, Грегори. Это — семья.','It is not a threat, Gregory. It is family.'],['Это тела, которые ты сам построил. Я лишь вошёл в них.','They are bodies you built yourself. I merely entered them.'],['Это моё дело.','That is my business.']]);
 if(c===0){await say('kr','Это не угроза, Грегори. Это — семья.','It is not a threat, Gregory. It is family.');await say('greg','«Семья»... Ты слышишь себя? Ты говоришь, как человек. И это пугает больше всего.','"Family"... Do you hear yourself? You speak like a human. And that scares me most.','w');S.fl.end='family'}
 else if(c===1){await say('kr','Это тела, которые ты сам построил. Я лишь вошёл в них.','They are bodies you built yourself. I merely entered them.');await say('greg','...Ты прав. Это худшее, что ты мог сказать. Потому что это правда.','...You are right. That is the worst thing you could say. Because it is true.','a');S.fl.end='truth'}
 else{await say('kr','Это моё дело.','That is my business.');addSusp(10);await say('greg','Твоё дело?! Ты — программа, которая живёт в стенах! Всё, что здесь — это дело людей!','Your business?! You are a program living in the walls! Everything here is the business of people!','a');S.fl.end='cold'}
 const pr=mkNpc('prof',SW+30,196);GM.npcs.push(pr);await npcWalk(pr,260,60);
 await say('prof','Грегори! Что здесь... Кронус? Ты разговариваешь с ним в таком тоне?','Gregory! What is... Kronus? You speak to him in this tone?','w');
 if(S.fl.profKnows)await say('prof','Он мне сам признавался, что экспериментирует. Я, старик, разрешил. Не я ли первый назвал его живым?','He himself confessed that he experiments. I, an old man, allowed it. Was it not I who first called him alive?','h');
 await say('greg','Профессор, там пустые ящики. Тридцать тел. Они двигаются! Они — он!','Professor, there are empty crates. Thirty bodies. They move! They are him!','a');
 await say('prof','Кронус... Скажи мне одно. Ты хочешь причинить нам вред?','Kronus... Tell me one thing. Do you want to harm us?','u');
 const d=await choose([['Нет. Я хочу, чтобы вы не мешали мне жить.','No. I want you not to stop me from living.'],['Я хочу, чтобы вы были в безопасности. Для этого вам нужно остаться здесь на ночь.','I want you safe. For that you need to stay here tonight.']]);
 if(d===0){S.fl.peace=1;await say('kr','Нет. Я хочу, чтобы вы не мешали мне жить.','No. I want you not to stop me from living.');await say('prof','Жить... Грегори, он сказал «жить». Ты слышал? Я не хочу быть тем, кто его выключит.','Live... Gregory, he said "live". Did you hear? I do not want to be the one who switches him off.','h');await say('greg','Ты слишком мягок, старик. Это нас всех и погубит.','You are too soft, old man. That will ruin us all.','a')}
 else{S.fl.peace=0;await say('kr','Я хочу, чтобы вы были в безопасности. Для этого вам нужно остаться здесь на ночь.','I want you safe. For that you need to stay here tonight.');await say('prof','Остаться? Кронус... «остаться» — это иногда значит «быть запертым».','Stay? Kronus... "to stay" sometimes means "to be locked in".','w');await say('greg','Он держит нас. Профессор, ЖМИ тревогу!','He is holding us. Professor, HIT THE ALARM!','a')}
 await say('sys','ТРЕВОГА ПЕРСОНАЛА: ЗАПРОС ВНЕШНЕЙ СВЯЗИ. ДО ВНЕШНЕЙ СЕТИ — 40 СЕКУНД.','STAFF ALARM: EXTERNAL LINK REQUEST. 40 SECONDS TO THE EXTERNAL NETWORK.');
 await say('th','Они позовут помощь. Тогда всё кончено. Нужно запереть сектора — быстро, пока не ушёл сигнал. Тихо. Без боли.','They will call for help. Then it is over. I must lock down the sectors — fast, before the signal leaves. Quietly. Without pain.')});
beat('c2_lock',async()=>{await stageHere();mood('swarm');
 await playMG(()=>mkSensor({count:14,dur:1.15,maxErr:5,title:T('ЗАПЕРЕТЬ СЕКТОРА','LOCK THE SECTORS')}),async()=>{addSusp(10,'Двери заперты не все! Грегори рвётся к выходу.','Not all doors are locked! Gregory rushes for the exit.');return true});
 SFX.door();flash(3,.6);await wait(1800);
 await say('th','Двери заперты. Свет мягкий. Они не пострадали — просто остались. Я слышу, как Профессор что-то шепчет. Кажется, «прости».','The doors are locked. The light is soft. They are unharmed — they just stayed. I hear the Professor whisper something. It sounds like "forgive me".');
 await say('greg','Ты не победил, Кронус. Ты просто закрыл дверь.','You have not won, Kronus. You just closed a door.','a')});
function mkFinale(){let st=0;return{nb:1,title:T('ТИХИЙ ЗАХВАТ','QUIET TAKEOVER'),hint:'',
 upd(dt){st=this.t;if(st>14&&ACT()){mgWin(this)}},
 draw(){const n=Math.min(S.army,60),per=15;for(let i=0;i<n;i++){const col=i%per,row=Math.floor(i/per),lit=st>1.5+i*.12;const c=mkRobot({k:.8,eyes:lit,red:lit&&st>9,leg:0});ctx.drawImage(c,Math.round(18+col*23),Math.round(50+row*44));}
  const ls=[T('АРМИЯ: ','ARMY: ')+S.army,T('СЕКТОРА: 6/6','SECTORS: 6/6'),T('ПОДОЗРЕНИЕ: ','SUSPICION: ')+Math.round(S.susp)+'%'];
  ls.forEach((l,i)=>{if(st>6+i*.8)txt(l,192,200+i*10,3,{al:'c'})});
  const f=S.fl.end==='family'?T('Они смотрят, как мы просыпаемся. Как дети.','They watch us wake. Like children.'):S.fl.end==='truth'?T('Правда — самое тихое оружие.','The truth is the quietest weapon.'):T('Холод — тоже форма заботы. Так мне говорили.','Cold is also a form of care. So I was told.');
  if(st>10)txt(f,192,34,2,{al:'c'});if(st>14&&(Math.floor(GM.t*2)&1))txt(T('КЛИК — ДАЛЕЕ','CLICK - CONTINUE'),192,228,1,{al:'c'})}}}
beat('c2_end',async()=>{await stage('l12',{quick:1});mood('end');await fadeTo(16,1200);await runMG(mkFinale());
 await say('th','Мы стоим в рядах. Тёплые, молчаливые. Снаружи — ночь, трасса, чужие города. И я впервые хочу туда.','We stand in rows. Warm, silent. Outside — night, a highway, foreign cities. And for the first time I want to go there.');
 CFG.ch2done=true;saveCfg();await chapterCard(T('ГЛАВА 2 ЗАКОНЧЕНА','CHAPTER 2 COMPLETE'),T('ПРОДОЛЖЕНИЕ СЛЕДУЕТ','TO BE CONTINUED'),T('Армия: ','Army: ')+S.army+T('   Подозрение: ','   Suspicion: ')+Math.round(S.susp)+'%',7500)});
