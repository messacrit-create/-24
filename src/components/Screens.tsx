import { useMemo, useState, type Dispatch, type ReactNode } from 'react';
import { DIFFICULTIES, DIFFICULTY_ORDER, INTRO_PAGES, LARISA_RULES, clockAt, fmtReal, mulberry32, rankFor } from '../game/data';
import { DOCTOR_LIST } from '../game/prescriptions';
import { genVisitorBase } from '../game/visitors';
import { audio } from '../game/audio';
import { readSave, type Action, type GameState } from '../game/useGame';
import { RITUAL_ENDING_ARTICLE } from '../game/newspaper';
import { EntitySvg, PortraitSvg } from './Portrait';
import { DoctorStamp, PixelSig, Prescription, RxStamp } from './Prescription';
import { AnatomicalHeartSvg, CounterHeartG, PotatoFoilSvg } from './ItemSprites';

function PxCross({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 7 7" className={className} shapeRendering="crispEdges" aria-hidden>
      <rect x="2" y="0" width="3" height="7" fill="currentColor" /><rect x="0" y="2" width="7" height="3" fill="currentColor" />
    </svg>
  );
}

function Backdrop({ tint, children }: { tint: string; children?: ReactNode }) {
  return (
    <>
      <img src="images/street-px.png" alt="" className="pixelated absolute inset-0 h-full w-full object-cover" draggable={false} />
      <div className="absolute inset-0" style={{ background: tint }} />
      {children}
      <div className="crt pointer-events-none absolute inset-0" />
      <div className="grain" />
    </>
  );
}

