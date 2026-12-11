import { Plus } from 'lucide-react';
import type { AppView } from '../types/birthday';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onAddNew: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'overview', label: 'Visão geral' },
  { id: 'list', label: 'Lista' },
  { id: 'calendar', label: 'Calendário' },
  { id: 'gifts', label: 'Presentes' },
];

export function TopBar({ activeView, onNavigate, onAddNew }: TopBarProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4 lg:px-10">
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="font-display text-xl font-semibold tracking-tight text-slate-950 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-700"
        >
          Lembrar
        </button>

        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-700 ${
                  isActive
                    ? 'border-indigo-700 text-slate-950'
                    : 'border-transparent text-slate-600 hover:text-slate-950'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-800 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Novo aniversário</span>
          </button>
        </div>
      </div>

      <nav
        aria-label="Navegação móvel"
        className="flex md:hidden items-center gap-5 overflow-x-auto border-t border-slate-100 px-6 py-2"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 ${
                isActive
                  ? 'border-indigo-700 text-slate-950'
                  : 'border-transparent text-slate-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
