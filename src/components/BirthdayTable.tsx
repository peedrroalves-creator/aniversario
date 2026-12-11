import { CalendarPlus, Eye, Pencil, Trash2 } from 'lucide-react';
import type { ComputedBirthday } from '../types/birthday';
import { getInitials } from '../utils/birthdayMath';

interface BirthdayTableProps {
  friends: ComputedBirthday[];
  totalCount: number;
  isLoading: boolean;
  onSelect: (friend: ComputedBirthday) => void;
  onEdit: (friend: ComputedBirthday) => void;
  onDelete: (friend: ComputedBirthday) => void;
  onAddNew: () => void;
  onLoadSamples: () => void;
  onClearFilters: () => void;
}

export function BirthdayTable({
  friends,
  totalCount,
  isLoading,
  onSelect,
  onEdit,
  onDelete,
  onAddNew,
  onLoadSamples,
  onClearFilters,
}: BirthdayTableProps) {
  if (isLoading) {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="divide-y divide-slate-100">
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between gap-4 px-6 py-4"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 animate-pulse rounded-full bg-slate-100" />
                <div className="space-y-1.5">
                  <div className="h-4 w-36 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
              <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (totalCount === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600">
          <CalendarPlus className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-display text-xl font-medium text-slate-950">
          Nenhum aniversário cadastrado ainda
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          Adicione as datas de nascimento dos seus amigos para acompanhar
          contagens regressivas, organizar ideias de presentes e não esquecer
          nenhuma comemoração.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onAddNew}
            className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-800 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            Cadastrar primeiro amigo
          </button>
          <button
            type="button"
            onClick={onLoadSamples}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            Carregar 4 exemplos
          </button>
        </div>
      </div>
    );
  }

  if (friends.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
        <h3 className="font-display text-lg font-medium text-slate-950">
          Nenhum amigo encontrado para este filtro
        </h3>
        <p className="mt-1.5 text-sm text-slate-600">
          Tente buscar outro nome ou limpar os filtros ativos.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 min-h-[40px]"
        >
          Limpar filtros
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
              <th scope="col" className="px-6 py-3">
                Amigo
              </th>
              <th scope="col" className="px-4 py-3">
                Aniversário
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Idade
              </th>
              <th scope="col" className="px-4 py-3">
                Contagem
              </th>
              <th scope="col" className="hidden lg:table-cell px-4 py-3">
                Ideia de presente
              </th>
              <th scope="col" className="px-6 py-3 text-right">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {friends.map((friend) => {
              const countdownTone = friend.isToday
                ? 'text-emerald-700 font-semibold'
                : friend.isThisWeek
                  ? 'text-amber-700 font-medium'
                  : 'text-slate-600';

              return (
                <tr
                  key={friend.id}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <td className="px-6 py-3.5">
                    <button
                      type="button"
                      onClick={() => onSelect(friend)}
                      className="flex items-center gap-3 text-left group"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                        {getInitials(friend.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-950 group-hover:text-indigo-700">
                          {friend.name}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {friend.relationship}
                          {friend.phone ? ` · ${friend.phone}` : ''}
                        </p>
                      </div>
                    </button>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="font-mono text-xs text-slate-900 tabular-nums">
                      {friend.shortDateLabel}
                    </span>
                    {friend.birth_year !== null && (
                      <span className="ml-1.5 font-mono text-xs text-slate-400 tabular-nums">
                        ({friend.birth_year})
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3.5 text-right whitespace-nowrap font-mono text-xs text-slate-700 tabular-nums">
                    {friend.turningAge !== null
                      ? `${friend.turningAge} anos`
                      : '—'}
                  </td>

                  <td
                    className={`px-4 py-3.5 whitespace-nowrap font-mono text-xs tabular-nums ${countdownTone}`}
                  >
                    {friend.countdownLabel}
                  </td>

                  <td className="hidden lg:table-cell px-4 py-3.5 max-w-[260px]">
                    {friend.gift_ideas ? (
                      <span className="block truncate text-xs text-slate-600">
                        {friend.gift_ideas}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onEdit(friend)}
                        className="text-xs text-slate-400 hover:text-indigo-700"
                      >
                        + Adicionar ideia
                      </button>
                    )}
                  </td>

                  <td className="px-6 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onSelect(friend)}
                        aria-label={`Ver detalhes de ${friend.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(friend)}
                        aria-label={`Editar ${friend.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(friend)}
                        aria-label={`Excluir ${friend.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
