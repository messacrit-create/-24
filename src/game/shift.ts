/* Планировщик смены: случайные посетители, рецепты, сирены и вырванный лист */
import { pick, rint, shuffle, type Difficulty, type Rand } from './data';
import {
  FORGE_POOL, MED_LIST, MEDICATIONS, makeRecipientRx, makeRx,
  type ForgeType, type GeneratedRx, type MedId,
} from './prescriptions';
import { genVisitorBase, makeCourier, makeRecipient, type VisitorDef } from './visitors';

export interface ShiftPlan {
  tornMedId: MedId;
  visitors: Record<string, VisitorDef>;
  queue: string[];
  shiftRxs: Record<string, GeneratedRx>;
  courierAt: number;
  sirenTimes: number[];
  recipientAt: number;
  names: string[];
}

export function buildShift(
  diff: Difficulty,
  prev: { torn: MedId | null; names: string[] },
  rand: Rand = Math.random,
): ShiftPlan {
  const D = diff.seconds;
  const N = diff.customers;

  // каждый раз из Книги вырван другой лист
  const tornMedId = pick(MED_LIST.filter(m => m !== prev.torn), rand);

  // сирена воет в случайное время — метки на часах нет
  const courierAt = Math.round(D * (0.09 + rand() * 0.1));
  const lo = 0.3;
  const hi = diff.sirens === 1 ? 0.66 : 0.8;
  const seg = (hi - lo) / diff.sirens;
  const sirenTimes = Array.from({ length: diff.sirens }, (_, i) => Math.round(D * (lo + seg * (i + 0.1 + rand() * 0.8))));
  const recipientAt = Math.round(D * (0.85 + rand() * 0.06));

  // примерно 40–52% рецептов — подделки, виды подделок чередуются без повторов
  const forgedCount = Math.max(2, Math.round(N * (0.4 + rand() * 0.12)));
  const flags = shuffle(Array.from({ length: N }, (_, i) => i < forgedCount), rand);
  // Три бандита приходят с интервалами; их поддельные рецепты дают предметы для ритуала.
  const banditIndices = [...new Set([Math.max(0, Math.floor(N * 0.18)), Math.floor(N * 0.5), Math.min(N - 1, Math.floor(N * 0.82))])].sort((a, b) => a - b);
  const banditItems = ['chalk', 'metalDust', 'knife'] as const;
  banditIndices.forEach(i => { flags[i] = true; });
  let pool: ForgeType[] = [];
  const nextForge = (): ForgeType => {
    if (!pool.length) pool = shuffle(FORGE_POOL, rand);
    return pool.pop() as ForgeType;
  };

  const used = new Set<string>(prev.names);
  const visitors: Record<string, VisitorDef> = {};
  const shiftRxs: Record<string, GeneratedRx> = {};
  const queue: string[] = [];
  const names: string[] = [];
  const first = 6;
  const step = (D * 0.95 - first) / N;
  let lastMed: MedId | null = null;

  for (let i = 0; i < N; i++) {
    const id = `v${i}`;
    const forge: ForgeType = flags[i] ? nextForge() : 'none';
    let medId: MedId = pick(MED_LIST.filter(m => m !== lastMed), rand);
    // если лист препарата вырван — дозировку проверить нечем, поэтому её не подделывают
    if (forge === 'dose' && medId === tornMedId) medId = pick(MED_LIST.filter(m => m !== tornMedId), rand);
    lastMed = medId;

    const b = genVisitorBase(rand, used);
    names.push(b.name);
    const casual = MEDICATIONS[medId].casual;
    const ask = b.ask.replace('{Med}', casual[0].toUpperCase() + casual.slice(1)).replace('{med}', casual);
    const banditIndex = banditIndices.indexOf(i);
    const banditItem = banditIndex >= 0 ? banditItems[banditIndex] : undefined;
    const banditLook = banditItem ? {
      ...b.look, age: 'mid' as const, clothes: 'leather' as const, clothesColor: '#29221e',
      hat: 'kepka' as const, hatColor: '#342d25', eyes: 'shifty' as const, brows: 'angry' as const,
      facial: 'stubble' as const, extras: ['scar'] as const,
    } : b.look;
    visitors[id] = {
      id, kind: 'customer', arch: banditItem ? 'bandit' : b.arch, name: b.name,
      tag: banditItem ? 'подозрительный тип · говорит тихо и не смотрит в глаза' : b.tag, look: banditLook,
      ...(banditItem ? { banditItem } : {}),
      lines: banditItem ? ['Эй, фармацевт. Не задавай вопросов — просто пробей рецепт.', 'Печать тут есть, подпись тоже. Что, боишься? Отпускай лекарство, и мы забудем друг о друге.'] : [b.greet, ask],
      thanks: b.thanks, angry: b.angry, smug: b.smug, caught: b.caught,
      patience: rint(diff.patience[0], diff.patience[1], rand),
      at: i === 0 ? first : Math.round(first + step * (i + rand() * 0.7)),
    };
    shiftRxs[id] = makeRx(medId, forge, rand);
    queue.push(id);
  }

  visitors.courier = makeCourier(courierAt);
  visitors.recipient = makeRecipient(recipientAt);
  shiftRxs.recipient = makeRecipientRx();

  return { tornMedId, visitors, queue, shiftRxs, courierAt, sirenTimes, recipientAt, names };
}
