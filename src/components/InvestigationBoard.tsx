import { useState } from 'react';
import type { GameState } from '../game/useGame';

type Clue = { id: string; title: string; source: string; body: string; open: boolean; chapter: number };

export function InvestigationBoard({ state: s }: { state: GameState }) {
  const [selected, setSelected] = useState<string | null>(null);
  const clues: Clue[] = [
    { id: 'paper', title: 'Ночные пропажи', source: 'Вечерний вестник', body: 'В разных районах исчезают люди. В заметках повторяются одни и те же детали: отключённые фонари, холодный металл и свидетели, которые слышали сирену до исчезновения.', open: s.chapter >= 1 && s.newspaperRead, chapter: 1 },
    { id: 'page', title: 'Вырванная страница', source: 'Книга провизора', body: 'Кто-то систематически удаляет страницы с препаратами. Это не случайный вандализм: пропуски совпадают с рецептами, которые приносят ночные посетители.', open: s.chapter >= 1, chapter: 1 },
    { id: 'heart', title: 'Груз Х-01', source: 'Термоконтейнер', body: 'Человеческое сердце доставлено в аптеку под видом медицинского груза. Температура хранения — −4°C. Получатель связан с больницей №13.', open: s.chapter >= 2 && s.courierDone, chapter: 2 },
    { id: 'hospital', title: 'Больница №13', source: 'Рецепты и посетители', body: 'Поддельные рецепты используют знакомые печати и подписи. Кто-то внутри больницы помогает подделывать документы или намеренно стирает границу между настоящим и ложным.', open: s.chapter >= 2 && s.fakesCaught + s.fakesMissed > 0, chapter: 2 },
    { id: 'call', title: 'Звонок без голоса', source: 'Старый телефон', body: 'На линии нет человека. Только помехи и вой. После звонка становится ясно: телефон не соединяет с внешним миром — он отвечает из того же места, откуда приходит сирена.', open: s.chapter >= 2 && s.phoneDone, chapter: 2 },
    { id: 'reflection', title: 'Отражение в стекле', source: 'Окно аптеки', body: 'Силуэт появляется не там, где должен стоять человек. Он не отражается в мокром асфальте и исчезает, когда на него смотришь прямо.', open: s.chapter >= 2 && (s.entityVisits > 0 || s.entityReflections > 0), chapter: 2 },
    { id: 'letter', title: 'Письмо Ларисы', source: 'Запечатанный конверт', body: 'Лариса знала о двери и о том, что сердце — не единственная причина ночных визитов. Она оставила инструкции не для спасения аптеки, а для того, кто решится закончить начатое.', open: s.chapter >= 3 && s.ritualLetter, chapter: 3 },
    { id: 'tools', title: 'Три предмета', source: 'Рюкзак Даниила', body: 'Мел, металлическая пыль и особый нож образуют комплект для ритуала. Каждый предмет попал к Даниилу через людей, которые пытались обмануть аптеку.', open: s.chapter >= 3 && s.ritualItems.length > 0, chapter: 3 },
    { id: 'betrayal', title: 'Подмена', source: 'Тёплый свёрток', body: 'Сущность чувствует тепло, но не распознаёт содержимое свёртка. Обман можно пережить, однако после разоблачения она возвращается уже не за сердцем — за самим Даниилом.', open: s.chapter >= 3 && (s.dinnerGiven || s.potatoSurvived), chapter: 3 },
    { id: 'door', title: 'Дверь за окном', source: 'Последняя запись', body: 'Пентаграмма не призывает существо. Она делает аптеку видимой для того, что давно находится по другую сторону стекла. Лариса пыталась закрыть проход, но оставила его незавершённым.', open: s.chapter >= 3 && s.ritualStartedAt !== null, chapter: 3 },
  ];
  clues.push(
    { id: 'gromov', title: 'Доктор Громов', source: 'Архив больницы №13', body: 'Громов руководил ночными операциями и принимал контейнеры Х-01. Его подпись стоит на документах, связанных с исчезновениями.', open: s.chapterEvidence.includes('gromov'), chapter: 2 },
    { id: 'zoe', title: 'Свидетель Зоя', source: 'Автоответчик медсестры', body: 'Медсестра подтверждает: пациенты слышали сирену перед операцией. Она советует найти журнал доноров.', open: s.chapterEvidence.includes('zoe'), chapter: 2 },
    { id: 'krylov', title: 'Протокол Крылова', source: 'Участковый', body: 'Пропавших связывает маршрут между аптекой и больницей. Дело закрыли до исчезновения Ларисы.', open: s.chapterEvidence.includes('krylov'), chapter: 2 },
    { id: 'larisa_voice', title: 'Голос Ларисы', source: 'Радиопомехи', body: 'Лариса предупреждает Даниила не отдавать сущности своё имя. Она знает, что дверь уже нашла его.', open: s.chapterEvidence.includes('larisa_voice'), chapter: 3 },
    { id: 'korolev', title: 'Последняя страница', source: 'Книга Степана Королёва', body: 'Дверь — не проход в чужой мир, а тело сущности. Сердце Х-01 удерживает её открытой.', open: s.chapterEvidence.includes('korolev'), chapter: 3 },
  );
  const found = clues.filter(c => c.open).length;
  const chapterNames = ['Ночная смена', 'Больница №13', 'Последняя дверь'];
  return (
    <section className="mb-4 border-2 border-[#80643a] bg-[#17150f] p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-display text-[8px] leading-[1.7] tracking-widest text-amber">ДОСЬЕ №24 · РАССЛЕДОВАНИЕ</div>
          <div className="mt-1 text-[20px] leading-tight text-bone">Что скрывает аптека?</div>
          <div className="mt-1 text-[14px] text-fog">Собрано улик: <span className="text-mint">{found}</span> / {clues.length}</div>
        </div>
        <div className="border-2 border-amber/60 px-2 py-1 font-display text-[8px] text-amber">2.0</div>
      </div>
      <div className="mt-2 h-2 border border-[#80643a] bg-black">
        <div className="h-full bg-mintdim transition-all" style={{ width: `${(found / clues.length) * 100}%` }} />
      </div>
      <div className="mt-3 space-y-3">
        {chapterNames.map((name, index) => {
          const chapterClues = clues.filter(c => c.chapter === index + 1);
          const chapterFound = chapterClues.filter(c => c.open).length;
          return (
            <div key={name}>
              <div className="mb-1.5 flex items-center justify-between">
                <div className="font-display text-[8px] text-amber">ГЛАВА {index + 1} · {name.toUpperCase()}</div>
                <div className="font-display text-[8px] text-fog">{chapterFound}/{chapterClues.length}</div>
              </div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {chapterClues.map(clue => (
                  <button key={clue.id} onClick={() => clue.open && setSelected(selected === clue.id ? null : clue.id)} disabled={!clue.open}
                    className={`border-2 px-2.5 py-2 text-left transition-colors ${clue.open ? selected === clue.id ? 'border-amber bg-[#30240d]' : 'border-vein bg-moss hover:border-mintdim' : 'border-[#34332c] bg-[#11120f] opacity-60'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[14px] leading-tight ${clue.open ? 'text-bone' : 'text-fog'}`}>{clue.open ? clue.title : 'ЗАСЕКРЕЧЕНО'}</span>
                      <span className={`font-display text-[8px] ${clue.open ? 'text-mint' : 'text-fog'}`}>{clue.open ? 'НАЙДЕНО' : '???'}</span>
                    </div>
                    <div className="mt-1 text-[12px] text-fog">{clue.open ? clue.source : 'Улика ещё не обнаружена'}</div>
                    {selected === clue.id && <p className="mt-2 border-t border-amber/40 pt-2 text-[14px] leading-snug text-bone/90">{clue.body}</p>}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 border-t border-vein pt-2 text-[12px] leading-snug text-fog">Улики открываются по ходу смены. Нажмите на найденную карточку, чтобы прочитать вывод Даниила. Не все ответы находятся в газете.</p>
    </section>
  );
}
