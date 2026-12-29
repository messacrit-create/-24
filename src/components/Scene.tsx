import { useEffect, useMemo, useState, type Dispatch, type ReactNode } from 'react';
import { mulberry32 } from '../game/data';
import { audio } from '../game/audio';
import type { Action, GameState } from '../game/useGame';
import { EntityG, OUT, PortraitG, Rects, type R } from './Portrait';
import { CounterHeartG, FridgeOrganG } from './ItemSprites';
import { TRACKS } from '../game/music';

interface Props {
  state: GameState; dispatch: Dispatch<Action>;
  musicOn: boolean; onToggleMusic: () => void; onOpenRadio: () => void; onOpenInventory: () => void; trackIdx: number;
}

/* Родное разрешение сцены — 240×160 пикселей. Все спрайты лежат на этой же сетке. */
const NW = 240;
const NH = 160;
const WIN = { x: 70, y: 24, w: 100, h: 69 };
const px = (x: number) => `${(x / NW) * 100}%`;
const py = (y: number) => `${(y / NH) * 100}%`;

/* ======================= спрайты ======================= */
const FR = { base: '#8f917e', shade: '#696b5d', hi: '#abad96', dark: '#45473d' };
const G = '#58f078';
const FRIDGE_SHELL: R[] = [[2, 0, 32, 1, OUT], [1, 1, 34, 1, OUT], [0, 2, 36, 57, OUT], [2, 59, 6, 1, OUT], [28, 59, 6, 1, OUT]];
const FRIDGE_CLOSED: R[] = [
  [2, 1, 32, 1, FR.hi], [1, 2, 34, 56, FR.base], [1, 2, 2, 56, FR.hi], [28, 2, 7, 56, FR.shade],
  [1, 19, 34, 1, FR.dark], [1, 20, 34, 1, FR.hi],
  [25, 7, 2, 9, '#d8dcd0'], [27, 7, 1, 9, '#3a3c36'], [25, 25, 2, 14, '#d8dcd0'], [27, 25, 1, 14, '#3a3c36'],
  [5, 5, 11, 4, '#8a1c1c'], [6, 6, 9, 1, '#e8c860'], [6, 7, 5, 1, '#e8c860'],
  [5, 25, 7, 8, '#d8d0a8'], [6, 27, 5, 1, '#6a6450'], [6, 29, 4, 1, '#6a6450'], [6, 31, 5, 1, '#6a6450'], [8, 24, 1, 2, '#c8102e'],
  [5, 38, 15, 8, '#0a100c'], [7, 42, 2, 1, G], [10, 40, 1, 2, G], [10, 42, 3, 1, G], [12, 40, 1, 4, G], [14, 40, 1, 1, G], [16, 40, 2, 1, G], [16, 40, 1, 4, G], [16, 43, 2, 1, G],
  [1, 51, 4, 2, '#7a4a2a'], [2, 53, 6, 2, '#6a3a22'], [30, 49, 3, 7, '#6a4a30'], [20, 56, 8, 2, '#7a4a2a'],
];
const FRIDGE_OPEN: R[] = [
  [1, 2, 31, 56, '#0b211d'], [2, 3, 29, 2, '#b4f4d0'], [2, 5, 29, 3, 'rgba(160,240,200,.22)'],
  [1, 21, 31, 1, '#3a5a50'], [1, 39, 31, 1, '#3a5a50'],
  [4, 13, 3, 8, '#3f8f6b'], [8, 15, 3, 6, '#8a5a30'], [12, 16, 2, 5, '#c8c8b8'],
  [25, 30, 3, 9, '#3f6f8f'], [5, 47, 4, 10, '#8a8a40'], [10, 50, 3, 7, '#7a3a3a'],
  [32, 2, 1, 56, OUT], [33, 2, 2, 56, FR.shade], [33, 25, 1, 14, '#d8dcd0'],
];
// След крови под дверцей и пятно на ручке, когда сердце внутри — напоминание о живом грузе

const PH = { base: '#8a1a22', shade: '#560e16', hi: '#b83a40' };
const PHONE: R[] = [
  [2, 1, 26, 1, OUT], [1, 2, 28, 6, OUT], [2, 2, 26, 3, PH.base], [4, 2, 20, 1, PH.hi], [20, 3, 8, 2, PH.shade],
  [2, 5, 6, 2, PH.base], [22, 5, 6, 2, PH.shade],
  [5, 8, 20, 1, OUT], [3, 9, 24, 1, OUT], [1, 10, 28, 9, OUT], [2, 19, 26, 1, OUT],
  [5, 9, 20, 1, PH.hi], [3, 10, 24, 1, PH.base], [2, 11, 26, 8, PH.base], [21, 11, 7, 8, PH.shade],
  [11, 10, 8, 1, '#d4ccb0'], [10, 11, 10, 6, '#d4ccb0'], [11, 17, 8, 1, '#a8a088'],
  [13, 13, 4, 3, PH.shade], [11, 12, 1, 1, PH.shade], [14, 11, 2, 1, PH.shade], [18, 12, 1, 1, PH.shade],
  [11, 15, 1, 1, PH.shade], [18, 15, 1, 1, PH.shade], [14, 16, 2, 1, PH.shade],
  [28, 13, 1, 2, '#1a1014'], [29, 15, 1, 3, '#1a1014'],
];

