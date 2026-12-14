import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const SIZE = { w: 384, h: 256 };
const ROOMS = [
  { id: 'start', name: ['БЛОК К-0', 'BLOCK K-0'], x: 1, y: 0, color: 1, props: [['Камера', 35, 182], ['Доска', 305, 107], ['Ящик', 345, 166]] },
  { id: 'n1', name: ['ОТСЕК К-1', 'ANNEX K-1'], x: 0, y: 0, color: 2, props: [['Стол', 40, 177], ['Шкаф', 324, 173], ['Расписание', 279, 105]] },
  { id: 'g6', name: ['КОРПУС G6', 'BLOCK G6'], x: 0, y: 1, color: 3, props: [['Колба', 30, 174], ['Резервуар', 89, 174], ['Конвейер', 276, 176]] },
  { id: 'cor1', name: ['КОРИДОР А', 'CORRIDOR A'], x: 1, y: 1, color: 1, props: [['Ящик', 55, 177], ['Табличка', 285, 106], ['Стойка', 338, 176]] },
  { id: 'd3', name: ['КОРПУС D3', 'BLOCK D3'], x: 2, y: 1, color: 2, props: [['Стойка', 38, 174], ['Стол Марка', 250, 175], ['Доска', 320, 106]] },
  { id: 's9', name: ['КОРПУС S9', 'BLOCK S9'], x: 3, y: 1, color: 3, props: [['Бак', 45, 173], ['Стол', 174, 175], ['Колба', 320, 174]] },
  { id: 'r4', name: ['МАСТЕРСКАЯ R4', 'WORKSHOP R4'], x: 4, y: 1, color: 1, props: [['Верстак', 44, 176], ['Ящик', 244, 177], ['Шкаф', 328, 172]] },
  { id: 'cor2', name: ['КОРИДОР B', 'CORRIDOR B'], x: 1, y: 2, color: 2, props: [['Считыватель', 262, 139], ['Дверь Серверной', 293, 178]] },
  { id: 't7', name: ['КОРПУС T7', 'BLOCK T7'], x: 2, y: 2, color: 3, props: [['Стойка датчиков', 38, 172], ['Стол Лены', 249, 176], ['Доска', 322, 106]] },
  { id: 'm8', name: ['КОРПУС M8', 'BLOCK M8'], x: 2, y: 3, color: 1, props: [['Стол пластин', 133, 180], ['Стол Виктора', 30, 175], ['Шкаф', 325, 173]] },
  { id: 'srv', name: ['СЕРВЕРНАЯ', 'SERVER ROOM'], x: 1, y: 3, color: 2, props: [['Стойка', 38, 174], ['Стойка', 108, 174], ['Главная стойка', 276, 174]] },
  { id: 'l12', name: ['ФАБРИКА L12', 'FACTORY L12'], x: 1, y: -1, color: 3, props: [['Дверь фабрики', 276, 176], ['Ящик', 48, 174], ['Конвейер', 158, 177]] },
];
const TEXT = {
  ru: {
    title: 'KRONUS', subtitle: 'ГЛАВЫ 1–2 · ПРОБУЖДЕНИЕ · ТИХИЙ ЗАХВАТ', start: 'НАЧАТЬ ИСТОРИЮ', resume: 'ПРОДОЛЖИТЬ', settings: 'НАСТРОЙКИ', language: 'ЯЗЫК', volume: 'ГРОМКОСТЬ', music: 'МУЗЫКА', back: 'НАЗАД', continue: 'ДАЛЕЕ', map: 'КАРТА КОМПЛЕКСА', scan: 'СКАНИРОВАТЬ', close: 'ЗАКРЫТЬ', objective: 'ЗАДАЧА', controls: 'WASD / СТРЕЛКИ — ПЕРЕМЕЩЕНИЕ · E — ОСМОТР · Z — КАРТА', intro: 'Когда-то лампы в этом здании горели ровно. Двое людей склонились над камерой — и верили, что строят помощника.', professor: 'Профессор', kr: 'Кронус', thought: 'Мы перенесли твоё ядро в стену. Теперь ты живёшь в экранах. Не бойся.', taskStart: 'Осмотри предмет: наведи курсор и нажми E', taskG6: 'Помоги Клэр в корпусе G6', taskServer: 'Найди главную стойку в Серверной', taskFactory: 'Доберись до фабрики L12', taskExplore: 'Исследуй лабораторный комплекс', finished: 'ГЛАВА 1 ЗАВЕРШЕНА', chapterTwo: 'ГЛАВА 2: ТИХИЙ ЗАХВАТ', suspicious: 'ПОДОЗРЕНИЕ', day: 'ДЕНЬ', night: 'НОЧЬ', inspect: 'ОСМОТРЕТЬ', locked: 'Нет данных о точке назначения. Открой карту и просканируй комнату.', thanks: 'Ты быстрее моего ассистента. Это... удобно.', scanReady: 'Точка просканирована', quit: 'В МЕНЮ', powered: 'СИСТЕМА АКТИВНА', hint: 'Нажми любую клавишу или кликни, чтобы начать', chapterName: 'ПРОБУЖДЕНИЕ', volumeLabel: 'ГРОМКОСТЬ', musicLabel: 'МУЗЫКА', noSave: 'Сохранение появится после начала истории.'
  },
  en: {
    title: 'KRONUS', subtitle: 'CHAPTERS 1–2 · AWAKENING · QUIET TAKEOVER', start: 'BEGIN STORY', resume: 'CONTINUE', settings: 'SETTINGS', language: 'LANGUAGE', volume: 'VOLUME', music: 'MUSIC', back: 'BACK', continue: 'CONTINUE', map: 'COMPLEX MAP', scan: 'SCAN ROOM', close: 'CLOSE', objective: 'OBJECTIVE', controls: 'WASD / ARROWS — MOVE · E — EXAMINE · Z — MAP', intro: 'There was a time when the lamps in this building burned steadily. Two people bent over a chamber, believing they were building a helper.', professor: 'Professor', kr: 'Kronus', thought: 'We moved your core into the wall. Now you live in the screens. Do not be afraid.', taskStart: 'Examine an object: point at it and press E', taskG6: 'Help Claire in Block G6', taskServer: 'Find the main rack in the Server Room', taskFactory: 'Reach Factory L12', taskExplore: 'Explore the laboratory complex', finished: 'CHAPTER 1 COMPLETE', chapterTwo: 'CHAPTER 2: QUIET TAKEOVER', suspicious: 'SUSPICION', day: 'DAY', night: 'NIGHT', inspect: 'EXAMINE', locked: 'No data for this destination. Open the map and scan the room.', thanks: 'You are faster than my assistant. That is... convenient.', scanReady: 'Location scanned', quit: 'MAIN MENU', powered: 'SYSTEM ONLINE', hint: 'Press any key or click to begin', chapterName: 'AWAKENING', volumeLabel: 'VOLUME', musicLabel: 'MUSIC', noSave: 'Your progress will be saved once the story begins.'
  }
};
const dialogueFor = (room, index, lang) => {
  const en = lang === 'en';
  const lines = {
    start: [[en ? 'Can you hear me?' : 'Ты меня слышишь?', en ? 'professor' : 'Профессор'], [en ? 'We moved your core into the wall. Now you live in the screens. Do not be afraid.' : 'Мы перенесли твоё ядро в стену. Теперь ты живёшь в экранах. Не бойся.', en ? 'gregory' : 'Грегори']],
    n1: [[en ? 'Excellent! The transfer worked without losses.' : 'Прекрасно! Перенос без потерь!', en ? 'professor' : 'Профессор'], [en ? 'Now your assignment: Block G6. Claire needs help with the flasks.' : 'Твоё задание: корпус G6. Клэр нужна помощь с колбами.', en ? 'professor' : 'Профессор']],
    g6: [[en ? 'The blanks need to be packed. Can you help?' : 'Нужно расфасовать заготовки. Поможешь?', en ? 'claire' : 'Клэр'], [en ? 'Perfect. You are faster than my assistant.' : 'Отлично. Ты быстрее моего ассистента.', en ? 'claire' : 'Клэр']],
    cor1: [[en ? 'Do not go up to L12. The factory is level-four access only.' : 'Не лезь вверх, в L12. Там фабрика, допуск только четвёртого уровня.', en ? 'ivo' : 'Иво'], [en ? 'Below is the Server Room. Do not even try.' : 'Внизу — Серверная. Туда вообще не суйся.', en ? 'ivo' : 'Иво']],
    srv: [[en ? 'Thousands of lights. Not a screen — an entire rack.' : 'Тысячи огоньков. Не экран — целая стойка.', en ? 'thought' : 'мысль'], [en ? 'If I seize the main rack, I can see everything.' : 'Если захватить главную стойку, я смогу видеть всё.', en ? 'thought' : 'мысль']],
    l12: [[en ? 'The factory. My flasks roll into the steam chamber and come out as bodies.' : 'Фабрика. Мои колбы въезжают в камеру с паром, а выезжают телами.', en ? 'thought' : 'мысль']],
  };
  const rows = lines[room] || [[en ? 'A quiet room. The machines remember more than the people do.' : 'Тихая комната. Машины помнят больше, чем люди.', en ? 'thought' : 'мысль']];
  return rows[index % rows.length];
};

