/* Процедурные посетители: архетипы постсоветской ночи, имена, реплики и пиксельная внешность */
import { pick, type Rand } from './data';

export type Hair = 'short' | 'bald' | 'sides' | 'long' | 'bob' | 'bun' | 'curly';
export type Hat = 'none' | 'ushanka' | 'kepka' | 'petushok' | 'platok' | 'hood' | 'beret' | 'furazhka' | 'nurse' | 'shlyapa';
export type Clothes = 'coat' | 'vatnik' | 'tracksuit' | 'leather' | 'uniform' | 'whitecoat' | 'sweater' | 'raincoat' | 'suit' | 'shawl';
export type Eyes = 'normal' | 'tired' | 'shifty' | 'wide' | 'squint' | 'dead';
export type Brows = 'flat' | 'angry' | 'sad' | 'thick';
export type Mouth = 'flat' | 'frown' | 'smirk' | 'open' | 'gold';
export type Facial = 'none' | 'stubble' | 'mustache' | 'beard' | 'bigbeard';
export type Extra = 'glasses' | 'scar' | 'bruise' | 'cig' | 'bandage' | 'mole' | 'wrinkles' | 'earring' | 'rednose' | 'blush';
export type Age = 'young' | 'mid' | 'old';
type Sex = 'm' | 'f';

export interface PixelLook {
  seed: number;
  sex: Sex;
  age: Age;
  skin: number;      // индекс палитры кожи
  hair: Hair;
  hairColor: number; // индекс палитры волос
  hat: Hat;
  hatColor: string;
  clothes: Clothes;
  clothesColor: string;
  accent: string;
  eyes: Eyes;
  brows: Brows;
  mouth: Mouth;
  facial: Facial;
  extras: Extra[];
}

export interface VisitorDef {
  id: string;
  kind: 'customer' | 'courier' | 'recipient' | 'elder';
  banditItem?: 'chalk' | 'metalDust' | 'knife';
  arch: string;
  name: string;
  tag: string;
  look: PixelLook;
  lines: string[];
  thanks: string; // выдали по подлинному
  angry: string;  // отказали по подлинному
  smug: string;   // выдали по подделке
  caught: string; // отказали по подделке
  patience: number;
  at: number;
}

export interface VisitorBase {
  arch: string; name: string; tag: string; look: PixelLook;
  greet: string; ask: string; thanks: string; angry: string; smug: string; caught: string;
}

const M_FIRST = ['Николай', 'Виктор', 'Сергей', 'Анатолий', 'Геннадий', 'Борис', 'Владимир', 'Юрий', 'Валерий', 'Пётр', 'Степан', 'Леонид', 'Аркадий', 'Фёдор', 'Михаил', 'Григорий', 'Эдуард', 'Олег', 'Вячеслав', 'Роман'];
const M_PATR = ['Иванович', 'Петрович', 'Степанович', 'Фёдорович', 'Ильич', 'Семёнович', 'Борисович', 'Матвеевич', 'Аркадьевич', 'Захарович', 'Николаевич', 'Кузьмич'];
const F_FIRST = ['Зинаида', 'Клавдия', 'Тамара', 'Валентина', 'Нина', 'Раиса', 'Людмила', 'Галина', 'Антонина', 'Лидия', 'Таисия', 'Вера', 'Зоя', 'Римма', 'Светлана', 'Ирина', 'Ольга', 'Надежда', 'Алевтина', 'Фаина'];
const F_PATR = ['Ивановна', 'Петровна', 'Степановна', 'Фёдоровна', 'Ильинична', 'Семёновна', 'Борисовна', 'Матвеевна', 'Аркадьевна', 'Захаровна', 'Николаевна', 'Кузьминична'];
const SUR = ['Гусев', 'Морозов', 'Ткачук', 'Зубов', 'Крюков', 'Лаптев', 'Сычёв', 'Барсуков', 'Шилов', 'Жуков', 'Носов', 'Ершов', 'Кротов', 'Рябов', 'Копылов', 'Дроздов', 'Савчук', 'Мельник', 'Грачёв', 'Быков'];
const F_SHORT = ['Зина', 'Клава', 'Тома', 'Валя', 'Нина', 'Рая', 'Люда', 'Галя', 'Тоня', 'Лида', 'Тася', 'Вера', 'Зоя', 'Нюра', 'Шура', 'Дуся'];
const M_OLD = ['Матвей', 'Егор', 'Кузьма', 'Захар', 'Пахом', 'Архип', 'Игнат', 'Семён', 'Трофим', 'Прохор', 'Макар', 'Фома'];
const M_SHORT = ['Коля', 'Вася', 'Гена', 'Жора', 'Миша', 'Петя', 'Витя', 'Толя', 'Лёня', 'Боря', 'Саша', 'Федя', 'Юра', 'Валера'];
const NICKS = ['Толян', 'Серый', 'Витёк', 'Колян', 'Вован', 'Димон', 'Санёк', 'Лёха', 'Жека', 'Гарик', 'Стасик', 'Рыжий', 'Косой', 'Батон', 'Шкет', 'Малой', 'Кирпич', 'Гвоздь'];
const F_YOUNG = ['Аня', 'Катя', 'Лена', 'Оля', 'Маша', 'Юля', 'Света', 'Даша', 'Наташа', 'Ира', 'Таня', 'Вика'];
const M_YOUNG = ['Паша', 'Костя', 'Миша', 'Артём', 'Игорёк', 'Денис', 'Слава', 'Женя', 'Андрей', 'Максим', 'Гоша', 'Рома'];
const F_NAMES = ['Ольга', 'Наталья', 'Ирина', 'Елена', 'Татьяна', 'Марина', 'Оксана', 'Светлана', 'Людмила', 'Алла', 'Жанна', 'Инна'];
const JOBS = ['Слесарь', 'Токарь', 'Сварщик', 'Крановщик', 'Кочегар', 'Электрик', 'Монтёр', 'Грузчик'];
const RANKS = ['Сержант', 'Старшина', 'Лейтенант', 'Участковый', 'Прапорщик', 'Капитан'];
const MED_JOBS = ['Медсестра', 'Санитарка', 'Фельдшер', 'Акушерка'];
const DRIVERS = ['Таксист', 'Дальнобойщик', 'Водитель', 'Шофёр'];
const STRANGERS = ['Бледный мужчина', 'Человек в чёрном пальто', 'Незнакомец в шляпе', 'Молчаливый гражданин', 'Мужчина без тени', 'Гость с мокрыми рукавами', 'Тихий посетитель', 'Человек с ровным голосом', 'Высокий гражданин', 'Некто в сером'];

