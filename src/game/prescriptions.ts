/* Врачи, эталоны препаратов, две печати и генератор рецептов */
import { pick, rint, type Rand } from './data';

export type DoctorId = 'verbovskaya' | 'korneev' | 'safonova' | 'gromov';
export type MedId = 'validol' | 'corvalol' | 'analgin' | 'levomycetin' | 'coal' | 'tramadol' | 'phenazepam' | 'nitro';

export type ForgeType =
  | 'none'
  | 'sig_scrawl'      // неумелая подделка росчерка
  | 'sig_mirror'      // росчерк переведён зеркально
  | 'sig_wrong_doc'   // расписался другой врач
  | 'dose'            // неверная дозировка (только если лист препарата цел)
  | 'rx_spravka_rect' // прямоугольный штамп «ДЛЯ СПРАВОК»
  | 'rx_spravka_tri'  // треугольная, но «ДЛЯ СПРАВОК»
  | 'rx_missing'      // нет печати «ДЛЯ РЕЦЕПТОВ»
  | 'doc_other'       // личная печать другого врача
  | 'doc_square'      // квадратная «личная печать»
  | 'doc_missing';    // нет личной печати врача

export type CircleZone = 'signature' | 'docStamp' | 'rxStamp' | 'dose' | 'valid';
export type DocStampShape = 'round' | 'square' | 'none';
export type RxStampKind = 'recipe_tri' | 'spravka_rect' | 'spravka_tri' | 'none';

export interface DoctorDef {
  id: DoctorId;
  shortName: string;
  fullName: string;
  role: string;
  department: string;
  monogram: string; // на личной круглой печати
  realPath: string;
  scrawlPath: string;
  hasDot?: { cx: number; cy: number };
  traits: string[];
  fakeHint: string;
}

export const DOCTORS: Record<DoctorId, DoctorDef> = {
  verbovskaya: {
    id: 'verbovskaya', shortName: 'д-р Вербовская Е. А.', fullName: 'Вербовская Елена Андреевна',
    role: 'Дежурный терапевт', department: 'Приёмный покой', monogram: 'ВЕА',
    realPath: 'M8 28 C8 8 18 5 20 14 C22 23 13 30 22 26 C30 22 31 11 38 14 C44 17 42 26 50 23 C58 20 59 12 66 15 C72 18 71 25 80 22 C86 20 90 15 95 18 M26 34 C46 31 70 31 94 32',
    scrawlPath: 'M9 27 L14 9 L21 26 L29 12 L36 27 L46 13 L53 26 L64 15 L71 25 L82 19 M28 34 L52 35',
    traits: ['Высокая плавная петля в начале', 'Три мягкие волны без острых углов', 'Длинная черта снизу почти до края'],
    fakeHint: 'У Вербовской нет острых зубцов, а нижняя черта тянется почти до правого края.',
  },
  korneev: {
    id: 'korneev', shortName: 'д-р Корнеев М. С.', fullName: 'Корнеев Михаил Сергеевич',
    role: 'Хирург', department: 'Хирургический корпус', monogram: 'КМС',
    realPath: 'M10 32 L12 7 L19 27 L29 9 L37 27 L48 10 L57 27 L69 12 L78 26 L92 22 M76 13 L89 31 M89 13 L76 31',
    scrawlPath: 'M10 30 C12 10 20 10 23 24 C26 30 32 12 39 24 C45 30 52 13 60 24 C67 29 75 16 88 22',
    traits: ['Три острых пика «пилой»', 'Ни одной круглой петли', 'Перекрест «✕» на правом хвосте'],
    fakeHint: 'У Корнеева зубцы острые, как пила, а в конце обязательно стоит перекрест «✕».',
  },
  safonova: {
    id: 'safonova', shortName: 'д-р Сафонова Н. И.', fullName: 'Сафонова Нина Ильинична',
    role: 'Невролог-токсиколог', department: 'Отд. острых отравлений', monogram: 'СНИ',
    realPath: 'M22 22 C8 8 8 34 22 22 C36 8 36 34 22 22 C32 16 40 28 48 20 C55 13 61 27 69 21 C75 17 80 23 84 22',
    scrawlPath: 'M14 24 C12 9 30 9 28 24 C27 31 38 15 47 24 C56 31 66 15 76 24 L87 20',
    hasDot: { cx: 91, cy: 22 },
    traits: ['Два кольца «восьмёркой» слева', 'Короткая змейка без подчёркивания', 'Жирная точка в самом конце'],
    fakeHint: 'У Сафоновой слева два кольца «восьмёркой», а после росчерка стоит жирная точка.',
  },
  gromov: {
    id: 'gromov', shortName: 'д-р Громов В. П.', fullName: 'Громов Виктор Павлович',
    role: 'Зав. отделением №4', department: 'Трансплантология', monogram: 'ГВП',
    realPath: 'M8 29 L18 5 L22 27 C28 14 38 10 42 23 C46 14 56 12 61 23 L88 15 M16 32 L90 30 M20 36 L86 35',
    scrawlPath: 'M10 27 L15 13 L19 25 L27 16 L33 24 L43 15 L50 24 L63 18 L78 19 M18 33 L82 34',
    traits: ['Высокий острый шпиль в начале', 'Длинный выброс вправо-вверх', 'ДВЕ параллельные черты снизу'],
    fakeHint: 'У Громова высокий стартовый шпиль и всегда ДВЕ черты подчёркивания.',
  },
};
export const DOCTOR_LIST: DoctorId[] = ['verbovskaya', 'korneev', 'safonova', 'gromov'];

