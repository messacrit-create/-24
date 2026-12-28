import type { Dispatch } from 'react';
import type { Action, GameState } from '../game/useGame';

export function RepairPhoneModal({ state: s, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  if (!s.repairPhoneOpen) return null;
  const digits = ['1','2','3','4','5','6','7','8','9','*','0','#'];
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 p-3" onClick={() => dispatch({ type: 'CLOSE_REPAIR_PHONE' })}>
      <section className="pxframe w-full max-w-sm border-4 border-vein bg-pine p-4 text-bone shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="font-display text-[12px] leading-relaxed text-mint">ГОРОДСКОЙ ТЕЛЕФОН</div>
            <p className="mt-2 text-sm leading-relaxed text-fog">Ремонтная бригада ставней. Запишите номер с листочка рядом с аппаратом и наберите его вручную.</p>
          </div>
          <button className="pxbtn border-vein bg-moss px-2 py-1 text-sm" onClick={() => dispatch({ type: 'CLOSE_REPAIR_PHONE' })}>✕</button>
        </div>
        <div className="mt-3 border-2 border-vein bg-abyss p-3 text-center text-sm leading-relaxed text-fog">
          Наберите номер, указанный на записке рядом с аппаратом. За вызов и ремонт спишется 15 кармы.
          <div className="mt-2 border-2 border-[#5b4b32] bg-[#d6cba6] px-3 py-2 text-[#241b12] shadow-[inset_0_0_0_2px_rgba(0,0,0,.15)]">
            <div className="font-display text-[9px] tracking-widest">РЕМОНТНАЯ БРИГАДА</div>
            <div className="mt-1 font-display text-2xl font-bold tracking-[.18em]">02-24-24</div>
          </div>
        </div>
        <div className="mt-3 border-2 border-black bg-abyss px-3 py-2 text-center">
          <div className="text-[10px] tracking-widest text-fog">НАБРАННЫЙ НОМЕР</div>
          <div className="mt-1 min-h-8 font-display text-xl tracking-[.2em] text-mint">{s.repairDigits.padEnd(6, '·')}</div>
        </div>
        {s.shuttersDamage === 0 ? (
          <p className="mt-3 text-center text-sm text-mint">Ставни целы. Ремонт пока не требуется.</p>
        ) : (
          <>
            <p className="mt-3 text-center text-xs leading-relaxed text-amber">Наберите номер вручную — нажимайте каждую цифру отдельно.</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {digits.map(d => (
                <button key={d} disabled={d === '*' || d === '#' || s.repairDigits.length >= 6} onClick={() => dispatch({ type: 'REPAIR_PHONE_DIGIT', digit: d })} className="pxbtn border-vein bg-moss py-2.5 font-display text-sm text-bone disabled:opacity-30">{d}</button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button onClick={() => dispatch({ type: 'CLEAR_REPAIR_DIGITS' })} className="pxbtn border-amber bg-[#2a2008] px-2 py-2 text-xs text-amber">СБРОСИТЬ</button>
              <button disabled={s.repairDigits.length !== 6} onClick={() => dispatch({ type: 'REPAIR_SHUTTERS' })} className="pxbtn border-mint bg-[#12240f] px-2 py-2 text-xs text-mint disabled:opacity-30">ПОЗВОНИТЬ</button>
            </div>
          </>
        )}
        <p className="mt-3 text-center text-[11px] leading-relaxed text-fog">Ремонт возможен после окончания тревоги. Ставни могут быть как закрыты, так и открыты. Списание: 15 кармы.</p>
      </section>
    </div>
  );
}
