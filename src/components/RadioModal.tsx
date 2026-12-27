import { TRACKS } from '../game/music';
import { audio } from '../game/audio';

interface Props {
  open: boolean;
  trackIdx: number;
  musicOn: boolean;
  autoNext: boolean;
  onClose: () => void;
  onSelect: (idx: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleMusic: () => void;
  onToggleAutoNext: () => void;
}

export function RadioModal({
  open, trackIdx, musicOn, autoNext, onClose, onSelect, onPrev, onNext, onToggleMusic, onToggleAutoNext,
}: Props) {
  if (!open) return null;
  const current = TRACKS[trackIdx] || TRACKS[0];

  return (
    <div className="fixed inset-0 z-[93] flex flex-col items-center overflow-y-auto bg-[#040605]/88 p-2 sm:p-4" onClick={onClose}>
      <div className="pxframe my-auto w-full max-w-3xl bg-pine p-3 sm:p-4" onClick={e => e.stopPropagation()}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-vein pb-2.5">
          <div>
            <div className="font-display text-[11px] leading-[1.6] text-neon">ПРИЁМНИК «ВЕГА» · АПТЕКА №24</div>
            <div className="mt-0.5 text-[16px] text-fog">Магнитофон с кассетами на полке аптеки. Ночные записи медленного ритма.</div>
          </div>
          <button onClick={() => { audio.radioSwitch(); onClose(); }} className="pxbtn border-vein bg-moss px-3 py-2 font-display text-[8px] leading-none text-bone">
            ЗАКРЫТЬ [ESC]
          </button>
        </div>

        {/* Светящаяся шкала и табло кассетника */}
        <div className="mt-3 border-2 border-black bg-[#121712] p-2.5">
          <div className="flex items-center justify-between font-display text-[7px] leading-none text-mintdim">
            <span>UKV FM</span><span>66 BPM … 80 BPM</span><span>ТИХИЙ НОЧНОЙ ПРИЁМ</span>
          </div>
          <div className="relative mt-2 h-4 border-2 border-mintdim bg-[#0c190c]">
            <div className="absolute inset-y-0 flex w-full justify-between px-2">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => (
                <span key={i} className={`w-[2px] ${i % 2 ? 'h-1.5 bg-mintdim' : 'h-full bg-mint/60'}`} />
              ))}
            </div>
            <div
              className="absolute top-0 h-full w-1.5 bg-blood"
              style={{ left: `${6 + (trackIdx / Math.max(1, TRACKS.length - 1)) * 88}%`, transition: 'left .25s steps(5)' }}
            />
          </div>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className={`font-display text-[8px] leading-[1.6] ${musicOn ? 'text-mint led-glow' : 'text-fog/60'}`}>
                {musicOn ? 'СЕЙЧАС ИГРАЕТ' : 'МАГНИТОФОН ОСТАНОВЛЕН'}
              </div>
              <div className="text-[22px] leading-[1.1]" style={{ color: current.color }}>{current.title}</div>
              <div className="text-[16px] leading-tight text-bone/75">{current.artist} · {current.style}</div>
            </div>
            <div className={`flex items-center gap-1 border-2 px-2 py-1 font-display text-[7px] leading-none ${musicOn ? 'border-mint text-mint' : 'border-vein text-fog'}`}>
              <span className={`h-2 w-2 ${musicOn ? 'anim-blink bg-blood' : 'bg-vein'}`} /> {musicOn ? 'REC/PLAY' : 'STOP'}
            </div>
          </div>
        </div>

        {/* Дорожки кассеты */}
        <div className="mt-3 space-y-2">
          {TRACKS.map((t, i) => {
            const active = i === trackIdx;
            return (
              <button
                key={t.id}
                onClick={() => onSelect(i)}
                className={`pxbtn flex w-full items-start gap-3 border-2 px-3 py-2 text-left ${
                  active ? 'border-mint bg-[#132817]' : 'border-vein bg-moss/60 hover:border-mintdim'
                }`}
              >
                {/* Пиксельная мини-кассета */}
                <svg viewBox="0 0 24 14" className="mt-0.5 h-7 w-12 shrink-0" shapeRendering="crispEdges" aria-hidden>
                  <rect x="0" y="0" width="24" height="14" fill={active ? t.color : '#6d786b'} />
                  <rect x="1" y="1" width="22" height="12" fill="#181a1b" />
                  <rect x="2" y="2" width="20" height="4" fill={active ? t.color : '#a9b0a2'} opacity={active ? '.28' : '.25'} />
                  <rect x="4" y="5" width="4" height="4" fill={active ? t.color : '#8a948a'} />
                  <rect x="5" y="6" width="2" height="2" fill="#101010" />
                  <rect x="16" y="5" width="4" height="4" fill={active ? t.color : '#8a948a'} />
                  <rect x="17" y="6" width="2" height="2" fill="#101010" />
                  <rect x="9" y="6" width="6" height="2" fill="#d8d4c0" />
                  <rect x="5" y="11" width="14" height="2" fill={active ? t.color : '#555'} />
                </svg>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-display text-[8px] leading-none" style={{ color: t.color }}>A{i + 1}</span>
                    <span className="text-[21px] leading-none text-bone">{t.title}</span>
                    {active && musicOn && <span className="anim-blink font-display text-[8px] leading-none text-mint">ИГРАЕТ</span>}
                  </div>
                  <div className="mt-1 text-[15px] leading-tight text-mintdim">{t.style} · {t.bpm} BPM</div>
                  <div className="mt-0.5 text-[15px] leading-tight text-fog">{t.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Кнопки транспорта кассетника */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button onClick={() => { audio.radioSwitch(); onPrev(); }} className="pxbtn border-vein bg-moss px-2 py-2.5 font-display text-[8px] leading-none text-bone">
            &lt; ПРЕД.
          </button>
          <button onClick={() => { audio.radioSwitch(); onToggleMusic(); }} className={`pxbtn px-2 py-2.5 font-display text-[8px] leading-none ${musicOn ? 'border-amber bg-[#2a2008] text-amber' : 'border-mint bg-[#12240f] text-mint'}`}>
            {musicOn ? 'СТОП' : 'ИГРАТЬ'}
          </button>
          <button onClick={() => { audio.radioSwitch(); onNext(); }} className="pxbtn border-vein bg-moss px-2 py-2.5 font-display text-[8px] leading-none text-bone">
            СЛЕД. &gt;
          </button>
          <button onClick={() => { audio.radioSwitch(); onToggleAutoNext(); }} className={`pxbtn px-2 py-2 text-[15px] leading-none ${autoNext ? 'border-mintdim bg-moss text-mint' : 'border-vein bg-moss text-fog'}`}>
            АВТОСМЕНА: {autoNext ? 'ВКЛ' : 'ВЫКЛ'}
          </button>
        </div>
        <div className="mt-2 text-center text-[14px] leading-tight text-fog/70">
          Во время сирены кассетник глохнет — тогда воют ставни.
        </div>
      </div>
    </div>
  );
}
