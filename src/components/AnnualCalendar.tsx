import { Plus } from 'lucide-react';
import type { ComputedBirthday } from '../types/birthday';
import { MONTHS_PT } from '../utils/birthdayMath';

interface AnnualCalendarProps {
  friends: ComputedBirthday[];
  onSelectFriend: (friend: ComputedBirthday) => void;
  onAddInMonth: (month: number) => void;
}

export function AnnualCalendar({
  friends,
  onSelectFriend,
  onAddInMonth,
}: AnnualCalendarProps) {
  const currentMonth = new Date().getMonth() + 1;

  return (
    <section aria-label="Calendário anual de aniversários" className="space-y-6">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-2xl font-medium text-slate-950">
          Calendário anual
        </h2>
        <p className="text-sm text-slate-600">
          Visualize todos os aniversários distribuídos pelos doze meses do ano.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {MONTHS_PT.map((monthName, idx) => {
          const monthNumber = idx + 1;
          const isCurrent = monthNumber === currentMonth;
          const monthFriends = friends
            .filter((f) => f.birth_month === monthNumber)
            .sort((a, b) => a.birth_day - b.birth_day);

          return (
            <div
              key={monthName}
              className={`flex flex-col rounded-xl border bg-white p-5 ${
                isCurrent ? 'border-indigo-300' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-baseline gap-2">
                  <h3 className="font-display text-lg font-medium text-slate-950">
                    {monthName}
                  </h3>
                  {isCurrent && (
                    <span className="text-xs font-medium text-indigo-700">
                      Mês atual
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onAddInMonth(monthNumber)}
                  aria-label={`Adicionar aniversário em ${monthName}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {monthFriends.length === 0 ? (
                <p className="py-6 text-xs text-slate-400">
                  Nenhum aniversário neste mês
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 pt-1">
                  {monthFriends.map((friend) => (
                    <li key={friend.id}>
                      <button
                        type="button"
                        onClick={() => onSelectFriend(friend)}
                        className="flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:text-indigo-700"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-6 shrink-0 font-mono text-xs font-medium text-slate-500 tabular-nums">
                            {String(friend.birth_day).padStart(2, '0')}
                          </span>
                          <span className="truncate text-sm font-medium text-slate-900">
                            {friend.name}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-xs text-slate-500 tabular-nums">
                          {friend.turningAge !== null
                            ? `${friend.turningAge} anos`
                            : friend.relationship}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
