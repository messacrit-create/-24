import { useCallback, useEffect, useMemo, useState } from 'react';

type Clue = { id: string; title: string; text: string };
type Resident = { id: string; name: string; x: number; y: number; job: string; secret: string; from: number; to: number };
type Save = { x: number; y: number; minute: number; day: number; money: number; energy: number; clues: string[]; tasks: string[]; trust: Record<string, number>; visited: string[] };
const SAVE_KEY = 'apteka24-story-v3-save';
const residents: Resident[] = [
  { id: 'nina', name: 'Нина', x: 690, y: 310, job: 'Продавщица продуктового', secret: 'Помнит необычную покупку Ларисы.', from: 7, to: 20 },
  { id: 'valya', name: 'Тётя Валя', x: 300, y: 360, job: 'Жительница соседнего дома', secret: 'Слышала второй голос в аптеке после закрытия.', from: 8, to: 19 },
  { id: 'pavel', name: 'Павел', x: 780, y: 430, job: 'Слесарь котельной', secret: 'Чинил кабель, уходящий к подвалу больницы.', from: 8, to: 18 },
  { id: 'misha', name: 'Миша', x: 500, y: 165, job: 'Водитель автобуса', secret: 'Видел пассажира на последнем рейсе.', from: 6, to: 22 },
  { id: 'semyon', name: 'Семён', x: 130, y: 170, job: 'Смотритель старого клуба', secret: 'Знает символ, который старше больницы.', from: 9, to: 18 },
];
const clues: Clue[] = [
  { id: 'letter', title: 'Записка Ларисы', text: 'В аптечной книге обнаружена пометка: «Если меня не будет, ищи не в морге. Смотри, кто получает ночные поставки».' },
  { id: 'receipt', title: 'Чек из магазина', text: 'Нина вспоминает, что Лариса покупала батарейки и проявитель в день исчезновения. Дата на чеке не совпадает с газетой.' },
  { id: 'voice', title: 'Второй голос', text: 'Тётя Валя слышала разговор из закрытой аптеки. Лариса не могла быть одна.' },
  { id: 'cable', title: 'Схема кабеля', text: 'Кабель от котельной уходит к служебному корпусу больницы, которого нет на городской схеме.' },
  { id: 'route', title: 'Поздний автобус', text: 'В журнале маршрута есть рейс после расписания. Он заканчивается у служебного въезда больницы №13.' },
  { id: 'symbol', title: 'Старый символ', text: 'Знак на фотографии старого клуба совпадает с меткой на архивной двери больницы.' },
];
const locations = [
  { id: 'pharmacy', name: 'АПТЕКА №24', x: 475, y: 345, color: '#8b9b70', desc: 'Твоя отправная точка. На столе лежит старая аптечная книга.' },
  { id: 'shop', name: 'ПРОДУКТОВЫЙ', x: 690, y: 275, color: '#c69a62', desc: 'Нина знает, кто заходил сюда в день исчезновения Ларисы.' },
  { id: 'bus', name: 'ОСТАНОВКА', x: 510, y: 125, color: '#7d9ca0', desc: 'Последний автобус ходит не по расписанию.' },
  { id: 'club', name: 'СТАРЫЙ КЛУБ', x: 130, y: 125, color: '#927b9c', desc: 'Здание закрыто, но смотритель Семён всё ещё приходит сюда.' },
  { id: 'boiler', name: 'КОТЕЛЬНАЯ', x: 800, y: 390, color: '#a66f57', desc: 'Павел обслуживает старую систему отопления.' },
  { id: 'hospital', name: 'БОЛЬНИЦА №13', x: 840, y: 135, color: '#778b82', desc: 'Пока закрыта. Нужны основания и доступ через служебный двор.' },
];
const initial: Save = { x: 470, y: 430, minute: 8 * 60, day: 1, money: 35, energy: 100, clues: [], tasks: [], trust: {}, visited: [], };

