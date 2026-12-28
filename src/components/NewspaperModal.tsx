import { useState, type Dispatch } from 'react';
import { NEWSPAPER_ARTICLES, RITUAL_ENDING_ARTICLE } from '../game/newspaper';
import { audio } from '../game/audio';
import type { Action, GameState } from '../game/useGame';
import { Rects, type R } from './Portrait';

const CAPTIONS = [
  'Кадр с камеры у перекрёстка за 4 минуты до отключения фонаря. Рост фигуры — около 2,6 м.',
  'Опечатанная будка на Старом водоканале. На стекле изнутри — изморозь −4°C.',
  'Затопленный колодец связи под площадью. Линия оборвана, но вызовы идут.',
];

const INK = '#0e0c0a';
const PAPER = '#d8d0b8';
const PHOTOS: R[][] = [
  [
    [0, 0, 80, 48, '#1b1814'], [40, 2, 36, 36, '#2a2620'], [46, 6, 24, 24, '#454035'], [51, 9, 14, 14, '#6c6555'], [55, 11, 6, 6, '#b8b09a'],
    [58, 12, 1, 34, INK], [54, 10, 9, 1, INK], [57, 11, 3, 2, '#f3ebd6'],
    [0, 44, 80, 4, INK], [36, 45, 14, 1, '#454035'],
    [27, 16, 14, 28, '#080706'], [29, 9, 10, 7, '#080706'], [30, 7, 8, 2, '#080706'], [31, 11, 2, 1, '#f3ebd6'], [35, 11, 2, 1, '#f3ebd6'],
    ...Array.from({ length: 13 }, (_, i): R => [18, 7 + i * 3, 1, 2, PAPER]), [16, 7, 5, 1, PAPER], [16, 43, 5, 1, PAPER],
  ],
  [
    [0, 0, 80, 48, '#1b1814'], [0, 40, 80, 8, INK],
    [8, 8, 38, 3, INK], [10, 11, 34, 29, '#2a251e'], [15, 13, 24, 2, '#454035'], [15, 15, 24, 14, '#0a0908'],
    [16, 16, 4, 1, PAPER], [17, 17, 2, 1, PAPER], [35, 26, 3, 1, PAPER], [34, 27, 2, 1, PAPER], [20, 22, 1, 1, PAPER], [30, 18, 1, 1, PAPER], [24, 25, 2, 1, PAPER],
    [50, 34, 24, 2, '#454035'], [52, 36, 1, 5, '#454035'], [71, 36, 1, 5, '#454035'],
    [53, 22, 7, 12, '#080706'], [55, 17, 4, 5, '#080706'], [64, 22, 7, 12, '#080706'], [66, 17, 4, 5, '#080706'],
  ],
  [
    [0, 0, 80, 48, '#1b1814'], [0, 12, 80, 1, '#2a2620'], [0, 24, 80, 1, '#2a2620'], [20, 0, 1, 12, '#2a2620'], [50, 12, 1, 12, '#2a2620'], [66, 0, 1, 12, '#2a2620'],
    [16, 34, 48, 1, '#454035'], [22, 35, 36, 1, '#080706'], [18, 36, 44, 5, '#080706'], [22, 41, 36, 1, '#080706'], [0, 42, 80, 6, INK],
    [30, 0, 1, 34, INK], [46, 0, 1, 20, INK],
    [44, 20, 2, 1, '#f3ebd6'], [47, 21, 2, 1, '#f3ebd6'], [43, 22, 2, 1, '#f3ebd6'], [48, 23, 1, 1, '#f3ebd6'],
    [34, 26, 9, 3, '#454035'], [33, 29, 3, 2, '#454035'], [41, 29, 3, 2, '#454035'], [38, 20, 1, 6, '#454035'],
  ],
];
const LABELS = [{ x: 2, y: 28, t: '2.6М' }, { x: 15, y: 37, t: '-4 C' }, { x: 60, y: 9, t: 'АТС' }];

function PixelPhoto({ page }: { page: number }) {
  return (
    <svg viewBox="0 0 80 48" className="block w-full border-2 border-[#2b2318]" shapeRendering="crispEdges" aria-hidden>
      <defs>
        <pattern id="newsDither" width="2" height="2" patternUnits="userSpaceOnUse">
          <rect width="1" height="1" fill="#000" fillOpacity=".22" /><rect x="1" y="1" width="1" height="1" fill="#000" fillOpacity=".22" />
        </pattern>
      </defs>
      <Rects rs={PHOTOS[page]} />
      <text x={LABELS[page].x} y={LABELS[page].y} fontFamily="'Press Start 2P', monospace" fontSize="4" fill={PAPER}>{LABELS[page].t}</text>
      <rect width="80" height="48" fill="url(#newsDither)" />
    </svg>
  );
}