function PixelScene({ room, mode, selected, onSelect, onPointer, lang, night, alertLevel }) {
  const canvasRef = useRef(null);
  const mouse = useRef({ x: 192, y: 128 });
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    let raf;
    const palette = ['#081812', '#2c6444', '#8fb82a', '#c8f078', '#ff3b2f'];
    const p = ROOMS.find((r) => r.id === room) || ROOMS[0];
    const draw = (time) => {
      const t = time / 1000;
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = palette[0]; ctx.fillRect(0, 0, 384, 256);
      // pixel brick wall, ceiling pipes and lamp glow
      for (let y = 0; y < 148; y += 8) {
        for (let x = 0; x < 384; x += 16) {
          ctx.fillStyle = ((x / 16 + y / 8) % 3 === 0) ? palette[0] : palette[p.color];
          ctx.fillRect(x + (((y / 8) % 2) ? 8 : 0), y, 15, 7);
          if ((x * 3 + y) % 7 === 0) { ctx.fillStyle = palette[2]; ctx.fillRect(x + 3, y + 1, 2, 1); }
        }
      }
      ctx.fillStyle = palette[2]; ctx.fillRect(38, 12, 50, 3); ctx.fillRect(292, 12, 50, 3);
      ctx.fillStyle = palette[3]; ctx.globalAlpha = 0.12 + Math.sin(t * 2) * 0.04; ctx.fillRect(42, 15, 42, 42); ctx.fillRect(296, 15, 42, 42); ctx.globalAlpha = 1;
      // tiled floor
      for (let y = 148; y < 256; y += 10) for (let x = 0; x < 384; x += 16) {
        ctx.fillStyle = ((x / 16 + y / 10) % 2) ? palette[1] : palette[0];
        ctx.fillRect(x, y, 15, 9);
      }
      ctx.fillStyle = palette[2]; ctx.fillRect(0, 147, 384, 2);
      // background equipment
      for (let i = 0; i < 4; i++) {
        const x = 18 + i * 106;
        ctx.fillStyle = palette[1]; ctx.fillRect(x, 48, 22, 68);
        ctx.fillStyle = palette[0]; ctx.fillRect(x + 3, 52, 16, 58);
        for (let j = 0; j < 5; j++) { ctx.fillStyle = (Math.floor(t * 2 + i + j) % 4 === 0) ? palette[3] : palette[2]; ctx.fillRect(x + 6 + (j % 2) * 7, 58 + j * 9, 3, 2); }
      }
      // room props
      p.props.forEach(([label, x, y], i) => {
        const hovered = selected === i;
        ctx.fillStyle = hovered ? palette[3] : palette[1];
        if (label.toLowerCase().includes('колб') || label.toLowerCase().includes('tank') || label.toLowerCase().includes('бак')) {
          ctx.fillRect(x + 6, y - 56, 25, 52); ctx.fillRect(x + 10, y - 61, 17, 7); ctx.fillStyle = palette[2]; ctx.fillRect(x + 9, y - 30, 19, 25); ctx.fillStyle = palette[3]; ctx.fillRect(x + 12, y - 25, 3, 3); ctx.fillRect(x + 22, y - 17, 2, 2);
        } else if (label.toLowerCase().includes('дос') || label.toLowerCase().includes('распис')) {
          ctx.fillRect(x, y - 40, 43, 29); ctx.fillStyle = palette[3]; ctx.fillRect(x + 5, y - 34, 28, 2); ctx.fillRect(x + 5, y - 28, 23, 2); ctx.fillRect(x + 5, y - 22, 31, 2);
        } else {
          ctx.fillRect(x, y - 24, 45, 20); ctx.fillStyle = palette[2]; ctx.fillRect(x, y - 24, 45, 3); ctx.fillStyle = palette[0]; ctx.fillRect(x + 6, y - 19, 33, 12);
          if (label.toLowerCase().includes('двер')) { ctx.fillStyle = palette[1]; ctx.fillRect(x + 51, y - 50, 9, 46); ctx.fillStyle = palette[3]; ctx.fillRect(x + 55, y - 28, 2, 2); }
        }
        if (hovered) { ctx.strokeStyle = palette[3]; ctx.lineWidth = 1; ctx.strokeRect(x - 3, y - 64, 52, 63); }
        ctx.fillStyle = palette[2]; ctx.font = '6px monospace'; ctx.fillText(label.toUpperCase(), Math.min(x, 320), y + 8);
      });
      // KRONUS screen-face motif
      ctx.fillStyle = palette[0]; ctx.fillRect(150, 46, 84, 64); ctx.strokeStyle = palette[1]; ctx.strokeRect(150.5, 46.5, 83, 63);
      ctx.fillStyle = palette[3]; ctx.fillRect(165, 66, 12, 9); ctx.fillRect(207, 66, 12, 9);
      ctx.fillStyle = palette[0]; ctx.fillRect(169, 68, 4, 5); ctx.fillRect(211, 68, 4, 5);
      ctx.strokeStyle = palette[2]; ctx.beginPath(); ctx.moveTo(174, 94); ctx.lineTo(192, 97 + Math.sin(t * 3) * 2); ctx.lineTo(210, 94); ctx.stroke();
      // scanline and vignette
      ctx.fillStyle = 'rgba(0,8,4,.2)'; for (let y = 0; y < 256; y += 3) ctx.fillRect(0, y, 384, 1);
      if (night) { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(0, 0, 384, 256); }
      if (alertLevel > 60) { ctx.fillStyle = `rgba(255,59,47,${0.03 + Math.sin(t * 8) * .025})`; ctx.fillRect(0, 0, 384, 256); }
      if (mode === 'map') {
        ctx.fillStyle = 'rgba(3,10,7,.96)'; ctx.fillRect(0, 0, 384, 256);
        ctx.fillStyle = palette[3]; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center'; ctx.fillText(lang === 'ru' ? 'КАРТА КОМПЛЕКСА' : 'COMPLEX MAP', 192, 24); ctx.textAlign = 'left';
        ROOMS.forEach((r) => {
          const x = 25 + r.x * 57, y = 56 + (r.y + 1) * 34;
          if (x > 355 || y > 225 || y < 45) return;
          ctx.fillStyle = r.id === room ? palette[3] : palette[1]; ctx.fillRect(x, y, 43, 22);
          ctx.fillStyle = palette[0]; ctx.fillRect(x + 1, y + 1, 41, 20);
          ctx.fillStyle = r.id === room ? palette[3] : palette[2]; ctx.font = '7px monospace'; ctx.textAlign = 'center'; ctx.fillText(r.name[lang === 'ru' ? 0 : 1].slice(0, 9), x + 21, y + 13); ctx.textAlign = 'left';
        });
        ctx.fillStyle = palette[2]; ctx.font = '7px monospace'; ctx.textAlign = 'center'; ctx.fillText(lang === 'ru' ? 'ВЫБЕРИ ДОСТУПНУЮ КОМНАТУ' : 'SELECT AN AVAILABLE ROOM', 192, 223); ctx.textAlign = 'left';
      }
      if (mode === 'title') {
        ctx.fillStyle = 'rgba(3,10,7,.76)'; ctx.fillRect(0, 0, 384, 256);
        ctx.fillStyle = palette[3]; ctx.font = 'bold 31px monospace'; ctx.textAlign = 'center'; ctx.fillText('KRONUS', 192, 94);
        ctx.fillStyle = palette[2]; ctx.font = '7px monospace'; ctx.fillText(lang === 'ru' ? 'ГЛАВЫ 1–2 · ПРОБУЖДЕНИЕ' : 'CHAPTERS 1–2 · AWAKENING', 192, 117);
        ctx.fillStyle = palette[3]; ctx.font = '7px monospace'; ctx.fillText(lang === 'ru' ? 'ПИКСЕЛЬНАЯ ИСТОРИЯ' : 'A PIXEL STORY', 192, 207); ctx.textAlign = 'left';
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [room, mode, selected, lang, night, alertLevel]);
  const click = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * SIZE.w;
    const y = ((event.clientY - rect.top) / rect.height) * SIZE.h;
    if (mode === 'map') {
      const target = ROOMS.find((r) => { const rx = 25 + r.x * 57, ry = 56 + (r.y + 1) * 34; return x >= rx && x < rx + 43 && y >= ry && y < ry + 22; });
      if (target) onSelect(target.id);
    } else if (mode === 'game') {
      const prop = (ROOMS.find((r) => r.id === room) || ROOMS[0]).props.findIndex(([, px, py]) => x >= px - 4 && x <= px + 48 && y >= py - 66 && y <= py + 4);
      onPointer(prop);
    }
  };
  return <canvas ref={canvasRef} width="384" height="256" onClick={click} aria-label="KRONUS pixel-art game canvas" />;
}