const BOOK: R[] = [
  [2, 1, 27, 1, OUT], [1, 2, 29, 12, OUT], [2, 14, 27, 1, OUT],
  [2, 2, 27, 5, '#5a1820'], [2, 2, 27, 1, '#8a3038'], [20, 3, 9, 4, '#3e0e16'],
  [13, 3, 2, 3, '#e0b040'], [12, 4, 4, 1, '#e0b040'],
  [3, 7, 26, 5, '#cfc4a0'], [3, 9, 26, 1, '#9a906e'], [3, 11, 26, 1, '#9a906e'],
  [2, 12, 27, 2, '#3e0e16'], [1, 3, 2, 10, '#3a0c14'], [21, 12, 2, 4, '#e02840'],
];

const NEWS: R[] = [
  [1, 1, 28, 1, OUT], [0, 2, 30, 10, OUT], [1, 12, 28, 1, OUT],
  [1, 2, 28, 10, '#c8c0a2'], [1, 7, 28, 1, '#98906e'], [1, 11, 28, 1, '#a8a082'],
  [3, 3, 14, 2, '#1e1a14'], [19, 3, 8, 4, '#4a4638'], [22, 4, 2, 3, '#0c0a08'], [22, 4, 1, 1, '#e8e4d0'], [23, 4, 1, 1, '#e8e4d0'],
  [3, 6, 14, 1, '#6a6450'], [3, 8, 24, 1, '#6a6450'], [3, 9, 20, 1, '#6a6450'], [3, 10, 23, 1, '#8a8468'],
];

// Старый закрытый контейнер больше не рисуем на прилавке: там лежит видимое окровавленное сердце в лотке.

const POSTER: R[] = [
  [0, 0, 20, 26, OUT], [1, 1, 18, 24, '#7e1a1a'], [1, 1, 18, 2, '#9a2a24'],
  [8, 4, 4, 10, '#d0c8b0'], [5, 7, 10, 4, '#d0c8b0'],
  [3, 17, 14, 1, '#d0c8b0'], [3, 19, 10, 1, '#d0c8b0'], [3, 21, 12, 1, '#d0c8b0'],
  [14, 1, 5, 2, '#5c5e52'], [16, 3, 3, 2, '#5c5e52'], [1, 22, 18, 3, 'rgba(0,0,0,.28)'], [2, 12, 2, 5, 'rgba(0,0,0,.2)'],
];
const CLOCK_FACE: R[] = [
  [4, 0, 5, 1, OUT], [2, 1, 9, 1, OUT], [1, 2, 11, 1, OUT], [0, 3, 13, 7, OUT], [1, 10, 11, 1, OUT], [2, 11, 9, 1, OUT], [4, 12, 5, 1, OUT],
  [4, 1, 5, 1, '#bcb89c'], [2, 2, 9, 1, '#bcb89c'], [1, 3, 11, 7, '#bcb89c'], [2, 10, 9, 1, '#a4a088'], [4, 11, 5, 1, '#a4a088'],
  [6, 1, 1, 1, '#3a3a34'], [6, 11, 1, 1, '#3a3a34'], [1, 6, 1, 1, '#3a3a34'], [11, 6, 1, 1, '#3a3a34'],
];
/* Приёмник-кассетник «Вега» — корпус с шкалой настройки, динамиком и окном кассеты */
const RADIO_BODY: R[] = [
  [4, 0, 3, 1, '#6a6e66'], [18, 0, 3, 1, '#6a6e66'], [4, 1, 1, 2, '#6a6e66'], [7, 1, 1, 2, '#6a6e66'], [18, 1, 1, 2, '#6a6e66'], [21, 1, 1, 2, '#6a6e66'],
  [3, 2, 22, 11, '#0b0b0e'], [4, 3, 20, 9, '#23242a'], [4, 3, 20, 1, '#454650'],
  // шкала приёмника (зелёно-жёлтая светящаяся полоса)
  [5, 4, 18, 2, '#182814'], [6, 4, 16, 1, '#4f9c44'],
  // динамик слева (сетка)
  [5, 7, 7, 4, '#101014'], [6, 7, 1, 4, '#3a3b44'], [8, 7, 1, 4, '#3a3b44'], [10, 7, 1, 4, '#3a3b44'],
  // окно кассеты справа
  [14, 6, 9, 5, '#101014'], [15, 7, 2, 2, '#7a7e88'], [20, 7, 2, 2, '#7a7e88'], [17, 7, 3, 2, '#4a3e32'],
  // кнопки внизу
  [5, 11, 2, 1, '#b8b4a8'], [8, 11, 2, 1, '#b8b4a8'], [11, 11, 2, 1, '#d04848'],
  [12, 4, 1, 2, '#d83030'], // бегунок шкалы
];

