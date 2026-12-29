import { useEffect, useRef, useState } from 'react';
import { reducer, useGame } from './game/useGame';
import { audio } from './game/audio';
import { DIFFICULTIES, clockAt } from './game/data';
import { TRACKS } from './game/music';
import { Scene } from './components/Scene';
import { Panel } from './components/Panel';
import { DebugGallery, Ending, Intro, Menu, MistakeModal, PauseOverlay, ChapterEventModal } from './components/Screens';
import { ReferenceBookModal } from './components/ReferenceBookModal';
import { NewspaperModal } from './components/NewspaperModal';
import { RadioModal } from './components/RadioModal';
import { RepairPhoneModal } from './components/RepairPhoneModal';
import { PathologyBookModal } from './components/PathologyBookModal';
import { InventoryModal } from './components/InventoryModal';
import { AnatomicalHeartSvg } from './components/ItemSprites';
import { Rects, type R } from './components/Portrait';
import { StoryMode } from './components/StoryMode';

const ICONS: Record<string, R[]> = {
  note: [[3, 0, 4, 1, ''], [3, 1, 1, 5, ''], [6, 1, 1, 4, ''], [1, 5, 3, 2, ''], [4, 4, 3, 2, '']],
  sound: [[0, 3, 2, 2, ''], [2, 2, 1, 4, ''], [3, 1, 1, 6, ''], [5, 2, 1, 4, ''], [7, 1, 1, 6, '']],
  mute: [[0, 3, 2, 2, ''], [2, 2, 1, 4, ''], [3, 1, 1, 6, ''], [5, 2, 1, 1, ''], [7, 2, 1, 1, ''], [6, 3, 1, 2, ''], [5, 5, 1, 1, ''], [7, 5, 1, 1, '']],
  pause: [[1, 1, 2, 6, ''], [5, 1, 2, 6, '']],
  restart: [[1, 1, 5, 1, ''], [1, 1, 1, 6, ''], [1, 6, 6, 1, ''], [6, 4, 1, 3, ''], [5, 0, 1, 3, ''], [4, 1, 1, 1, '']],
};
function Icon({ name, className = 'h-4 w-4' }: { name: keyof typeof ICONS; className?: string }) {
  return (
    <svg viewBox="0 0 8 8" className={className} shapeRendering="crispEdges" aria-hidden>
      <Rects rs={ICONS[name].map(r => [r[0], r[1], r[2], r[3], 'currentColor'] as R)} />
    </svg>
  );
}

