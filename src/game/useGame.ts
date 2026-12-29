import { useEffect, useReducer, useRef } from 'react';
import {
  DIFFICULTIES, INTRO_PAGES, SIEGE_SECONDS, clockAt, mulberry32,
  type DifficultyId, type EndingId, type HeartState, type LogEntry, type PhoneState,
  type SirenPhase, type Tone,
} from './data';
import { MEDICATIONS, type CircleZone, type GeneratedRx, type MedId } from './prescriptions';
import { buildShift } from './shift';
import { makeElder, type VisitorDef } from './visitors';

export interface ActiveCustomer {
  id: string;
  arrivedAt: number;
  leavingUntil: number | null;
  resolvedText: string | null;
}

export interface MistakeReveal {
  id: number;
  customerName: string;
  rx: GeneratedRx;
  circleZone: CircleZone;
  verdictTitle: string;
  delta: number;
  explanation: string;
}

export type BookTab = 'meds' | 'doctors' | 'stamps';
export type RitualItem = 'chalk' | 'metalDust' | 'knife';

export interface GameState {
  phase: 'menu' | 'intro' | 'shift' | 'ending';
  difficulty: DifficultyId;
  shiftSeconds: number;
  endlessMode: boolean;
  karmaFloor: number;
  warningSeconds: number;
  introPage: number;
  elapsed: number; // время смены (может замереть на 05:59)
  now: number;     // реальные секунды с начала смены (для таймеров)
  paused: boolean;
  /** Предыдущее состояние паузы на время чтения газеты/чёрной книги; Книга провизора исключение. */
  readingPauseReturn: boolean | null;
  karma: number;
  karmaFlash: { id: number; delta: number; until: number } | null;
  toast: { id: number; title: string; sub?: string; tone: Tone; until: number } | null;
  shuttersOpen: boolean;
  shuttersDamage: number;
  repairPhoneOpen: boolean;
  repairDigits: string;
  siren: SirenPhase;
  warningLeft: number;
  siegeLeft: number;
  phone: PhoneState;
  phoneTimer: number;
  phoneDone: boolean;
  glitchUntil: number;
  heart: HeartState;
  storedBonus: boolean;
  deception: boolean;
  heartBonus: boolean;
  fridgeOpen: boolean;
  current: ActiveCustomer | null;
  visitors: Record<string, VisitorDef>;
  queue: string[];
  queueIdx: number;
  courierAt: number;
  courierDone: boolean;
  recipientAt: number;
  recipientDone: boolean;
  sirenTimes: number[];
  sirenIdx: number;
  waitingHint: boolean;
  timeFrozen: boolean;
  arrived: number;
  entityVisits: number;
  entityReflections: number;
  served: number;
  fakesCaught: number;
  fakesMissed: number;
  wrongRejections: number;
  missed: number;
  log: LogEntry[];
  ending: EndingId | null;
  tab: 'shift' | 'journal';
  journalNew: boolean;
  tornMedId: MedId;
  lastTorn: MedId | null;
  shiftRxs: Record<string, GeneratedRx>;
  bookOpen: boolean;
  bookTab: BookTab;
  bookMedId: MedId;
  newspaperOpen: boolean;
  newspaperRead: boolean;
  pathologyBookOpen: boolean;
  mistakeReveal: MistakeReveal | null;
  prevNames: string[];
  // Механика картошки сущности: ужин отдан сущности, она вернулась за обидчиком
  dinnerGiven: boolean;
  entityTricked: boolean;
  revengeLeft: number;     // секунд до её возвращения после того, как она поняла обман
  revengeMode: boolean;    // идёт её возвращение (предупреждение или 30-секундная осада)
  potatoSurvived: boolean; // пережили 30 секунд против неё — она ушла навсегда, +100 получено
  elderPending: boolean;
  ritualLetter: boolean;
  ritualItems: RitualItem[];
  ritualStartedAt: number | null;
}

export type Action =
  | { type: 'TICK'; dt: number }
  | { type: 'SELECT_DIFFICULTY'; id: DifficultyId }
  | { type: 'INTRO_NEXT' }
  | { type: 'START_SHIFT'; seed?: number }
  | { type: 'START_ENDLESS'; seed?: number }
  | { type: 'RESTART'; seed?: number }
  | { type: 'MENU' }
  | { type: 'LOAD'; state: GameState }
  | { type: 'SET_PAUSE'; value: boolean }
  | { type: 'TOGGLE_SHUTTERS' }
  | { type: 'CLICK_FRIDGE' }
  | { type: 'ACCEPT_COURIER' }
  | { type: 'ANSWER_ELDER' }
  | { type: 'START_RITUAL' }
  | { type: 'SERVE' }
  | { type: 'REJECT' }
  | { type: 'GIVE_HEART_ENTITY' }
  | { type: 'GIVE_POTATO_ENTITY' }
  | { type: 'REFUSE_ENTITY' }
  | { type: 'GIVE_HEART_RECIPIENT' }
  | { type: 'RECIPIENT_NO_HEART' }
  | { type: 'RECIPIENT_POTATO' }
  | { type: 'ANSWER_PHONE' }
  | { type: 'OPEN_REPAIR_PHONE' }
  | { type: 'CLOSE_REPAIR_PHONE' }
  | { type: 'REPAIR_PHONE_DIGIT'; digit: string }
  | { type: 'CLEAR_REPAIR_DIGITS' }
  | { type: 'REPAIR_SHUTTERS' }
  | { type: 'SET_TAB'; tab: 'shift' | 'journal' }
  | { type: 'OPEN_BOOK'; tab?: BookTab; medId?: MedId }
  | { type: 'CLOSE_BOOK' }
  | { type: 'SET_BOOK_VIEW'; tab?: BookTab; medId?: MedId }
  | { type: 'OPEN_NEWSPAPER' }
  | { type: 'CLOSE_NEWSPAPER' }
  | { type: 'OPEN_PATHOLOGY_BOOK' }
  | { type: 'CLOSE_PATHOLOGY_BOOK' }
  | { type: 'DISMISS_MISTAKE' };

let uid = Math.floor(Date.now() % 1e8);