const SH_W = 104;
const SH_H = 73;
const SHUTTER: R[] = (() => {
  const rs: R[] = [];
  for (let y = 0; y < SH_H - 5; y += 4) rs.push([0, y, SH_W, 1, '#4c564e'], [0, y + 1, SH_W, 2, '#2e3630'], [0, y + 3, SH_W, 1, '#151a16']);
  rs.push([0, SH_H - 5, SH_W, 5, '#191d19']);
  for (let x = 2; x < SH_W; x += 8) rs.push([x, SH_H - 4, 4, 3, '#c8a020']);
  rs.push([SH_W / 2 - 7, SH_H - 16, 14, 7, '#0e1210'], [SH_W / 2 - 1, SH_H - 14, 2, 3, '#4c564e']);
  for (const x of [8, 51, 95]) rs.push([x, 30, 2, 2, '#0e1210']);
  rs.push([20, 9, 9, 2, 'rgba(0,0,0,.3)'], [66, 37, 14, 3, 'rgba(0,0,0,.28)'], [30, 49, 6, 2, 'rgba(120,60,30,.4)'], [84, 13, 5, 6, 'rgba(120,60,30,.35)']);
  return rs;
})();

/* следы осады: когти на стекле и отпечаток ладони на ставнях */
const SC = 'rgba(214,228,218,.5)';
const SCRATCH: R[] = [
  [70, 7, 1, 3, SC], [71, 10, 1, 3, SC], [72, 13, 1, 3, SC], [73, 16, 1, 3, SC],
  [75, 6, 1, 3, SC], [76, 9, 1, 3, SC], [77, 12, 1, 3, SC], [78, 15, 1, 3, SC], [79, 18, 1, 2, SC],
  [80, 8, 1, 3, SC], [81, 11, 1, 3, SC], [82, 14, 1, 3, SC],
];
const BLD = 'rgba(132,12,24,.62)';
const HANDPRINT: R[] = [
  [40, 30, 8, 8, BLD], [40, 24, 1, 6, BLD], [42, 22, 1, 8, BLD], [44, 22, 1, 8, BLD], [46, 23, 1, 7, BLD],
  [49, 31, 3, 2, BLD], [43, 38, 1, 8, BLD], [46, 38, 1, 4, BLD], [41, 38, 1, 2, BLD],
];
const WATCHER: R[] = [[58, 34, 6, 14, '#040406'], [59, 32, 4, 2, '#040406'], [59, 35, 1, 1, '#f2fff0'], [62, 35, 1, 1, '#f2fff0']];

const HATCH: R[] = [[32, 64, 34, 2, '#a8ac9c'], [32, 64, 2, 5, '#a8ac9c'], [64, 64, 2, 5, '#8a8e80'], [34, 66, 30, 1, '#4e5248'], [36, 64, 6, 1, '#7a4a2a']];

const RAIN: R[] = (() => {
  const rnd = mulberry32(2024);
  const rs: R[] = [];
  for (let i = 0; i < 34; i++) rs.push([Math.floor(rnd() * 100), Math.floor(rnd() * 138) - 69, 1, 2, 'rgba(170,190,225,.3)']);
  return rs;
})();

function Deco({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children: ReactNode }) {
  return (
    <svg className="pointer-events-none absolute" viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" style={{ left: px(x), top: py(y), width: px(w), height: py(h) }} aria-hidden>
      {children}
    </svg>
  );
}

/* настенные часы показывают игровое время; на 05:59 стрелка краснеет и замирает */
function WallClock({ elapsed, total, frozen }: { elapsed: number; total: number; frozen: boolean }) {
  const mins = 22 * 60 + Math.floor((elapsed / total) * 480);
  const m = mins % 60;
  const h = Math.floor(mins / 60) % 12;
  const hand = (ang: number, len: number, c: string): R[] =>
    Array.from({ length: len }, (_, i): R => [Math.round(6 + Math.sin(ang) * (i + 1)), Math.round(6 - Math.cos(ang) * (i + 1)), 1, 1, c]);
  const ma = (m / 60) * Math.PI * 2;
  const ha = ((h + m / 60) / 12) * Math.PI * 2;
  return (
    <Deco x={184} y={27} w={13} h={13}>
      <Rects rs={CLOCK_FACE} />
      <Rects rs={[...hand(ha, 3, '#16161a'), ...hand(ma, 5, frozen ? '#e02840' : '#16161a'), [6, 6, 1, 1, '#c8102e']]} />
    </Deco>
  );
}

