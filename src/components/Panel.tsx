import { useEffect, useState, type Dispatch } from 'react';
import { LARISA_RULES } from '../game/data';
import { MEDICATIONS } from '../game/prescriptions';
import { audio } from '../game/audio';
import type { Action, GameState } from '../game/useGame';
import { Prescription } from './Prescription';
import { InvestigationBoard } from './InvestigationBoard';
import { AnatomicalHeartSvg, PotatoFoilSvg } from './ItemSprites';

function useTypewriter(text: string, speed = 14) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    if (!text) return;
    const int = window.setInterval(() => {
      setN(v => { if (v >= text.length) { clearInterval(int); return v; } return v + 2; });
    }, speed);
    return () => clearInterval(int);
  }, [text, speed]);
  return { shown: text.slice(0, n), done: n >= text.length, skip: () => setN(text.length) };
}

const TONES = {
  mint: 'border-mint bg-[#12240f] text-mint',
  blood: 'border-blood bg-[#2a080e] text-blood',
  amber: 'border-amber bg-[#2a2008] text-amber',
  ghost: 'border-vein bg-moss text-fog',
};

export function Panel({
  state: s, dispatch, onOpenRadio, trackTitle, musicOn,
}: {
  state: GameState; dispatch: Dispatch<Action>;
  onOpenRadio: () => void; trackTitle: string; musicOn: boolean;
}) {
  const v = s.current ? s.visitors[s.current.id] : null;
  const activeRx = s.current && v && v.kind !== 'courier' ? s.shiftRxs[s.current.id] : undefined;
  const text = s.current?.resolvedText ?? (v ? v.lines.join('\n') : '');
  const tw = useTypewriter(text);
  const breach = s.siren === 'breach';
  const heartAvail = s.heart === 'fridge' || s.heart === 'counter';
  const potatoAvail = !s.dinnerGiven;
  const leaving = !!s.current?.leavingUntil;
  const tornName = MEDICATIONS[s.tornMedId].name;

  const btn = (label: string, onClick: () => void, tone: keyof typeof TONES, sub?: string) => (
    <button onClick={() => { audio.paper(); onClick(); }} className={`pxbtn w-full px-3 py-2 text-left ${TONES[tone]}`}>
      <div className="font-display text-[8px] leading-[1.6]">{label}</div>
      {sub && <div className="mt-0.5 text-[16px] leading-tight opacity-80">{sub}</div>}
    </button>
  );

  return (
    <div className="pxframe flex h-full min-h-0 flex-col bg-pine">
      <div className="flex shrink-0 border-b-2 border-vein">
        {(['shift', 'journal'] as const).map(t => (
          <button
            key={t}
            onClick={() => { audio.click(); dispatch({ type: 'SET_TAB', tab: t }); }}
            className={`relative flex-1 px-3 py-2.5 font-display text-[8px] leading-none ${s.tab === t ? 'bg-moss text-mint' : 'text-fog hover:text-bone'}`}
          >
            {t === 'shift' ? 'СМЕНА' : 'ЖУРНАЛ'}
            {t === 'journal' && s.journalNew && <span className="anim-blink absolute right-2 top-2 h-2 w-2 bg-amber" />}
            {s.tab === t && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-mint" />}
          </button>
        ))}
      </div>

      {s.tab === 'shift' ? (
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {/* ===== посетитель ===== */}
          {v && !breach && (
            <div key={`${s.current!.id}-${s.current!.arrivedAt}`} className="anim-fadeUp">
              <div className="flex items-start justify-between gap-2">
                <div className="text-[24px] leading-none text-bone">{v.name}</div>
                {activeRx && <span className="shrink-0 border-2 border-vein px-1.5 py-1 font-display text-[8px] leading-none text-fog">№{activeRx.num}</span>}
              </div>
              <div className="mt-0.5 text-[16px] text-fog">{v.tag}</div>
              <div onClick={tw.skip} className="mt-2 min-h-[48px] cursor-pointer border-l-4 border-mintdim bg-moss px-3 py-2 text-[16px] leading-snug text-bone">
                {tw.shown.split('\n').map((l, i) => <p key={i} className={i ? 'mt-1.5' : ''}>{l}</p>)}
                {!tw.done && <span className="type-caret" />}
              </div>

              {v.kind === 'customer' && !leaving && <PatienceBar left={v.patience - (s.now - s.current!.arrivedAt)} total={v.patience} />}

              {activeRx && !leaving && (
                <div className="mt-3 space-y-2.5">
                  {!s.bookOpen ? <Prescription rx={activeRx} /> : (
                    <div className="border-2 border-dashed border-vein px-3 py-5 text-center text-[16px] text-fog">Рецепт отложен, пока открыта Книга.</div>
                  )}
                  {v.kind === 'customer' && (
                    <button
                      onClick={() => { audio.bookFlip(); dispatch({ type: 'OPEN_BOOK', tab: 'doctors', medId: activeRx.medId }); }}
                      className={`pxbtn flex w-full items-center justify-between gap-2 px-3 py-2 ${TONES.amber}`}
                    >
                      <span className="font-display text-[8px] leading-[1.6]">ОТКРЫТЬ КНИГУ: ПОДПИСИ · ПЕЧАТИ · ДОЗЫ</span>
                      <span className="shrink-0 text-[16px] leading-none">рецепт скроется</span>
                    </button>
                  )}
                </div>
              )}

              {!leaving && (
                <div className="mt-3 space-y-2.5">
                  {v.kind === 'customer' && (
                    <div className="grid grid-cols-2 gap-2.5">
                      {btn('ВЫДАТЬ', () => dispatch({ type: 'SERVE' }), 'mint', 'рецепт подлинный')}
                      {btn('ОТКАЗАТЬ', () => dispatch({ type: 'REJECT' }), 'blood', 'это подделка')}
                    </div>
                  )}
                  {v.kind === 'courier' && btn('ПРИНЯТЬ ТЕРМОКОНТЕЙНЕР', () => dispatch({ type: 'ACCEPT_COURIER' }), 'amber', 'Расписаться за груз Х-01 и сразу убрать в холодильник')}
                  {v.kind === 'elder' && btn('СКАЗАТЬ: «ЛАРИСА УВОЛИЛАСЬ»', () => dispatch({ type: 'ANSWER_ELDER' }), 'amber', 'Ответить на вопрос и принять письмо')}
                  {v.kind === 'recipient' && heartAvail && btn('ПЕРЕДАТЬ СЕРДЦЕ ПО РЕЦЕПТУ', () => dispatch({ type: 'GIVE_HEART_RECIPIENT' }), 'mint', s.heart === 'fridge' ? 'Достать контейнер из холодильника (−4°C)' : 'Контейнер всё ещё на прилавке…')}
                  {v.kind === 'recipient' && s.heart === 'entity' && potatoAvail && (<>
                    <div className="border-2 border-blood bg-[#2a080e] px-3 py-2 text-[16px] leading-snug text-blood">
                      Сердца нет — вы отдали его сущности. Что вы ему скажете?
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {btn('«СЕРДЦА НЕТ»', () => dispatch({ type: 'RECIPIENT_NO_HEART' }), 'ghost', 'Сказать правду')}
                      {btn('КАРТОШКА ЗА СЕРДЦЕ', () => dispatch({ type: 'RECIPIENT_POTATO' }), 'amber', 'Выдать ужин в фольге')}
                    </div>
                  </>)}
                </div>
              )}
            </div>
          )}

          {/* ===== сущность внутри ===== */}
          {breach && (
            <div className="anim-fadeUp">
              <div className="font-display text-[16px] leading-[1.6] tracking-[.3em] text-blood led-red">ГОСТЬ</div>
              <div className="text-[16px] text-blood/70">оно не должно быть здесь</div>
              <div className="mt-3 border-l-4 border-blood bg-[#2a080e] px-3 py-3 font-display text-[10px] leading-[2.2] tracking-[.12em] text-bone">
                {heartAvail
                  ? (<>…С Е Р Д Ц Е…<br />…О Т Д А Й. М О Ё…</>)
                  : potatoAvail
                    ? (<>…Т Е П Л О…<br />…Я Ч У Ю Т Е П Л О…</>)
                    : (<>…Т Ы. П У С Т О Й…</>)}
              </div>

              {potatoAvail && (
                <div className="mt-2.5 flex items-center gap-3 border-2 border-amber/60 bg-[#221907] px-3 py-2">
                  <PotatoFoilSvg className="h-10 w-16 shrink-0" />
                  <div className="text-[15px] leading-tight text-bone/90">
                    Ваш ужин — <b>печёная картошка в фольге</b> («в мундире»). Она пахнет живым теплом.
                  </div>
                </div>
              )}

              <div className="mt-3 space-y-2.5">
                {heartAvail && btn('ОТДАТЬ НАСТОЯЩЕЕ СЕРДЦЕ', () => dispatch({ type: 'GIVE_HEART_ENTITY' }), 'amber', 'Сердце Х-01 достанется сущности')}
                {potatoAvail && btn('ОБМАНУТЬ: ВЫДАТЬ ЕЙ КАРТОШКУ', () => dispatch({ type: 'GIVE_POTATO_ENTITY' }), 'mint', 'Подсунуть тёплый ужин в фольге вместо сердца')}
                {btn('ОТКАЗАТЬ', () => dispatch({ type: 'REFUSE_ENTITY' }), 'blood', 'Вы правда хотите отказать этому?')}
              </div>
            </div>
          )}

          {/* ===== пусто ===== */}
          {!v && !breach && (
            <div className="anim-fadeIn">
              <div className="border-2 border-vein bg-moss px-3 py-3 text-center">
                <div className={`font-display text-[8px] leading-[1.6] ${s.revengeLeft > 0 || s.revengeMode ? 'text-blood' : 'text-fog'}`}>
                  {s.revengeLeft > 0 ? 'ОНА ПОНЯЛА, ЧТО ЭТО КАРТОШКА'
                    : s.revengeMode && s.siren === 'siege' ? 'ОНА ВОЕТ И СТУЧИТ В СТАВНИ'
                    : s.revengeMode && s.siren === 'warning' ? 'ОНА ВЕРНУЛАСЬ ЗА ТОБОЙ'
                    : s.potatoSurvived ? 'ОНА НЕ ВЕРНЁТСЯ НИКОГДА'
                    : s.siren === 'siege' ? 'ВЫ ЗАПЕРТЫ' : s.siren === 'warning' ? 'ТРЕВОГА' : s.shuttersOpen ? 'ЗА ОКНОМ ПУСТО' : 'СТАВНИ ЗАКРЫТЫ'}
                </div>
                <div className={`mt-1.5 text-[16px] leading-snug ${s.revengeLeft > 0 || s.revengeMode ? 'text-blood' : 'text-fog'}`}>
                  {s.revengeLeft > 0
                    ? `Снаружи хрустит фольга и злобно рычит. Через ${Math.ceil(s.revengeLeft)} с она вернётся, чтобы забрать вас! Спрячьтесь за ставнями.`
                    : s.revengeMode && s.siren === 'siege'
                      ? `Держите ставни закрытыми! Вой и удары по металлу стоят у вас в ушах. Осталось ${Math.ceil(s.siegeLeft)} с — потом она утихнет навсегда.`
                      : s.revengeMode && s.siren === 'warning'
                        ? `Бросайте всё — закрывайте ставни! До её рывка ${Math.ceil(s.warningLeft)} с.`
                        : s.potatoSurvived
                          ? 'Вы обманули Её домашним ужином и выстояли 30 секунд. Она исчезла навсегда — бонус +100 к карме уже ваш.'
                          : s.siren === 'siege' ? 'Оно ходит вокруг аптеки. Стучит. Проверяет ламели на прочность. Не открывайте.'
                          : s.siren === 'warning' ? 'Вой сирены катится по улицам. У вас считаные секунды, чтобы закрыть ставни.'
                          : s.shuttersOpen ? 'Туман стоит неподвижно. Самое время полистать Книгу или почитать газету.'
                          : 'Пока ставни опущены, к окну никто не подойдёт.'}
                </div>
              </div>

              {s.revengeLeft > 0 && s.shuttersOpen && (
                <button onClick={() => dispatch({ type: 'TOGGLE_SHUTTERS' })} className={`pxbtn mt-3 w-full px-3 py-2.5 text-left ${TONES.blood}`}>
                  <div className="font-display text-[10px] leading-[1.6]">ЗАКРЫТЬ СТАВНИ ЗАРАНЕЕ</div>
                  <div className="text-[16px] leading-tight">Она вернётся через {Math.ceil(s.revengeLeft)} с</div>
                </button>
              )}

              <HeartTracker state={s} />

              <button onClick={() => { audio.radioSwitch(); onOpenRadio(); }} className={`pxbtn mt-2.5 flex w-full items-center justify-between px-3 py-2 ${musicOn ? 'border-mintdim bg-moss text-mint' : 'border-vein bg-moss/60 text-fog'}`}>
                <span className="font-display text-[8px] leading-none">ПРИЁМНИК: МУЗЫКА</span>
                <span className="truncate pl-2 text-[16px] leading-none">{musicOn ? trackTitle : 'ВЫКЛЮЧЕН'}</span>
              </button>

              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <button onClick={() => { audio.bookFlip(); dispatch({ type: 'OPEN_BOOK' }); }} className={`pxbtn px-2.5 py-2 text-left ${TONES.amber}`}>
                  <div className="font-display text-[8px] leading-[1.6]">КНИГА</div>
                  <div className="text-[16px] leading-tight text-bone/80">вырван лист: {MEDICATIONS[s.tornMedId].casual}</div>
                </button>
                <button onClick={() => { audio.newspaperRustle(); dispatch({ type: 'OPEN_NEWSPAPER' }); }} className={`pxbtn relative px-2.5 py-2 text-left ${TONES.ghost}`}>
                  {!s.newspaperRead && <span className="anim-blink absolute right-2 top-2 h-2 w-2 bg-amber" />}
                  <div className="font-display text-[8px] leading-[1.6] text-mint">ГАЗЕТА</div>
                  <div className="text-[16px] leading-tight">ночные пропажи</div>
                </button>
              </div>

              <div className="mt-3 space-y-1 text-[16px] leading-snug text-fog">
                <p><span className="text-mint">▸</span> Верное решение по рецепту: <span className="text-mint">+5</span>. Выдали по подделке: <span className="text-blood">−10</span>.</p>
                <p><span className="text-blood">▸</span> Карма упадёт до <span className="text-blood">{s.karmaFloor}</span> — смена оборвётся.</p>
                <p><span className="text-amber">▸</span> В Книге вырван лист «{tornName}».</p>
                <p><span className="text-mint">▸</span> {s.potatoSurvived ? 'Сущности больше нет — смена дойдёт до рассвета спокойно.' : 'Сирена воет без расписания. Ставни — и 30 секунд тишины.'}</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {s.campaign && <div className="mb-3 border-2 border-amber/60 bg-[#211807] px-3 py-2"><div className="font-display text-[8px] text-amber">СЮЖЕТНАЯ КАМПАНИЯ · ГЛАВА {s.chapter} ИЗ 3</div><div className="mt-1 text-[16px] text-bone">{s.chapter === 1 ? 'Ночная смена' : s.chapter === 2 ? 'Больница №13' : 'Последняя дверь'}</div></div>}
          <InvestigationBoard state={s} />
          <div className="border-2 border-vein bg-moss p-3">
            <div className="font-display text-[8px] leading-[1.6] text-amber">ПРАВИЛА ЛАРИСЫ</div>
              <ul className="mt-2 space-y-1.5">
                {LARISA_RULES.map((r, i) => (
                  <li key={i} className="flex gap-2 text-[16px] leading-snug text-bone/90">
                    <span className="font-display text-[8px] leading-[2] text-amber">{i + 1}.</span>{r}
                  </li>
                ))}
              </ul>
          </div>
          <div className="mt-3">
            <div className="font-display text-[8px] leading-[1.6] text-fog">ЖУРНАЛ СМЕНЫ</div>
            <div className="mt-2 space-y-1.5">
              {s.log.map((l, i) => (
                <div key={i} className="flex gap-2 border-b-2 border-vein/40 pb-1.5 text-[16px] leading-snug">
                  <span className="shrink-0 font-display text-[8px] leading-[2.2] text-mintdim">{l.t}</span>
                  <span className={l.tone === 'good' ? 'text-mint' : l.tone === 'bad' ? 'text-amber' : l.tone === 'danger' ? 'text-blood' : 'text-bone/80'}>{l.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PatienceBar({ left, total }: { left: number; total: number }) {
  const l = Math.max(0, left);
  const p = (l / total) * 100;
  return (
    <div className="mt-2 flex items-center gap-2">
      <span className="font-display text-[8px] leading-none text-fog">ТЕРПЕНИЕ</span>
      <div className="h-2 flex-1 border-2 border-black bg-moss">
        <div className={`h-full ${p > 50 ? 'bg-mintdim' : p > 25 ? 'bg-amber' : 'anim-blink bg-blood'}`} style={{ width: `${p}%` }} />
      </div>
      <span className="w-9 text-right font-display text-[8px] leading-none text-fog">{Math.ceil(l)}с</span>
    </div>
  );
}

function HeartTracker({ state: s }: { state: GameState }) {
  const map: Record<string, { label: string; cls: string }> = {
    none: { label: 'груз Х-01 ещё не доставлен', cls: 'text-fog border-vein' },
    counter: { label: 'СЕРДЦЕ НА ПРИЛАВКЕ — уберите в холод!', cls: 'anim-blink text-amber border-amber' },
    fridge: { label: 'сердце Х-01 · холодильник · −4.0°C', cls: 'text-mint border-mintdim' },
    entity: { label: 'сердце забрала сущность…', cls: 'text-blood border-blood' },
    human: { label: 'сердце передано получателю', cls: 'text-mint border-mintdim' },
    potato: { label: '«сердце» передано… вы знаете, что это было', cls: 'text-amber border-amber' },
  };
  const m = map[s.heart];
  return (
    <div className={`mt-3 flex items-center gap-3 border-2 bg-abyss px-3 py-2 text-[16px] ${m.cls}`}>
      {s.heart === 'potato' ? (
        <PotatoFoilSvg className="h-7 w-10 shrink-0" />
      ) : (
        <AnatomicalHeartSvg className={`h-9 w-8 shrink-0 ${s.heart === 'fridge' ? 'opacity-100' : ''}`} />
      )}
      {m.label}
    </div>
  );
}