export function baseState(): GameState {
  return {
    phase: 'menu', difficulty: 'd8m', shiftSeconds: 480, endlessMode: false, karmaFloor: -50, warningSeconds: 8,
    introPage: 0, elapsed: 0, now: 0, paused: false, readingPauseReturn: null,
    karma: 0, karmaFlash: null, toast: null,
    shuttersOpen: true, shuttersDamage: 0, repairPhoneOpen: false, repairDigits: '', siren: 'off', warningLeft: 0, siegeLeft: 0,
    phone: 'idle', phoneTimer: 0, phoneDone: false, glitchUntil: 0,
    heart: 'none', storedBonus: false, deception: false, heartBonus: false, fridgeOpen: false,
    current: null, visitors: {}, queue: [], queueIdx: 0,
    courierAt: 0, courierDone: false, recipientAt: 0, recipientDone: false,
    sirenTimes: [], sirenIdx: 0, waitingHint: false, timeFrozen: false,
    arrived: 0, entityVisits: 0, entityReflections: 0, served: 0, fakesCaught: 0, fakesMissed: 0, wrongRejections: 0, missed: 0,
    log: [], ending: null, tab: 'shift', journalNew: false,
    tornMedId: 'validol', lastTorn: null, shiftRxs: {},
    bookOpen: false, bookTab: 'doctors', bookMedId: 'validol', newspaperOpen: false, newspaperRead: false, pathologyBookOpen: false,
    mistakeReveal: null, prevNames: [],
    dinnerGiven: false, entityTricked: false, revengeLeft: 0, revengeMode: false, potatoSurvived: false,
    elderPending: false, ritualLetter: false, ritualItems: [], ritualStartedAt: null,
  };
}

function log(s: GameState, text: string, tone: Tone = 'info'): GameState {
  return { ...s, log: [{ t: clockAt(s.elapsed, s.shiftSeconds), text, tone }, ...s.log].slice(0, 80) };
}
function karma(s: GameState, delta: number): GameState {
  return { ...s, karma: s.karma + delta, karmaFlash: { id: uid++, delta, until: s.now + 1.6 } };
}
function toast(s: GameState, title: string, tone: Tone, sub?: string, dur = 4): GameState {
  return { ...s, toast: { id: uid++, title, sub, tone, until: s.now + dur } };
}
function resolveCurrent(s: GameState, text: string, holdSec = 2.6): GameState {
  return { ...s, current: s.current ? { ...s.current, resolvedText: text, leavingUntil: s.now + holdSec } : null };
}

function spawn(s: GameState, id: string): GameState {
  const v = s.visitors[id];
  const rx = s.shiftRxs[id];
  let n: GameState = {
    ...s,
    current: { id, arrivedAt: s.now, leavingUntil: null, resolvedText: null },
    tab: 'shift',
    newspaperOpen: false,
    bookMedId: rx?.medId ?? s.bookMedId,
    arrived: v.kind === 'customer' ? s.arrived + 1 : s.arrived,
  };
  if (v.kind === 'courier') n = toast(n, 'СПЕЦДОСТАВКА', 'info', 'Курьер с термоконтейнером у окна');
  else if (v.kind === 'recipient') n = toast(n, 'РЕЦЕПТ Х-01', 'info', 'Он пришёл за сердцем');
  else if (v.kind === 'elder') n = toast(n, 'ПОСЕТИТЕЛЬ БЕЗ РЕЦЕПТА', 'info', 'Пожилой человек спрашивает Ларису');
  else n = log(n, `${v.name} подходит к окну.`);
  return n;
}

function shutterHit(s: GameState): GameState {
  if (!s.revengeMode && s.shuttersDamage >= 1) {
    const broken: GameState = {
      ...s, shuttersDamage: 2, shuttersOpen: false, siren: 'breach',
      phase: 'ending', ending: 'taken', current: null, siegeLeft: 0,
      bookOpen: false, newspaperOpen: false, pathologyBookOpen: false, repairPhoneOpen: false,
    };
    return log(broken, 'Сущность вернулась. Повреждённые ставни не выдержали второго удара — металл разорвало, и она ворвалась внутрь.', 'danger');
  }
  let n: GameState = {
    ...s, siren: 'siege', siegeLeft: SIEGE_SECONDS, warningLeft: 0,
    shuttersDamage: s.revengeMode ? s.shuttersDamage : 1,
  };
  n = s.revengeMode
    ? toast(n, 'ОНА БЁТ В СТАВНИ!', 'danger', 'Воет и рвёт металл. Держите 30 секунд!', SIEGE_SECONDS)
    : toast(n, 'СТАВНИ ПОВРЕЖДЕНЫ', 'danger', 'Сущность колотит по металлу. Переживите 30 секунд и вызовите ремонт.', SIEGE_SECONDS);
  return log(n, s.revengeMode
    ? 'Вы в последний миг задраили ставни. Снаружи ударила тьма.'
    : 'Сущность бьёт по закрытым ставням. На металле остаются глубокие вмятины и трещины.', 'danger');
}

function startShift(s: GameState, seed?: number, endless = false): GameState {
  const diff = DIFFICULTIES[endless ? 'd8h' : s.difficulty];
  const rand = seed === undefined ? Math.random : mulberry32(seed);
  const torn = s.queue.length ? s.tornMedId : s.lastTorn;
  const plan = buildShift(diff, { torn, names: s.prevNames }, rand);
  let n: GameState = {
    ...baseState(),
    phase: 'shift', endlessMode: endless,
    difficulty: diff.id, shiftSeconds: diff.seconds, karmaFloor: endless ? -150 : diff.karmaFloor, warningSeconds: diff.warning,
    visitors: { ...plan.visitors, elder: makeElder(0) }, queue: plan.queue, shiftRxs: plan.shiftRxs,
    courierAt: plan.courierAt, recipientAt: plan.recipientAt, sirenTimes: plan.sirenTimes,
    tornMedId: plan.tornMedId, lastTorn: plan.tornMedId, prevNames: plan.names,
    bookMedId: plan.tornMedId === 'validol' ? 'analgin' : 'validol',
  };
  n = log(n, 'Смена началась. 22:00. За окном туман и чёрные панельки.');
  n = log(n, `В Книге провизора вырван лист: «${MEDICATIONS[plan.tornMedId].name}». Сличайте росчерки и печати.`, 'danger');
  return n;
}

