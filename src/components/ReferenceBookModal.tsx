import type { Dispatch, ReactNode } from 'react';
import { clockAt } from '../game/data';
import { DOCTORS, DOCTOR_LIST, MEDICATIONS, MED_LIST, type MedId } from '../game/prescriptions';
import { audio } from '../game/audio';
import type { Action, BookTab, GameState } from '../game/useGame';
import { DoctorStamp, PixelSig, RxStamp } from './Prescription';

const GRID_BG = {
  backgroundColor: '#efe7cf',
  backgroundImage: 'linear-gradient(to right, rgba(40,60,140,.12) 2px, transparent 2px), linear-gradient(to bottom, rgba(40,60,140,.12) 2px, transparent 2px)',
  backgroundSize: '12px 12px',
};

export function ReferenceBookModal({ state: s, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  if (!s.bookOpen) return null;

  const waiting = s.current && !s.current.leavingUntil ? s.visitors[s.current.id] : null;
  const patienceLeft = waiting && waiting.kind === 'customer' ? Math.max(0, Math.ceil(waiting.patience - (s.now - s.current!.arrivedAt))) : null;
  const setTab = (tab: BookTab) => { audio.bookFlip(); dispatch({ type: 'SET_BOOK_VIEW', tab }); };
  const setMed = (medId: MedId) => { audio.bookFlip(); dispatch({ type: 'SET_BOOK_VIEW', tab: 'meds', medId }); };
  const close = () => { audio.bookFlip(); dispatch({ type: 'CLOSE_BOOK' }); };
  const med = MEDICATIONS[s.bookMedId];
  const torn = s.bookMedId === s.tornMedId;

  return (
    <div className="fixed inset-0 z-[95] flex flex-col items-center justify-start overflow-y-auto bg-[#040605] p-2 sm:p-4" onClick={close}>
      <div className="mb-2 mt-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 border-2 border-vein bg-pine px-3 py-2" onClick={e => e.stopPropagation()}>
        <div>
          <div className="font-display text-[8px] leading-[1.6] text-amber">КНИГА ПРОВИЗОРА · ГБ №13</div>
          <div className="text-[16px] text-fog">Время смены и терпение посетителя продолжают идти — запоминайте приметы.</div>
        </div>
        <div className="flex items-center gap-2.5">
          {patienceLeft !== null && (
            <span className={`border-2 px-2 py-1 font-display text-[8px] leading-none ${patienceLeft <= 12 ? 'anim-blink border-blood text-blood' : 'border-vein text-fog'}`}>
              ЖДЁТ: {patienceLeft}С
            </span>
          )}
          <span className="font-display text-[16px] leading-none text-mint">{clockAt(s.elapsed, s.shiftSeconds)}</span>
          <button onClick={close} aria-label="Закрыть книгу" title="Закрыть книгу" className="pxbtn flex h-8 w-8 items-center justify-center border-2 border-mint bg-[#12240f] font-display text-xl leading-none text-mint">×</button>
        </div>
      </div>

      <div className="anim-fadeUp mb-auto flex w-full max-w-5xl flex-col border-4 border-[#3a2018] bg-[#24130e] p-2 pxshadow sm:p-3" onClick={e => e.stopPropagation()}>
        <div className="mb-2 flex flex-wrap gap-2 border-b-2 border-[#4d2d22] pb-2">
          <Tab active={s.bookTab === 'doctors'} onClick={() => setTab('doctors')} cls="border-[#e05a68] bg-[#7d1f29] text-white" idle="border-[#592228] bg-[#3b1519] text-[#d6b8b0]">I. ВРАЧИ: ПОДПИСИ И ПЕЧАТИ</Tab>
          <Tab active={s.bookTab === 'meds'} onClick={() => setTab('meds')} cls="border-mint bg-[#1c4f2d] text-mint" idle="border-[#234237] bg-[#132921] text-[#b4cfc3]">
            II. ПРЕПАРАТЫ <span className="ml-1 bg-blood px-1 py-0.5 text-white">1 ЛИСТ ВЫРВАН</span>
          </Tab>
          <Tab active={s.bookTab === 'stamps'} onClick={() => setTab('stamps')} cls="border-amber bg-[#6b4b16] text-amber" idle="border-[#4a3615] bg-[#2b200e] text-[#d4c3a1]">III. ДВЕ ПЕЧАТИ</Tab>
        </div>

        {s.bookTab === 'doctors' && (
          <div className="book-px p-3 text-ink sm:p-4">
            <div className="border-b-2 border-[#6e5634] pb-1.5">
              <div className="font-display text-[8px] leading-[1.6] text-[#2a1f10]">КАРТОТЕКА ВРАЧЕЙ ГБ №13</div>
              <div className="text-[16px] font-semibold text-[#8f2430]">Сличай: фамилию в бланке → росчерк → монограмму на круглой личной печати.</div>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {DOCTOR_LIST.map((id, idx) => {
                const d = DOCTORS[id];
                return (
                  <div key={id} className="border-2 border-[#8e7a54] bg-[#ece2c4] p-2.5">
                    <div className="font-display text-[8px] leading-[1.6] text-[#2b2011]">{idx + 1}. {d.shortName.replace('д-р ', '')}</div>
                    <div className="text-[16px] leading-tight text-[#5c4a2e]">{d.fullName} · {d.role} · {d.department}</div>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <div className="border-2 border-[#8e7a54] p-1" style={GRID_BG}>
                        <PixelSig doctorId={id} />
                      </div>
                      <div className="text-center">
                        <DoctorStamp doctorId={id} />
                        <div className="mt-1 font-display text-[8px] leading-none text-[#5c4a2e]">«{d.monogram}»</div>
                      </div>
                    </div>
                    <ul className="mt-2 space-y-0.5 text-[16px] leading-tight text-[#2e2414]">
                      {d.traits.map((t, i) => <li key={i}><span className="font-bold text-[#2e6b3a]">+</span> {t}</li>)}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {s.bookTab === 'meds' && (
          <div className="grid gap-3 md:grid-cols-[230px_1fr]">
            <div className="book-px p-3 text-ink">
              <div className="border-b-2 border-[#8e7a54] pb-1.5 font-display text-[8px] leading-[1.6] text-[#4e3d21]">УЧЁТНЫЕ ЛИСТЫ</div>
              <div className="mt-2 space-y-1.5">
                {MED_LIST.map((id, idx) => (
                  <button
                    key={id} onClick={() => setMed(id)}
                    className={`flex w-full items-center justify-between gap-2 border-2 px-2 py-1.5 text-left text-[16px] ${id === s.bookMedId ? 'border-[#2a1d10] bg-[#c9b88e] font-bold text-[#1d140a]' : 'border-[#a8966e] bg-[#ece2c4] text-[#3c2f1b] hover:bg-[#dccfa8]'}`}
                  >
                    <span className="truncate">{idx + 1}. {MEDICATIONS[id].casual}</span>
                    {id === s.tornMedId
                      ? <span className="shrink-0 bg-[#a82431] px-1 py-1 font-display text-[8px] leading-none text-white">ВЫРВАН</span>
                      : <span className="shrink-0 font-display text-[8px] leading-none text-[#6b593c]">СТР.{idx + 1}</span>}
                  </button>
                ))}
              </div>
              <div className="mt-3 border-t-2 border-dotted border-[#8e7a54] pt-2 text-[16px] leading-tight text-[#6e222a]">
                Каждую смену в Книге не хватает одного листа. Кто их рвёт — неизвестно.
              </div>
            </div>

            {!torn ? (
              <div className="book-px p-3 text-ink sm:p-4">
                <div className="flex items-start justify-between gap-2 border-b-2 border-[#6e5634] pb-1.5">
                  <div>
                    <div className="font-display text-[8px] leading-[1.6] text-[#6e5634]">ЭТАЛОН · КОД {med.code}</div>
                    <div className="font-display text-[16px] leading-[1.6] text-[#2a1f10]">{med.name}</div>
                  </div>
                  <span className="border-2 border-[#2e6b3a] px-1.5 py-1 font-display text-[8px] leading-none text-[#235430]">ОБРАЗЕЦ</span>
                </div>
                <div className="mt-3 border-2 border-[#8e7a54] bg-[#f1e9d2] p-3">
                  <Row label="Rp." value={med.name} strong />
                  <Row label="D.S." value={med.validDose} strong />
                  <Row label="ФОРМА" value={med.form} />
                  <Row label="УЧЁТ" value={med.category} />
                  <div className="mt-2.5 flex flex-wrap items-end justify-between gap-3 border-t-2 border-dotted border-[#a8966e] pt-2.5">
                    <div>
                      <div className="font-display text-[8px] leading-none text-[#5c4d2e]">ВПРАВЕ ВЫПИСЫВАТЬ</div>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {med.allowedDoctors.map(d => (
                          <button key={d} onClick={() => setTab('doctors')} className="border-2 border-[#3b2f9a]/50 bg-[#3b2f9a]/10 px-2 py-0.5 text-[16px] font-semibold text-[#27348b] hover:bg-[#3b2f9a]/20">
                            {DOCTORS[d].shortName} · «{DOCTORS[d].monogram}»
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-end gap-2">
                      <DoctorStamp doctorId={med.allowedDoctors[0]} />
                      <RxStamp kind="recipe_tri" />
                    </div>
                  </div>
                </div>
                <div className="mt-2.5 border-l-4 border-[#8e7a54] bg-[#d2c49c] px-3 py-1.5 text-[16px] text-[#3b2e1a]">
                  <b>Пометка провизора:</b> {med.notes}
                </div>
              </div>
            ) : (
              <div className="relative flex min-h-[330px] overflow-hidden border-2 border-[#3e241b] bg-[#150a07]">
                <div
                  className="book-px w-24 shrink-0 p-2 text-ink sm:w-28"
                  style={{ clipPath: 'polygon(0 0, 92% 0, 68% 7%, 96% 15%, 62% 24%, 89% 33%, 56% 43%, 91% 52%, 58% 62%, 86% 71%, 54% 81%, 88% 91%, 64% 100%, 0 100%)' }}
                >
                  <div className="font-display text-[8px] leading-none text-[#5c4d2e]">{med.code}</div>
                  <div className="mt-3 text-[16px] font-bold leading-tight text-[#7a1c24]">Rp. …<br />D.S. …<br />Стро…</div>
                  <div className="mt-10 text-[16px] text-[#5c4d2e]/70">подп…<br />печ…</div>
                </div>
                <div className="flex flex-1 flex-col justify-center p-3 sm:p-5">
                  <div className="w-max border-2 border-blood bg-[#2a080e] px-2 py-1 font-display text-[8px] leading-[1.6] text-blood">ЛИСТ ВЫРВАН В ЭТУ СМЕНУ</div>
                  <div className="mt-2 font-display text-[16px] leading-[1.7] text-bone">«{med.name}»</div>
                  <div className="mt-1 font-display text-[8px] leading-[1.8] text-amber">НА КОРЕШКЕ УЦЕЛЕЛО: «{med.stub}»</div>
                  <p className="mt-2 text-[16px] leading-snug text-bone/85">
                    Кто-то выдрал эталон этого препарата прямо перед вашей сменой. Дозировку по Книге не сверить —
                    остаются росчерк врача и две печати.
                  </p>
                  <button onClick={() => setTab('doctors')} className="pxbtn mt-3 w-max border-amber bg-[#2a2008] px-3 py-2 font-display text-[8px] leading-none text-amber">К ПОДПИСЯМ И ПЕЧАТЯМ ВРАЧЕЙ</button>
                </div>
              </div>
            )}
          </div>
        )}

        {s.bookTab === 'stamps' && (
          <div className="book-px p-3 text-ink sm:p-4">
            <div className="border-b-2 border-[#6e5634] pb-1.5">
              <div className="font-display text-[8px] leading-[1.6] text-[#2a1f10]">НА КАЖДОМ РЕЦЕПТЕ — ДВЕ ПЕЧАТИ</div>
              <div className="text-[16px] font-semibold text-[#8f2430]">Круглая — врача. Треугольная — «ДЛЯ РЕЦЕПТОВ». Всё остальное — подделка.</div>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <div className="border-2 border-[#2e6b3a] bg-[#e6e2c4] p-3">
                <div className="font-display text-[8px] leading-[1.6] text-[#235430]">+ ПОДЛИННЫЕ</div>
                <Sample stamp={<DoctorStamp doctorId="verbovskaya" />} title="Личная печать врача" text="Всегда КРУГЛАЯ. В центре — монограмма того врача, чья фамилия напечатана в бланке." />
                <Sample stamp={<RxStamp kind="recipe_tri" />} title="Печать «ДЛЯ РЕЦЕПТОВ»" text="Всегда ТРЕУГОЛЬНАЯ, с крестом и надписью «ДЛЯ РЕЦЕПТОВ». Только она даёт право на отпуск." />
              </div>
              <div className="border-2 border-[#a82431] bg-[#ead8cc] p-3">
                <div className="font-display text-[8px] leading-[1.6] text-[#8f1d28]">− ПОДДЕЛКИ</div>
                <Sample stamp={<RxStamp kind="spravka_rect" />} title="Штамп «ДЛЯ СПРАВОК»" text="Прямоугольный справочный штамп. По нему выдают справки, а не лекарства." />
                <Sample stamp={<RxStamp kind="spravka_tri" />} title="Треугольная «ДЛЯ СПРАВОК»" text="Форма верная, надпись — нет. Читайте, что выбито на оттиске." />
                <Sample stamp={<DoctorStamp doctorId="korneev" shape="square" />} title="Квадратная «печать врача»" text="Самодельное клише. Личная печать бывает только круглой." />
                <div className="mt-2 border-t-2 border-dotted border-[#a82431]/50 pt-2 text-[16px] leading-snug text-[#3a1a14]">
                  Также отказ: чужая монограмма на круглой печати · пустое место «М.П.» вместо любой из двух печатей.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Tab({ active, onClick, cls, idle, children }: { active: boolean; onClick: () => void; cls: string; idle: string; children: ReactNode }) {
  return (
    <button onClick={onClick} className={`pxbtn px-2.5 py-2 font-display text-[8px] leading-none  ${active ? cls : idle}`}>{children}</button>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline gap-2 border-b-2 border-dotted border-[#a8966e] py-0.5">
      <span className="w-14 shrink-0 font-display text-[8px] leading-none text-[#5c4d2e]">{label}</span>
      <span className={strong ? 'text-[16px] font-bold text-[#27348b]' : 'text-[16px] text-[#3d3118]'}>{value}</span>
    </div>
  );
}

function Sample({ stamp, title, text }: { stamp: ReactNode; title: string; text: string }) {
  return (
    <div className="mt-2.5 flex items-center gap-3">
      <div className="flex w-[124px] shrink-0 justify-center">{stamp}</div>
      <div>
        <div className="text-[16px] font-bold leading-tight text-[#2d2314]">{title}</div>
        <div className="text-[16px] leading-tight text-[#4a3d26]">{text}</div>
      </div>
    </div>
  );
}
