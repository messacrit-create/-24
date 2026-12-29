/* Базовые типы, сложности, утилиты и тексты «Ночной аптеки №24» */

export type HeartState = 'none' | 'counter' | 'fridge' | 'entity' | 'human' | 'potato';
export type SirenPhase = 'off' | 'warning' | 'siege' | 'breach';
export type PhoneState = 'idle' | 'ringing' | 'static';
export type EndingId = 'dawn' | 'deception' | 'no-heart' | 'refused' | 'karma' | 'potato' | 'taken' | 'ritual';
export type Tone = 'good' | 'bad' | 'info' | 'danger';
export type DifficultyId = 'd8m' | 'd30m' | 'd2h' | 'd8h';

export interface Difficulty {
  id: DifficultyId;
  label: string;   // «8 часов за 8 минут»
  short: string;   // «8 МИНУТ»
  nick: string;
  seconds: number; // сколько реальных секунд длится смена 22:00 → 06:00
  customers: number;
  sirens: number;
  karmaFloor: number;
  warning: number; // секунд на закрытие ставней
  patience: [number, number];
  blurb: string;
}

export const DIFFICULTIES: Record<DifficultyId, Difficulty> = {
  d8m: {
    id: 'd8m', label: '8 часов за 8 минут', short: '8 МИНУТ', nick: 'СТАЖЁР',
    seconds: 480, customers: 8, sirens: 2, karmaFloor: -50, warning: 8, patience: [44, 54],
    blurb: 'Быстрая смена. Очередь не ждёт, думать некогда.',
  },
  d30m: {
    id: 'd30m', label: '8 часов за 30 минут', short: '30 МИНУТ', nick: 'ПРОВИЗОР',
    seconds: 1800, customers: 20, sirens: 3, karmaFloor: -50, warning: 9, patience: [64, 84],
    blurb: 'Обычная ночь. Три сирены и время на сверку.',
  },
  d2h: {
    id: 'd2h', label: '8 часов за 2 часа', short: '2 ЧАСА', nick: 'НОЧНОЙ ДОЗОР',
    seconds: 7200, customers: 46, sirens: 5, karmaFloor: -100, warning: 10, patience: [100, 140],
    blurb: 'Долгое дежурство. Тишина между визитами давит сильнее сирены.',
  },
  d8h: {
    id: 'd8h', label: '8 часов за 8 часов', short: '8 ЧАСОВ', nick: 'РЕАЛЬНОЕ ВРЕМЯ',
    seconds: 28800, customers: 96, sirens: 8, karmaFloor: -100, warning: 12, patience: [180, 300],
    blurb: 'Настоящая ночная смена, минута в минуту. До рассвета доживают не все.',
  },
};
export const DIFFICULTY_ORDER: DifficultyId[] = ['d8m', 'd30m', 'd2h', 'd8h'];

export const SIEGE_SECONDS = 30;

/* ---------- случайность ---------- */
export type Rand = () => number;
export function mulberry32(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function pick<T>(arr: readonly T[], r: Rand): T {
  return arr[Math.floor(r() * arr.length)];
}
export function shuffle<T>(arr: readonly T[], r: Rand): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
export function rint(lo: number, hi: number, r: Rand): number {
  return lo + Math.floor(r() * (hi - lo + 1));
}

/* ---------- часы ---------- */
export function clockAt(elapsed: number, total: number): string {
  const mins = Math.min(480, Math.max(0, Math.floor((elapsed / total) * 480)));
  const h = (22 + Math.floor(mins / 60)) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
export function fmtReal(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h} ч ${String(m).padStart(2, '0')} мин`;
  if (m > 0) return `${m} мин ${String(s % 60).padStart(2, '0')} с`;
  return `${s} с`;
}

/* ---------- тексты ---------- */
export const INTRO_PAGES: { title: string; text: string[] }[] = [
  {
    title: 'ПЕРВАЯ НОЧЬ',
    text: [
      'Город уснул ещё до десяти. Фонари на перекрёстке горят через один, панельки стоят чёрными зубами, и только зелёный крест аптеки №24 светит тем, кому не спится.',
      'Вас зовут Даниил. Сегодня вы вышли на работу ночным фармацевтом — и это ваша первая ночная смена. Прежняя провизор, Лариса, уволилась неделю назад. Без объяснений. Оставила халат, ключи и записку.',
      '«Смена с 22:00 до 06:00. Ничего сложного», — сказали в отделе кадров. Почему-то голос кадровика дрожал.',
    ],
  },
  {
    title: 'ЗАПИСКА ЛАРИСЫ',
    text: ['Записка приколота к кассе кнопкой. Почерк торопливый, местами продавлен насквозь:'],
  },
  {
    title: 'ПРИЛАВОК',
    text: [
      'Под столом Даниил ставит свой старый дорожный рюкзак. Внутри — свёрнутая в фольгу печёная картошка, которую мама собрала ему на смену, и любимая книга: «Сердца в морозильнике» Степана Королева. Он бережёт её с юности и перечитывает в самые тихие часы.',
      'Книга в рюкзаке не похожа на обычный роман: чёрная обложка, красная пентаграмма и потёртые уголки. Даниил уверен, что знает её наизусть, но сегодня почему-то не помнит последнюю страницу.',
      'На прилавке остаются только рабочая Книга провизора и вечерняя газета. В углу шипит кассетник — медленный ночной ритм глушит гул пустой улицы. На часах 21:58.',
    ],
  },
  {
    title: '22:00',
    text: [
      'Ключ поворачивается в замке. Лампа над прилавком гудит и разгорается больным зеленоватым светом. Старый холодильник щёлкает реле: −4.0°C.',
      'Где-то далеко, на границе слуха, воет ветер. Или не ветер.',
      'Ваша первая ночная смена начинается.',
    ],
  },
];

export const LARISA_RULES = [
  'Эталоны, подписи и личные печати четырёх врачей ГБ №13 — в кожаной Книге на прилавке. Книгу и чужой рецепт разом открытыми не удержишь — запоминай.',
  'На рецепте ДВЕ печати: круглая личная печать врача и треугольная «ДЛЯ РЕЦЕПТОВ». Штамп «ДЛЯ СПРАВОК» — подделка, какой бы формы он ни был.',
  'Кто-то каждую смену вырывает из Книги по листу. Нет листа препарата — сличай росчерк и печати до последнего штриха.',
  'Воет сирена — сразу ставни. Что бы ни стучало — НЕ ОТКРЫВАЙ 30 секунд. Она воет, когда захочет: по часам не угадаешь.',
  'Спецдоставку Х-01 — сразу в холодильник (−4°C). А зазвонит телефон в сирену… береги нервы.',
  'Только после того, как получишь моё письмо, начнут приходить трое ребят со двора. Я договорилась с ними заранее: за лекарства, отпущенные по их фальшивым рецептам, они оставят в твоём рюкзаке три вещи для обряда — белый мел, металлическую пыль и особый нож. Каждый принесёт свою часть. До письма их не жди.',
];

export function rankFor(karma: number, possible: number): { rank: string; title: string } {
  const pct = possible > 0 ? karma / possible : 0;
  if (pct >= 0.9) return { rank: 'S', title: 'Хранитель ночной смены' };
  if (pct >= 0.7) return { rank: 'A', title: 'Надёжный фармацевт' };
  if (pct >= 0.5) return { rank: 'B', title: 'Старательный новичок' };
  if (pct >= 0.25) return { rank: 'C', title: 'Сомнительный дежурный' };
  return { rank: 'D', title: 'Опасный для пациентов' };
}

export interface LogEntry { t: string; text: string; tone: Tone; }