const COATS = ['#3a3442', '#4a3c30', '#2e3a44', '#4e4a3a', '#5a2e34', '#33403a', '#40364e', '#2a2a30'];
const ACCENTS = ['#8a2a3a', '#c8b890', '#3a6a7a', '#a08030', '#6a6a6a', '#d0d0c0'];
const VATNIKS = ['#4a5240', '#3e4a52', '#5a5444', '#3a4036'];
const TRACKS = ['#1e3a8a', '#8a1e2a', '#16161c', '#1e6a4a', '#5a2a7a'];
const LEATHERS = ['#1c181c', '#3a2218', '#241c20'];
const SWEATERS = ['#6a3a2a', '#2a4a5a', '#5a5a3a', '#4a2a4a', '#7a6a4a', '#2e4a36'];
const PLATOKS = ['#8a2a3a', '#2a5a6a', '#6a5a2a', '#4a3a6a', '#3a6a4a', '#9a9a8a'];
const FURS = ['#4a3a2c', '#6a6a66', '#26262a', '#7a5a3a'];
const KEPKAS = ['#2c2e36', '#4a4238', '#3a4a3a', '#5a5a5a'];
const PETUSHOKS = ['#1e3a8a', '#8a1e2a', '#1e6a4a', '#3a3a44'];
const BERETS = ['#5a1e28', '#2a2a36', '#3a4a3a', '#5a4a2a'];

const maybe = (r: Rand, p: number) => r() < p;

function baseLook(r: Rand, sex: Sex, age: Age): PixelLook {
  return {
    seed: Math.floor(r() * 1e9),
    sex, age,
    skin: pick([0, 0, 1, 2, 5], r),
    hair: sex === 'f' ? pick<Hair>(['long', 'bob', 'bun', 'curly'], r) : pick<Hair>(['short', 'short', 'bald', 'sides', 'curly'], r),
    hairColor: age === 'old' ? pick([5, 6, 5], r) : pick([0, 1, 1, 2, 3, 4], r),
    hat: 'none', hatColor: '#2c2e36',
    clothes: 'coat', clothesColor: pick(COATS, r), accent: pick(ACCENTS, r),
    eyes: pick<Eyes>(['normal', 'normal', 'tired', 'shifty', 'squint'], r),
    brows: pick<Brows>(['flat', 'angry', 'sad', 'thick'], r),
    mouth: pick<Mouth>(['flat', 'flat', 'frown', 'smirk'], r),
    facial: 'none',
    extras: [],
  };
}

interface Arch {
  id: string; w: number; sex: Sex | 'any';
  name: (r: Rand, sex: Sex) => string;
  tags: string[]; greet: string[]; ask: string[];
  thanks: string[]; angry: string[]; smug: string[]; caught: string[];
  look: (r: Rand, sex: Sex) => PixelLook;
}

