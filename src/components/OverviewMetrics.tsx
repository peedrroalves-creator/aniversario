import { CalendarClock, Gift } from 'lucide-react';
import type { ComputedBirthday } from '../types/birthday';

interface OverviewMetricsProps {
  friends: ComputedBirthday[];
  onSelectFriend: (friend: ComputedBirthday) => void;
  onEditFriend: (friend: ComputedBirthday) => void;
}

export function OverviewMetrics({
  friends,
  onSelectFriend,
  onEditFriend,
}: OverviewMetricsProps) {
  const totalCount = friends.length;
  const thisMonthCount = friends.filter((f) => f.isThisMonth).length;
  const thisWeekCount = friends.filter((f) => f.isThisWeek).length;
  const nextBirthday = friends[0] ?? null;

  return (
    <section aria-label="Resumo de aniversários" className="space-y-6">
      <div className="grid grid-cols-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white md:grid-cols-4 md:divide-x md:divide-y-0">
        <div className="px-6 py-5">
          <p className="text-xs font-medium text-slate-500">Amigos cadastrados</p>
          <p className="mt-2 font-mono text-2xl font-medium text-slate-950 tabular-nums">
            {totalCount}
          </p>
        </div>

        <div className="px-6 py-5">
          <p className="text-xs font-medium text-slate-500">Neste mês</p>
          <p className="mt-2 font-mono text-2xl font-medium text-slate-950 tabular-nums">
            {thisMonthCount}
          </p>
        </div>

        <div className="px-6 py-5">
          <p className="text-xs font-medium text-slate-500">Próximos 7 dias</p>
          <p className="mt-2 font-mono text-2xl font-medium text-slate-950 tabular-nums">
            {thisWeekCount}
          </p>
        </div>

        <div className="px-6 py-5">
          <p className="text-xs font-medium text-slate-500">Próximo aniversário</p>
          {nextBirthday ? (
            <div className="mt-2">
              <p className="truncate text-base font-semibold text-slate-950">
                {nextBirthday.name}
              </p>
              <p className="mt-0.5 font-mono text-xs text-indigo-700 tabular-nums">
                {nextBirthday.countdownLabel} · {nextBirthday.shortDateLabel}
              </p>
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-400">Sem registros</p>
          )}
        </div>
      </div>

      {nextBirthday && (
        <div className="flex flex-col justify-between gap-6 rounded-xl border border-slate-200 bg-white p-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-indigo-700">
              <CalendarClock className="h-4 w-4" aria-hidden="true" />
              <span>
                {nextBirthday.isToday
                  ? 'Aniversariante de hoje'
                  : 'Próxima celebração no calendário'}
              </span>
            </div>

            <h2 className="font-display text-2xl font-medium text-slate-950">
              {nextBirthday.name}
            </h2>

            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
              <span className="tabular-nums font-medium text-slate-900">
                {nextBirthday.shortDateLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>{nextBirthday.relationship}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {nextBirthday.countdownLabel}
              </span>
              {nextBirthday.turningAge !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    Completará {nextBirthday.turningAge} anos
                  </span>
                </>
              )}
            </div>

            {nextBirthday.gift_ideas && (
              <div className="flex items-start gap-2 pt-1 text-sm text-slate-600">
                <Gift
                  className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
                <span>Ideia de presente: {nextBirthday.gift_ideas}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onEditFriend(nextBirthday)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 whitespace-nowrap shrink-0 min-h-[40px]"
            >
              Editar
            </button>
            <button
              type="button"
              onClick={() => onSelectFriend(nextBirthday)}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 min-h-[40px]"
            >
              Ver detalhes e mensagens
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