export interface MedSpec {
  id: MedId;
  code: string;
  name: string;
  casual: string;
  validDose: string;
  form: string;
  category: string;
  allowedDoctors: DoctorId[];
  fake: { med: string; dose: string; reason: string };
  notes: string;
  stub: string;
}

export const MEDICATIONS: Record<MedId, MedSpec> = {
  validol: {
    id: 'validol', code: 'Н-13/01', name: 'Валидол 60 мг', casual: 'валидол',
    validDose: '№20 · под язык при болях', form: 'Таблетки подъязычные', category: 'Кардиологическое · общий учёт',
    allowedDoctors: ['verbovskaya', 'gromov'],
    fake: { med: 'Валидол 240 мг', dose: '№100 · по 5 таб. сразу', reason: 'Завышены дозировка и фасовка: по эталону — Валидол 60 мг, №20.' },
    notes: 'Не более одной упаковки №20 в руки за ночь.', stub: 'ЛИСТ №01 · ВАЛ…',
  },
  corvalol: {
    id: 'corvalol', code: 'Н-13/02', name: 'Корвалол, капли 25 мл', casual: 'корвалол',
    validDose: '1 фл. · 20 капель на ночь', form: 'Капли для приёма внутрь', category: 'Седативное · ограниченный отпуск',
    allowedDoctors: ['gromov', 'verbovskaya'],
    fake: { med: 'Корвалол, капли 25 мл', dose: '12 фл. · по 150 капель', reason: 'Запрещённый объём: по эталону — 1 флакон, 20 капель на ночь.' },
    notes: 'Содержит фенобарбитал — строго один флакон.', stub: 'ЛИСТ №02 · КОРВ…',
  },
  analgin: {
    id: 'analgin', code: 'Н-13/03', name: 'Анальгин 500 мг', casual: 'анальгин',
    validDose: '№10 · по 1 таб. при боли', form: 'Таблетки', category: 'Анальгетик · общий учёт',
    allowedDoctors: ['verbovskaya', 'korneev'],
    fake: { med: 'Анальгин 5000 мг', dose: '№90 · по 6 таб. каждый час', reason: 'Такой дозировки не существует: по эталону — Анальгин 500 мг, №10.' },
    notes: 'Одна конвалюта №10. Не путать с ампулами.', stub: 'ЛИСТ №03 · АНАЛ…',
  },
  levomycetin: {
    id: 'levomycetin', code: 'Н-13/04', name: 'Левомицетин 250 мг', casual: 'левомицетин',
    validDose: '№20 · 4 раза в день', form: 'Таблетки', category: 'Антибиотик',
    allowedDoctors: ['korneev', 'safonova'],
    fake: { med: 'Левомицетин 2500 мг', dose: '№80 · каждые 2 часа', reason: 'Опасная дозировка: по эталону — 250 мг, №20 · 4 раза в день.' },
    notes: 'Курс №20, превышение разовой дозы недопустимо.', stub: 'ЛИСТ №04 · ЛЕВО…',
  },
  coal: {
    id: 'coal', code: 'Н-13/05', name: 'Активированный уголь 250 мг', casual: 'активированный уголь',
    validDose: '№30 · 1 таб. на 10 кг веса', form: 'Таблетки', category: 'Энтеросорбент · неотложная помощь',
    allowedDoctors: ['safonova', 'verbovskaya'],
    fake: { med: 'Активированный уголь, р-р', dose: '№200 амп. · внутривенно', reason: 'Абсурдная форма: уголь отпускают в таблетках №30, а не в ампулах внутривенно.' },
    notes: 'Ночной лимит при отравлениях — стандарт №30.', stub: 'ЛИСТ №05 · АКТИВ…',
  },
  tramadol: {
    id: 'tramadol', code: 'Н-13/06-С', name: 'Трамадол 100 мг/мл', casual: 'трамадол',
    validDose: '№5 амп. · строго по назначению', form: 'Раствор для инъекций', category: 'Строгий предметно-количественный учёт',
    allowedDoctors: ['safonova', 'korneev'],
    fake: { med: 'Трамадол 500 мг/мл', dose: '№30 амп. · без ограничений', reason: 'Грубая подделка строгого учёта: разрешено только 100 мг/мл, №5 амп.' },
    notes: 'Самый частый объект подделок. Проверять всё.', stub: 'ЛИСТ №06 · ТРАМ…',
  },
  phenazepam: {
    id: 'phenazepam', code: 'Н-13/07-С', name: 'Феназепам 1 мг', casual: 'феназепам',
    validDose: '№10 · 1 таб. перед сном', form: 'Таблетки', category: 'Транквилизатор · строгий учёт',
    allowedDoctors: ['safonova', 'gromov'],
    fake: { med: 'Феназепам 10 мг', dose: '№50 · по 3 таб. днём и ночью', reason: 'Десятикратная доза: по эталону — Феназепам 1 мг, №10 · 1 таб. перед сном.' },
    notes: 'Только №10. За ним приходят чаще всего ночью.', stub: 'ЛИСТ №07 · ФЕНА…',
  },
  nitro: {
    id: 'nitro', code: 'Н-13/08', name: 'Нитроглицерин 0,5 мг', casual: 'нитроглицерин',
    validDose: '№40 · 1 таб. под язык при приступе', form: 'Таблетки подъязычные', category: 'Кардиологическое · неотложное',
    allowedDoctors: ['gromov', 'korneev'],
    fake: { med: 'Нитроглицерин 50 мг', dose: '№200 · по 4 таб. сразу', reason: 'Смертельная доза: по эталону — 0,5 мг, №40 · по одной таблетке.' },
    notes: 'Хранить в тёмном флаконе. Один тюбик №40.', stub: 'ЛИСТ №08 · НИТР…',
  },
};
export const MED_LIST: MedId[] = ['validol', 'corvalol', 'analgin', 'levomycetin', 'coal', 'tramadol', 'phenazepam', 'nitro'];