/* Карма упала до предела сложности — смена обрывается */
function checkKarma(n: GameState): GameState {
  if (n.phase !== 'shift' || n.karma > n.karmaFloor || n.mistakeReveal) return n;
  if (n.current?.leavingUntil) return n; // даём посетителю договорить
  return {
    ...log(n, 'Карма исчерпана. Ночь больше не считает вас своим.', 'danger'),
    phase: 'ending', ending: n.deception ? 'deception' : 'karma', bookOpen: false, newspaperOpen: false, pathologyBookOpen: false,
  };
}

export function reducer(s: GameState, a: Action): GameState {
  switch (a.type) {
    case 'SELECT_DIFFICULTY':
      return { ...s, phase: 'intro', introPage: 0, difficulty: a.id };
    case 'INTRO_NEXT':
      return { ...s, introPage: Math.min(INTRO_PAGES.length - 1, s.introPage + 1) };
    case 'START_ENDLESS':
      return startShift(s, a.seed, true);
    case 'START_SHIFT':
    case 'RESTART':
      return startShift(s, a.seed, a.type === 'RESTART' && s.endlessMode);
    case 'MENU':
      return {
        ...baseState(),
        difficulty: s.difficulty,
        lastTorn: s.queue.length ? s.tornMedId : s.lastTorn,
        prevNames: s.prevNames,
      };
    case 'LOAD': {
      const loaded = { ...baseState(), ...a.state };
      const loadedCurrentId = loaded.current?.id;
      const loadedCurrentVisitor = loadedCurrentId ? loaded.visitors[loadedCurrentId] : undefined;
      // Older saves stored the full queue and used queueIdx as a cursor. Convert
      // them to the new pending-only queue, restoring unclaimed bandits that had
      // appeared before the letter in 1.3.3.
      const alreadyAwarded = new Set(loaded.ritualItems);
      const pastQueue = loaded.queue.slice(0, loaded.queueIdx);
      const pendingQueue = loaded.queue.slice(loaded.queueIdx);
      const unclaimedPastBandits = !loaded.ritualLetter
        ? pastQueue.filter(id => {
            const item = loaded.visitors[id]?.banditItem;
            return item && !alreadyAwarded.has(item);
          })
        : [];
      const currentBanditItem = loadedCurrentVisitor?.banditItem;
      const currentIsLockedBandit = !loaded.ritualLetter && currentBanditItem !== undefined;
      const restoreCurrent = !!(currentIsLockedBandit && loadedCurrentId && currentBanditItem
        && !unclaimedPastBandits.includes(loadedCurrentId)
        && !alreadyAwarded.has(currentBanditItem));
      if (currentIsLockedBandit) loaded.current = null;
      loaded.queue = [...unclaimedPastBandits, ...(restoreCurrent ? [loadedCurrentId] : []), ...pendingQueue];
      loaded.queueIdx = 0;
      return { ...loaded, paused: true, readingPauseReturn: null, bookOpen: false, newspaperOpen: false, pathologyBookOpen: false };
    }
    case 'SET_PAUSE':
      if (s.phase !== 'shift') return s;
      // Чтение газеты/чёрной книги удерживает паузу: клавиша P не должна случайно возобновить смену.
      if (s.readingPauseReturn !== null && !a.value) return s;
      return { ...s, paused: a.value };
    case 'SET_TAB':
      return { ...s, tab: a.tab, journalNew: a.tab === 'journal' ? false : s.journalNew };

    case 'OPEN_BOOK': {
      if (s.phase !== 'shift') return s;
      const activeRx = s.current ? s.shiftRxs[s.current.id] : undefined;
      return {
        ...s, paused: s.readingPauseReturn ?? s.paused, readingPauseReturn: null,
        bookOpen: true, newspaperOpen: false, pathologyBookOpen: false,
        bookTab: a.tab ?? s.bookTab,
        bookMedId: a.medId ?? activeRx?.medId ?? s.bookMedId,
      };
    }
    case 'CLOSE_BOOK':
      return { ...s, bookOpen: false };
    case 'SET_BOOK_VIEW':
      return { ...s, bookTab: a.tab ?? s.bookTab, bookMedId: a.medId ?? s.bookMedId };
    case 'OPEN_NEWSPAPER':
      if (s.phase !== 'shift') return s;
      return { ...s, paused: true, readingPauseReturn: s.readingPauseReturn ?? s.paused, newspaperOpen: true, newspaperRead: true, bookOpen: false, pathologyBookOpen: false };
    case 'CLOSE_NEWSPAPER':
      return { ...s, paused: s.readingPauseReturn ?? s.paused, readingPauseReturn: null, newspaperOpen: false };
    case 'OPEN_PATHOLOGY_BOOK':
      if (s.phase !== 'shift') return s;
      return { ...s, paused: true, readingPauseReturn: s.readingPauseReturn ?? s.paused, pathologyBookOpen: true, bookOpen: false, newspaperOpen: false };
    case 'CLOSE_PATHOLOGY_BOOK':
      return { ...s, paused: s.readingPauseReturn ?? s.paused, readingPauseReturn: null, pathologyBookOpen: false };
    case 'DISMISS_MISTAKE':
      return checkKarma({ ...s, mistakeReveal: null });

    case 'TOGGLE_SHUTTERS': {
      if (s.phase !== 'shift') return s;
      if (s.siren === 'breach') return toast(s, 'СЛИШКОМ ПОЗДНО', 'danger', 'Оно уже внутри');
      if (s.shuttersOpen) {
        let n: GameState = { ...s, shuttersOpen: false };
        if (s.siren === 'warning') {
          return shutterHit(n);
        } else {
          n = log(n, 'Ставни закрыты. Улица скрылась за стальными ламелями.');
        }
        return n;
      }
      if (s.siren === 'siege') {
        if (s.revengeMode) {
          return {
            ...log(s, 'Вы подняли ставни, пока обманутая сущность ломилась внутрь. Она ворвалась без препятствий.', 'danger'),
            shuttersOpen: true, siren: 'breach', phase: 'ending', ending: 'taken', current: null, siegeLeft: 0,
            bookOpen: false, newspaperOpen: false,
          };
        }
        let n: GameState = { ...s, shuttersOpen: true, siren: 'breach', current: null, siegeLeft: 0 };
        n = toast(n, 'ВЫ ОТКРЫЛИ СТАВНИ', 'danger', 'Оно ждало именно этого');
        n = log(n, 'Ламели поползли вверх. В проёме уже стоит темнота.', 'danger');
        return n;
      }
      return log({ ...s, shuttersOpen: true }, 'Ставни открыты. Ночь смотрит в ответ.');
    }

    case 'CLICK_FRIDGE': {
      if (s.phase !== 'shift') return s;
      if (s.heart === 'counter') {
        let n: GameState = { ...s, heart: 'fridge', fridgeOpen: true };
        if (!n.storedBonus) { n = karma(n, 5); n = { ...n, storedBonus: true }; }
        n = toast(n, 'СЕРДЦЕ В ХОЛОДИЛЬНИКЕ', 'good', '−4.0°C · режим соблюдён');
        return log(n, 'Термоконтейнер вскрыт: сердце в растворе убрано в холодильник. +5 кармы', 'good');
      }
      return { ...s, fridgeOpen: !s.fridgeOpen };
    }

    case 'ACCEPT_COURIER': {
      if (!s.current || s.visitors[s.current.id]?.kind !== 'courier' || s.current.leavingUntil) return s;
      let n: GameState = { ...s, heart: 'counter', courierDone: true, elderPending: true, bookOpen: false, journalNew: true };
      n = log(n, 'Принят спецгруз Х-01: сердце человеческое, 1 шт. Хранить при −4°C.', 'info');
      n = toast(n, 'КОНТЕЙНЕР НА ПРИЛАВКЕ', 'info', 'Нажмите на холодильник, чтобы убрать груз');
      return resolveCurrent(n, 'Расписка у тебя, копия у меня. Прячь его. И закрой ставни, когда завоет. Удачи — она тебе понадобится.');
    }

    case 'ANSWER_ELDER': {
      if (!s.current || s.visitors[s.current.id]?.kind !== 'elder' || s.current.leavingUntil || s.ritualLetter) return s;
      let n: GameState = { ...s, ritualLetter: true };
      n = toast(n, 'ПИСЬМО В РЮКЗАКЕ', 'good', 'Теперь начнут приходить трое ребят со двора.');
      n = log(n, 'Вы сказали, что Лариса уволилась. Пожилой посетитель тяжело вздохнул, долго причитал, затем вложил вам в руку запечатанный конверт. Письмо автоматически убрано в рюкзак.', 'info');
      return resolveCurrent(n, '«Господи, значит, и до неё добрались… Возьми. Лариса велела передать это тому, кто останется после сердца. Не открывай дверь, пока не будешь готов».', 5);
    }

    case 'START_RITUAL': {
      if (s.phase !== 'shift' || !s.ritualLetter || s.ritualItems.length !== 3) return toast(s, 'РИТУАЛ НЕ ГОТОВ', 'danger', 'Нужны письмо Ларисы, мел, металлическая пыль и особый нож.');
      if (s.siren !== 'off' || s.current) return toast(s, 'НЕ СЕЙЧАС', 'danger', 'Дождитесь тишины у окна и освободите прилавок.');
      return {
        ...log(s, 'Даниил выложил на стол мел, металлическую пыль и особый нож. На потёртом дереве проступает пентаграмма: белый круг замыкается серебряной линией, а в центре появляется капля крови.', 'danger'),
        phase: 'shift', ending: null, ritualStartedAt: s.now, shuttersOpen: true, current: null,
        bookOpen: false, newspaperOpen: false, pathologyBookOpen: false, repairPhoneOpen: false, mistakeReveal: null,
      };
    }

    case 'SERVE':
    case 'REJECT': {
      if (!s.current || s.current.leavingUntil || s.mistakeReveal) return s;
      const v = s.visitors[s.current.id];
      const rx = s.shiftRxs[s.current.id];
      if (!v || v.kind !== 'customer' || !rx) return s;
      // Заказные посетители с предметами не взаимодействуют до письма Ларисы.
      if (v.banditItem && !s.ritualLetter) return s;
      const give = a.type === 'SERVE';
      let n: GameState = { ...s, bookOpen: false };

      if (!rx.forged && give) {
        n = karma(n, 5);
        n = { ...n, served: n.served + 1 };
        n = log(n, `${v.name}: рецепт подлинный, препарат выдан. +5 кармы`, 'good');
        return resolveCurrent(n, v.thanks);
      }
      if (rx.forged && !give) {
        n = karma(n, 5);
        n = { ...n, fakesCaught: n.fakesCaught + 1, journalNew: true };
        n = log(n, `${v.name}: отказ — ${rx.shortWhy}. Подделка раскрыта. +5 кармы`, 'good');
        return resolveCurrent(n, v.caught);
      }
      if (rx.forged && give) {
        n = karma(n, -10);
        n = {
          ...n, fakesMissed: n.fakesMissed + 1, journalNew: true,
          mistakeReveal: {
            id: uid++, customerName: v.name, rx, circleZone: rx.circleZone,
            verdictTitle: 'ВЫДАНО ПО ПОДДЕЛКЕ', delta: -10, explanation: rx.mistakeExplanation,
          },
        };
        n = log(n, `${v.name}: препарат выдан по фальшивке (${rx.shortWhy}). −10 кармы`, 'bad');
        if (v.banditItem && !n.ritualItems.includes(v.banditItem)) {
          const itemNames: Record<RitualItem, string> = { chalk: 'кусок белого мела', metalDust: 'пакетик металлической пыли', knife: 'особый нож с тёмной рукоятью' };
          n = { ...n, ritualItems: [...n.ritualItems, v.banditItem] };
          n = toast(n, 'ПРЕДМЕТ В РЮКЗАКЕ', 'bad', `Бандит оставил: ${itemNames[v.banditItem]}.`);
          n = log(n, `После выдачи лекарства бандит незаметно оставил в рюкзаке ${itemNames[v.banditItem]}. Карма −10.`, 'bad');
        }
        return resolveCurrent(n, v.smug, 3);
      }
      n = karma(n, -5);
      n = {
        ...n, wrongRejections: n.wrongRejections + 1, journalNew: true,
        mistakeReveal: {
          id: uid++, customerName: v.name, rx, circleZone: 'valid',
          verdictTitle: 'ОТКАЗ ПО ПОДЛИННОМУ РЕЦЕПТУ', delta: -5, explanation: rx.mistakeExplanation,
        },
      };
      n = log(n, `${v.name}: ошибочный отказ по подлинному рецепту. −5 кармы`, 'bad');
      return resolveCurrent(n, v.angry, 3);
    }

    case 'GIVE_HEART_ENTITY': {
      if (s.siren !== 'breach' || (s.heart !== 'fridge' && s.heart !== 'counter')) return s;
      let n: GameState = { ...s, heart: 'entity', siren: 'off', warningLeft: 0, siegeLeft: 0, fridgeOpen: false };
      n = toast(n, 'ОНО ЗАБРАЛО СЕРДЦЕ', 'danger', 'Темнота отступает к двери…');
      n = log(n, 'Вы отдали сердце сущности. Оно растворяется в тумане, унося контейнер. Сердца больше нет.', 'danger');
      return n;
    }
    case 'GIVE_POTATO_ENTITY': {
      if (s.phase !== 'shift' || s.siren !== 'breach' || s.dinnerGiven || s.revengeMode) return s;
      // Сущность слепо хватает любое тепло в фольге. Настоящее сердце при этом остаётся у нас!
      let n: GameState = {
        ...s,
        dinnerGiven: true, entityTricked: true,
        siren: 'off', warningLeft: 0, siegeLeft: 0, phone: 'idle',
        revengeLeft: 5, revengeMode: false, current: null,
        bookOpen: false, newspaperOpen: false, mistakeReveal: null,
      };
      n = toast(n, 'СВЁРТОК УШЁЛ В ТУМАН', 'bad', 'Она забрала картошку… настоящее сердце осталось у вас.');
      n = log(n, 'Вы сунули Гостю печёную картошку в фольге — «в мундире». Она схватила тёплый свёрток и унеслась в туман. Настоящее сердце осталось при вас.', 'bad');
      return n;
    }
    case 'REFUSE_ENTITY':
      if (s.siren !== 'breach') return s;
      return { ...log(s, 'Вы отказали Гостю.', 'danger'), phase: 'ending', ending: 'refused' };

    case 'GIVE_HEART_RECIPIENT': {
      if (!s.current || s.visitors[s.current.id]?.kind !== 'recipient' || s.current.leavingUntil) return s;
      if (s.heart !== 'fridge' && s.heart !== 'counter') return s;
      let n: GameState = { ...s, heart: 'human', heartBonus: true, bookOpen: false };
      n = karma(n, 25);
      n = log(n, 'Сердце Х-01 выдано по рецепту законному получателю. +25 кармы.', 'good');
      n = toast(n, 'СЕРДЦЕ ДОШЛО ДО АДРЕСАТА', 'good', 'Бонус к карме: +25');
      return resolveCurrent(n, 'Спасибо. Вы не представляете, как долго я ждал. Теперь я смогу… жить. Берегите себя, Даниил. И эту аптеку.');
    }
    case 'RECIPIENT_NO_HEART':
      if (!s.current || s.visitors[s.current.id]?.kind !== 'recipient') return s;
      return { ...log(s, 'Вы сказали: «Сердца нет».', 'danger'), phase: 'ending', ending: 'no-heart' };
    case 'RECIPIENT_POTATO': {
      if (!s.current || s.visitors[s.current.id]?.kind !== 'recipient' || s.current.leavingUntil) return s;
      if (s.heart !== 'entity' || s.dinnerGiven) return s;
      let n: GameState = { ...s, heart: 'potato', dinnerGiven: true, deception: true, bookOpen: false };
      n = karma(n, -40);
      n = log(n, 'Вы завернули печёную картошку в фольгу и выдали её за сердце Х-01. −40 кармы', 'bad');
      n = toast(n, 'СВЁРТОК ПЕРЕДАН', 'bad', 'Фольга ещё тёплая. Он не проверил.');
      return resolveCurrent(n, 'Он прижимает свёрток к груди обеими руками, как святыню. «Спасибо… спасибо…» — и уходит в туман. Фольга тихо шуршит.');
    }

    case 'ANSWER_PHONE': {
      if (s.phone !== 'ringing') return s;
      const n: GameState = { ...s, phone: 'static', phoneTimer: 5, phoneDone: true, glitchUntil: s.now + 1.4 };
      return log(n, 'Вы сняли трубку. Ни голоса, ни дыхания — только треск… и далёкий вой на самой границе слуха.', 'danger');
    }
    case 'OPEN_REPAIR_PHONE':
      if (s.phase !== 'shift' || s.phone === 'ringing') return s;
      if (s.siren !== 'off') return toast(s, 'ЛИНИЯ ЗАНЯТА', 'danger', 'Во время тревоги ремонтную бригаду не вызвать.');
      return { ...s, repairPhoneOpen: true, repairDigits: '' };
    case 'CLOSE_REPAIR_PHONE':
      return { ...s, repairPhoneOpen: false, repairDigits: '' };
    case 'REPAIR_PHONE_DIGIT':
      if (!s.repairPhoneOpen || !/^\d$/.test(a.digit) || s.repairDigits.length >= 6) return s;
      return { ...s, repairDigits: s.repairDigits + a.digit };
    case 'CLEAR_REPAIR_DIGITS':
      return { ...s, repairDigits: '' };
    case 'REPAIR_SHUTTERS': {
      if (!s.repairPhoneOpen) return s;
      if (s.repairDigits !== '022424') return toast(s, 'НОМЕР НЕВЕРНЫЙ', 'danger', 'Сверьтесь с листочком рядом с телефоном.');
      if (s.shuttersDamage === 0) return toast({ ...s, repairPhoneOpen: false }, 'РЕМОНТ НЕ НУЖЕН', 'info', 'Ставни пока целы.');
      if (s.siren !== 'off') return toast(s, 'БРИГАДА НЕ ПРИЕДЕТ', 'danger', 'Сначала дождитесь окончания тревоги. Ставни могут быть открыты.');
      let n = karma({ ...s, shuttersDamage: 0, repairPhoneOpen: false, repairDigits: '' }, -15);
      n = toast(n, 'СТАВНИ ОТРЕМОНТИРОВАНЫ', 'good', 'Бригада приехала до рассвета. −15 кармы.');
      n = log(n, 'Вы дозвонились в ремонтную бригаду. Рабочие заменили погнутые ламели и укрепили крепления. −15 кармы.', 'good');
      return checkKarma(n);
    }

    case 'TICK': {
      // игра стоит на паузе и пока показан разбор ошибки
      if (s.phase !== 'shift' || s.ending || s.paused || s.mistakeReveal) return s;
      const dt = a.dt;
      const D = s.shiftSeconds;
      let n: GameState = { ...s, now: s.now + dt };
      if (!n.timeFrozen) n.elapsed = Math.min(D, n.elapsed + dt);
      const now = n.now;

      if (n.ritualStartedAt !== null && now - n.ritualStartedAt >= 8.5) {
        return { ...n, phase: 'ending', ending: 'ritual', ritualStartedAt: null, shuttersOpen: true, bookOpen: false, newspaperOpen: false, pathologyBookOpen: false, repairPhoneOpen: false, mistakeReveal: null };
      }

      if (n.toast && now >= n.toast.until) n.toast = null;
      if (n.karmaFlash && now >= n.karmaFlash.until) n.karmaFlash = null;
      if (n.current?.leavingUntil && now >= n.current.leavingUntil) n.current = null;

      // терпение обычных покупателей
      if (n.current && !n.current.leavingUntil) {
        const v = n.visitors[n.current.id];
        if (v.kind === 'customer' && now - n.current.arrivedAt > v.patience) {
          n = karma(n, -5);
          n = { ...n, missed: n.missed + 1, current: null, bookOpen: false };
          n = log(n, `${v.name}: не дождался и ушёл в ночь. −5 кармы`, 'bad');
        }
      }

      // ---- пауза после картошки: сущность откусывает и понимает обман ----
      if (n.revengeLeft > 0) {
        n.revengeLeft = Math.max(0, n.revengeLeft - dt);
        if (n.revengeLeft <= 0 && n.siren === 'off') {
          n = { ...n, revengeMode: true, phone: 'idle', phoneDone: false, current: null };
          if (!n.shuttersOpen) {
            // провизор предусмотрительно задраил ставни заранее — сразу осада
            n = { ...n, siren: 'siege', siegeLeft: SIEGE_SECONDS, warningLeft: 0 };
            n = toast(n, 'ОНА ВЕРНУЛАСЬ ЗА ТОБОЙ!', 'danger', 'Вы уже закрыли ставни! Держитесь 30 секунд!', 6);
          } else {
            n = { ...n, siren: 'warning', warningLeft: n.warningSeconds };
            n = toast(n, 'ОНА ПОНЯЛА ОБМАН!', 'danger', `Она вернулась забрать вас! Закройте ставни (${n.warningSeconds} с)!`, n.warningSeconds);
          }
          n = log(n, 'Снаружи раздаётся звериный рык и визг — картошка раскрыта! Она вернулась второй раз — теперь она идёт за вами. Только ставни спасут!', 'danger');
        }
      }

      // ---- фазы сирены ----
      if (n.siren === 'warning') {
        if (!n.shuttersOpen) {
          n = shutterHit(n);
          if (n.phase === 'ending') return n;
        } else {
          n.warningLeft = Math.max(0, n.warningLeft - dt);
          if (n.warningLeft <= 0) {
            if (n.revengeMode) {
              return {
                ...log(n, 'Вы так и не закрыли ставни. Она вошла сквозь туман и забрала вас.', 'danger'),
                siren: 'breach', current: null, phase: 'ending', ending: 'taken', bookOpen: false, newspaperOpen: false,
              };
            }
            n = { ...n, siren: 'breach', current: null, bookOpen: false, newspaperOpen: false };
            n = toast(n, 'ОНО ВНУТРИ', 'danger', 'Ставни были открыты…');
            n = log(n, 'Сирена взвыла в последний раз. Дверь не открывалась — но в проёме окна уже стоит ОНО.', 'danger');
          }
        }
      } else if (n.siren === 'siege') {
        n.siegeLeft = Math.max(0, n.siegeLeft - dt);
        if (!n.phoneDone && n.phone === 'idle' && n.siegeLeft <= SIEGE_SECONDS - 6) {
          n = { ...n, phone: 'ringing' };
          n = log(n, n.revengeMode
            ? 'По старому телефону снова звонит оно… Сквозь звон трубки за стеной воют.'
            : 'Сквозь стук и вой пробивается телефонный звонок. Кто может звонить в такую ночь?..', 'danger');
        }
        if (n.siegeLeft <= 0) {
          if (n.revengeMode) {
            // Победа над обманутой сущностью: она утихла навсегда и даёт +100 к карме
            n = karma({
              ...n, siren: 'off', phone: 'idle', phoneDone: true, revengeMode: false, potatoSurvived: true,
              sirenTimes: [], sirenIdx: 0, recipientDone: true, timeFrozen: false,
              bookOpen: false, newspaperOpen: false,
            }, 100);
            n = toast(n, 'ОНА НЕ ВЕРНЁТСЯ НИКОГДА', 'good', 'Вой утих. Ставни можно открыть! +100 к карме', 9);
            n = log(n, '30 секунд стука и воя закончились. Снаружи — мёртвая тишина. Сущность поверженная вашей хитростью ушла навсегда. Бонус: +100 к карме!', 'good');
          } else {
            n = { ...n, siren: 'off', phone: 'idle', entityReflections: n.entityReflections + 1 };
            n = toast(n, 'ОНО УШЛО', 'good', 'Шаги удаляются. Ставни можно открыть.');
            n = log(n, 'Сирена смолкла. По металлу ещё долго скребут — потом шаги удаляются. Вы выдержали 30 секунд.', 'good');
          }
        }
      }

      if (n.phone === 'static') {
        n.phoneTimer = Math.max(0, n.phoneTimer - dt);
        if (n.phoneTimer <= 0) n.phone = 'idle';
      }

      // ---- сирена: в случайный момент, строго по скрытым часам ----
      let t = n.elapsed;
      if (n.endlessMode && t >= D && n.siren === 'off' && !n.current && n.revengeLeft <= 0 && !n.revengeMode && !n.elderPending) {
        const plan = buildShift(DIFFICULTIES.d8h, { torn: n.tornMedId, names: n.prevNames });
        n = { ...n, elapsed: 0, timeFrozen: false, visitors: { ...plan.visitors, elder: makeElder(0) }, queue: plan.queue, queueIdx: 0,
          shiftRxs: plan.shiftRxs, courierAt: plan.courierAt, courierDone: false, recipientAt: plan.recipientAt,
          recipientDone: false, sirenTimes: plan.sirenTimes, sirenIdx: 0, waitingHint: false,
          elderPending: false, ritualLetter: false, ritualItems: [], ritualStartedAt: null,
          tornMedId: plan.tornMedId, lastTorn: plan.tornMedId, prevNames: plan.names };
        t = 0;
      }
      const sirenAt = n.sirenTimes[n.sirenIdx];
      if (sirenAt !== undefined && t >= sirenAt && n.siren === 'off' && !n.timeFrozen && n.revengeLeft <= 0 && !n.revengeMode) {
        if (n.shuttersDamage >= 1) {
          const broken: GameState = { ...n, entityVisits: n.entityVisits + 1, shuttersDamage: 2, shuttersOpen: false, siren: 'breach', phase: 'ending', ending: 'taken', current: null, bookOpen: false, newspaperOpen: false, repairPhoneOpen: false };
          return log(broken, 'Она вернулась во второй раз. Повреждённые ставни разорвало одним ударом — металл рухнул внутрь аптеки.', 'danger');
        }
        n = {
          ...n, sirenIdx: n.sirenIdx + 1, entityVisits: n.entityVisits + 1, siren: 'warning', warningLeft: n.warningSeconds,
          phone: 'idle', phoneDone: false, bookOpen: false, newspaperOpen: false, repairPhoneOpen: false, repairDigits: '',
        };
        if (n.current) {
          const v = n.visitors[n.current.id];
          if (v.kind === 'courier' && n.heart === 'none') {
            n = { ...n, heart: 'counter', courierDone: true, elderPending: true, current: null, journalNew: true };
            n = log(n, 'Курьер всучил вам термоконтейнер: «Прячь! Я тут не останусь!» — и выбежал. Сердце на прилавке.', 'danger');
          } else {
            const fled = v.kind === 'customer' && !n.current.leavingUntil;
            const interruptedBandit = !!(
              fled && v.banditItem && n.ritualLetter && !n.ritualItems.includes(v.banditItem)
            );
            const interruptedId = interruptedBandit ? n.current.id : null;
            n = {
              ...n, current: null,
              queue: interruptedId ? [interruptedId, ...n.queue] : n.queue,
              elderPending: v.kind === 'elder' && !n.ritualLetter ? true : n.elderPending,
              arrived: fled ? n.arrived - 1 : n.arrived,
              recipientDone: v.kind === 'recipient' ? false : n.recipientDone,
            };
            n = log(n, interruptedBandit
              ? `${v.name} бросает всё и убегает от сирены. Его фальшивый рецепт ещё дождётся тебя после тревоги.`
              : `${v.name} бросает всё и выбегает, едва завыла сирена.`, 'info');
          }
        }
        if (!n.courierDone && n.heart === 'none') {
          n = { ...n, heart: 'counter', courierDone: true, elderPending: true, journalNew: true };
          n = log(n, 'Курьер оставил термоконтейнер у двери и растворился в тумане. Сердце на прилавке.', 'danger');
        }
        n = toast(n, 'СИРЕНА', 'danger', `Закройте ставни! ${n.warningSeconds} секунд`, n.warningSeconds);
        n = log(n, 'Над городом поднимается вой сирены. По инструкции — немедленно закрыть ставни.', 'danger');
      }

      // ---- конец смены: 06:00 не наступит, пока ночь не получит ответ ----
      if (!n.endlessMode && (n.timeFrozen || t >= D)) {
        // Полученное письмо открывает отдельную цепочку: неотпущенные бандиты
        // должны успеть подойти даже после остановки часов на 05:59.
        const ritualBanditsPending = n.ritualLetter && n.queue.slice(n.queueIdx).some(id => {
          const item = n.visitors[id]?.banditItem;
          return item !== undefined && !n.ritualItems.includes(item);
        });
        const currentBanditPending = !!(n.current && n.visitors[n.current.id]?.banditItem);
        // После победы над сущностью рассвету уже не мешают обычные посетители —
        // только незаконченные осады, письмо и специальные посетители, вызванные им.
        const pending = n.potatoSurvived
          ? (n.siren !== 'off' || n.revengeLeft > 0 || n.revengeMode || n.elderPending || ritualBanditsPending || currentBanditPending)
          : (n.siren !== 'off' || n.current !== null || !n.recipientDone || n.revengeLeft > 0 || n.revengeMode || n.elderPending || ritualBanditsPending);
        if (!pending) {
          if (n.karma <= n.karmaFloor) return checkKarma(n);
          return {
            ...n, phase: 'ending', ending: n.potatoSurvived ? 'potato' : n.deception ? 'deception' : 'dawn',
            elapsed: D, bookOpen: false, newspaperOpen: false,
          };
        }
        if (!n.timeFrozen) {
          const cur = n.current ? n.visitors[n.current.id] : null;
          n = { ...n, timeFrozen: true, elapsed: (D * 479.5) / 480 };
          const sub = n.siren === 'breach' ? '05:59. Оно ждёт сердце.'
            : cur?.kind === 'recipient' ? '05:59. Он ждёт вашего ответа.'
            : '05:59. Ночь ещё не отпустила вас.';
          n = toast(n, 'ЧАСЫ ОСТАНОВИЛИСЬ', 'danger', sub, 8);
          n = log(n, 'Стрелка дрогнула на 05:59 и замерла. Рассвет не наступит, пока ночь не получит ответ.', 'danger');
        }
        if (n.elderPending && !n.current && n.siren === 'off' && n.shuttersOpen) {
          n = spawn({ ...n, elderPending: false }, 'elder');
          return n;
        }
        if (!n.recipientDone && !n.current && n.siren === 'off') {
          if (n.shuttersOpen) {
            n = spawn({ ...n, recipientDone: true }, 'recipient');
            return n;
          } else if (!n.waitingHint) {
            n = { ...n, waitingHint: true };
            n = toast(n, 'ЗА СТАВНЯМИ КТО-ТО ЖДЁТ', 'info', 'Он очень терпелив. Откройте ставни.', 10);
          }
        }
        if (n.ritualLetter && !n.current && n.siren === 'off' && n.shuttersOpen) {
          const banditIndex = n.queue.findIndex((id, i) => {
            if (i < n.queueIdx) return false;
            const item = n.visitors[id]?.banditItem;
            return item !== undefined && !n.ritualItems.includes(item);
          });
          if (banditIndex >= 0) {
            const id = n.queue[banditIndex];
            const queue = [...n.queue];
            queue.splice(banditIndex, 1);
            return spawn({ ...n, queue }, id);
          }
        }
        return checkKarma(n);
      }

      // ---- новые посетители (пока сущность жуёт картошку или идёт за вами — никто не приходит) ----
      const calm = n.revengeLeft <= 0 && !n.revengeMode;
      const free = !n.current && n.siren === 'off' && n.shuttersOpen && calm;
      if (free) {
        if (n.elderPending) {
          n = spawn({ ...n, elderPending: false }, 'elder');
        } else if (!n.courierDone && t >= n.courierAt) {
          n = spawn(n, 'courier');
        } else if (!n.recipientDone && t >= n.recipientAt) {
          n = spawn({ ...n, recipientDone: true }, 'recipient');
        } else {
          // Пока письмо не получено, пропускаем ожидающих бандитов, но не удаляем их
          // из очереди: обычные покупатели и доставка Х-01 должны идти своим чередом.
          const pendingStart = n.queueIdx;
          let dueIndex = -1;
          for (let i = pendingStart; i < n.queue.length; i++) {
            const id = n.queue[i];
            const visitor = n.visitors[id];
            if (visitor && t >= visitor.at && (!visitor.banditItem || (n.ritualLetter && !n.ritualItems.includes(visitor.banditItem)))) {
              dueIndex = i;
              break;
            }
          }
          if (dueIndex >= 0) {
            const nextId = n.queue[dueIndex];
            const queue = [...n.queue];
            queue.splice(dueIndex, 1);
            // Удаляем только реально появившегося посетителя. Заблокированные
            // бандиты остаются в очереди и станут доступны после получения письма.
            n = spawn({ ...n, queue }, nextId);
          }
        }
      } else if (!n.recipientDone && t >= n.recipientAt && !n.waitingHint && n.siren === 'off' && !n.shuttersOpen && !n.current) {
        n = { ...n, waitingHint: true };
        n = toast(n, 'ЗА СТАВНЯМИ КТО-ТО ЖДЁТ', 'info', 'Он терпелив. Откройте, когда будете готовы.', 8);
      }
      return checkKarma(n);
    }
    default:
      return s;
  }
}