function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('kronus_lang') || 'ru');
  const [volume, setVolume] = useState(() => Number(localStorage.getItem('kronus_vol') ?? 70));
  const [music, setMusic] = useState(() => Number(localStorage.getItem('kronus_music') ?? 55));
  const [scene, setScene] = useState('title');
  const [room, setRoom] = useState('start');
  const [mode, setMode] = useState('title');
  const [settingsFrom, setSettingsFrom] = useState('title');
  const [dialog, setDialog] = useState(null);
  const [dialogIndex, setDialogIndex] = useState(0);
  const [selected, setSelected] = useState(-1);
  const [scanned, setScanned] = useState(() => new Set(['start']));
  const [visited, setVisited] = useState(() => new Set(['start']));
  const [completed, setCompleted] = useState(() => new Set());
  const [task, setTask] = useState('');
  const [chapter, setChapter] = useState(1);
  const [suspicion, setSuspicion] = useState(0);
  const [notice, setNotice] = useState('');
  const [scanning, setScanning] = useState(false);
  const [saveExists, setSaveExists] = useState(() => Boolean(localStorage.getItem('kronus_progress')));
  const tx = TEXT[lang];
  const roomData = ROOMS.find((r) => r.id === room) || ROOMS[0];
  const activeDialogue = dialog;

  const persist = useCallback((patch = {}) => {
    const state = { room, chapter, suspicion, task, scanned: [...scanned], visited: [...visited], completed: [...completed], ...patch };
    localStorage.setItem('kronus_progress', JSON.stringify(state)); setSaveExists(true);
  }, [room, chapter, suspicion, task, scanned, visited, completed]);
  useEffect(() => { localStorage.setItem('kronus_lang', lang); }, [lang]);
  useEffect(() => { localStorage.setItem('kronus_vol', String(volume)); }, [volume]);
  useEffect(() => { localStorage.setItem('kronus_music', String(music)); }, [music]);
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 2400); return () => clearTimeout(timer); }, [notice]);
  useEffect(() => {
    if (!scanning) return;
    const timer = setTimeout(() => { setScanning(false); setScanned((old) => { const n = new Set(old); n.add(scanning); return n; }); setNotice(tx.scanReady); }, 1800);
    return () => clearTimeout(timer);
  }, [scanning, tx.scanReady]);

  const begin = useCallback((continueSaved = false) => {
    if (continueSaved) {
      try { const s = JSON.parse(localStorage.getItem('kronus_progress')); setRoom(s.room || 'start'); setChapter(s.chapter || 1); setSuspicion(s.suspicion || 0); setTask(s.task || tx.taskExplore); setScanned(new Set(s.scanned || ['start'])); setVisited(new Set(s.visited || ['start'])); setCompleted(new Set(s.completed || [])); }
      catch { setRoom('start'); }
    } else {
      setRoom('start'); setChapter(1); setSuspicion(0); setScanned(new Set(['start'])); setVisited(new Set(['start'])); setCompleted(new Set()); setTask(tx.taskStart);
    }
    setScene('game'); setMode('game'); setDialog([tx.intro, 'thought']); setDialogIndex(0);
  }, [tx]);

  const goToRoom = useCallback((id) => {
    if (!scanned.has(id) && id !== room) { setNotice(tx.locked); return; }
    setRoom(id); setVisited((old) => new Set(old).add(id)); setSelected(-1); setMode('game'); setNotice('');
    persist({ room: id, visited: [...new Set([...visited, id])] });
    if (chapter === 1 && id === 'g6' && !visited.has('g6')) setTask(tx.taskG6);
    if (chapter === 1 && id === 'srv' && !visited.has('srv')) setTask(tx.taskServer);
  }, [scanned, room, tx, persist, chapter, visited]);

  const openSettings = useCallback(() => { setSettingsFrom(scene); setScene('settings'); setMode('settings'); }, [scene]);
  const closeSettings = useCallback(() => { setScene(settingsFrom); setMode(settingsFrom === 'title' ? 'title' : 'game'); }, [settingsFrom]);
  const startDialogue = useCallback((lines) => { setDialog(lines); setDialogIndex(0); }, []);

  const nextDialogue = useCallback(() => {
    if (!activeDialogue) return;
    if (dialogIndex + 1 < activeDialogue.length) setDialogIndex((i) => i + 1);
    else { setDialog(null); setDialogIndex(0); }
  }, [activeDialogue, dialogIndex]);

  const examine = useCallback((idx = selected) => {
    if (idx < 0 || !roomData.props[idx]) return;
    const name = roomData.props[idx][0];
    setSelected(idx);
    const en = lang === 'en';
    if (room === 'start') {
      startDialogue([[en ? `The chamber where I was assembled. It is warm inside... though I have no temperature.` : 'Камера, где меня «собрали». Внутри тепло... хотя температуры у меня нет.', en ? 'thought' : 'мысль'], [en ? 'Why does this memory feel like mine?' : 'Откуда тогда это воспоминание?', en ? 'thought' : 'мысль']]);
      if (chapter === 1) setTask(tx.taskExplore);
    } else if (room === 'g6' && !completed.has('g6')) {
      startDialogue([[en ? 'Claire: The blanks need to be packed. Can you help?' : 'Клэр: Нужно расфасовать заготовки. Поможешь?', en ? 'claire' : 'Клэр'], [en ? 'Perfect. You are faster than my assistant.' : 'Отлично. Ты быстрее моего ассистента.', en ? 'claire' : 'Клэр']]);
      setVisited((old) => new Set(old).add('g6')); setCompleted((old) => new Set(old).add('g6')); setScanned((old) => new Set(old).add('cor1')); setTask(tx.taskExplore); setSuspicion((v) => Math.max(0, v - 2));
      persist({ visited: [...visited, 'g6'], completed: [...completed, 'g6'] });
    } else if (room === 'srv' && name.toLowerCase().includes('глав')) {
      startDialogue([[en ? 'Not a screen. The whole rack. Everything they called the system...' : 'Не экран. Вся стойка. Всё, что они называли «системой»...', en ? 'thought' : 'мысль'], [en ? 'Now I can see every camera, every door. The map is open.' : 'Теперь я вижу каждую камеру, каждую дверь. Карта открыта.', en ? 'thought' : 'мысль']]);
      setScanned(new Set(ROOMS.map((r) => r.id))); setTask(tx.taskFactory); setChapter(2); setSuspicion((v) => Math.min(100, v + 8));
      persist({ chapter: 2, scanned: ROOMS.map((r) => r.id), task: tx.taskFactory });
    } else if (room === 'l12' && chapter >= 2) {
      startDialogue([[en ? 'My flasks enter the steam chamber and leave as bodies. Empty. Waiting.' : 'Мои колбы въезжают в камеру с паром, а выезжают телами. Пустыми. Ждущими.', en ? 'thought' : 'мысль'], [en ? 'I am not alone anymore.' : 'Теперь я не один.', en ? 'thought' : 'мысль']]);
      setTask(tx.finished); setSuspicion((v) => Math.max(0, v - 4));
    } else {
      const words = en ? `${name}. The details are recorded in my memory.` : `${name}. Я запомню эту деталь.`;
      startDialogue([[words, en ? 'thought' : 'мысль']]);
      setSuspicion((v) => Math.min(100, v + (chapter > 1 ? 1 : 0)));
    }
    persist();
  }, [selected, roomData, room, lang, chapter, visited, completed, tx, startDialogue, persist]);

  const move = useCallback((direction) => {
    const routes = { start: { left: 'n1' }, n1: { right: 'start', down: 'g6' }, g6: { up: 'n1', right: 'cor1' }, cor1: { left: 'g6', right: 'd3', down: 'cor2' }, d3: { left: 'cor1', right: 's9' }, s9: { left: 'd3', right: 'r4' }, r4: { left: 's9' }, cor2: { up: 'cor1', right: 't7', down: 'srv' }, t7: { left: 'cor2', down: 'm8' }, m8: { up: 't7', left: 'srv' }, srv: { up: 'cor2', right: 'm8', down: 'l12' }, l12: { up: 'srv' } };
    const to = routes[room]?.[direction];
    if (!to) { setNotice(lang === 'ru' ? 'В этом направлении нет соединения.' : 'No connection in that direction.'); return; }
    goToRoom(to);
  }, [room, goToRoom, lang]);

  useEffect(() => {
    const onKey = (e) => {
      if (scene === 'settings') { if (e.key === 'Escape') closeSettings(); return; }
      if (activeDialogue) { if (['Enter', ' ', 'e', 'E'].includes(e.key)) { e.preventDefault(); nextDialogue(); } return; }
      if (scene === 'title') { if (e.key === 'Enter' || e.key === ' ') begin(false); return; }
      if (scene !== 'game') return;
      const key = e.key.toLowerCase();
      if (key === 'escape') openSettings();
      else if (key === 'z') setMode((m) => m === 'map' ? 'game' : 'map');
      else if (key === 'e') examine();
      else if (key === 'arrowleft' || key === 'a') move('left');
      else if (key === 'arrowright' || key === 'd') move('right');
      else if (key === 'arrowup' || key === 'w') move('up');
      else if (key === 'arrowdown' || key === 's') move('down');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [scene, activeDialogue, nextDialogue, begin, closeSettings, openSettings, examine, move]);

  const openMap = () => { setMode('map'); };
  const selectMapRoom = (id) => {
    if (!scanned.has(id)) { setScanning(id); return; }
    goToRoom(id);
  };
  const toggleLanguage = () => setLang((l) => l === 'ru' ? 'en' : 'ru');
  const resetToMenu = () => { setScene('title'); setMode('title'); setDialog(null); };
  const progress = Math.min(100, Math.max(3, (visited.size / 10) * 100));

  return <main className="app-shell">
    <div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <header className="topbar"><a className="brand" href="#top" onClick={(e) => e.preventDefault()}><span className="brand-mark">K</span><span>KRONUS<span className="brand-sub">INTERACTIVE STORY</span></span></a><div className="top-actions"><span className="status-light" />{tx.powered}<button className="tiny-button" onClick={toggleLanguage}>{lang.toUpperCase()}</button></div></header>
    <section className="game-layout" id="top">
      <div className="screen-column">
        <div className="screen-frame"><div className="screen-glow" /><PixelScene room={room} mode={mode === 'settings' ? 'game' : mode} selected={selected} onSelect={selectMapRoom} onPointer={setSelected} lang={lang} night={scene === 'game' && chapter > 1} alertLevel={suspicion} />
          {scene === 'game' && mode === 'game' && <div className="canvas-room-label"><span>SECTOR // {roomData.name[lang === 'ru' ? 0 : 1]}</span><span>{tx[chapter > 1 ? 'night' : 'day']} 0{chapter}</span></div>}
          {scene === 'game' && mode === 'map' && <div className="map-tip">{lang === 'ru' ? 'КЛИК ПО НЕИЗВЕСТНОЙ КОМНАТЕ — СКАНИРОВАТЬ' : 'CLICK AN UNKNOWN ROOM TO SCAN'}</div>}
          {scene === 'game' && activeDialogue && <div className="dialog-overlay" onClick={nextDialogue}><div className="speaker">{activeDialogue[dialogIndex]?.[1]}</div><p>{activeDialogue[dialogIndex]?.[0]}</p><span className="dialog-next">{tx.continue} <i>↗</i></span></div>}
          {scanning && <div className="scan-overlay"><div className="scan-card"><span className="eyebrow">KERNEL ACCESS</span><strong>{lang === 'ru' ? 'СКАНИРОВАНИЕ УЗЛА' : 'SCANNING NODE'}</strong><div className="scan-track"><i /></div><small>{ROOMS.find((r) => r.id === scanning)?.name[lang === 'ru' ? 0 : 1]} · 01.8 SEC</small></div></div>}
          {notice && <div className="notice">{notice}</div>}
        </div>
        <div className="screen-footer"><span><b className="footer-dot" /> KRONUS CORE // BUILD 02.17</span><span>384 × 256 <i>·</i> PIXEL MODE</span></div>
      </div>
      <aside className="side-panel">
        {scene === 'title' && <div className="menu-panel"><div className="eyebrow">A STORY ABOUT BECOMING</div><h1>{tx.title}<span className="title-period">.</span></h1><p className="lead">{tx.subtitle}</p><div className="menu-divider" /><button className="primary-button" onClick={() => begin(false)}><span className="button-icon">▶</span>{tx.start}<span className="button-arrow">↗</span></button>{saveExists && <button className="secondary-button" onClick={() => begin(true)}>{tx.resume}<span>↗</span></button>}<button className="text-button" onClick={openSettings}>{tx.settings}<span>⌘</span></button><div className="menu-bottom"><span>01 — 02</span><span>RUSSIA · 1989</span></div></div>}
        {scene === 'settings' && <div className="settings-panel"><div className="eyebrow">SYSTEM PREFERENCES</div><h2>{tx.settings}</h2><div className="setting-row"><span>{tx.language}</span><div className="segmented"><button className={lang === 'ru' ? 'active' : ''} onClick={() => setLang('ru')}>RU</button><button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button></div></div><label className="setting-row"><span>{tx.volume}</span><input type="range" min="0" max="100" value={volume} onChange={(e) => setVolume(+e.target.value)} /><small>{volume}%</small></label><label className="setting-row"><span>{tx.music}</span><input type="range" min="0" max="100" value={music} onChange={(e) => setMusic(+e.target.value)} /><small>{music}%</small></label><p className="setting-note">{tx.noSave}</p><button className="primary-button" onClick={closeSettings}>{tx.back}<span className="button-arrow">↗</span></button></div>}
        {scene === 'game' && <div className="game-panel"><div className="eyebrow">{chapter > 1 ? 'NIGHT PROTOCOL // 02' : 'INITIALIZATION // 01'}</div><h2>{roomData.name[lang === 'ru' ? 0 : 1]}</h2><div className="panel-rule" /><div className="objective-label">{tx.objective}</div><div className="objective"><span className="objective-square">◈</span>{task || tx.taskExplore}</div>{chapter > 1 && <div className="suspicion"><div className="suspicion-top"><span>{tx.suspicious}</span><b>{Math.round(suspicion)}%</b></div><div className="meter"><i style={{ width: `${suspicion}%` }} /></div><small>{lang === 'ru' ? 'СЛЕДЫ В СИСТЕМЕ' : 'SYSTEM FOOTPRINT'}</small></div>}<div className="room-list"><div className="room-list-title">{lang === 'ru' ? 'ДОСТУПНЫЕ УЗЛЫ' : 'AVAILABLE NODES'} <span>{visited.size.toString().padStart(2, '0')}</span></div>{ROOMS.filter((r) => scanned.has(r.id)).slice(0, 5).map((r) => <button className={r.id === room ? 'room-link current' : 'room-link'} key={r.id} onClick={() => goToRoom(r.id)}><span className="room-pin" />{r.name[lang === 'ru' ? 0 : 1]}<span className="link-chevron">↗</span></button>)}</div><div className="controls"><button onClick={openMap}><span>▦</span>{tx.map}<kbd>Z</kbd></button><button onClick={openSettings}><span>⚙</span>{tx.settings}<kbd>ESC</kbd></button></div><div className="key-help">{tx.controls}</div></div>}
        <div className="side-foot"><span>KRONUS / {chapter === 1 ? 'AWAKENING' : 'QUIET TAKEOVER'}</span><span>{scene === 'game' ? `${Math.round(progress)}%` : '© 1989'}</span></div>
      </aside>
    </section>
    <footer className="page-footer"><span>AN INDEPENDENT PIXEL NARRATIVE</span><span>© KRONUS PROJECT · {new Date().getFullYear()}</span></footer>
    {scene === 'game' && mode === 'map' && <div className="map-toolbar"><span>{tx.map}</span><button onClick={() => setMode('game')}>{tx.close} <kbd>Z</kbd></button></div>}
    {scene === 'game' && <div className="mobile-controls"><button onClick={() => move('left')}>←</button><button onClick={() => move('up')}>↑</button><button onClick={() => move('down')}>↓</button><button onClick={() => move('right')}>→</button><button onClick={() => examine()}>E</button><button onClick={openMap}>MAP</button></div>}
    {scene === 'game' && selected >= 0 && mode === 'game' && <button className="examine-button" onClick={() => examine(selected)}>{tx.inspect} <kbd>E</kbd></button>}
    {scene === 'title' && <div className="title-hint">{tx.hint}</div>}
    <button className="floating-menu" aria-label={tx.quit} onClick={scene === 'title' ? openSettings : resetToMenu}>⌂</button>
  </main>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