export const FORGE_POOL: ForgeType[] = [
  'sig_scrawl', 'sig_wrong_doc', 'rx_spravka_rect', 'doc_other', 'dose',
  'sig_mirror', 'rx_spravka_tri', 'rx_missing', 'doc_square', 'doc_missing',
];

export interface GeneratedRx {
  num: string;
  patient: string;
  medId?: MedId;
  med: string;
  dose: string;
  doctorId: DoctorId;          // врач, напечатанный в бланке
  signatureDoctorId: DoctorId; // чей росчерк реально стоит
  sigVariant: 'real' | 'scrawl' | 'mirror';
  docStamp: { shape: DocStampShape; doctorId: DoctorId };
  rxStamp: RxStampKind;
  forged: boolean;
  forgeType: ForgeType;
  circleZone: CircleZone;
  mistakeExplanation: string;
  shortWhy: string;
  special?: boolean;
}

const P_SUR = ['Синицын', 'Крылов', 'Ткачук', 'Морозов', 'Гусев', 'Лебедев', 'Зайцев', 'Волков', 'Соловьёв', 'Козлов', 'Белов', 'Комаров', 'Орлов', 'Сорокин', 'Фролов', 'Жилин'];
const INIT = ['А', 'В', 'Г', 'Д', 'Е', 'И', 'К', 'Л', 'М', 'Н', 'О', 'П', 'Р', 'С', 'Т', 'Ф'];