function readSave(): Save {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return initial;
    const parsed = JSON.parse(raw) as Partial<Save>;
    return { ...initial, ...parsed, trust: parsed.trust ?? {}, clues: parsed.clues ?? [], tasks: parsed.tasks ?? [], visited: parsed.visited ?? [] };
  } catch { return initial; }
}
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const timeText = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
function residentSpot(r: Resident, minute: number) {
  const h = Math.floor(minute / 60);
  if (r.id === 'nina') return h >= 7 && h < 20 ? { x: 690, y: 310 } : { x: 720, y: 365 };
  if (r.id === 'valya') return h >= 11 && h < 13 ? { x: 690, y: 310 } : h >= 8 && h < 19 ? { x: 300, y: 360 } : { x: 270, y: 410 };
  if (r.id === 'pavel') return h >= 8 && h < 18 ? { x: 780, y: 430 } : { x: 650, y: 420 };
  if (r.id === 'misha') return h >= 6 && h < 22 ? { x: 500 + Math.sin(h * 0.8) * 90, y: 165 + Math.cos(h * 0.8) * 28 } : { x: 560, y: 195 };
  return h >= 9 && h < 18 ? { x: 130, y: 170 } : { x: 190, y: 220 };
}

export function StoryMode({ onBack }: { onBack: () => void }) {
  const [s, setS] = useState<Save>(() => readSave());
  const [panel, setPanel] = useState<'none' | 'journal' | 'map' | 'inventory'>('none');
  const [dialog, setDialog] = useState<{ title: string; text: string; choices?: { label: string; action: () => void }[] } | null>(null);
  const [notice, setNotice] = useState('Исследуй двор. Поговори с соседями и проверь аптечную книгу.');
  const [weather] = useState(() => ['Пасмурно', 'Мелкий дождь', 'Туман'][Math.floor(Math.random() * 3)]);
  const [moving, setMoving] = useState(false);
  useEffect(() => { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); }, [s]);

  const addClue = useCallback((id: string) => {
    const clue = clues.find(c => c.id === id);
    if (!clue || s.clues.includes(id)) return;
    setS(old => ({ ...old, clues: [...old.clues, id] }));
    setNotice(`Новая улика: ${clue.title}`);
  }, [s.clues]);

  const tick = useCallback(() => setS(old => { const minute = (old.minute + 1) % 1440; return { ...old, minute, day: old.day + (minute === 0 ? 1 : 0), energy: Math.max(0, old.energy - (old.minute % 12 === 0 ? 1 : 0)) }; }), []);
  useEffect(() => {
    const timer = window.setInterval(tick, 1200);
    return () => window.clearInterval(timer);
  }, [tick]);

  const move = useCallback((dx: number, dy: number) => {
    setS(old => ({ ...old, x: clamp(old.x + dx, 55, 905), y: clamp(old.y + dy, 70, 480) }));
    setMoving(true);
  }, []);
  useEffect(() => {
    const keys = new Set<string>();
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)) { e.preventDefault(); keys.add(k); }
      if (k === 'escape') { setDialog(null); setPanel('none'); }
    };
    const up = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    const timer = window.setInterval(() => {
      let dx = 0, dy = 0;
      if (keys.has('a') || keys.has('arrowleft')) dx -= 4;
      if (keys.has('d') || keys.has('arrowright')) dx += 4;
      if (keys.has('w') || keys.has('arrowup')) dy -= 4;
      if (keys.has('s') || keys.has('arrowdown')) dy += 4;
      if (dx || dy) move(dx, dy);
      else setMoving(false);
    }, 40);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { window.clearInterval(timer); window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [dialog, panel, move]);

  const nearest = useMemo(() => {
    const things = [
      ...locations.map(l => ({ id: l.id, name: l.name, x: l.x, y: l.y, type: 'location' as const })),
      ...residents.map(r => ({ id: r.id, name: r.name, ...residentSpot(r, s.minute), type: 'resident' as const })),
      { id: 'notice', name: 'ДОСКА ОБЪЯВЛЕНИЙ', x: 350, y: 250, type: 'notice' as const },
    ];
    return things.map(t => ({ ...t, distance: Math.hypot(t.x - s.x, t.y - s.y) })).filter(t => t.distance < 78).sort((a,b) => a.distance - b.distance)[0];
  }, [s.minute, s.x, s.y]);

  const interactNearest = useCallback(() => {
    const things = [
      ...locations.map(l => ({ ...l, type: 'location' as const })),
      ...residents.map(r => ({ ...r, ...residentSpot(r, s.minute), type: 'resident' as const })),
      { id: 'notice', name: 'ДОСКА ОБЪЯВЛЕНИЙ', x: 350, y: 250, type: 'notice' as const, desc: 'Объявления жильцов и заметки управляющей компании.' },
    ];
    const t = things.map(v => ({ ...v, distance: Math.hypot(v.x - s.x, v.y - s.y) })).filter(v => v.distance < 78).sort((a,b) => a.distance-b.distance)[0];
    if (!t) { setNotice('Подойди ближе к человеку или объекту.'); return; }
    if (t.type === 'resident') {
      const r = residents.find(v => v.id === t.id)!;
      const trust = s.trust[r.id] ?? 0;
      const unlock = r.id === 'nina' ? 'receipt' : r.id === 'valya' ? 'voice' : r.id === 'pavel' ? 'cable' : r.id === 'misha' ? 'route' : 'symbol';
      setDialog({ title: r.name, text: `${r.job}. ${trust > 0 ? r.secret : '«Я тут живу давно. Сначала скажи, зачем интересуешься?»'}`, choices: [
        { label: 'Спросить о Ларисе', action: () => { setS(old => ({ ...old, trust: { ...old.trust, [r.id]: Math.min(3, (old.trust[r.id] ?? 0) + 1) } })); if (trust >= 0) addClue(unlock); setDialog({ title: r.name, text: r.secret }); } },
        { label: 'Предложить помощь (+5 доверия)', action: () => { setS(old => ({ ...old, trust: { ...old.trust, [r.id]: Math.min(3, (old.trust[r.id] ?? 0) + 1), money: old.money } })); setDialog({ title: 'Разговор', text: '«Спасибо. В этом городе нечасто предлагают помощь просто так».' }); } },
        { label: 'Закончить разговор', action: () => setDialog(null) },
      ] });
      return;
    }
    if (t.id === 'pharmacy') {
      addClue('letter');
      setDialog({ title: 'Аптека №24', text: 'В старой аптечной книге между страницами лежит записка Ларисы. Она просит проверить ночные поставки и не доверять первой версии событий.' });
    } else if (t.id === 'hospital') {
      if (s.clues.length < 3) setDialog({ title: 'Больница №13', text: 'Служебный вход заперт. Нужны хотя бы три независимые улики, чтобы понять, как попасть внутрь.' });
      else { addClue('cable'); setDialog({ title: 'Служебный двор', text: 'Замок старый. За дверью пахнет мокрой бумагой и озоном. Ты нашёл проход к архивному корпусу.' }); }
    } else if (t.id === 'shop') {
      addClue('receipt');
      setDialog({ title: 'Продуктовый', text: 'Нина отвлеклась на покупателей. На кассе остался чек с датой, которая не совпадает с газетной заметкой.' });
    } else if (t.id === 'bus') {
      addClue('route');
      setDialog({ title: 'Остановка', text: 'В расписании выведен последний рейс, но кто-то карандашом дописал время 23:40.' });
    } else if (t.id === 'club') {
      addClue('symbol');
      setDialog({ title: 'Старый клуб', text: 'На стене висит фотография открытия клуба. На заднем плане виден тот же знак, что позже появится в больнице.' });
    } else if (t.id === 'boiler') {
      addClue('cable');
      setDialog({ title: 'Котельная', text: 'На схеме теплотрассы отмечен кабель, ведущий к больничному корпусу, которого нет на официальном плане.' });
    } else {
      setDialog({ title: 'Доска объявлений', text: '«Найден ключ от гаража. Справки о пропавших жильцах — у участкового. Не оставляйте двери подъезда открытыми».' });
    }
  }, [s, addClue]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key.toLowerCase() === 'e' && !dialog && panel === 'none') interactNearest(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialog, panel, interactNearest]);

  const discovered = clues.filter(c => s.clues.includes(c.id));
  const phase = s.minute >= 360 && s.minute < 540 ? 'УТРО' : s.minute >= 540 && s.minute < 1020 ? 'ДЕНЬ' : s.minute >= 1020 && s.minute < 1260 ? 'ВЕЧЕР' : 'НОЧЬ';
  const weatherIcon = weather === 'Мелкий дождь' ? '☂' : weather === 'Туман' ? '≋' : '☁';
  const progress = Math.min(100, Math.round(s.clues.length / clues.length * 100));

  return (
    <div className="fixed inset-0 z-[120] flex flex-col bg-[#101713] text-[#e4dfc7]">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#53664e] bg-[#18251c] px-3 py-2">
        <div><div className="font-display text-sm text-[#b8df91]">ЮБИЛЕЙНЫЙ · СЮЖЕТНЫЙ РЕЖИМ 3.0</div><div className="text-xs text-[#9aa88f]">ДЕНИС · ДЕНЬ {s.day} · {phase}</div></div>
        <div className="flex items-center gap-3 text-xs"><span>{weatherIcon} {weather}</span><b className="text-lg text-[#b8df91]">{timeText(s.minute)}</b><span>₽ {s.money}</span><span>ЭНЕРГИЯ {s.energy}%</span><button className="border border-[#78916c] px-2 py-1" onClick={onBack}>В МЕНЮ</button></div>
      </header>
      <main className="relative min-h-0 flex-1 overflow-hidden">
        <svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid meet" className="h-full w-full" role="img" aria-label="Изометрический двор городка Юбилейный">
          <defs><pattern id="grass" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#435b43"/><path d="M4 8h3m16 18h4M9 31h2" stroke="#718064" strokeWidth="2"/></pattern><pattern id="road" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#454b46"/><path d="M2 5h4m9 13h5" stroke="#68716a"/></pattern></defs>
          <rect width="960" height="540" fill="url(#grass)"/>
          <path d="M0 300 L960 210 L960 350 L0 445Z" fill="url(#road)" stroke="#303b34" strokeWidth="5"/>
          <path d="M380 0 L520 0 L580 540 L440 540Z" fill="url(#road)" opacity=".8"/>
          <path d="M0 298 L960 210" stroke="#c5b88a" strokeWidth="3" strokeDasharray="22 20" opacity=".55"/>
          <g opacity=".95">
            <g transform="translate(40 40)"><rect x="0" y="35" width="180" height="115" fill="#9a927b" stroke="#343c35" strokeWidth="6"/><path d="M-12 38L90 0L195 38Z" fill="#714c42" stroke="#343c35" strokeWidth="6"/>{[25,75,125].map(x=><rect key={x} x={x} y="65" width="26" height="32" fill="#283d40" stroke="#d4c69a" strokeWidth="4"/>)}<text x="15" y="132" fill="#18231c" fontSize="13">СТАРЫЙ КЛУБ</text></g>
            <g transform="translate(700 25)"><rect x="0" y="35" width="210" height="120" fill="#8b9587" stroke="#303b35" strokeWidth="6"/><path d="M-12 38L105 0L222 38Z" fill="#5a5550" stroke="#303b35" strokeWidth="6"/>{[25,75,125,175].map(x=><rect key={x} x={x} y="65" width="25" height="30" fill="#263e42" stroke="#d1c6a0" strokeWidth="4"/>)}<text x="15" y="137" fill="#17221b" fontSize="14">БОЛЬНИЦА №13</text></g>
            <g transform="translate(360 310)"><rect x="0" y="32" width="185" height="90" fill="#b3a17b" stroke="#343c35" strokeWidth="6"/><path d="M-10 34L92 -5L195 34Z" fill="#674b3e" stroke="#343c35" strokeWidth="6"/><rect x="65" y="70" width="48" height="52" fill="#35443b"/><text x="15" y="22" fill="#e7dfc3" fontSize="13">АПТЕКА №24</text></g>
            <g transform="translate(630 225)"><rect x="0" y="25" width="125" height="82" fill="#b6a276" stroke="#343c35" strokeWidth="5"/><path d="M-8 26L62 0L133 26Z" fill="#8a5a43" stroke="#343c35" strokeWidth="5"/><text x="12" y="94" fill="#202820" fontSize="12">МАГАЗИН</text></g>
          </g>
          <g>{[ [260,260],[300,260],[260,300],[300,300],[585,390],[625,390],[585,430],[625,430] ].map(([x,y],i)=><g key={i}><rect x={x} y={y} width="26" height="15" fill="#7e6246"/><rect x={x+3} y={y-10} width="20" height="14" fill="#52704b"/></g>)}</g>
          <g>{locations.map(l=><g key={l.id} onClick={() => { setS(old => ({ ...old, x:l.x, y:l.y, visited: old.visited.includes(l.id)?old.visited:[...old.visited,l.id] })); setNotice(`Ты подошёл: ${l.name}. Нажми E для взаимодействия.`); }} className="cursor-pointer"><circle cx={l.x} cy={l.y} r="23" fill={l.color} opacity=".14"/><circle cx={l.x} cy={l.y} r="5" fill={l.color}/></g>)}</g>
          {residents.map(r=>{const spot=residentSpot(r,s.minute);return <g key={r.id} transform={`translate(${spot.x} ${spot.y})`}><ellipse cy="12" rx="11" ry="5" fill="#1d2820" opacity=".5"/><rect x="-7" y="-13" width="14" height="20" fill={r.id==='nina'?'#9c4c48':r.id==='pavel'?'#4d6c85':r.id==='valya'?'#9a8055':r.id==='misha'?'#596e56':'#75608b'} stroke="#252d27" strokeWidth="2"/><rect x="-6" y="-23" width="12" height="11" fill="#c6a17d" stroke="#252d27" strokeWidth="2"/><text x="0" y="-30" fill="#f1e7c9" fontSize="12" textAnchor="middle">{r.name}</text></g>})}
          <g transform={`translate(${s.x} ${s.y})`}><ellipse cy="13" rx="12" ry="5" fill="#1d2820" opacity=".65"/><rect x="-8" y="-15" width="16" height="24" fill="#344c65" stroke="#18231d" strokeWidth="2"/><rect x="-7" y="-27" width="14" height="13" fill="#c69d79" stroke="#18231d" strokeWidth="2"/><rect x="-8" y="-30" width="16" height="5" fill="#33352f"/>{moving && <path d="M-12 10l-5 5m29 -5l5 5" stroke="#e5d7b6" strokeWidth="2"/>}</g>
          <g transform="translate(350 250)"><rect x="-18" y="-15" width="36" height="24" fill="#7d6647" stroke="#252d27" strokeWidth="3"/><text x="0" y="2" fill="#fff0ca" textAnchor="middle" fontSize="12">!</text></g>
          {weather==='Мелкий дождь' && <g opacity=".3" stroke="#a8c9d0" strokeWidth="2">{Array.from({length:34},(_,i)=><path key={i} d={`M${(i*83)%960} 0l-16 38`} />)}</g>}
          {weather==='Туман' && <rect width="960" height="540" fill="#c5d0c0" opacity=".18"/>}
        </svg>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/25"/>
        <div className="absolute left-3 top-3 max-w-sm border border-[#829274] bg-[#17231ddd] p-3 text-xs shadow-lg"><b className="text-[#c7e59c]">ТЕКУЩАЯ ЗАДАЧА</b><p className="mt-1">{s.clues.length===0?'Зайди в аптеку и найди записку Ларисы.':s.clues.length<3?'Поговори с жителями и собери независимые свидетельства.':'Проверь служебный вход больницы №13.'}</p><p className="mt-2 text-[#aebc9d]">УЛИКИ: {s.clues.length}/{clues.length} · {progress}%</p></div>
        <div className="absolute bottom-3 left-3 grid grid-cols-3 gap-1 sm:hidden">{[['','↑',''],['←','↓','→']].flat().map((v,i)=>v?<button key={i} onClick={()=>move(v==='←'?-28:v==='→'?28:0,v==='↑'?-28:v==='↓'?28:0)} className="h-10 w-10 border border-[#b8c991] bg-[#18251ce8] text-lg">{v}</button>:<span key={i} className="h-10 w-10" />)}</div>
        {nearest && <button onClick={interactNearest} className="absolute bottom-4 left-1/2 -translate-x-1/2 border-2 border-[#d6c58e] bg-[#202b20ee] px-5 py-3 text-sm text-[#f3e8c8] shadow-lg">E · {nearest.type==='resident'?'ПОГОВОРИТЬ': 'ОСМОТРЕТЬ'}: {nearest.name}</button>}
        <div className="absolute bottom-3 right-3 rounded border border-[#829274] bg-[#17231ddd] p-2 text-[11px]">WASD / ←↑↓→ — ходить · E — действие</div>
      </main>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#53664e] bg-[#18251c] px-3 py-2">
        <div className="flex gap-2"><button onClick={() => setPanel('map')} className="border border-[#78916c] px-3 py-2 text-xs">КАРТА</button><button onClick={() => setPanel('journal')} className="border border-[#78916c] px-3 py-2 text-xs">ДНЕВНИК · {s.clues.length}</button><button onClick={() => setPanel('inventory')} className="border border-[#78916c] px-3 py-2 text-xs">РЮКЗАК</button><button onClick={() => { setS(old => ({...old, minute: (old.minute+360)%1440, day: old.day + (old.minute+360>=1440?1:0), energy: Math.min(100,old.energy+30)})); setNotice('Ты отдохнул. Прошло шесть часов.'); }} className="border border-[#78916c] px-3 py-2 text-xs">ОТДОХНУТЬ</button></div>
        <span className="text-xs text-[#aebc9d]">{notice}</span>
      </footer>
      {panel!=='none' && <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 p-3"><section className="max-h-[80%] w-full max-w-xl overflow-auto border-2 border-[#84956f] bg-[#18251c] p-4 shadow-2xl"><div className="flex justify-between"><h2 className="text-lg text-[#c7e59c]">{panel==='journal'?'ДНЕВНИК РАССЛЕДОВАНИЯ':panel==='map'?'КАРТА ЮБИЛЕЙНОГО':'РЮКЗАК ДЕНИСА'}</h2><button onClick={()=>setPanel('none')} className="border px-2">ЗАКРЫТЬ</button></div>
        {panel==='journal' && <div className="mt-4 space-y-3">{discovered.length===0?<p>Пока пусто. Осматривай места и разговаривай с людьми.</p>:discovered.map(c=><article key={c.id} className="border-l-2 border-[#b8df91] bg-black/20 p-3"><b>{c.title}</b><p className="mt-1 text-sm text-[#c2cbb7]">{c.text}</p></article>)}</div>}
        {panel==='map' && <div className="mt-4 grid grid-cols-2 gap-2">{locations.map(l=><button key={l.id} onClick={()=>{setS(old=>({...old,x:l.x,y:l.y,visited:old.visited.includes(l.id)?old.visited:[...old.visited,l.id]}));setPanel('none');setNotice(`Маршрут проложен: ${l.name}`);}} className="border border-[#66775c] p-3 text-left"><b>{l.name}</b><p className="mt-1 text-xs text-[#aebc9d]">{l.desc}</p></button>)}</div>}
        {panel==='inventory' && <div className="mt-4 grid grid-cols-2 gap-2 text-sm"><div className="border p-3">Кошелёк: ₽{s.money}</div><div className="border p-3">Энергия: {s.energy}%</div><div className="border p-3">Документы: {s.clues.length}</div><div className="border p-3">Найдено улик: {s.clues.length}</div><p className="col-span-2 text-xs text-[#aebc9d]">Ключевые улики нельзя выбросить или потерять.</p></div>}
      </section></div>}
      {dialog && <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/75 p-4"><section className="w-full max-w-lg border-2 border-[#b8c991] bg-[#1a261e] p-5 shadow-2xl"><div className="text-xs tracking-widest text-[#c4d99a]">ЮБИЛЕЙНЫЙ · РАЗГОВОР</div><h2 className="mt-2 text-xl">{dialog.title}</h2><p className="mt-4 leading-relaxed text-[#e0dec9]">{dialog.text}</p><div className="mt-5 flex flex-wrap gap-2">{(dialog.choices??[{label:'ПОНЯТНО',action:()=>setDialog(null)}]).map((c,i)=><button key={i} onClick={c.action} className="border border-[#8a9b70] bg-[#293b2b] px-3 py-2 text-sm">{c.label}</button>)}</div></section></div>}
    </div>
  );
}
