import { Download, Search, X } from 'lucide-react';
import {
  RELATIONSHIP_GROUPS,
  type RelationshipGroup,
  type SortMode,
} from '../types/birthday';

interface FilterToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedGroup: RelationshipGroup | 'Todos';
  onGroupChange: (group: RelationshipGroup | 'Todos') => void;
  sortMode: SortMode;
  onSortChange: (mode: SortMode) => void;
  hasItems: boolean;
  onExportCsv: () => void;
}

export function FilterToolbar({
  searchQuery,
  onSearchChange,
  selectedGroup,
  onGroupChange,
  sortMode,
  onSortChange,
  hasItems,
  onExportCsv,
}: FilterToolbarProps) {
  const groups: Array<RelationshipGroup | 'Todos'> = [
    'Todos',
    ...RELATIONSHIP_GROUPS,
  ];

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="relative flex-1 max-w-md">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar por nome, presente ou observação..."
          aria-label="Buscar amigos"
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-700 focus:outline-none min-h-[40px]"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Limpar busca"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label="Filtrar por grupo"
          className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1"
        >
          {groups.map((group) => {
            const active = selectedGroup === group;
            return (
              <button
                key={group}
                type="button"
                onClick={() => onGroupChange(group)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {group}
              </button>
            );
          })}
        </div>

        <select
          value={sortMode}
          onChange={(e) => onSortChange(e.target.value as SortMode)}
          aria-label="Ordenar lista"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-700 focus:outline-none min-h-[40px]"
        >
          <option value="upcoming">Próximos primeiro</option>
          <option value="calendar">Janeiro a Dezembro</option>
          <option value="name">Ordem alfabética</option>
        </select>

        {hasItems && (
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Exportar CSV</span>
          </button>
        )}
      </div>
    </div>
  );
}