export function NewspaperModal({ state: s, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  const [idx, setIdx] = useState(0);
  const [articles] = useState(() => {
    const pool = [...NEWSPAPER_ARTICLES];
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    try {
      if (localStorage.getItem('apteka24-ritual-ending-v1') === 'true') return [RITUAL_ENDING_ARTICLE, ...pool.slice(0, 2)];
    } catch { /* local storage unavailable */ }
    return pool.slice(0, 3);
  });
  if (!s.newspaperOpen) return null;
  const close = () => { audio.newspaperRustle(); dispatch({ type: 'CLOSE_NEWSPAPER' }); };
  const art = articles[idx];

  return (
    <div className="fixed inset-0 z-[94] flex items-start justify-center overflow-y-auto bg-[#040605]/95 p-2 sm:p-4" onClick={close}>
      <div className="anim-fadeUp news-px relative my-auto flex w-full max-w-4xl flex-col border-4 border-[#4e412d] text-[#1f1a13] pxshadow" onClick={e => e.stopPropagation()}>
        <div className="border-b-4 border-double border-[#2b2318] px-3 pb-2 pt-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2 font-display text-[8px] leading-[1.6] text-[#4e412d]">
            <span>№ 214 (4913) · ПЯТНИЦА, 13 НОЯБРЯ</span><span>НОЧНАЯ ХРОНИКА ОКРУГА</span><span>ЦЕНА 15 КОП.</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-3 border-t-2 border-[#5e4f38] pt-2">
            <h2 className="font-display text-[16px] leading-[1.4] text-[#17120c] sm:text-[24px]">ВЕЧЕРНИЙ ВЕСТНИК</h2>
            <button onClick={close} className="pxbtn border-[#2b2318] bg-[#2b2318] px-2.5 py-1.5 font-display text-[8px] leading-none text-[#ebe0c5]">СВЕРНУТЬ</button>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2 border-t-2 border-[#7a6b50] pt-2">
            {articles.map((a, i) => (
              <button
                key={a.id} onClick={() => { audio.newspaperRustle(); setIdx(i); }}
                className={`pxbtn px-2 py-1.5 font-display text-[8px] leading-none  ${i === idx ? 'border-[#1f1a13] bg-[#2b2318] text-[#efe6cf]' : 'border-[#7a6b50] bg-[#c2b694] text-[#3a3020]'}`}
              >
                ПОЛОСА {i + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="px-3 py-3 sm:px-6 sm:py-4">
          <div className="font-display text-[8px] leading-[1.6] text-[#7a1e26]">{art.rubric}</div>
          <h3 className="mt-1 text-[24px] leading-none text-[#17120c]">{art.headline}</h3>
          <p className="mt-1.5 border-b-2 border-[#8a7a5c] pb-2 text-[16px] font-semibold leading-snug text-[#3e3322]">{art.subhead}</p>

          <div className="mt-3 grid gap-4 md:grid-cols-[1.45fr_1fr]">
            <div className="space-y-2.5 text-[16px] leading-snug text-[#221c14]">
              {art.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <div className="space-y-3">
              <div className="border-2 border-[#4e412d] bg-[#bdb293] p-2">
                <PixelPhoto page={idx} />
                <div className="mt-1.5 text-[16px] leading-tight text-[#3d3221]">{CAPTIONS[idx]}</div>
              </div>
              {art.quote && <blockquote className="border-l-4 border-[#7a1e26] bg-[#c2b694] p-2.5 text-[16px] leading-snug text-[#291f14]">{art.quote}</blockquote>}
              <div className="border-2 border-dashed border-[#695a40] p-2.5 text-[16px] leading-snug text-[#33291b]">
                <div className="font-display text-[8px] leading-[1.6] text-[#4e412d]">СРОЧНЫЕ ОБЪЯВЛЕНИЯ</div>
                <p className="mt-1">• <b>Пропала собака</b> у Аптеки №24. На крыльцо вернулся только поводок — сухой под дождём и тёплый на ощупь.</p>
                <p className="mt-1">• <b>Жителям первых этажей:</b> если ночью в ставни постучат трижды и позовут голосом родственника — проверьте, не спит ли он в соседней комнате.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