export function makeRx(medId: MedId, forgeType: ForgeType, rand: Rand): GeneratedRx {
  const spec = MEDICATIONS[medId];
  const docId = pick(spec.allowedDoctors, rand);
  const doc = DOCTORS[docId];
  const others = DOCTOR_LIST.filter(d => d !== docId);
  const fem = rand() < 0.45;
  const rx: GeneratedRx = {
    num: `${rint(1000, 9899, rand)}-Н`,
    patient: `${pick(P_SUR, rand)}${fem ? 'а' : ''} ${pick(INIT, rand)}. ${pick(INIT, rand)}.`,
    medId, med: spec.name, dose: spec.validDose,
    doctorId: docId, signatureDoctorId: docId, sigVariant: 'real',
    docStamp: { shape: 'round', doctorId: docId },
    rxStamp: 'recipe_tri',
    forged: false, forgeType: 'none', circleZone: 'valid',
    mistakeExplanation: `Рецепт был подлинным: росчерк и круглая личная печать «${doc.monogram}» (${doc.shortName}) совпадают с Книгой, стоит треугольная печать «ДЛЯ РЕЦЕПТОВ», дозировка по эталону.`,
    shortWhy: 'подлинный рецепт',
  };
  if (forgeType === 'none') return rx;
  rx.forged = true;
  rx.forgeType = forgeType;
  switch (forgeType) {
    case 'sig_scrawl':
      rx.sigVariant = 'scrawl'; rx.circleZone = 'signature';
      rx.mistakeExplanation = `Подделан росчерк (${doc.shortName}). ${doc.fakeHint}`;
      rx.shortWhy = 'подделан росчерк врача';
      break;
    case 'sig_mirror':
      rx.sigVariant = 'mirror'; rx.circleZone = 'signature';
      rx.mistakeExplanation = `Подпись (${doc.shortName}) переведена через кальку зеркально — весь росчерк смотрит в обратную сторону.`;
      rx.shortWhy = 'зеркальная подпись';
      break;
    case 'sig_wrong_doc': {
      const imp = DOCTORS[pick(others, rand)];
      rx.signatureDoctorId = imp.id; rx.circleZone = 'signature';
      rx.mistakeExplanation = `В бланке указан ${doc.shortName}, а росчерк принадлежит другому врачу (${imp.shortName}).`;
      rx.shortWhy = 'расписался другой врач';
      break;
    }
    case 'dose':
      rx.med = spec.fake.med; rx.dose = spec.fake.dose; rx.circleZone = 'dose';
      rx.mistakeExplanation = spec.fake.reason;
      rx.shortWhy = 'фальшивая дозировка';
      break;
    case 'rx_spravka_rect':
      rx.rxStamp = 'spravka_rect'; rx.circleZone = 'rxStamp';
      rx.mistakeExplanation = 'Вместо треугольной печати «ДЛЯ РЕЦЕПТОВ» стоит прямоугольный штамп «ДЛЯ СПРАВОК». По справочному штампу лекарства не отпускают.';
      rx.shortWhy = 'штамп «ДЛЯ СПРАВОК»';
      break;
    case 'rx_spravka_tri':
      rx.rxStamp = 'spravka_tri'; rx.circleZone = 'rxStamp';
      rx.mistakeExplanation = 'Печать треугольная, но на ней выбито «ДЛЯ СПРАВОК», а не «ДЛЯ РЕЦЕПТОВ». Читайте надпись, а не только форму.';
      rx.shortWhy = 'печать «ДЛЯ СПРАВОК»';
      break;
    case 'rx_missing':
      rx.rxStamp = 'none'; rx.circleZone = 'rxStamp';
      rx.mistakeExplanation = 'Нет треугольной печати «ДЛЯ РЕЦЕПТОВ» — без неё бланк недействителен.';
      rx.shortWhy = 'нет печати «ДЛЯ РЕЦЕПТОВ»';
      break;
    case 'doc_other': {
      const imp = DOCTORS[pick(others, rand)];
      rx.docStamp = { shape: 'round', doctorId: imp.id }; rx.circleZone = 'docStamp';
      rx.mistakeExplanation = `Личная печать не того врача: в бланке ${doc.shortName}, а на оттиске монограмма «${imp.monogram}» (${imp.shortName}).`;
      rx.shortWhy = 'чужая личная печать';
      break;
    }
    case 'doc_square':
      rx.docStamp = { shape: 'square', doctorId: docId }; rx.circleZone = 'docStamp';
      rx.mistakeExplanation = 'Личная печать врача всегда КРУГЛАЯ. Квадратный оттиск — самодельное клише.';
      rx.shortWhy = 'квадратная печать врача';
      break;
    case 'doc_missing':
      rx.docStamp = { shape: 'none', doctorId: docId }; rx.circleZone = 'docStamp';
      rx.mistakeExplanation = 'Нет круглой личной печати врача — рецепт недействителен.';
      rx.shortWhy = 'нет личной печати врача';
      break;
  }
  return rx;
}

export function makeRecipientRx(): GeneratedRx {
  return {
    num: 'Х-01/13', patient: 'Савельев И. Д.',
    med: 'Сердце человеческое', dose: '1 шт. · пересадка, по жизненным показаниям',
    doctorId: 'gromov', signatureDoctorId: 'gromov', sigVariant: 'real',
    docStamp: { shape: 'round', doctorId: 'gromov' }, rxStamp: 'recipe_tri',
    forged: false, forgeType: 'none', circleZone: 'valid',
    mistakeExplanation: 'Подлинный спецрецепт категории Х-01 за подписью зав. отделением д-ра Громова В. П.',
    shortWhy: 'подлинный спецрецепт Х-01', special: true,
  };
}