export default function App() {
  const { state: s, dispatch } = useGame();
  const [muted, setMuted] = useState(false);
  const [musicOn, setMusicOn] = useState(true);
  const [trackIdx, setTrackIdx] = useState(0);
  const [autoNext, setAutoNext] = useState(true);
  const [radioOpen, setRadioOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [storyMode, setStoryMode] = useState(false);
  const gallery = typeof window !== 'undefined' && window.location.hash.includes('gallery');

  useEffect(() => { audio.setMuted(muted); }, [muted]);
  useEffect(() => { audio.setMusicEnabled(musicOn); }, [musicOn]);
  useEffect(() => { audio.setAutoNextMusic(autoNext); }, [autoNext]);
  useEffect(() => {
    audio.setMusicTrackListener((idx) => setTrackIdx(idx));
    return () => audio.setMusicTrackListener(null);
  }, []);
  useEffect(() => () => audio.stopAll(), []);
  useEffect(() => { audio.setPaused(s.phase === 'shift' && s.paused); }, [s.paused, s.phase]);

  /* клавиши: Esc закрывает панели, Enter — разбор ошибки, P — пауза */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (s.phase !== 'shift') return;
      if (s.mistakeReveal) {
        if (e.key === 'Enter' || e.key === 'Escape') dispatch({ type: 'DISMISS_MISTAKE' });
        return;
      }
      if (e.key === 'Escape') {
        if (radioOpen) setRadioOpen(false);
        else if (inventoryOpen) setInventoryOpen(false);
        else if (s.bookOpen) dispatch({ type: 'CLOSE_BOOK' });
        else if (s.newspaperOpen) dispatch({ type: 'CLOSE_NEWSPAPER' });
        else if (s.pathologyBookOpen) dispatch({ type: 'CLOSE_PATHOLOGY_BOOK' });
      } else if (e.key === 'p' || e.key === 'P' || e.key === 'з' || e.key === 'З') {
        setRadioOpen(false);
        dispatch({ type: 'SET_PAUSE', value: !s.paused });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [s.phase, s.bookOpen, s.newspaperOpen, s.pathologyBookOpen, s.mistakeReveal, s.paused, radioOpen, inventoryOpen, dispatch]);

  /* отладочный хук для автотестов: активен только с #debug в адресе */
  const stateRef = useRef(s);
  stateRef.current = s;
  useEffect(() => {
    if (window.location.hash.includes('debug')) {
      (window as unknown as { __game: unknown }).__game = { dispatch, reducer, state: () => stateRef.current };
    }
  }, [dispatch]);

  /* эмбиент, музыка и финальные аккорды */
  useEffect(() => {
    if (s.phase === 'shift') { audio.ensure(); audio.startAmbience(); audio.startMusic(); }
    else if (s.phase === 'ending') {
      audio.stopAll(false);
      if (s.ending === 'potato') audio.stingHero();
      else if (s.ending === 'dawn') audio.stingGood();
      else audio.stingBad();
    } else audio.stopAll(true);
  }, [s.phase, s.ending]);

  useEffect(() => {
    const tense = s.revengeLeft > 0 || s.revengeMode;
    audio.setMusicMood(s.siren === 'breach' ? 'breach' : s.siren === 'warning' || s.siren === 'siege' || tense ? 'tense' : 'normal');
  }, [s.siren, s.revengeLeft > 0, s.revengeMode]); // eslint-disable-line react-hooks/exhaustive-deps

  const live = s.phase === 'shift' && !s.paused;
  useEffect(() => {
    if (s.phase === 'shift' && (s.siren === 'warning' || s.siren === 'siege') && !s.revengeMode) {
      audio.startSiren(!s.shuttersOpen);
    } else audio.stopSiren();
  }, [s.siren, s.shuttersOpen, s.phase, s.revengeMode]);

  /* осада: стук и вой (в два раза яростнее, когда сущность обманута картошкой) */
  useEffect(() => {
    if (live && s.siren === 'siege') {
      audio.startSiege(s.revengeMode);
      return () => audio.stopSiege();
    }
  }, [s.siren, live, s.revengeMode]);

  /* особые звуки ветки картошки: хруст ужина и визг возвращения */
  const prevTricked = useRef(false);
  useEffect(() => {
    if (s.entityTricked && !prevTricked.current) audio.potatoCrunch();
    prevTricked.current = s.entityTricked;
  }, [s.entityTricked]);

  const prevRev = useRef(false);
  useEffect(() => {
    if (s.revengeMode && !prevRev.current) audio.revengeShriek();
    prevRev.current = s.revengeMode;
  }, [s.revengeMode]);

  /* телефон */
  useEffect(() => {
    if (live && s.phone === 'ringing') {
      audio.startPhoneRing();
      return () => audio.stopPhoneRing();
    }
  }, [s.phone, live]);
  useEffect(() => { if (s.phone === 'static') audio.staticBurst(5); }, [s.phone]);
  useEffect(() => {
    if (live && s.siren === 'breach') {
      audio.startHeartbeat(); audio.startDrone();
      return () => { audio.stopHeartbeat(); audio.stopDrone(); };
    }
  }, [s.siren, live]);

  const arrivedKey = s.current ? `${s.current.id}-${s.current.arrivedAt}` : null;
  useEffect(() => {
    if (arrivedKey && s.phase === 'shift') audio.bell();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrivedKey]);
  useEffect(() => {
    if (!s.karmaFlash) return;
    if (s.karmaFlash.delta > 0) audio.chimeGood(); else audio.chimeBad();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.karmaFlash?.id]);
  useEffect(() => {
    if (s.mistakeReveal) audio.redPen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.mistakeReveal?.id]);

  if (storyMode) return <StoryMode onBack={() => setStoryMode(false)} />;
  if (gallery) return <DebugGallery />;
  if (s.phase === 'menu') return <Menu dispatch={dispatch} onStory={() => setStoryMode(true)} />;
  if (s.phase === 'intro') return <Intro state={s} dispatch={dispatch} />;
  if (s.phase === 'ending') return <Ending state={s} dispatch={dispatch} />;

  const d = DIFFICULTIES[s.difficulty];
  const curTrack = TRACKS[trackIdx] || TRACKS[0];
  const sirenChip =
    s.siren === 'breach' ? { label: 'ОНО ВНУТРИ', cls: 'anim-blink border-blood text-blood' }
    : s.revengeMode && s.siren === 'siege' ? { label: `ОНА БЬЕТ ${Math.ceil(s.siegeLeft)}С`, cls: 'anim-blink border-blood text-blood' }
    : s.revengeMode && s.siren === 'warning' ? { label: 'ЗАКРЫВАЙ СТАВНИ', cls: 'anim-blink border-blood text-blood' }
    : s.revengeLeft > 0 ? { label: 'КАРТОШКА СХВАЧЕНА', cls: 'border-amber text-amber' }
    : s.siren === 'warning' ? { label: 'ТРЕВОГА!', cls: 'anim-blink border-blood text-blood' }
    : s.siren === 'siege' ? { label: `ОСАДА ${Math.ceil(s.siegeLeft)}С`, cls: 'border-amber text-amber' }
    : s.potatoSurvived ? { label: 'ТИШИНА НАВСЕГДА', cls: 'border-mint text-mint' }
    : { label: 'ТИХО', cls: 'border-vein text-mintdim' };

  const heartBlink = s.heart === 'counter' ? 'anim-blink' : '';
  const danger = s.karma <= s.karmaFloor / 2;
  const hudBtn = 'pxbtn flex h-8 w-8 items-center justify-center';

  const openRadio = () => { audio.radioSwitch(); setRadioOpen(true); };
  const selectTrack = (idx: number) => {
    audio.ensure();
    audio.setMusicTrack(idx);
    setTrackIdx(idx);
    if (!musicOn) setMusicOn(true);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-abyss lg:h-dvh lg:overflow-hidden">
      <header className="relative z-20 flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b-2 border-vein bg-pine px-3 py-2">
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 7 7" className="h-6 w-6 text-mint" shapeRendering="crispEdges" aria-hidden>
            <rect x="2" y="0" width="3" height="7" fill="currentColor" /><rect x="0" y="2" width="7" height="3" fill="currentColor" />
          </svg>
          <div>
            <div className="font-display text-[8px] leading-[1.5] text-bone">АПТЕКА №24</div>
            <div className="font-display text-[8px] leading-[1.5] text-mintdim">{s.campaign ? `ГЛАВА ${s.chapter}/3 · ${s.chapter === 1 ? 'НОЧНАЯ СМЕНА' : s.chapter === 2 ? 'БОЛЬНИЦА №13' : 'ПОСЛЕДНЯЯ ДВЕРЬ'}` : s.endlessMode ? 'РЕЖИМ БЕЗ ОГРАНИЧЕНИЯ ВРЕМЕНИ' : d.label.toUpperCase()}</div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className={`font-display text-[16px] leading-none sm:text-[24px] ${s.timeFrozen ? 'text-blood led-red' : 'text-mint led-glow'}`}>
            {s.endlessMode ? 'БЕСКОНЕЧНАЯ СМЕНА' : clockAt(s.elapsed, s.shiftSeconds)}
          </div>
          <div className="hidden w-28 sm:block">
            <div className="h-2 border-2 border-black bg-moss">
              <div className="h-full bg-mintdim" style={{ width: `${(s.elapsed / s.shiftSeconds) * 100}%` }} />
            </div>
            <div className="mt-1 flex justify-between font-display text-[8px] leading-none text-fog"><span>22:00</span><span>06:00</span></div>
          </div>
        </div>

        <div className={`border-2 px-2 py-1.5 font-display text-[8px] leading-none ${sirenChip.cls}`}>{sirenChip.label}</div>

        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => { audio.bookFlip(); dispatch({ type: 'OPEN_BOOK' }); }} className="pxbtn hidden h-8 items-center border-amber bg-[#2a2008] px-2 font-display text-[8px] leading-none text-amber sm:flex" title="Книга провизора">
            КНИГА
          </button>
          <div className={`flex h-8 items-center gap-1.5 border-2 bg-abyss px-2 ${heartBlink ? 'border-amber' : 'border-vein'}`} title={s.heart === 'fridge' ? 'Сердце Х-01 лежит в холодильнике (−4°C)' : s.heart === 'counter' ? 'Живое сердце на прилавке — уберите в холодильник!' : 'Статус спецгруза Х-01'}>
            <div className={`flex items-center justify-center ${heartBlink}`}><AnatomicalHeartSvg className="h-6 w-5" /></div>
            <span className="font-display text-[8px] leading-none text-fog">Х-01</span>
          </div>
          <div className={`relative flex h-8 items-center gap-2 border-2 bg-abyss px-2 ${danger ? 'border-blood' : 'border-vein'}`} title={`Смена оборвётся, если карма упадёт до ${s.karmaFloor}`}>
            <div>
              <div className="font-display text-[8px] leading-none text-fog">КАРМА</div>
              <div className={`mt-1 font-display text-[8px] leading-none ${danger ? 'anim-blink text-blood' : 'text-blood/70'}`}>ПРЕДЕЛ {s.karmaFloor}</div>
            </div>
            <span className={`font-display text-[16px] leading-none ${s.karma >= 0 ? 'text-mint' : 'text-blood'}`}>{s.karma}</span>
            {s.karmaFlash && (
              <span key={s.karmaFlash.id} className={`anim-karma absolute -top-1 right-0 font-display text-[16px] ${s.karmaFlash.delta > 0 ? 'text-mint' : 'text-blood'}`}>
                {s.karmaFlash.delta > 0 ? `+${s.karmaFlash.delta}` : s.karmaFlash.delta}
              </span>
            )}
          </div>
          <button onClick={() => { if (radioOpen) setRadioOpen(false); else openRadio(); }} className={`${hudBtn} ${musicOn && !muted ? 'border-mint bg-[#12240f] text-mint' : 'border-vein bg-moss text-fog/60'}`} title={`Приёмник: выбрать музыку (сейчас ${musicOn ? curTrack.title : 'выключено'})`}>
            <Icon name="note" />
          </button>
          <button onClick={() => { audio.ensure(); setMuted(m => !m); }} className={`${hudBtn} ${muted ? 'border-blood bg-[#2a080e] text-blood' : 'border-mint bg-[#12240f] text-mint'}`} title={muted ? 'Включить звук' : 'Выключить звук'}>
            <Icon name={muted ? 'mute' : 'sound'} />
          </button>
          <button onClick={() => dispatch({ type: 'SET_PAUSE', value: true })} className={`${hudBtn} border-vein bg-moss text-bone`} title="Пауза (P)">
            <Icon name="pause" />
          </button>
          <button onClick={() => { audio.click(); dispatch({ type: 'RESTART' }); }} className={`${hudBtn} border-vein bg-moss text-fog`} title="Начать смену заново">
            <Icon name="restart" />
          </button>
        </div>
      </header>

      <main className="grid min-h-0 flex-1 gap-4 p-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(360px,1fr)]">
        <div className="flex min-h-0 items-start justify-center lg:items-center">
          <div className="w-full" style={{ maxWidth: 'min(100%, calc((100dvh - 120px) * 1.5))' }}>
            <Scene
              state={s} dispatch={dispatch} musicOn={musicOn && !muted}
              onToggleMusic={() => { audio.ensure(); setMusicOn(m => !m); }}
              onOpenRadio={() => setRadioOpen(true)} onOpenInventory={() => setInventoryOpen(true)} trackIdx={trackIdx}
            />
          </div>
        </div>
        <div className="min-h-0 lg:h-auto">
          <Panel
            state={s} dispatch={dispatch} onOpenRadio={openRadio}
            trackTitle={curTrack.title} musicOn={musicOn && !muted}
          />
        </div>
      </main>

      <footer className="hidden shrink-0 items-center justify-between border-t-2 border-vein bg-pine px-3 py-1.5 font-display text-[8px] leading-none text-fog/70 lg:flex">
        <span>РОСЧЕРК · КРУГЛАЯ ПЕЧАТЬ ВРАЧА · ТРЕУГОЛЬНАЯ «ДЛЯ РЕЦЕПТОВ» · СИРЕНА → СТАВНИ → 30 СЕКУНД</span>
        <span>{muted ? 'ЗВУК ВЫКЛЮЧЕН' : musicOn ? `ПРИЁМНИК: ${curTrack.title.toUpperCase()}` : 'ПРИЁМНИК ВЫКЛЮЧЕН'} · P — ПАУЗА</span>
      </footer>

      <ReferenceBookModal state={s} dispatch={dispatch} />
      <NewspaperModal state={s} dispatch={dispatch} />
      <RepairPhoneModal state={s} dispatch={dispatch} />
      <PathologyBookModal open={s.pathologyBookOpen} onClose={() => dispatch({ type: 'CLOSE_PATHOLOGY_BOOK' })} />
      <InventoryModal open={inventoryOpen && s.phase === 'shift'} state={s} onClose={() => setInventoryOpen(false)} onReadBook={() => { setInventoryOpen(false); audio.bookFlip(); dispatch({ type: 'OPEN_PATHOLOGY_BOOK' }); }} onStartRitual={() => { setInventoryOpen(false); dispatch({ type: 'START_RITUAL' }); }} />
      <MistakeModal state={s} dispatch={dispatch} />
      <ChapterEventModal state={s} dispatch={dispatch} />
      <PauseOverlay state={s} dispatch={dispatch} />
      <RadioModal
        open={radioOpen && s.phase === 'shift'}
        trackIdx={trackIdx} musicOn={musicOn && !muted} autoNext={autoNext}
        onClose={() => setRadioOpen(false)}
        onSelect={selectTrack}
        onPrev={() => { const i = (trackIdx - 1 + TRACKS.length) % TRACKS.length; audio.setMusicTrack(i); setTrackIdx(i); if (!musicOn) setMusicOn(true); }}
        onNext={() => { const i = (trackIdx + 1) % TRACKS.length; audio.setMusicTrack(i); setTrackIdx(i); if (!musicOn) setMusicOn(true); }}
        onToggleMusic={() => { audio.ensure(); setMusicOn(m => !m); }}
        onToggleAutoNext={() => setAutoNext(a => !a)}
      />
    </div>
  );
}