const ARCHS: Arch[] = [
  {
    id: 'babushka', w: 3, sex: 'f',
    name: r => (maybe(r, 0.35) ? `Баба ${pick(F_SHORT, r)}` : `${pick(F_FIRST, r)} ${pick(F_PATR, r)}`),
    tags: ['авоська, платок, запах нафталина', 'крестится на холодильник', 'пересчитывает мелочь в узелке'],
    greet: ['Ох, сынок, насилу дошла. Фонари-то опять не горят.', 'Милок, ты новенький? А Лариса куда делась… тоже пропала?', 'Господи, темень какая. Собаки и те не лают сегодня.'],
    ask: ['Мне бы {med}. Вот бумажка от врача, глянь, всё ли там как надо.', 'Дай-ка мне {med}, родненький. Три часа в поликлинике за рецептом сидела.', 'Отпусти мне {med}. Рецепт при мне, с двумя печатями, как положено.'],
    thanks: ['Спаси тебя Христос, сынок. Ставни-то закрывай, как завоет.', 'Вот спасибо. Дай бог тебе до утра достоять.'],
    angry: ['Да как же так?! Я ж три часа в очереди отсидела! Ироды…', 'Не дашь? Креста на тебе нет. Пойду заведующей жаловаться.'],
    smug: ['Вот и ладненько… Глазки у тебя молодые, а не видят.', 'Ну спасибо, касатик. Добрый ты. Слишком добрый.'],
    caught: ['Ишь, глазастый… Ладно, не шуми. Пойду я.', 'Тьфу ты. Раньше так не смотрели. Ну и сиди тут один.'],
    look: r => {
      const L = baseLook(r, 'f', 'old');
      L.hat = maybe(r, 0.8) ? 'platok' : 'beret';
      L.hatColor = L.hat === 'platok' ? pick(PLATOKS, r) : pick(BERETS, r);
      L.clothes = maybe(r, 0.5) ? 'shawl' : 'coat';
      L.hair = 'bun';
      L.eyes = pick<Eyes>(['tired', 'squint', 'normal'], r);
      L.mouth = pick<Mouth>(['flat', 'frown'], r);
      L.extras = ['wrinkles'];
      if (maybe(r, 0.5)) L.extras.push('glasses');
      if (maybe(r, 0.25)) L.extras.push('mole');
      return L;
    },
  },
  {
    id: 'ded', w: 2.5, sex: 'm',
    name: r => (maybe(r, 0.4) ? `Дед ${pick(M_OLD, r)}` : `${pick(M_FIRST, r)} ${pick(M_PATR, r)}`),
    tags: ['пахнет горькой аптечной настойкой и мокрым табаком', 'опирается на лыжную палку', 'орденская планка под ватником'],
    greet: ['Здорово, служивый. Ночь нехорошая, кости ломит.', 'Доброй ночи. При Союзе, между прочим, сирена по делу выла.', 'Эх, молодёжь… один в ночь, без ружья. Смелый.'],
    ask: ['{Med} мне отпусти. Рецепт вот, сам врач расписался.', 'Дай {med}, без него не засну. Бумага в порядке, проверяй.', 'Мне бы {med}. Вот рецепт, обе печати на месте, я считал.'],
    thanks: ['Вот это порядок. Держи совет даром: за стеклом не всё то люди.', 'Благодарствую. На стук не отвечай, понял?'],
    angry: ['Что значит «отказ»?! Я ветеран труда! Бюрократ…', 'Эх ты. Старику в лекарстве отказал. Запомню.'],
    smug: ['Хе-хе. Спасибо, сынок. Не всякая бумага — бумага.', 'Благодарю. А ты, я гляжу, доверчивый.'],
    caught: ['Тьфу. Глаз-алмаз, чёрт бы тебя… Ладно, ухожу.', 'Ну-ну. Не вышло. Бывай, аптекарь.'],
    look: r => {
      const L = baseLook(r, 'm', 'old');
      L.hat = pick<Hat>(['ushanka', 'kepka', 'none', 'ushanka'], r);
      L.hatColor = L.hat === 'ushanka' ? pick(FURS, r) : pick(KEPKAS, r);
      L.hair = pick<Hair>(['bald', 'sides', 'short'], r);
      L.clothes = maybe(r, 0.6) ? 'vatnik' : 'coat';
      if (L.clothes === 'vatnik') L.clothesColor = pick(VATNIKS, r);
      L.facial = pick<Facial>(['bigbeard', 'mustache', 'stubble', 'beard'], r);
      L.extras = ['wrinkles'];
      if (maybe(r, 0.4)) L.extras.push('glasses');
      if (maybe(r, 0.2)) L.extras.push('cig');
      return L;
    },
  },
  {
    id: 'gopnik', w: 2, sex: 'm',
    name: r => pick(NICKS, r),
    tags: ['семечки, три полоски, взгляд исподлобья', 'пахнет дешёвым одеколоном', 'сплёвывает через зуб'],
    greet: ['Слышь, аптека. Работаешь? Красава.', 'Э, командир! Чё как, не спишь?', 'Здорово, братан. Семки будешь? Ну и зря.'],
    ask: ['Мне {med} надо. По рецепту, всё чётко, не кипишуй.', 'Давай {med}, бумажка вот. Врач знакомый писал, отвечаю.', '{Med} отпусти по-братски. Рецепт ровный, глянь.'],
    thanks: ['От души, братан. Если чё — мы с пацанами во дворе.', 'Красава. Ставни закрывай, тут ночью не пацаны ходят.'],
    angry: ['Ты чё, попутал?! Рецепт ровный! Ладно… живи.', 'Э, слышь, я по-хорошему пришёл. Ну и сиди, очкарик.'],
    smug: ['Ха. Лошара… то есть спасибо, командир.', 'Вот это по-нашему. Бывай, доверчивый.'],
    caught: ['Ля, глазастый… Ну ты это, не обессудь. Ушёл.', 'Тц. Спалил. Ладно, найду аптеку попроще.'],
    look: r => {
      const L = baseLook(r, 'm', maybe(r, 0.7) ? 'young' : 'mid');
      L.hat = pick<Hat>(['kepka', 'petushok', 'none'], r);
      L.hatColor = L.hat === 'petushok' ? pick(PETUSHOKS, r) : pick(KEPKAS, r);
      L.hair = pick<Hair>(['short', 'bald'], r);
      L.clothes = maybe(r, 0.7) ? 'tracksuit' : 'leather';
      L.clothesColor = L.clothes === 'tracksuit' ? pick(TRACKS, r) : pick(LEATHERS, r);
      L.mouth = pick<Mouth>(['gold', 'smirk', 'flat'], r);
      L.eyes = pick<Eyes>(['shifty', 'squint', 'normal'], r);
      L.brows = pick<Brows>(['angry', 'thick', 'flat'], r);
      if (maybe(r, 0.4)) L.facial = 'stubble';
      if (maybe(r, 0.3)) L.extras.push('scar');
      if (maybe(r, 0.3)) L.extras.push('bruise');
      if (maybe(r, 0.35)) L.extras.push('cig');
      return L;
    },
  },
  {
    id: 'student', w: 2, sex: 'any',
    name: (r, sex) => (sex === 'f' ? `Студентка ${pick(F_YOUNG, r)}` : `Студент ${pick(M_YOUNG, r)}`),
    tags: ['бледное лицо, синяки под глазами', 'конспект под мышкой, руки дрожат', 'пахнет общажной столовой'],
    greet: ['Здравствуйте… у нас вся общага слегла после столовой.', 'Извините, что так поздно. Сессия, третьи сутки без сна.', 'Ой, а у вас открыто! В ларьке сказали — тут до утра.'],
    ask: ['Мне нужен {med}. Рецепт из студенческой поликлиники, вот.', 'Можно {med}? Врач в приёмном выписал, посмотрите.', 'Дайте, пожалуйста, {med}. Вот рецепт, проверьте.'],
    thanks: ['Спасибо огромное! Не выходите на улицу после часа, ладно?', 'Вы нас спасли. С пятого этажа вам помашем.'],
    angry: ['Но он же настоящий! Мне его в поликлинике дали…', 'Как отказ? Мне обратно через весь район в темноте идти?!'],
    smug: ['Ой… спасибо. Вы даже не посмотрели толком.', 'Получилось… То есть — спасибо, до свидания!'],
    caught: ['Блин… Извините. Сосед по комнате нарисовал.', 'Знаю, знаю. Не прокатило. Простите.'],
    look: (r, sex) => {
      const L = baseLook(r, sex, 'young');
      if (sex === 'm') { L.hat = pick<Hat>(['none', 'none', 'petushok'], r); L.hatColor = pick(PETUSHOKS, r); }
      else { L.hat = pick<Hat>(['none', 'none', 'beret'], r); L.hatColor = pick(BERETS, r); }
      L.clothes = pick<Clothes>(['sweater', 'coat', 'sweater'], r);
      if (L.clothes === 'sweater') L.clothesColor = pick(SWEATERS, r);
      L.eyes = pick<Eyes>(['wide', 'tired', 'normal'], r);
      L.brows = pick<Brows>(['sad', 'flat'], r);
      if (maybe(r, 0.3)) L.extras.push('glasses');
      if (maybe(r, 0.4)) L.extras.push('blush');
      return L;
    },
  },
  {
    id: 'worker', w: 2, sex: 'm',
    name: r => `${pick(JOBS, r)} ${pick(SUR, r)}`,
    tags: ['мазут под ногтями, запах окалины', 'ватник в металлической пыли', 'с ночной смены, глаза красные'],
    greet: ['Доброй. С ночной иду, на заводе опять свет гасили.', 'Здорово, хозяин. Руки не отмываются, извиняй за бумагу.', 'Привет аптеке. В цеху сегодня двое не вышли. Говорят — пропали.'],
    ask: ['Мне {med}. Рецепт из тринадцатой, цеховой врач выбил.', 'Отпусти {med}, начальник. Вот рецепт, с печатями.', 'Нужен {med}. Бумага вот, мастер сказал — без неё не дадут.'],
    thanks: ['Спасибо, выручил. Будешь у проходной — заходи.', 'Добро. Держись тут. И окно не открывай кому попало.'],
    angry: ['Да ты издеваешься? Я после двух смен! Тьфу.', 'Нормальный рецепт! Эх, канцелярская душа.'],
    smug: ['Ну, бывай. Легко у тебя тут.', 'Спасибо. Не думал, что прокатит… в смысле — что открыто.'],
    caught: ['Заметил, значит. Ну… бес попутал. Ушёл.', 'Ладно, ладно. Не ори. Сам уйду.'],
    look: r => {
      const L = baseLook(r, 'm', maybe(r, 0.7) ? 'mid' : 'old');
      L.hat = pick<Hat>(['ushanka', 'kepka', 'petushok', 'none'], r);
      L.hatColor = L.hat === 'ushanka' ? pick(FURS, r) : L.hat === 'petushok' ? pick(PETUSHOKS, r) : pick(KEPKAS, r);
      L.clothes = maybe(r, 0.7) ? 'vatnik' : 'sweater';
      L.clothesColor = L.clothes === 'vatnik' ? pick(VATNIKS, r) : pick(SWEATERS, r);
      L.facial = pick<Facial>(['stubble', 'mustache', 'none'], r);
      L.eyes = pick<Eyes>(['tired', 'normal', 'squint'], r);
      if (maybe(r, 0.3)) L.extras.push('wrinkles');
      if (maybe(r, 0.25)) L.extras.push('cig');
      if (maybe(r, 0.12)) L.extras.push('bandage');
      if (maybe(r, 0.15)) L.extras.push('rednose');
      return L;
    },
  },
  {
    id: 'militia', w: 1, sex: 'm',
    name: r => `${pick(RANKS, r)} ${pick(SUR, r)}`,
    tags: ['фуражка надвинута на глаза', 'кобура расстёгнута, рация шипит', 'пахнет сырой шинелью'],
    greet: ['Дежурим по району. Шестой пропавший за месяц.', 'Гражданин провизор, доброй ночи. Посторонних не видели? Высоких.', 'Милиция. Спокойно, я не с проверкой. Пока.'],
    ask: ['Мне по рецепту — {med}. Документ в порядке, можете сверить.', 'Отпустите {med}. Рецепт служебный, из тринадцатой.', 'Нужен {med}. Вот рецепт. И распишитесь потом в журнале обхода.'],
    thanks: ['Благодарю за содействие. При сирене — ставни и ни звука.', 'Порядок. Будьте бдительны, гражданин.'],
    angry: ['Отказываете сотруднику при исполнении? Запишем.', 'Странно. Рецепт подлинный. Фамилию вашу я запомнил.'],
    smug: ['Вот так бы всегда. Бдительность у вас… хромает.', 'Благодарю. Проверку вы не прошли, но это между нами.'],
    caught: ['Хм. Глазастый. Считайте, это была проверка.', 'Отставить. Я… ошибся бланком. Свободны.'],
    look: r => {
      const L = baseLook(r, 'm', 'mid');
      L.hat = maybe(r, 0.85) ? 'furazhka' : 'ushanka';
      L.hatColor = L.hat === 'furazhka' ? '#3e4c5c' : '#5a5e62';
      L.clothes = 'uniform'; L.clothesColor = '#44525f';
      L.hair = 'short';
      L.facial = maybe(r, 0.5) ? 'mustache' : 'none';
      L.eyes = pick<Eyes>(['squint', 'normal', 'tired'], r);
      L.brows = pick<Brows>(['thick', 'angry'], r);
      L.mouth = pick<Mouth>(['flat', 'frown'], r);
      if (maybe(r, 0.2)) L.extras.push('scar');
      return L;
    },
  },
  {
    id: 'intel', w: 1.5, sex: 'any',
    name: (r, sex) => (sex === 'f' ? `${pick(F_FIRST, r)} ${pick(F_PATR, r)}` : maybe(r, 0.45) ? `${pick(['Профессор', 'Доцент', 'Инженер'], r)} ${pick(SUR, r)}` : `${pick(M_FIRST, r)} ${pick(M_PATR, r)}`),
    tags: ['потёртый портфель, очки на изоленте', 'пахнет библиотекой и валерьянкой', 'говорит тихо, оглядывается на дверь'],
    greet: ['Доброй ночи, коллега. Простите великодушно за поздний визит.', 'Здравствуйте. Какая, однако, тишина сегодня… неестественная.', 'Вечер добрый. Вы читали сегодняшний «Вестник»? Мороз по коже.'],
    ask: ['Будьте любезны, {med}. Рецепт прилагаю, почерк врача разборчив.', 'Мне, если можно, {med}. Вот рецепт — проверьте, я настаиваю.', 'Позвольте {med}. Подпись и обе печати, смею надеяться, на месте.'],
    thanks: ['Премного благодарю. Берегите себя, молодой человек.', 'Благодарю. И… не подходите к окну, когда завоет.'],
    angry: ['Позвольте, но это возмутительно! Рецепт подлинный!', 'Придётся написать в горздрав. Всего доброго.'],
    smug: ['Благодарю. Вы очень… нелюбопытны. Это редкость.', 'Чудесно. Какая, однако, лёгкость.'],
    caught: ['Гм. Наблюдательность делает вам честь. Откланиваюсь.', 'Что ж… попытка не пытка. Прощайте.'],
    look: (r, sex) => {
      const L = baseLook(r, sex, maybe(r, 0.5) ? 'mid' : 'old');
      L.hat = sex === 'm' ? pick<Hat>(['shlyapa', 'beret', 'none'], r) : pick<Hat>(['beret', 'none', 'platok'], r);
      L.hatColor = L.hat === 'platok' ? pick(PLATOKS, r) : L.hat === 'beret' ? pick(BERETS, r) : '#2e2a2a';
      L.clothes = pick<Clothes>(['suit', 'coat'], r);
      if (L.clothes === 'suit') L.clothesColor = pick(['#2a2a34', '#3a342e', '#2e3640'], r);
      L.eyes = pick<Eyes>(['normal', 'tired'], r);
      if (sex === 'm') L.facial = pick<Facial>(['none', 'beard', 'mustache'], r);
      if (maybe(r, 0.85)) L.extras.push('glasses');
      if (L.age === 'old') L.extras.push('wrinkles');
      return L;
    },
  },
  {
    id: 'alkash', w: 1.5, sex: 'm',
    name: r => `Дядя ${pick(M_SHORT, r)}`,
    tags: ['перегар, трясущиеся руки, сетка с пустой тарой', 'улыбается, но глаза мокрые', 'держится за подоконник'],
    greet: ['Нач-чальник… ик… ты не спишь? И я не сплю.', 'Слышь, друг… трубы горят, а там — оно ходит. Высокое.', 'Командир, выручай. Я только с краю постою, ладно?'],
    ask: ['Мне {med} надо. Вот… ик… рецепт. Настоящий, мамой клянусь.', 'Дай {med}, а? Бумажка есть, врач дал. Хороший врач.', '{Med}, по рецепту. Вот он, мятый только.'],
    thanks: ['Человек! Вот ты — человек. Дай бог здоровья.', 'Спасибо, брат. Я про тебя никому. Могила.'],
    angry: ['Не дал… И ты, значит, такой же. Эх, жизнь.', 'Да настоящий он! Я ж его… ик… не рисовал!'],
    smug: ['О! Прокатило… то есть спасибо, отец родной.', 'Хе… ик. Добрый ты. Бывай.'],
    caught: ['Ну нарисовал. Ну и что. Жалко тебе, да?', 'Эх… глазастый. Пойду я. Там темно только.'],
    look: r => {
      const L = baseLook(r, 'm', maybe(r, 0.6) ? 'mid' : 'old');
      L.skin = 1;
      L.hat = pick<Hat>(['petushok', 'ushanka', 'none', 'none'], r);
      L.hatColor = L.hat === 'ushanka' ? pick(FURS, r) : pick(PETUSHOKS, r);
      L.hair = pick<Hair>(['sides', 'bald', 'short', 'curly'], r);
      L.clothes = pick<Clothes>(['vatnik', 'sweater', 'coat'], r);
      L.clothesColor = L.clothes === 'vatnik' ? pick(VATNIKS, r) : L.clothes === 'sweater' ? pick(SWEATERS, r) : pick(COATS, r);
      L.facial = maybe(r, 0.8) ? 'stubble' : 'beard';
      L.eyes = pick<Eyes>(['tired', 'squint'], r);
      L.mouth = pick<Mouth>(['open', 'gold', 'smirk'], r);
      L.brows = 'sad';
      if (maybe(r, 0.8)) L.extras.push('rednose');
      if (maybe(r, 0.4)) L.extras.push('bruise');
      if (maybe(r, 0.15)) L.extras.push('bandage');
      return L;
    },
  },
  {
    id: 'nurse', w: 1.2, sex: 'f',
    name: r => `${pick(MED_JOBS, r)} ${pick(F_FIRST, r)}`,
    tags: ['халат с чужого плеча, манжеты в саже', 'пахнет хлоркой и табаком', 'смотрит на часы каждые пять секунд'],
    greet: ['Ночной обход, четвёртое отделение. У нас опять двое с пустыми глазами.', 'Доброй ночи. Я из тринадцатой, старшая смены послала.', 'Здравствуйте. Только быстро — меня на посту хватятся.'],
    ask: ['По требованию — {med}. Рецепт от дежурного врача.', 'Нужен {med}. Вот бланк, подпись и печати на месте.', 'Отпустите {med}. Бумага оформлена, сверяйте.'],
    thanks: ['Спасибо. В отделении скажу — в двадцать четвёртой толковый сидит.', 'Благодарю. Холодильник свой проверяйте почаще.'],
    angry: ['Что?! Да я двадцать лет в медицине! Больной ждёт!', 'Вы понимаете, что отказываете отделению? Запомню.'],
    smug: ['Быстро и без вопросов. Люблю таких.', 'Вот и умница. Меньше знаешь — дольше дежуришь.'],
    caught: ['Хм. Ладно. Ваша взяла.', 'Внимательный… Доложите — пожалеете.'],
    look: r => {
      const L = baseLook(r, 'f', maybe(r, 0.5) ? 'young' : 'mid');
      L.hat = maybe(r, 0.8) ? 'nurse' : 'none';
      L.clothes = 'whitecoat'; L.clothesColor = '#c4c8bc';
      L.hair = pick<Hair>(['bun', 'bob'], r);
      L.eyes = pick<Eyes>(['tired', 'normal', 'shifty'], r);
      if (maybe(r, 0.3)) L.extras.push('glasses');
      if (maybe(r, 0.2)) L.extras.push('mole');
      return L;
    },
  },
  {
    id: 'stranger', w: 0.8, sex: 'm',
    name: r => pick(STRANGERS, r),
    tags: ['ледяные пальцы. не моргает', 'от него не идёт пар на морозе', 'стоит слишком ровно'],
    greet: ['Доброй ночи.', '…Вы один сегодня.', 'Не спрашивайте, как я дошёл.'],
    ask: ['{Med}. По рецепту. Без вопросов.', 'Мне нужен {med}. Бланк перед вами. Сличайте, у меня вся ночь.', '{Med}. Рецепт. Смотрите внимательно — мне нравится, когда смотрят.'],
    thanks: ['Хорошо. Вы оказались честнее прежней смены.', 'Благодарю. Мы ещё увидимся. Нескоро.'],
    angry: ['Вы ошиблись. Я запомню ваше лицо.', 'Напрасно. Рецепт был настоящим. Как и я.'],
    smug: ['Хорошо. Очень… хорошо.', 'Вы сговорчивы. Ему это понравится.'],
    caught: ['Значит, заметили. Внимательный провизор.', '…Жаль. В следующий раз я подготовлюсь лучше.'],
    look: r => {
      const L = baseLook(r, 'm', 'mid');
      L.skin = pick([3, 4], r);
      L.hat = maybe(r, 0.5) ? 'shlyapa' : 'none'; L.hatColor = '#16161c';
      L.hair = pick<Hair>(['short', 'bald'], r); L.hairColor = 0;
      L.clothes = maybe(r, 0.6) ? 'coat' : 'suit'; L.clothesColor = pick(['#1a1a22', '#22202a', '#1c2228'], r); L.accent = '#5a5a62';
      L.eyes = maybe(r, 0.7) ? 'dead' : 'normal';
      L.brows = 'flat'; L.mouth = 'flat';
      return L;
    },
  },
  {
    id: 'mother', w: 1.2, sex: 'f',
    name: r => `Молодая мать ${pick(F_NAMES, r)}`,
    tags: ['пальто поверх ночной рубашки', 'в руке детская варежка', 'запыхалась, волосы мокрые от тумана'],
    greet: ['Простите, ради бога… у ребёнка жар, скорая не едет.', 'Здравствуйте! Слава богу, открыто. Дочка третий час не спит.', 'Извините, я бегом. Муж с ночной не вернулся, а малой плачет.'],
    ask: ['Мне {med}, вот рецепт от дежурного.', 'Дайте {med}, пожалуйста. Рецепт вот, только быстрее.', 'Нужен {med}. Бумага с печатями, всё как сказали.'],
    thanks: ['Спасибо вам! Дай бог вам тихой ночи.', 'Спасибо… Вы не видели моего мужа? Высокий такой… нет? Ладно.'],
    angry: ['Как отказ?! У меня ребёнок! Люди вы или кто?!', 'Он настоящий! Господи… куда мне теперь?'],
    smug: ['Спасибо… Вы даже не взглянули.', 'Ох, получилось. То есть… спасибо.'],
    caught: ['Простите… мне сказали, так быстрее. Простите.', 'Я не хотела. Мне его во дворе дали. Извините.'],
    look: r => {
      const L = baseLook(r, 'f', maybe(r, 0.7) ? 'young' : 'mid');
      L.hat = pick<Hat>(['none', 'platok', 'beret'], r);
      L.hatColor = L.hat === 'platok' ? pick(PLATOKS, r) : pick(BERETS, r);
      L.clothes = 'coat';
      L.eyes = pick<Eyes>(['wide', 'tired'], r);
      L.brows = 'sad';
      L.mouth = pick<Mouth>(['frown', 'open', 'flat'], r);
      if (maybe(r, 0.5)) L.extras.push('blush');
      return L;
    },
  },
  {
    id: 'driver', w: 1.3, sex: 'm',
    name: r => `${pick(DRIVERS, r)} ${pick(M_SHORT, r)}`,
    tags: ['кожанка, брелок с ключами, запах бензина', 'мотор за окном не глушит', 'щурится, будто всё ещё за рулём'],
    greet: ['Шеф, здорово. Ночная развозка, еле доехал — туман как молоко.', 'Привет. Я на минуту, машина у крыльца заведённая.', 'Здорово. По радио опять шипит вместо музыки. У тебя тоже?'],
    ask: ['{Med} нужен. Рецепт вот, на торпеде лежал, помялся.', 'Отпусти {med}, шеф. Бумага в порядке.', 'Мне {med} по рецепту. Смотри, печати все.'],
    thanks: ['Спасибо, шеф. Подбросить куда — свисти.', 'Выручил. На перекрёсток ночью не выходи.'],
    angry: ['Ты чего, шеф? Нормальная бумага! Тьфу, поехал.', 'Зря. Рецепт настоящий. Бензин только сжёг.'],
    smug: ['Ну, бывай, шеф. Лёгкий ты человек.', 'Спасибо. Не ожидал.'],
    caught: ['Глазастый, шеф. Ладно, я поехал.', 'Не прокатило. Ну и чёрт с ним.'],
    look: r => {
      const L = baseLook(r, 'm', 'mid');
      L.hat = maybe(r, 0.6) ? 'kepka' : 'none'; L.hatColor = pick(KEPKAS, r);
      L.clothes = maybe(r, 0.7) ? 'leather' : 'sweater';
      L.clothesColor = L.clothes === 'leather' ? pick(LEATHERS, r) : pick(SWEATERS, r);
      L.facial = pick<Facial>(['mustache', 'stubble', 'none'], r);
      L.eyes = pick<Eyes>(['squint', 'tired', 'normal'], r);
      if (maybe(r, 0.4)) L.extras.push('cig');
      return L;
    },
  },
];