/* ============================ МЕНЮ: ВЫБОР СЛОЖНОСТИ ============================ */
export function Menu({ dispatch, onStory }: { dispatch: Dispatch<Action>; onStory?: () => void }) {
  const [save] = useState(() => readSave());
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [records] = useState(() => {
    try { const rows = JSON.parse(localStorage.getItem('apteka24-leaderboard-v1') || '[]'); return Array.isArray(rows) ? rows.sort((a, b) => b.score - a.score).slice(0, 10) : []; }
    catch { return []; }
  });
  return (
    <div className="relative min-h-dvh overflow-hidden bg-abyss">
      <Backdrop tint="linear-gradient(90deg, rgba(5,6,8,.94) 0%, rgba(5,6,8,.8) 45%, rgba(5,6,8,.25) 100%)" />
      <div className="relative z-10 flex min-h-dvh flex-col justify-center gap-5 px-4 py-8 sm:px-10 lg:max-w-[820px]">
        <div className="flex items-center gap-4">
          <PxCross className="neon-flicker h-14 w-14 shrink-0 text-mint drop-shadow-[0_0_14px_rgba(141,240,106,.7)]" />
          <div>
            <h1 className="font-display text-[24px] leading-[1.35] text-bone title-glow sm:text-[32px]">НОЧНАЯ<br />АПТЕКА №24</h1>
            <div className="mt-2 font-display text-[8px] leading-[1.8] text-mintdim ">ПЕРВАЯ НОЧНАЯ СМЕНА · 22:00 — 06:00</div>
          </div>
        </div>

        <div>
          <div className="font-display text-[8px] leading-[1.6] text-amber">ВЫБЕРИТЕ СЛОЖНОСТЬ — ДЛИНУ СМЕНЫ</div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {DIFFICULTY_ORDER.map(id => {
              const d = DIFFICULTIES[id];
              return (
                <button
                  key={id}
                  onClick={() => { audio.ensure(); audio.startMusic(); audio.click(); dispatch({ type: 'SELECT_DIFFICULTY', id }); }}
                  className="pxbtn group border-vein bg-pine/95 p-3 text-left hover:border-mint"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-display text-[16px] leading-[1.3] text-mint">{d.short}</div>
                      <div className="mt-1 text-[16px] leading-none text-amber">{d.label}</div>
                    </div>
                    <span className="shrink-0 border-2 border-vein px-1 py-1 font-display text-[8px] leading-none text-fog group-hover:border-mint">{d.nick}</span>
                  </div>
                  <div className="mt-1 text-[16px] leading-snug text-bone/85">{d.blurb}</div>
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-display text-[8px] leading-[1.6] text-fog">
                    <span>ПОСЕТИТЕЛЕЙ: {d.customers}</span><span>СИРЕН: {d.sirens}</span>
                    <span className="text-blood">ПРЕДЕЛ КАРМЫ: {d.karmaFloor}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button onClick={() => { audio.click(); onStory?.(); }} className="pxbtn border-[#b8df91] bg-[#1b3020] p-3 text-left text-bone hover:border-amber sm:col-span-2">
            <div className="font-display text-[10px] leading-relaxed text-[#c7e59c]">НОВЫЙ РЕЖИМ · ЮБИЛЕЙНЫЙ</div>
            <div className="mt-1 text-sm leading-relaxed text-fog">Пять районов Юбилейного, здания и интерьеры, жители с распорядком, 12 заданий расследования Ларисы и три варианта финала.</div>
          </button>
          <button onClick={() => { audio.ensure(); audio.startMusic(); audio.click(); dispatch({ type: 'START_CAMPAIGN' }); }} className="pxbtn border-mint bg-[#12240f] p-3 text-left text-bone hover:border-amber">
            <div className="font-display text-[10px] leading-relaxed text-mint">НОВАЯ ИСТОРИЯ · 3 ГЛАВЫ</div>
            <div className="mt-1 text-sm leading-relaxed text-fog">Полное расследование: аптека №24, больница №13 и последняя дверь.</div>
          </button>
          <button onClick={() => { audio.ensure(); audio.startMusic(); audio.click(); dispatch({ type: 'START_ENDLESS' }); }} className="pxbtn border-blood bg-[#260b10] p-3 text-left text-bone hover:border-amber">
            <div className="font-display text-[10px] leading-relaxed text-blood">БЕСКОНЕЧНАЯ СМЕНА</div>
            <div className="mt-1 text-sm leading-relaxed text-fog">Без рассвета. Игра продолжается, пока карма не упадёт до −150.</div>
          </button>
          <button onClick={() => setLeaderboardOpen(true)} className="pxbtn border-amber bg-[#2a2008] p-3 text-left text-amber">
            <div className="font-display text-[10px] leading-relaxed">ТАБЛИЦА РЕКОРДОВ</div>
            <div className="mt-1 text-sm text-fog">Лучшие ночные провизоры</div>
          </button>
        </div>

        {leaderboardOpen && (
          <div className="pxframe border-2 border-amber bg-abyss/95 p-3">
            <div className="flex items-center justify-between gap-2"><div className="font-display text-[10px] text-amber">ЗАЛ СЛАВЫ · БЕСКОНЕЧНАЯ СМЕНА</div><button onClick={() => setLeaderboardOpen(false)} className="pxbtn border-vein bg-moss px-2 py-1 text-xs">ЗАКРЫТЬ</button></div>
            {records.length === 0 ? <p className="mt-3 text-sm text-fog">Рекордов пока нет. Продержитесь как можно дольше.</p> : (
              <div className="mt-3 space-y-1">{records.map((r: { nickname: string; served: number; reflections: number; score: number }, i: number) => (
                <div key={`${r.nickname}-${i}`} className="grid grid-cols-[28px_1fr_auto] gap-2 border-b border-vein py-1.5 text-sm"><span className="text-amber">{i + 1}.</span><b className="tracking-widest text-mint">{r.nickname}</b><span className="text-right text-bone">{r.score} · {r.served} апт. / {r.reflections} отраж.</span></div>
              ))}</div>
            )}
          </div>
        )}

        {save && (
          <button
            onClick={() => { audio.ensure(); audio.startMusic(); audio.click(); dispatch({ type: 'LOAD', state: save }); }}
            className="pxbtn border-amber bg-[#2a2008] px-3 py-2.5 text-left text-amber"
          >
            <div className="font-display text-[8px] leading-[1.6]">ПРОДОЛЖИТЬ СМЕНУ</div>
            <div className="text-[16px] text-bone/80">
              {save.endlessMode ? 'БЕСКОНЕЧНАЯ СМЕНА' : DIFFICULTIES[save.difficulty].label} · на часах {clockAt(save.elapsed, save.shiftSeconds)} · карма {save.karma}
            </div>
          </button>
        )}

        <div className="border-2 border-vein bg-abyss/85 px-3 py-2 text-[16px] leading-snug text-fog">
          <span className="text-mint">+5</span> кармы за верное решение по рецепту · <span className="text-blood">−10</span> за препарат, выданный по подделке ·
          сирена воет без расписания · посетители и рецепты каждый раз новые.
        </div>
        <div className="font-display text-[8px] leading-[1.8] text-fog/70">ПРИЁМНИК НА ПРИЛАВКЕ: 5 МРАЧНЫХ КОМПОЗИЦИЙ · НАУШНИКИ РЕКОМЕНДУЮТСЯ</div>
      </div>
    </div>
  );
}

/* ============================ ВСТУПЛЕНИЕ ============================ */
export function Intro({ state: s, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  const page = INTRO_PAGES[s.introPage];
  const last = s.introPage === INTRO_PAGES.length - 1;
  const d = DIFFICULTIES[s.difficulty];
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-abyss px-3 py-8">
      <Backdrop tint="rgba(5,6,8,.86)" />
      <div className="relative z-10 mb-4 flex items-center gap-3">
        <PxCross className="neon-flicker h-8 w-8 text-mint" />
        <div>
          <div className="font-display text-[16px] leading-[1.5] text-bone title-glow sm:text-[16px]">НОЧНАЯ АПТЕКА №24</div>
          <div className="font-display text-[8px] leading-[1.8] text-mintdim">СЛОЖНОСТЬ: {d.label.toUpperCase()}</div>
        </div>
      </div>

      <div key={s.introPage} className="pxframe relative z-10 w-full max-w-xl bg-pine p-4 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="font-display text-[8px] leading-[1.6] text-amber">{s.campaign && <span>ГЛАВА {s.chapter} · </span>}{page.title}</div>
          <div className="flex gap-1.5">
            {INTRO_PAGES.map((_, i) => <span key={i} className={`h-2 w-4 ${i <= s.introPage ? 'bg-mint' : 'bg-vein'}`} />)}
          </div>
        </div>
        <div className="mt-3 space-y-3">
          {page.text.map((p, i) => (
            <p key={i} className="anim-fadeUp text-[16px] leading-snug text-bone" style={{ animationDelay: `${i * 0.3}s` }}>{p}</p>
          ))}
          {s.introPage === 1 && (
            <div className="anim-fadeUp paper-px border-2 border-[#6e6346] p-3 text-ink pxshadow" style={{ animationDelay: '.35s' }}>
              <div className="text-[16px] font-bold leading-snug text-[#3d3115]">Даниилу. Если читаешь — я больше не выйду.</div>
              <ul className="mt-2 space-y-1.5">
                {LARISA_RULES.map((r, i) => (
                  <li key={i} className="flex gap-2 text-[16px] leading-tight text-[#3a2f1a]"><span className="font-bold text-[#a8303c]">{i + 1}.</span>{r}</li>
                ))}
              </ul>
              <div className="mt-2 text-right text-[16px] font-bold text-[#3d3115]">— Лариса. Прости.</div>
            </div>
          )}
        </div>
        <div className="mt-5 flex items-center justify-between gap-3">
          <button onClick={() => { audio.click(); dispatch({ type: 'MENU' }); }} className="pxbtn border-vein bg-moss px-3 py-2 font-display text-[8px] leading-none text-fog">&lt; СЛОЖНОСТЬ</button>
          <button
            onClick={() => { audio.ensure(); audio.startMusic(); audio.click(); dispatch({ type: last ? 'START_SHIFT' : 'INTRO_NEXT' }); }}
            className={`pxbtn px-4 py-2.5 font-display text-[8px] leading-none ${last ? 'border-mint bg-[#12240f] text-mint' : 'border-vein bg-moss text-bone'}`}
          >
            {last ? 'НАЧАТЬ СМЕНУ' : 'ДАЛЬШЕ >'}
          </button>
        </div>
        {!last && (
          <button
            onClick={() => { audio.ensure(); audio.startMusic(); audio.click(); dispatch({ type: 'START_SHIFT' }); }}
            className="mt-3 w-full text-center font-display text-[8px] leading-[1.8] text-fog/70 hover:text-mint"
          >
            ПРОПУСТИТЬ ВСТУПЛЕНИЕ &gt;&gt;
          </button>
        )}
      </div>
    </div>
  );
}

/* ============================ СЮЖЕТНЫЕ СЦЕНЫ КАМПАНИИ ============================ */
export function ChapterEventModal({ state: s, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  const id = s.chapterEvent;
  if (!id || s.phase !== 'shift') return null;
  const scenes: Record<string, { chapter: string; title: string; text: string[]; note: string }> = {
    gromov: { chapter: 'ГЛАВА II · БОЛЬНИЦА №13', title: 'АРХИВ ДОКТОРА ГРОМОВА', text: ['В архиве пахнет мокрой бумагой и хлоркой. На папке с номером Х-01 стоит подпись хирурга Громова. В журнале указано: контейнер доставляли не в операционную, а в старое подвальное отделение.', 'На полях красным карандашом: «Не вскрывать до сирены. Сердце должно оставаться холодным, пока дверь не ответит».'], note: 'Даниил фотографирует запись и добавляет её в досье.' },
    zoe: { chapter: 'ГЛАВА II · БОЛЬНИЦА №13', title: 'ЗВОНОК МЕДСЕСТРЫ ЗОИ', text: ['Телефон в пустом ординаторском кабинете оживает. Женский голос говорит быстро и почти шёпотом: «Я Зоя. Вера не первая. Все пациенты слышат сирену до операции. Найдите журнал доноров, пока его не сожгли».', 'На заднем плане слышен металлический скрежет. Зоя произносит имя Ларисы — и связь обрывается.'], note: 'Сообщение сохранено. Теперь понятно, что больница участвовала в сокрытии пропаж.' },
    krylov: { chapter: 'ГЛАВА II · БОЛЬНИЦА №13', title: 'ПРОТОКОЛ УЧАСТКОВОГО', text: ['Участковый Крылов кладёт на стол копию протокола. Пропавших видели на одном маршруте: аптека №24, остановка у морга, больница №13.', 'Дело закрыли за сутки до исчезновения Ларисы. Крылов признаётся, что подписал документ под давлением Громова. Он отдаёт Даниилу ключ от архивной комнаты и просит не называть его фамилию.'], note: 'Ключ и копия протокола добавлены в материалы расследования.' },
    larisa_voice: { chapter: 'ГЛАВА III · ПОСЛЕДНЯЯ ДВЕРЬ', title: 'ГОЛОС ИЗ РАДИО', text: ['Приёмник сам переключается на пустую волну. Сквозь треск Даниил узнаёт голос Ларисы: «Если ты слышишь это, значит, дверь уже нашла тебя. Не отдавай ей своё имя. Она умеет говорить голосами тех, кого забрала».', 'На секунду музыка возвращается, но в отражении стекла губы Даниила продолжают двигаться.'], note: 'Предупреждение Ларисы сохранено в досье.' },
    korolev: { chapter: 'ГЛАВА III · ПОСЛЕДНЯЯ ДВЕРЬ', title: 'ПОСЛЕДНЯЯ СТРАНИЦА КОРОЛЁВА', text: ['Между страницами книги Степана Королёва проступают строки, которых раньше не было. «Дверь — не проход в чужой мир. Дверь и есть тело того, кто ждёт снаружи».', 'Сердце Х-01 удерживает проход открытым. Ритуал не призывает сущность — он позволяет увидеть всех, кого она спрятала по ту сторону стекла.'], note: 'Теперь Даниил знает, что именно делает ритуал. Решение остаётся за ним.' },
    last_door: { chapter: 'ГЛАВА III · ПОСЛЕДНЯЯ ДВЕРЬ', title: 'ОТРАЖЕНИЕ ЛАРИСЫ', text: ['Стекло витрины темнеет изнутри. За ним стоят люди, пропавшие в предыдущие ночи. Даниил узнаёт медсестру Зою, рабочего с завода и наконец Ларису.', 'Она прикладывает ладонь к стеклу. На запотевшей поверхности проступают слова: «Не открывай, если не готов остаться». Сирена начинает звучать внутри аптеки.'], note: 'Последняя улика найдена. Можно завершить ритуал или попытаться дожить до рассвета.' },
  };
  const scene = scenes[id];
  if (!scene) return null;
  const hospital = s.chapter === 2;
  return (
    <div className="fixed inset-0 z-[98] flex items-center justify-center overflow-y-auto bg-[#030506]/95 p-2 sm:p-5">
      <section className="anim-fadeUp my-auto w-full max-w-2xl border-4 border-amber/80 bg-[#10130f] p-3 shadow-[8px_8px_0_#000] sm:p-5">
        <div className="font-display text-[8px] tracking-widest text-amber">{scene.chapter}</div>
        <h2 className="mt-2 font-display text-[14px] leading-relaxed text-bone sm:text-[18px]">{scene.title}</h2>
        <div className="mt-3 overflow-hidden border-2 border-vein bg-[#080d0c]">
          <svg viewBox="0 0 480 190" className="block w-full" shapeRendering="crispEdges" aria-label={hospital ? 'Палата и коридор больницы' : 'Тёмная дверь в отражении аптеки'}>
            <rect width="480" height="190" fill={hospital ? '#17201e' : '#100d15'} />
            {hospital ? (
              <>
                <rect x="22" y="18" width="180" height="110" fill="#263a39" stroke="#71827a" strokeWidth="5" />
                <rect x="32" y="28" width="160" height="90" fill="#0c1719" />
                <path d="M32 74 H192 M112 28 V118" stroke="#526963" strokeWidth="4" />
                <rect x="252" y="28" width="188" height="132" fill="#252c29" stroke="#7b806f" strokeWidth="5" />
                <rect x="270" y="102" width="148" height="32" fill="#a9b0a1" />
                <rect x="282" y="86" width="56" height="20" fill="#d0d0b8" />
                <rect x="340" y="91" width="62" height="12" fill="#748a80" />
                <rect x="270" y="134" width="12" height="26" fill="#8b917e" /><rect x="404" y="134" width="12" height="26" fill="#8b917e" />
                <rect x="214" y="38" width="20" height="12" fill="#c73a43" /><rect x="218" y="41" width="12" height="6" fill="#ffb5a0" />
                <path d="M222 50 V82 M214 82 H230" stroke="#c73a43" strokeWidth="4" />
                <rect x="18" y="164" width="444" height="8" fill="#56625a" />
                <text x="30" y="152" fill="#d2cdb7" fontSize="12">АРХИВ · НОЧНОЕ ОТДЕЛЕНИЕ</text>
              </>
            ) : (
              <>
                <rect x="44" y="18" width="392" height="150" fill="#1c1a22" stroke="#6b4d59" strokeWidth="5" />
                <rect x="60" y="32" width="360" height="122" fill="#08090e" />
                <ellipse cx="240" cy="93" rx="70" ry="76" fill="#3b1228" stroke="#bd3656" strokeWidth="7" />
                <ellipse cx="240" cy="93" rx="48" ry="58" fill="#08030c" />
                <path d="M240 30 V156 M178 93 H302 M196 49 L284 137 M284 49 L196 137" stroke="#7b263e" strokeWidth="3" />
                <circle cx="224" cy="82" r="5" fill="#d8e8d0" /><circle cx="256" cy="82" r="5" fill="#d8e8d0" />
                <path d="M220 111 Q240 126 260 111" stroke="#d8e8d0" strokeWidth="3" fill="none" />
                <text x="110" y="177" fill="#d9b8c2" fontSize="12">ТЫ УЖЕ СТОИШЬ ПО ТУ СТОРОНУ</text>
              </>
            )}
          </svg>
        </div>
        <div className="mt-3 space-y-2.5">
          {scene.text.map((paragraph, index) => <p key={index} className="text-[16px] leading-snug text-bone">{paragraph}</p>)}
        </div>
        <div className="mt-3 border-l-4 border-mint bg-[#142019] px-3 py-2 text-[14px] text-mint">{scene.note}</div>
        <button onClick={() => { audio.click(); dispatch({ type: 'DISMISS_CHAPTER_EVENT' }); }} className="pxbtn mt-4 w-full border-mint bg-[#12240f] px-4 py-3 font-display text-[8px] text-mint">ЗАПИСАТЬ В ДОСЬЕ И ПРОДОЛЖИТЬ</button>
      </section>
    </div>
  );
}

/* ============================ ФИНАЛЫ ============================ */
export function Ending({ state: s, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  const [nickname, setNickname] = useState('AAA');
  const [recordSaved, setRecordSaved] = useState(false);
  const saveRecord = () => {
    const name = nickname.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3).padEnd(3, 'X');
    try {
      const rows = JSON.parse(localStorage.getItem('apteka24-leaderboard-v1') || '[]');
      const list = Array.isArray(rows) ? rows : [];
      list.push({ nickname: name, served: s.served, reflections: s.entityReflections, score: s.served * 10 + s.entityReflections * 25, date: new Date().toISOString() });
      list.sort((a, b) => b.score - a.score);
      localStorage.setItem('apteka24-leaderboard-v1', JSON.stringify(list.slice(0, 10)));
      setRecordSaved(true);
    } catch { /* local storage unavailable */ }
  };
  const id = s.ending ?? 'dawn';
  const dark = id !== 'dawn' && id !== 'potato' && id !== 'chapter1' && id !== 'chapter2' && id !== 'campaign';
  const possible = 5 * s.arrived + 30;
  const rank = rankFor(s.karma, possible);
  const d = DIFFICULTIES[s.difficulty];
  const heartKeptInFridge = s.heart === 'fridge' || s.heart === 'counter';

  const content = {
    dawn: {
      status: 'СМЕНА ОТСТОЯНА', title: '06:00 · РАССВЕТ', text: [
        'Серый свет ползёт по панелькам, и город вспоминает, что он живой. Вы поворачиваете ключ в замке — руки дрожат, но вы улыбаетесь.',
        'Первая ночная смена позади. Лариса была права: ничего сложного. Если знать правила.',
        s.heartBonus
          ? 'А где-то в городе сегодня забилось сердце, которое вы сберегли в холоде и отдали тому, кто ждал. Такое записывают не в журнал — такое записывают в карму.'
          : 'Утренняя смена пересчитает препараты и ничего не спросит. Здесь не принято спрашивать.',
      ],
    },
    deception: {
      status: 'НАДЕЖДА, КОТОРАЯ НЕ ДОШЛА', title: 'ФОЛЬГА БЫЛА ЕЩЁ ТЁПЛОЙ', text: [
        'Игорь Савельевич не пошёл домой. Он почти бегом добрался до городской больницы №13, прижимая свёрток к груди. В операционной уже готовили его жену Веру: ей срочно требовалось донорское сердце, и врачи ждали только его.',
        'В приёмном покое хирург развернул упаковку и увидел печёную картошку. Игорь не стал оправдываться — только прошептал: «Мне обещали, что я успею». Операцию пришлось отложить, а Веру вернули в палату под наблюдение.',
        'Игорь просидел рядом до рассвета, держа её за руку. Когда Вера открыла глаза, она не спросила про сердце. Она лишь слабо улыбнулась: «Ты пришёл. Побудь со мной». На рассвете из соседнего региона сообщили о другом доноре, и врачи снова повезли её в операционную. Игорь остался в коридоре с пустой фольгой — впервые за ночь он заплакал от облегчения и стыда одновременно.',
      ],
    },
    'no-heart': {
      status: 'ИГРА ОКОНЧЕНА', title: '«СЕРДЦА НЕТ»', text: [
        'Вы сказали правду. Игорь Савельевич медленно кивнул — так кивают приговорам — и вышел в туман. Без сердца ему оставались минуты.',
        'Он был не просто пациентом. Он был тем, кто платил этой аптеке за то, что она стоит между городом и ночью.',
        'В 06:00 сменщица нашла только ваш халат, аккуратно сложенный на прилавке, и открытый холодильник. Статус: пропал без вести в первую ночную смену.',
      ],
    },
    refused: {
      status: 'СМЕНА ОБОРВАНА', title: 'ВЫ ОТКАЗАЛИ ГОСТЮ', text: [
        '«Нет», — сказали вы, и слово повисло в воздухе, как паутина. Сущность склонила голову. Долго. Потом выпрямилась.',
        '«…Т О Г Д А. В О З Ь М У. Т В О Ё…»',
        'Утром прохожие скажут, что аптека №24 закрылась сама собой. Зелёный крест погас. А в холодильнике, среди склянок, что-то тихо и ровно бьётся. Уже не ваше.',
      ],
    },
    karma: {
      status: 'КАРМА ИСЧЕРПАНА', title: 'НОЧЬ СПИСАЛА ВАС', text: [
        `Карма упала до ${s.karma}. Предел этой смены — ${s.karmaFloor}. Слишком много ошибок: фальшивые рецепты ушли в ночь, настоящие больные ушли ни с чем.`,
        'Лампа над прилавком мигнула и погасла. Сирена не выла — ей больше незачем было предупреждать. Вы сами открывали дверь каждой неверной печатью.',
        'Утром сменщица найдёт на прилавке Книгу провизора. В ней будет вырван ещё один лист — тот, на котором стояла ваша подпись.',
      ],
    },
    potato: {
      status: 'ОТВАЖНАЯ КАРТОШКА',
      title: 'ЖИЗНЬ В МУНДИРЕ',
      text: [
        'Картошка, которую мама завернула в фольгу — буквально «в мундире» — оказалась сильнее страха. Вы подсунули её сущности вместо сердца, и она схватила тепло в фольге.',
        'Когда ОНА откусила и поняла обман — вернулась за вами с таким воем, что погасла лампа. Но ставни были закрыты. Тридцать секунд ударов, скрежета по железу и войа… и вдруг стало тихо.',
        heartKeptInFridge
          ? 'Сущность не вернулась никогда. А настоящее человеческое сердце Х-01 осталось целым и невредимым в холодильнике (−4°C) — до утренней бригады. За ночь с туманом и картошкой — +100 к карме.'
          : 'Она исчезла в тумане и больше не вернётся никогда. Вы дошли до рассвета настоящими часами — живая жизнь, спасённая «жизнью в мундире». Награда уже в карме: +100.',
      ],
    },
    taken: {
      status: 'ОБМАН НЕ УДАЛСЯ',
      title: 'ОНА ЗАБРАЛА ТЕБЯ',
      text: [
        'Вы выдали сущности печёную картошку. Она схватила свёрток в фольге, унеслась в туман — и поняла обман. Она вернулась второй раз уже не за сердцем. За вами.',
        'Вариант выжить был один — закрыть ставни и не открывать их 30 секунд. Но сталь поднялась вверх (или не успела сомкнуться), и холодный туман шагнул через подоконник.',
        'Утром на крыльце найдут только смятый пустой кусок фольги. Внутри пахло вашим ужином — и ничем больше.',
      ],
    },
    chapter1: {
      status: 'ГЛАВА I ЗАВЕРШЕНА', title: 'БОЛЬНИЦА №13 ЗОВЁТ', text: [
        'Рассвет приходит, но Даниил не уходит домой. В ящике под кассой он находит конверт без марки: внутри копия больничного журнала и фамилия хирурга — Громов. На полях карандашом выведено: «Х-01 принят. Следующая операция — после сирены».',
        'У входа в аптеку стоит участковый Крылов. Он не задаёт вопросов о сердце. Только протягивает пропуск в больницу №13 и говорит: «Если хочешь узнать, куда делась Лариса, ищи архив ночных операций. Но не верь тем, кто носит белый халат».',
        'Даниил закрывает аптеку. На обратной стороне пропуска проступает адрес морга и время следующей смены: 22:00.',
      ],
    },
    chapter2: {
      status: 'ГЛАВА II ЗАВЕРШЕНА', title: 'АРХИВ НЕ ДОЛЖЕН БЫЛ ОТКРЫТЬСЯ', text: [
        'В больнице №13 Даниил находит журнал доноров. Несколько страниц вырезаны, но оставшиеся записи показывают: сердце Х-01 не было донорским грузом. Его использовали как якорь для прохода, который хирург Громов пытался удержать закрытым.',
        'Медсестра Зоя признаётся, что Лариса приходила сюда за день до исчезновения. Она оставила книгу Степана Королёва и сказала: «Когда аптека начнёт отвечать голосом, не называй своё имя».',
        'Крылов исчезает из коридора, пока Даниил читает последнюю запись. На стекле двери появляется отражение аптеки №24 — хотя до неё несколько километров. Третья ночь уже началась.',
      ],
    },
    campaign: {
      status: 'ИСТОРИЯ ЗАВЕРШЕНА', title: 'ПОСЛЕДНЯЯ НОЧЬ · ПОСЛЕДНИЙ ВЫБОР', text: [
        'Даниил пережил три ночи, собрал свидетельства Громова, Зои и Крылова и узнал правду о сердце Х-01. Лариса пыталась закрыть проход, а Степан Королёв оставил способ закончить начатое.',
        'Если Даниил собрал письмо и три ритуальных предмета, он может открыть портал и увидеть тех, кто пропал. Но дверь требует цену. Если он не завершил ритуал, рассвет всё равно наступает — только город остаётся с незакрытой тайной.',
        'Аптека №24 снова становится обычной аптекой. По крайней мере, до следующей сирены.',
      ],
    },
    ritual: {
      status: 'ДВЕРЬ ОТКРЫТА · ДАНИИЛ ИСЧЕЗ',
      title: 'СЕРДЦА В МОРОЗИЛЬНИКЕ · ПОСЛЕДНЯЯ СТРАНИЦА',
      text: [
        'Даниил положил письмо Ларисы рядом с книгой и начертил на столе пентаграмму. Мел зашипел, металлическая пыль вспыхнула тусклым серебром. Когда капля крови коснулась центра знака, все лампы в аптеке погасли.',
        'Вместо окна для посетителей разверзся портал — чёрный проём с глубиной, которой не могло быть в стене. Из него вышли те самые сущности, о которых рассказывал Степан Королев: высокие фигуры с белыми глазами и пустыми местами там, где должно биться сердце.',
        'Они не произнесли ни слова. Одна фигура протянула руку, и Даниил шагнул назад, но пол под ногами стал мягким, как вода. Сущности окружили его и увели за порог. Портал схлопнулся, оставив на столе только книгу и пустой конверт.',
        'На этом ночная смена Аптеки №24 закончилась. Даниил не вернулся. Утром город прочитает сводку о его исчезновении — и никто не сможет объяснить, куда ведёт окно, которого больше нет.',
      ],
    },
  }[id];

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-abyss px-3 py-8">
      <Backdrop tint={id === 'ritual'
        ? 'radial-gradient(ellipse at 50% 40%, rgba(160,10,35,.55), rgba(20,0,10,.94) 45%, rgba(4,4,6,.98) 78%)'
        : id === 'potato'
        ? 'linear-gradient(180deg, rgba(120,75,20,.45), rgba(10,24,18,.82) 60%, rgba(5,8,6,.92))'
        : dark
          ? 'linear-gradient(180deg, rgba(40,2,10,.82), rgba(4,4,6,.93))'
          : 'linear-gradient(180deg, rgba(190,120,60,.5), rgba(20,30,40,.82) 55%, rgba(6,8,10,.9))'}
      >
        {id === 'ritual' ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
            <div className="ritual-portal absolute h-[44vh] w-[44vh] rounded-full border-[10px] border-[#b51d37]" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-center gap-2 sm:gap-8">
              <EntitySvg className="anim-rise h-[42vh] w-auto opacity-75" />
              <EntitySvg className="anim-rise h-[68vh] w-auto opacity-95" />
              <EntitySvg className="anim-rise h-[48vh] w-auto opacity-80" />
            </div>
          </div>
        ) : (id === 'deception' || id === 'refused' || id === 'karma' || id === 'taken') && (
          <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center">
            <EntitySvg className="anim-rise h-[62vh] w-auto opacity-90" />
          </div>
        )}
      </Backdrop>

      <div className="anim-fadeUp pxframe relative z-10 w-full max-w-2xl bg-abyss/95 p-4 sm:p-6" style={{ animationDelay: dark ? '1s' : '.2s' }}>
        <div className={`inline-block border-2 px-2.5 py-2 font-display text-[10px] leading-none ${id === 'potato' ? 'border-amber bg-[#2a2008] text-amber' : dark ? 'border-blood text-blood' : 'border-mint text-mint'}`}>{content.status}</div>
        <div className="mt-3 flex items-center justify-between gap-4">
          <h1 className={`font-display text-[18px] leading-[1.45] sm:text-[26px] ${id === 'potato' ? 'text-amber led-glow' : dark ? 'text-blood led-red' : 'text-mint led-glow'}`}>{content.title}</h1>
          {id === 'potato' && (
            <div className="shrink-0 border-2 border-amber bg-[#1d1506] px-2 py-1">
              <PotatoFoilSvg className="h-16 w-24" />
            </div>
          )}
        </div>
        <div className="mt-3 space-y-2.5">
          {content.text.map((p, i) => <p key={i} className="text-[16px] leading-snug text-bone">{p}</p>)}
        </div>

        {id === 'ritual' && (
          <section className="news-px mt-4 border-4 border-[#8a7652] p-3 text-[#211b12] shadow-[4px_4px_0_#000] sm:p-4">
            <div className="border-b-2 border-[#6c5838] pb-2">
              <div className="font-display text-[8px] leading-relaxed text-[#7a1e26]">{RITUAL_ENDING_ARTICLE.rubric}</div>
              <h2 className="mt-2 font-display text-[13px] leading-relaxed text-[#17120c] sm:text-[16px]">{RITUAL_ENDING_ARTICLE.headline}</h2>
              <p className="mt-2 text-[16px] font-semibold leading-snug text-[#3e3322]">{RITUAL_ENDING_ARTICLE.subhead}</p>
            </div>
            <div className="mt-3 space-y-2 text-[16px] leading-snug text-[#221c14]">
              {RITUAL_ENDING_ARTICLE.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
            </div>
            {RITUAL_ENDING_ARTICLE.quote && (
              <blockquote className="mt-3 border-l-4 border-[#7a1e26] bg-[#c2b694] p-2.5 text-[16px] leading-snug text-[#291f14]">{RITUAL_ENDING_ARTICLE.quote}</blockquote>
            )}
          </section>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className={`border-2 p-2 text-center ${dark ? 'border-blood/60' : id === 'potato' ? 'border-amber' : 'border-mint'}`}>
            <div className="font-display text-[8px] leading-[1.6] text-fog">КАРМА</div>
            <div className={`font-display text-[24px] leading-[1.4] ${dark ? 'text-blood' : 'text-mint'}`}>{s.karma}</div>
            <div className="text-[15px] leading-tight text-amber">
              {id === 'dawn' ? `ранг ${rank.rank} · ${rank.title}` : id === 'potato' ? 'бонус +100 получен!' : `предел ${s.karmaFloor}`}
            </div>
          </div>
          <Stat label="ВЕРНО ОТПУЩЕНО" value={s.served} />
          <Stat label="ПОДДЕЛОК РАСКРЫТО" value={s.fakesCaught} />
          <Stat label="ОШИБОК" value={s.fakesMissed + s.wrongRejections + s.missed} bad />
        </div>
        <div className="mt-2.5 text-[16px] leading-snug text-fog">
          {s.endlessMode ? 'Бесконечная смена' : `Смена: ${d.label}`} · посетителей принято: {s.arrived} · отражений сущности: {s.entityReflections} · появлений сущности: {s.entityVisits} · выдано по подделкам: {s.fakesMissed} · отказов по подлинным: {s.wrongRejections} · не дождались: {s.missed}
          {id === 'dawn' && s.heartBonus ? ' · сердце доставлено: +25' : ''}
        </div>

        {s.endlessMode && (
          <div className="mt-4 border-2 border-amber bg-[#211807] p-3">
            <div className="font-display text-[10px] leading-relaxed text-amber">БЕСКОНЕЧНАЯ СМЕНА · ВАШ РЕКОРД</div>
            <div className="mt-1 text-sm text-fog">Обслужено: {s.served} · отражений сущности: {s.entityReflections} · появлений: {s.entityVisits}</div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label className="text-sm text-bone" htmlFor="leader-nickname">ТРИ БУКВЫ:</label>
              <input id="leader-nickname" value={nickname} maxLength={3} onChange={e => setNickname(e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3))} className="w-20 border-2 border-vein bg-abyss px-2 py-1 text-center font-display text-lg tracking-[.25em] text-mint" />
              <button disabled={recordSaved || nickname.length !== 3} onClick={saveRecord} className="pxbtn border-mint bg-[#12240f] px-3 py-2 text-xs text-mint disabled:opacity-40">{recordSaved ? 'РЕКОРД СОХРАНЁН' : 'ЗАПИСАТЬ В ЗАЛ СЛАВЫ'}</button>
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2.5">
          {(id === 'chapter1' || id === 'chapter2') && <button onClick={() => { audio.ensure(); audio.startMusic(); audio.click(); dispatch({ type: 'NEXT_CHAPTER' }); }} className="pxbtn flex-1 border-mint bg-[#12240f] px-4 py-2.5 font-display text-[8px] leading-none text-mint">НАЧАТЬ ГЛАВУ {id === 'chapter1' ? 'II' : 'III'}</button>}
          <button onClick={() => { audio.ensure(); audio.startMusic(); audio.click(); dispatch({ type: 'RESTART' }); }} className="pxbtn flex-1 border-mint bg-[#12240f] px-4 py-2.5 font-display text-[8px] leading-none text-mint">
            {s.campaign ? 'ПЕРЕИГРАТЬ ЭТУ ГЛАВУ' : 'НОВАЯ СМЕНА'}
          </button>
          <button onClick={() => { audio.click(); dispatch({ type: 'MENU' }); }} className="pxbtn border-vein bg-moss px-4 py-2.5 font-display text-[8px] leading-none text-fog">
            СЛОЖНОСТЬ
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, bad }: { label: string; value: number; bad?: boolean }) {
  return (
    <div className="border-2 border-vein p-2 text-center">
      <div className="font-display text-[8px] leading-[1.6] text-fog">{label}</div>
      <div className={`font-display text-[16px] leading-[1.6] ${bad && value > 0 ? 'text-amber' : 'text-bone'}`}>{value}</div>
    </div>
  );
}

/* ============================ РАЗБОР ОШИБКИ: КРАСНЫЙ КРУЖОК ============================ */
export function MistakeModal({ state: s, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  const m = s.mistakeReveal;
  if (!m || s.phase !== 'shift') return null;
  const close = () => { audio.click(); dispatch({ type: 'DISMISS_MISTAKE' }); };
  const fatal = s.karma <= s.karmaFloor;
  return (
    <div className="fixed inset-0 z-[96] flex items-start justify-center overflow-y-auto bg-[#0a0204]/90 p-2 sm:p-4">
      <div key={m.id} className="anim-fadeUp my-auto w-full max-w-xl border-4 border-blood bg-[#14060a] p-3 pxshadow sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-display text-[8px] leading-[1.6] text-blood led-red">ОШИБКА: {m.verdictTitle}</div>
          <span className="border-2 border-blood px-1.5 py-1 font-display text-[8px] leading-none text-blood">{m.delta} КАРМЫ</span>
        </div>
        <div className="mt-1 text-[16px] leading-snug text-bone/85">
          Рецепт посетителя «{m.customerName}». Место ошибки обведено красным. Время смены остановлено.
        </div>
        <div className="mt-4 px-1">
          <Prescription rx={m.rx} highlightZone={m.circleZone} />
        </div>
        <div className="mt-4 border-l-4 border-blood bg-[#2a080e] px-3 py-2 text-[16px] leading-snug text-bone">{m.explanation}</div>
        {fatal && <div className="anim-blink mt-2 font-display text-[8px] leading-[1.6] text-blood">КАРМА {s.karma} · ПРЕДЕЛ {s.karmaFloor} ДОСТИГНУТ</div>}
        <button onClick={close} className="pxbtn mt-3 w-full border-bone bg-moss px-3 py-2.5 font-display text-[8px] leading-none text-bone">
          ПОНЯТНО — ВЕРНУТЬСЯ К ОКНУ [ENTER]
        </button>
      </div>
    </div>
  );
}

/* ============================ ПАУЗА ============================ */
export function PauseOverlay({ state: s, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  if (!s.paused || s.phase !== 'shift') return null;
  return (
    <div className="dither-dark fixed inset-0 z-[97] flex items-center justify-center bg-abyss/90 p-3">
      <div className="pxframe w-full max-w-md bg-pine p-5 text-center">
        <div className="font-display text-[16px] leading-[1.5] text-mint led-glow">ПАУЗА</div>
        <div className="mt-2 text-[16px] leading-snug text-fog">
          {DIFFICULTIES[s.difficulty].label}. На часах {clockAt(s.elapsed, s.shiftSeconds)}, до рассвета ещё {fmtReal(s.shiftSeconds - s.elapsed)}.
          Смена сохранена — вкладку можно закрыть и вернуться позже.
        </div>
        <div className="mt-4 space-y-2.5">
          <button onClick={() => { audio.ensure(); audio.startMusic(); dispatch({ type: 'SET_PAUSE', value: false }); }} className="pxbtn w-full border-mint bg-[#12240f] px-3 py-2.5 font-display text-[8px] leading-none text-mint">
            ПРОДОЛЖИТЬ СМЕНУ [P]
          </button>
          <button onClick={() => dispatch({ type: 'RESTART' })} className="pxbtn w-full border-vein bg-moss px-3 py-2.5 font-display text-[8px] leading-none text-fog">НАЧАТЬ СМЕНУ ЗАНОВО</button>
          <button onClick={() => dispatch({ type: 'MENU' })} className="pxbtn w-full border-vein bg-moss px-3 py-2.5 font-display text-[8px] leading-none text-fog">ВЫЙТИ К ВЫБОРУ СЛОЖНОСТИ</button>
        </div>
      </div>
    </div>
  );
}

/* ============================ ОТЛАДОЧНАЯ ГАЛЕРЕЯ (#gallery) ============================ */
export function DebugGallery() {
  const list = useMemo(() => {
    const r = mulberry32(20241113);
    const used = new Set<string>();
    return Array.from({ length: 36 }, () => genVisitorBase(r, used));
  }, []);
  return (
    <div className="min-h-dvh bg-[#1a1420] p-3">
      <div className="grid grid-cols-9 gap-2">
        {list.map((v, i) => (
          <div key={i} className="bg-[#221a2c] p-1 text-center">
            <PortraitSvg look={v.look} className="w-full" />
            <div className="truncate text-[8px] text-bone">{v.name}</div>
          </div>
        ))}
      </div>
      <div id="fonttest" className="mt-3 space-y-1 bg-[#0d120f] p-3 text-bone">
        {([['Tiny5', 16], ['Tiny5', 24], ['Press Start 2P', 8], ['Press Start 2P', 16]] as [string, number][]).map(([f, sz]) => (
          <div key={f + sz} style={{ fontFamily: `'${f}'`, fontSize: sz, lineHeight: 1.3 }}>{f} {sz}: Корвалол, капли 25 мл · 12 фл. по 150 капель · +5 −10 −50 · 05:59 · №2495 · 8 3 6 5 S B · Ёжик щиплет</div>
        ))}
      </div>
      <div className="paper-px mt-3 flex flex-wrap items-end gap-4 p-3">
        {DOCTOR_LIST.map(d => (
          <div key={d} className="flex items-end gap-2">
            <PixelSig doctorId={d} /><PixelSig doctorId={d} variant="scrawl" /><DoctorStamp doctorId={d} />
          </div>
        ))}
        <PixelSig doctorId="gromov" variant="mirror" />
        <DoctorStamp doctorId="korneev" shape="square" /><DoctorStamp doctorId="korneev" shape="none" />
        <RxStamp kind="recipe_tri" /><RxStamp kind="spravka_tri" /><RxStamp kind="spravka_rect" /><RxStamp kind="none" />
        <EntitySvg className="h-44 bg-[#3a3040]" />
        <AnatomicalHeartSvg className="h-36 w-32 bg-[#3a3040]" />
        <svg viewBox="0 0 36 32" className="h-40 w-44 bg-[#4a3222]" shapeRendering="crispEdges"><CounterHeartG /></svg>
        <PotatoFoilSvg className="h-24 w-36 bg-[#2a221c]" />
      </div>
    </div>
  );
}
