import type { GameState } from '../game/useGame';
import { PotatoFoilSvg, RitualItemSvg } from './ItemSprites';

export function InventoryModal({ open, onClose, onReadBook, onStartRitual, state }: {
  open: boolean; onClose: () => void; onReadBook: () => void; onStartRitual: () => void; state: GameState;
}) {
  if (!open) return null;
  const potatoStillThere = !state.dinnerGiven;
  const ritualReady = state.ritualLetter && state.ritualItems.length === 3;
  const ritualItems = [
    { id: 'chalk', title: 'Белый мел', note: 'Для внешнего круга пентаграммы.' },
    { id: 'metalDust', title: 'Металлическая пыль', note: 'Для замкнутой линии между знаками.' },
    { id: 'knife', title: 'Особый нож', note: 'Старая рукоять, холодное лезвие.' },
  ] as const;
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-3" onClick={onClose}>
      <section className="max-h-[90vh] w-full max-w-xl overflow-y-auto border-4 border-[#62513a] bg-[#171914] p-4 shadow-[0_0_35px_rgba(0,0,0,.8)]" onClick={e => e.stopPropagation()}>
        <header className="mb-4 flex items-center justify-between border-b-2 border-[#66563b] pb-3">
          <div>
            <div className="font-display text-[10px] tracking-[.25em] text-[#c5a66b]">ЛИЧНЫЕ ВЕЩИ</div>
            <h2 className="mt-1 font-display text-xl text-[#e2d4b8]">РЮКЗАК ДАНИИЛА</h2>
            <p className="mt-1 text-sm text-[#9f9a86]">Потёртый дорожный рюкзак, поставленный под стол.</p>
          </div>
          <button onClick={onClose} className="pxbtn border-[#78664a] bg-[#29291f] px-3 py-2 text-xs text-[#e2d4b8]">ЗАКРЫТЬ</button>
        </header>
        <div className="grid gap-3 sm:grid-cols-2">
          <button onClick={onReadBook} className="flex min-h-32 items-center gap-3 border-2 border-[#8d1b2b] bg-[#09080a] p-3 text-left hover:border-[#df334c]">
            <svg viewBox="0 0 64 76" className="h-24 w-20 shrink-0" aria-label="Чёрная книга с красной пентаграммой">
              <rect x="7" y="4" width="50" height="68" rx="2" fill="#050506" stroke="#6e1724" strokeWidth="3" />
              <path d="M13 8 L13 68 M51 8 L51 68" stroke="#321019" strokeWidth="2" />
              <circle cx="32" cy="35" r="19" fill="none" stroke="#a5162e" strokeWidth="1.5" />
              <polygon points="32,16 43,51 14,30 50,30 21,51" fill="none" stroke="#e21d3c" strokeWidth="2" />
            </svg>
            <span>
              <span className="block font-display text-[9px] leading-relaxed text-[#e34b5d]">КНИГА · СТЕПАН КОРОЛЕВ</span>
              <span className="mt-1 block text-base font-semibold text-[#e7d8c6]">«Сердца в морозильнике»</span>
              <span className="mt-1 block text-sm text-[#a99c91]">Любимая книга Даниила. Открыть и читать.</span>
            </span>
          </button>
          <div className="flex min-h-32 items-center gap-3 border-2 border-[#9a7941] bg-[#282215] p-3">
            <PotatoFoilSvg className="h-20 w-24 shrink-0" />
            <div>
              <div className="font-display text-[9px] text-[#e4bc69]">УЖИН · МАМИНА ЗАБОТА</div>
              <div className="mt-1 text-base font-semibold text-[#e7d8c6]">{potatoStillThere ? 'Печёная картошка' : 'Картошка отдана'}</div>
              <div className="mt-1 text-sm text-[#c1b69e]">{potatoStillThere ? 'В фольге. Ещё хранит тепло дома.' : 'В рюкзаке осталась только смятая фольга.'}</div>
            </div>
          </div>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {ritualItems.map(item => {
            const found = state.ritualItems.includes(item.id);
            return (
              <div key={item.id} className={found ? "flex min-h-36 flex-col items-center border-2 border-[#a5162e] bg-[#241014] p-3 text-center" : "flex min-h-36 flex-col items-center justify-center border-2 border-[#514632] bg-[#10120f] p-3 opacity-55"}>
                {found ? (
                  <>
                    <div className="font-display text-[9px] text-[#e34b5d]">НАЙДЕНО</div>
                    <RitualItemSvg item={item.id} className="my-2 h-16 w-16" />
                    <div className="text-sm font-semibold text-[#e7d8c6]">{item.title}</div>
                    <div className="mt-1 text-xs text-[#a99c91]">{item.note}</div>
                  </>
                ) : (
                  <>
                    <div className="flex h-16 w-16 items-center justify-center border border-[#62513a] bg-[#090a08] text-2xl text-[#665d4d]">?</div>
                    <div className="mt-2 font-display text-[9px] tracking-widest text-[#817663]">НЕИЗВЕСТНЫЙ ПРЕДМЕТ</div>
                  </>
                )}
              </div>
            );
          })}
        </div>
        {state.ritualLetter ? (
          <div className="mt-3 border-2 border-[#a5162e] bg-[#09080a] p-3 text-sm leading-relaxed text-[#e7d8c6]">
            <div className="font-display text-[9px] tracking-widest text-[#e34b5d]">ПИСЬМО ЛАРИСЫ · РИТУАЛ ДВЕРИ</div>
            <p className="mt-2">«Если ты читаешь это, значит, сердце уже принесли, а старуха всё-таки нашла тебя. В книге Степана Королева описано не выдуманное чудовище, а то, что стоит по ту сторону.</p>
            <p className="mt-2">Только теперь, когда письмо у тебя, начнут приходить трое ребят со двора. Я договорилась с ними заранее: за лекарства, отпущенные по их фальшивым рецептам, каждый оставит в твоём рюкзаке свою часть обряда — белый мел, металлическую пыль и особый нож. Не жди их раньше этого письма.</p>
            <p className="mt-2">На столе начерти мелом пятиконечную звезду в круге. Проведи металлической пылью вторую линию, чтобы замкнуть знак. Особый нож нужен, чтобы пустить кровь из собственной ладони и оставить одну каплю в центре звезды — так дверь узнает живого человека.</p>
            <p className="mt-2">Не произноси имён. Когда окно станет дверью, не смотри им в глаза. Они придут за тем, кто начертил знак. Я не смогла остановить их. Лариса».</p>
          </div>
        ) : null}
        {ritualReady && (
          <button onClick={onStartRitual} className="pxbtn mt-3 w-full border-2 border-[#df334c] bg-[#2a080e] px-4 py-3 text-left text-[#ff7180]">
            <span className="block font-display text-[10px]">НАЧЕРТИТЬ ПЕНТАГРАММУ НА СТОЛЕ</span>
            <span className="mt-1 block text-sm">Все три предмета и письмо собраны. Открыть дверь в иной мир.</span>
          </button>
        )}
        <div className="mt-4 border-t border-[#514632] pt-3 text-xs leading-relaxed text-[#918a79]">
          {potatoStillThere ? 'Когда Сущность появится, картошку можно предложить ей вместо сердца в панели смены.' : 'Книга остаётся с вами, даже если ужин уже отдан.'}
        </div>
      </section>
    </div>
  );
}