const TOTAL_W = ARCHS.reduce((a, x) => a + x.w, 0);

/* Создаёт уникального посетителя: имя не повторяется ни в этой смене, ни в предыдущей */
export function genVisitorBase(r: Rand, used: Set<string>): VisitorBase {
  for (let attempt = 0; attempt < 80; attempt++) {
    let roll = r() * TOTAL_W;
    let arch = ARCHS[0];
    for (const x of ARCHS) { roll -= x.w; if (roll <= 0) { arch = x; break; } }
    const sex: Sex = arch.sex === 'any' ? (r() < 0.5 ? 'm' : 'f') : arch.sex;
    const name = arch.name(r, sex);
    if (used.has(name)) continue;
    used.add(name);
    return {
      arch: arch.id, name, tag: pick(arch.tags, r), look: arch.look(r, sex),
      greet: pick(arch.greet, r), ask: pick(arch.ask, r),
      thanks: pick(arch.thanks, r), angry: pick(arch.angry, r), smug: pick(arch.smug, r), caught: pick(arch.caught, r),
    };
  }
  const arch = ARCHS[4];
  const name = `Гражданин №${used.size + 1}`;
  used.add(name);
  return {
    arch: arch.id, name, tag: pick(arch.tags, r), look: arch.look(r, 'm'),
    greet: pick(arch.greet, r), ask: pick(arch.ask, r),
    thanks: pick(arch.thanks, r), angry: pick(arch.angry, r), smug: pick(arch.smug, r), caught: pick(arch.caught, r),
  };
}