/* ---------- сохранение (важно для смен на 2 и 8 часов) ---------- */
const SAVE_KEY = 'apteka24-save-v6';
const META_KEY = 'apteka24-meta-v4';

export function readSave(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const st = JSON.parse(raw) as GameState;
    if (st && st.phase === 'shift' && st.visitors && Array.isArray(st.queue) && st.shiftRxs) {
      return { ...baseState(), ...st };
    }
  } catch { /* нет сохранения */ }
  return null;
}
export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* noop */ }
}

function initState(): GameState {
  const b = baseState();
  try {
    const raw = localStorage.getItem(META_KEY);
    if (raw) {
      const m = JSON.parse(raw) as { names?: string[]; torn?: string };
      if (Array.isArray(m.names)) b.prevNames = m.names.slice(0, 220);
      if (m.torn && m.torn in MEDICATIONS) b.lastTorn = m.torn as MedId;
    }
  } catch { /* noop */ }
  return b;
}

export function useGame() {
  const [state, dispatch] = useReducer(reducer, undefined, initState);
  const last = useRef(0);

  // игровой такт по реальным часам
  useEffect(() => {
    if (state.phase !== 'shift' || state.paused) return;
    last.current = performance.now();
    const int = window.setInterval(() => {
      const t = performance.now();
      const dt = Math.min(1, (t - last.current) / 1000);
      last.current = t;
      dispatch({ type: 'TICK', dt });
    }, 250);
    return () => clearInterval(int);
  }, [state.phase, state.paused]);

  // вкладка скрыта — смена встаёт на паузу
  useEffect(() => {
    const onVis = () => { if (document.hidden) dispatch({ type: 'SET_PAUSE', value: true }); };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // автосохранение каждые ~5 секунд смены
  const bucket = state.phase === 'shift' ? Math.floor(state.now / 5) : -1;
  useEffect(() => {
    try {
      if (state.phase === 'shift') localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      else if (state.phase === 'ending') localStorage.removeItem(SAVE_KEY);
    } catch { /* noop */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bucket, state.phase, state.paused]);

  // память о прошлой смене: имена посетителей и вырванный лист не повторяются
  useEffect(() => {
    try {
      localStorage.setItem(META_KEY, JSON.stringify({ names: state.prevNames, torn: state.lastTorn }));
    } catch { /* noop */ }
  }, [state.prevNames, state.lastTorn]);

  return { state, dispatch };
}