function Sprite({
  x, y, w, h, onClick, label, hover, tone = 'text-mint', z = 'z-30', className = '', children,
}: {
  x: number; y: number; w: number; h: number; onClick: () => void; label: string;
  hover?: string; tone?: string; z?: string; className?: string; children: ReactNode;
}) {
  return (
    <button
      onClick={onClick} aria-label={label}
      className={`hotspot absolute ${z}`}
      style={{ left: px(x), top: py(y), width: px(w), aspectRatio: `${w} / ${h}` }}
    >
      <svg viewBox={`0 0 ${w} ${h}`} className={`block h-full w-full overflow-visible ${className}`} shapeRendering="crispEdges" aria-hidden>
        {children}
      </svg>
      <span className="hotspot-ring pointer-events-none absolute -inset-1 border-2 border-mint" />
      {hover && (
        <span className={`hotspot-label pointer-events-none absolute -top-6 left-1/2 z-50 w-max -translate-x-1/2 border-2 border-black bg-abyss px-1.5 py-1 font-display text-[8px] leading-none ${tone}`}>
          {hover}
        </span>
      )}
    </button>
  );
}

export function Scene({ state: s, dispatch, musicOn, onOpenRadio, onOpenInventory, trackIdx }: Props) {
  const [hint, setHint] = useState<string | null>(null);
  useEffect(() => {
    if (!hint) return;
    const t = setTimeout(() => setHint(null), 3600);
    return () => clearTimeout(t);
  }, [hint]);

  const ritualCutscene = s.ritualStartedAt !== null;
  const breach = s.siren === 'breach';
  const flicker = s.siren === 'siege' || breach;
  const glitch = s.glitchUntil > s.now || breach;
  const v = s.current ? s.visitors[s.current.id] : null;
  const showVisitor = v && s.shuttersOpen && !breach;
  const curTrack = TRACKS[trackIdx] || TRACKS[0];
  const warnStage = s.siren === 'warning' ? (s.warningLeft > s.warningSeconds * 0.66 ? 0 : s.warningLeft > s.warningSeconds * 0.33 ? 1 : 2) : -1;
  // иногда у фонаря кто-то просто стоит и смотрит
  const watcher = s.siren === 'off' && !v && s.shuttersOpen && Math.floor(s.now / 5) % 13 === 7;
  // Непостоянные аномалии: короткие визуальные следы между визитами.
  const anomalySlot = Math.floor(s.now / 38) % 4;
  const anomalyVisible = s.now > 24 && s.now % 38 > 30 && s.siren === 'off' && s.shuttersOpen && !v && !ritualCutscene;
  // на девятой секунде осады в ставни бьют ладонью — след остаётся до утра
  const handprint = s.sirenIdx > 1 || (s.sirenIdx === 1 && (s.siren === 'off' || (s.siren === 'siege' && s.siegeLeft < 22)));
  const visitorKey = useMemo(() => (s.current ? `${s.current.id}-${s.current.arrivedAt}` : ''), [s.current]);

  const shutterClick = () => {
    if (breach) audio.chimeBad();
    else if (s.shuttersOpen) audio.shutterClose();
    else audio.shutterOpen();
    dispatch({ type: 'TOGGLE_SHUTTERS' });
  };
  const fridgeClick = () => {
    if (s.heart === 'counter') audio.fridge(); else audio.click();
    dispatch({ type: 'CLICK_FRIDGE' });
  };

  return (
    <div className="crt pxframe relative w-full select-none overflow-hidden bg-abyss" style={{ aspectRatio: '3 / 2' }}>
      <div className={`absolute inset-0 ${flicker ? 'flicker-scene' : 'idle-flicker'}`} style={breach ? { filter: 'saturate(.5) brightness(.8)' } : undefined}>
        <img src="images/pharmacy-px.png" alt="Ночная аптека №24" className="pixelated absolute inset-0 h-full w-full" style={{ filter: 'contrast(1.08) saturate(1.08)' }} draggable={false} />
        <div className="scene-detail-overlay pointer-events-none absolute inset-0 z-[2]" aria-hidden />
        {anomalyVisible && (
          <svg className="pointer-events-none absolute inset-0 z-[4] anim-anomaly" viewBox="0 0 240 160" shapeRendering="crispEdges" aria-hidden>
            {anomalySlot === 0 && <g opacity=".62">
              <rect x="106" y="46" width="18" height="42" fill="#030506" />
              <rect x="109" y="39" width="12" height="9" fill="#030506" />
              <rect x="110" y="50" width="3" height="2" fill="#e7f5d9" />
              <rect x="118" y="50" width="3" height="2" fill="#e7f5d9" />
              <rect x="103" y="86" width="25" height="2" fill="#030506" />
            </g>}
            {anomalySlot === 1 && <g opacity=".55" fill="#030506">
              <rect x="210" y="40" width="8" height="39" />
              <rect x="206" y="47" width="16" height="7" />
              <rect x="198" y="53" width="11" height="3" />
              <rect x="214" y="35" width="5" height="7" />
              <rect x="205" y="77" width="18" height="2" />
            </g>}
            {anomalySlot === 2 && <g opacity=".5" fill="#020304">
              <rect x="14" y="130" width="62" height="5" />
              <rect x="22" y="124" width="38" height="7" />
              <rect x="29" y="120" width="23" height="5" />
              <rect x="8" y="135" width="77" height="2" />
            </g>}
            {anomalySlot === 3 && <g opacity=".58">
              <rect x="175" y="99" width="17" height="38" fill="#030506" />
              <rect x="178" y="91" width="11" height="10" fill="#030506" />
              <rect x="179" y="103" width="2" height="2" fill="#d9e8d2" />
              <rect x="186" y="103" width="2" height="2" fill="#d9e8d2" />
              <rect x="168" y="136" width="30" height="2" fill="#030506" />
            </g>}
          </svg>
        )}

        {/* ===== окно выдачи: дождь, улица, посетитель ===== */}
        <svg
          className="absolute" viewBox={`0 0 ${WIN.w} ${WIN.h}`} shapeRendering="crispEdges"
          style={{ left: px(WIN.x), top: py(WIN.y), width: px(WIN.w), height: py(WIN.h) }} aria-hidden
        >
          <g className="rain-px"><Rects rs={RAIN} /></g>
          {watcher && <g className="ent-eyes"><Rects rs={WATCHER} /></g>}
          {/* сущность идёт от фонаря к окну */}
          {/* Во время паузы перед картофельной местью она ждёт снаружи в тумане */}
          {s.revengeLeft > 0 && s.shuttersOpen && s.revengeLeft < 2.5 && (
            <g className="ent-eyes"><rect x="50" y="26" width="12" height="43" fill="#040406" /><rect x="52" y="21" width="8" height="5" fill="#040406" /><rect x="53" y="23" width="2" height="1" fill="#ff2e45" /><rect x="57" y="23" width="2" height="1" fill="#ff2e45" /></g>
          )}
          {warnStage === 0 && s.shuttersOpen && (
            <g className="ent-eyes"><rect x="58" y="34" width="6" height="14" fill="#040406" /><rect x="59" y="32" width="4" height="2" fill="#040406" /><rect x="59" y="35" width="1" height="1" fill="#f2fff0" /><rect x="62" y="35" width="1" height="1" fill="#f2fff0" /></g>
          )}
          {warnStage === 1 && s.shuttersOpen && (
            <g className="ent-eyes"><rect x="47" y="28" width="14" height="41" fill="#040406" /><rect x="49" y="24" width="10" height="4" fill="#040406" /><rect x="44" y="40" width="20" height="29" fill="#040406" /><rect x="50" y="29" width="3" height="1" fill="#f2fff0" /><rect x="55" y="29" width="3" height="1" fill="#f2fff0" /></g>
          )}
          {warnStage === 2 && s.shuttersOpen && (
            <svg x="14" y="14" width="72" height="88" viewBox="0 0 72 88"><EntityG /></svg>
          )}
          {showVisitor && v && (
            <g key={visitorKey} className="visitor-in" style={s.current?.leavingUntil ? { opacity: 0.35 } : undefined}>
              <svg x="18" y="7" width="64" height="64" viewBox="0 0 64 64"><PortraitG look={v.look} /></svg>
            </g>
          )}
          {breach && (
            <g className="visitor-in"><svg x="14" y="-7" width="72" height="88" viewBox="0 0 72 88"><EntityG /></svg></g>
          )}
          {s.sirenIdx > 0 && s.siren === 'off' && <Rects rs={SCRATCH} />}
          <Rects rs={HATCH} />
          <rect x="6" y="4" width="1" height="14" fill="rgba(200,255,220,.09)" /><rect x="8" y="6" width="1" height="8" fill="rgba(200,255,220,.07)" />
        </svg>

        {/* ===== ставни ===== */}
        <div className="absolute overflow-hidden" style={{ left: px(68), top: py(22), width: px(SH_W), height: py(SH_H) }}>
          <div className={`h-full w-full ${s.siren === 'siege' ? 'shutter-bang' : ''}`}>
            <svg
              viewBox={`0 0 ${SH_W} ${SH_H}`} preserveAspectRatio="none" shapeRendering="crispEdges" className="block h-full w-full" aria-hidden
              style={{ transform: s.shuttersOpen ? 'translateY(-102%)' : 'translateY(0)', transition: 'transform .7s steps(12)' }}
            >
              <Rects rs={SHUTTER} />
              {handprint && <Rects rs={HANDPRINT} />}
              {s.shuttersDamage > 0 && <g fill="none" stroke="#d7b58b" strokeWidth="1.5" strokeLinecap="square"><path d="M8 3 L13 9 L10 16 L18 22 L15 31" /><path d="M25 7 L21 13 L25 18" /><path d="M14 23 L9 28 L12 35" /></g>}
            </svg>
          </div>
        </div>

        {ritualCutscene && (
          <>
            <div className="pointer-events-none absolute inset-0 z-[38] bg-[#08030b]/65 ritual-room-dark" />
            <svg className="pointer-events-none absolute z-[42] overflow-visible" viewBox="0 0 100 78" style={{ left: px(70), top: py(22), width: px(100), height: py(78) }} aria-hidden>
              <defs><radialGradient id="ritualVoid"><stop offset="0" stopColor="#030207"/><stop offset=".58" stopColor="#17000e"/><stop offset="1" stopColor="#9b102d"/></radialGradient></defs>
              <ellipse cx="50" cy="39" rx="31" ry="33" fill="#09040d" stroke="#8e102a" strokeWidth="3" className="ritual-window-ring" />
              <ellipse cx="50" cy="39" rx="24" ry="29" fill="url(#ritualVoid)" stroke="#ef294d" strokeWidth="1.5" />
              <path d="M24 39 Q35 5 50 9 Q67 10 77 39 Q64 70 50 69 Q35 68 24 39Z" fill="none" stroke="#ff526d" strokeWidth="1" className="ritual-portal-light" />
              <g className="ritual-entity-emerge"><svg x="36" y="14" width="29" height="57" viewBox="0 0 72 88"><EntityG /></svg></g>
              <g className="ritual-entity-side ritual-entity-side-a"><svg x="18" y="25" width="22" height="48" viewBox="0 0 72 88"><EntityG /></svg></g>
              <g className="ritual-entity-side ritual-entity-side-b"><svg x="60" y="22" width="24" height="51" viewBox="0 0 72 88"><EntityG /></svg></g>
            </svg>
            <svg className="pointer-events-none absolute z-[43] overflow-visible ritual-pentagram" viewBox="0 0 64 38" style={{ left: px(82), top: py(99), width: px(58), height: py(36) }} aria-label="Пентаграмма начертана на столе">
              <ellipse cx="32" cy="19" rx="28" ry="16" fill="rgba(5,2,4,.45)" stroke="#d8c9a0" strokeWidth="1.5" />
              <path d="M32 3 L39 15 L53 15 L42 23 L46 35 L32 27 L18 35 L22 23 L11 15 L25 15 Z" fill="rgba(160,0,20,.24)" stroke="#ed203f" strokeWidth="2" strokeLinejoin="round" />
              <circle cx="32" cy="19" r="2" fill="#ffccd0" className="ritual-blood-drop" />
              <path d="M32 2 L32 0 M5 19 L2 19 M59 19 L62 19" stroke="#f0d7b1" strokeWidth="1" />
            </svg>
            <div className="pointer-events-none absolute bottom-[5%] left-1/2 z-[48] -translate-x-1/2 border-2 border-[#a5162e] bg-black/90 px-3 py-2 text-center font-display text-[8px] tracking-[.2em] text-[#ff647c] ritual-caption">НЕ ПРОИЗНОСИ ИХ ИМЁН</div>
          </>
        )}

        <Deco x={22} y={25} w={20} h={26}><Rects rs={POSTER} /></Deco>
        <WallClock elapsed={s.elapsed} total={s.shiftSeconds} frozen={s.timeFrozen} />

        {/* ===== ХОЛОДИЛЬНИК — постоянный предмет сцены ===== */}
        <Sprite
          x={12} y={58} w={36} h={60} onClick={fridgeClick} label="Холодильник"
          hover={s.heart === 'counter' ? '→ УБРАТЬ СЕРДЦЕ СЮДА' : s.fridgeOpen ? 'ЗАКРЫТЬ' : 'ХОЛОДИЛЬНИК −4°C'}
          tone={s.heart === 'counter' ? 'text-amber' : 'text-mint'}
          className={s.heart === 'counter' ? 'anim-blink' : ''}
        >
          <Rects rs={FRIDGE_SHELL} />
          {s.fridgeOpen ? (
            <>
              <Rects rs={FRIDGE_OPEN} />
              {s.heart === 'fridge' && (
                <>
                  <FridgeOrganG x={8} y={22} />
                </>
              )}
            </>
          ) : (
            <>
              <Rects rs={FRIDGE_CLOSED} />
              {s.heart === 'fridge' && <rect className="heart-px" x="22" y="40" width="3" height="3" fill="#ff2e45" />}
            </>
          )}
        </Sprite>

        {/* ===== предметы на прилавке ===== */}
        <Sprite x={24} y={119} w={30} h={16} onClick={() => { audio.bookFlip(); dispatch({ type: 'OPEN_BOOK' }); }} label="Книга провизора" hover="КНИГА ПРОВИЗОРА" tone="text-amber">
          <Rects rs={BOOK} />
        </Sprite>

        <Sprite x={104} y={123} w={30} h={13} onClick={() => { audio.newspaperRustle(); dispatch({ type: 'OPEN_NEWSPAPER' }); }} label="Газета Вечерний вестник" hover="ГАЗЕТА «ВЕЧЕРНИЙ ВЕСТНИК»" tone="text-bone">
          <Rects rs={NEWS} />
          {!s.newspaperRead && <g className="anim-blink"><rect x="26" y="-2" width="5" height="5" fill="#f0b428" /><rect x="28" y="-1" width="1" height="2" fill="#141008" /><rect x="28" y="2" width="1" height="1" fill="#141008" /></g>}
        </Sprite>

        {s.heart === 'counter' && (
          <Sprite
            x={58} y={104} w={36} h={32} onClick={fridgeClick} label="Сердце на прилавке" hover="ЖИВОЕ СЕРДЦЕ — УБРАТЬ В ХОЛОДИЛЬНИК" tone="text-blood"
          >
            <CounterHeartG />
          </Sprite>
        )}

        <Sprite
          x={145} y={137} w={27} h={21} onClick={() => { audio.paper(); onOpenInventory(); }}
          label="Рюкзак Даниила" hover="РЮКЗАК · ИНВЕНТАРЬ" tone="text-amber" z="z-35"
        >
          <path d="M8 3 Q8 0 13 0 L17 0 Q22 0 22 4 L24 7 L26 18 Q26 20 23 20 L4 20 Q1 20 2 17 L4 7 Z" fill="#292b26" stroke="#090b09" strokeWidth="1.5" />
          <path d="M8 4 Q8 2 13 2 L17 2 Q21 2 21 5 L20 8 L9 8 Z" fill="#44483c" stroke="#10120f" />
          <path d="M5 9 L22 9 L23 17 L4 17 Z" fill="#394234" stroke="#171b15" />
          <path d="M10 9 L10 16 M18 9 L18 16" stroke="#74745a" strokeWidth="1" />
          <path d="M9 12 L18 12 L18 16 L9 16 Z" fill="#252a20" stroke="#8c8060" />
          <path d="M12 12 L15 12 L15 14 L12 14 Z" fill="#b58a4c" />
          <path d="M6 4 Q3 8 4 14 M21 4 Q24 8 23 14" fill="none" stroke="#696b58" strokeWidth="1.5" />
          <path d="M12 1 L15 1" stroke="#b09b70" strokeWidth="1" />
        </Sprite>

        <Sprite
          x={178} y={113} w={30} h={20} label="Телефон" className={s.phone === 'ringing' ? 'phone-ringing' : ''}
          hover={s.phone === 'idle' ? 'ТЕЛЕФОН · РЕМОНТ СТАВНЕЙ' : undefined} tone="text-fog"
          onClick={() => {
            audio.click();
            if (s.phone === 'ringing') dispatch({ type: 'ANSWER_PHONE' });
            else if (s.phone === 'static') setHint('В трубке только треск… Вы кладёте её обратно.');
            else dispatch({ type: 'OPEN_REPAIR_PHONE' });
          }}
        >
          <Rects rs={PHONE} />
        </Sprite>
        <div className="paper-px absolute z-30 border-2 border-[#54452f] px-1 py-0.5 text-center text-[#352819] shadow-[2px_2px_0_rgba(0,0,0,.75)]" style={{ left: px(175), top: py(135), width: px(36) }}>
          <div className="font-display text-[6px] leading-tight tracking-tight">РЕМОНТ</div>
          <div className="font-display text-[9px] font-bold leading-tight tracking-wider">02-24-24</div>
        </div>
        <Sprite
          x={208} y={122} w={29} h={14} onClick={() => { audio.radioSwitch(); onOpenRadio(); }} label="Приёмник-кассетник" hover="ПРИЁМНИК: ВЫБОР МУЗЫКИ"
          tone="text-neon" className={musicOn ? '' : 'opacity-80'}
        >
          <Rects rs={RADIO_BODY} />
          {musicOn && <rect className="frame-a" x="26" y="4" width="1" height="1" fill={curTrack.color} />}
        </Sprite>
        {s.phone !== 'idle' && (
          <div
            className={`pointer-events-none absolute z-40 w-max -translate-x-1/2 border-2 border-black bg-abyss px-1.5 py-1 font-display text-[8px] leading-none ${s.phone === 'ringing' ? 'anim-blink text-blood' : 'text-fog'}`}
            style={{ left: px(193), top: py(104) }}
          >
            {s.phone === 'ringing' ? 'ЗВОНИТ! СНЯТЬ ТРУБКУ' : 'ШШШ… КХХ… ШШ…'}
          </div>
        )}
      </div>

      {/* кнопка ставней */}
      <button
        onClick={shutterClick}
        className={`pxbtn absolute left-1/2 z-[45] w-max -translate-x-1/2 px-2 py-1.5 font-display text-[8px] leading-none  ${
          s.siren === 'warning' && s.shuttersOpen ? 'anim-blink border-blood bg-[#3a0810] text-blood'
            : s.siren === 'siege' ? (s.revengeMode ? 'anim-blink border-blood bg-pine text-blood' : 'border-mint bg-pine text-mint')
            : breach ? 'border-blood/50 bg-abyss text-blood/70'
            : 'border-vein bg-pine text-fog hover:text-mint'
        }`}
        style={{ top: py(100) }}
      >
        {s.siren === 'warning' && s.shuttersOpen ? (s.revengeMode ? `ОНА ВЕРНУЛАСЬ! СТАВНИ! ${Math.ceil(s.warningLeft)}` : `ЗАКРЫТЬ СТАВНИ! ${Math.ceil(s.warningLeft)}`)
          : s.siren === 'siege' ? (s.revengeMode ? `ВОЙ И СТУК ${Math.ceil(s.siegeLeft)} С · ДЕРЖАТЬ` : `ДЕРЖАТЬСЯ ${Math.ceil(s.siegeLeft)} С · НЕ ОТКРЫВАТЬ`)
          : breach ? 'СТАВНИ БЕСПОЛЕЗНЫ'
          : s.shuttersDamage > 0 ? (s.shuttersOpen ? 'СТАВНИ ПОВРЕЖДЕНЫ · ЗАКРЫТЬ' : 'СТАВНИ ПОВРЕЖДЕНЫ · РЕМОНТ')
          : s.shuttersOpen ? 'ЗАКРЫТЬ СТАВНИ' : 'ОТКРЫТЬ СТАВНИ'}
      </button>

      {/* красная пульсация сирены */}
      {(s.siren === 'warning' || s.siren === 'siege') && <div className={`${s.siren === 'siege' ? 'siren-pulse-dim' : 'siren-pulse'} pointer-events-none absolute inset-0 z-40 bg-blood mix-blend-screen`} />}
      {breach && <div className="pointer-events-none absolute inset-0 z-40" style={{ background: 'radial-gradient(70% 70% at 50% 40%, transparent 30%, rgba(1,3,6,.8) 100%)' }} />}
      {glitch && (<>
        <div className="glitch-layer pointer-events-none absolute inset-0 z-40 bg-mint/5 mix-blend-screen" />
        <div className="glitch-layer pointer-events-none absolute inset-0 z-40 bg-blood/10 mix-blend-screen" style={{ animationDelay: '.2s', animationDirection: 'reverse' }} />
        <div className="tv-static pointer-events-none absolute inset-0 z-40 opacity-[.08]" />
      </>)}

      {hint && (
        <div className="anim-fadeUp absolute bottom-[4%] left-1/2 z-50 w-max max-w-[86%] -translate-x-1/2 border-2 border-black bg-abyss px-3 py-1.5 text-center text-[16px] text-bone">
          {hint}
        </div>
      )}

      {s.toast && (
        <div key={s.toast.id} className="anim-toast absolute left-1/2 top-[3%] z-50 w-max max-w-[92%] -translate-x-1/2 text-center">
          <div className={`border-2 bg-abyss px-3 py-2 pxshadow ${
            s.toast.tone === 'danger' ? 'border-blood text-blood' : s.toast.tone === 'good' ? 'border-mint text-mint'
              : s.toast.tone === 'bad' ? 'border-amber text-amber' : 'border-cold text-cold'
          }`}>
            <div className="font-display text-[8px] leading-[1.5] sm:text-[16px]">{s.toast.title}</div>
            {s.toast.sub && <div className="mt-1 text-[16px] leading-tight text-bone sm:text-[16px]">{s.toast.sub}</div>}
          </div>
        </div>
      )}

      <div className="vignette pointer-events-none absolute inset-0 z-[59]" />
      <div className="grain" />
    </div>
  );
}