export function makeCourier(at: number): VisitorDef {
  return {
    id: 'courier', kind: 'courier', arch: 'courier',
    name: 'Курьер «Х-Логистика»', tag: 'жёлтый дождевик, лица почти не видно',
    look: {
      seed: 777, sex: 'm', age: 'mid', skin: 5, hair: 'short', hairColor: 0,
      hat: 'hood', hatColor: '#c9a227', clothes: 'raincoat', clothesColor: '#c9a227', accent: '#8f731c',
      eyes: 'wide', brows: 'sad', mouth: 'flat', facial: 'stubble', extras: [],
    },
    lines: [
      'Спецдоставка. Х-ноль-один. Живой груз, температурный режим — минус четыре.',
      'Распишись — и сразу в холодильник, понял? За ним придут до рассвета. И управься до сирены: оно идёт по следу сердца. Не мои слова — инструкция.',
    ],
    thanks: '', angry: '', smug: '', caught: '',
    patience: 99999, at,
  };
}

export function makeElder(at: number): VisitorDef {
  const b = genVisitorBase(Math.random, new Set<string>());
  const woman = b.look.sex === 'f';
  const look: PixelLook = {
    ...b.look, age: 'old', hair: woman ? 'bun' : 'bald', hat: woman ? 'platok' : 'none',
    clothes: woman ? 'shawl' : 'coat', eyes: 'tired', brows: 'sad', mouth: 'frown',
    facial: woman ? 'none' : 'bigbeard', extras: ['wrinkles'],
  };
  return {
    id: 'elder', kind: 'elder', arch: 'elder',
    name: woman ? 'Зинаида Петровна' : 'Андрей Петрович',
    tag: woman ? 'пожилая женщина в потёртом платке, без рецепта' : 'пожилой мужчина в старом пальто, без рецепта',
    look,
    lines: ['Сынок… простите, вы теперь вместо Ларисы? А где она? Я к ней приходила много лет. Мне рецепт не нужен… только спросить.', 'Она оставила кое-что для того, кто однажды решится открыть дверь. Выслушайте меня и не показывайте это письмо чужим.'],
    thanks: '', angry: '', smug: '', caught: '', patience: 99999, at,
  };
}
export function makeRecipient(at: number): VisitorDef {
  return {
    id: 'recipient', kind: 'recipient', arch: 'recipient',
    name: 'Игорь Савельевич', tag: 'очень вежливый. очень терпеливый',
    look: {
      seed: 1313, sex: 'm', age: 'mid', skin: 3, hair: 'short', hairColor: 1,
      hat: 'none', hatColor: '#000000', clothes: 'suit', clothesColor: '#1f2733', accent: '#8a1c2a',
      eyes: 'tired', brows: 'sad', mouth: 'flat', facial: 'none', extras: ['wrinkles'],
    },
    lines: [
      'Доброй ночи. Простите за поздний визит. Мне… назначили сердце.',
      'Вот рецепт, категория Х-ноль-один, подписал сам Громов. Доставка должна была прийти до сирены. Я ждал это сердце очень, очень долго. Мне без него — никак.',
    ],
    thanks: '', angry: '', smug: '', caught: '',
    patience: 99999, at,
  };
}
