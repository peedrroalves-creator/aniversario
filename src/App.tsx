import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnnualCalendar } from './components/AnnualCalendar';
import { BirthdayFormModal } from './components/BirthdayFormModal';
import { BirthdayTable } from './components/BirthdayTable';
import { FilterToolbar } from './components/FilterToolbar';
import { FriendDetailDrawer } from './components/FriendDetailDrawer';
import { GiftsPlanner } from './components/GiftsPlanner';
import { OverviewMetrics } from './components/OverviewMetrics';
import { SupabaseSchemaModal } from './components/SupabaseSchemaModal';
import { TopBar } from './components/TopBar';
import {
  createBirthday,
  deleteBirthday,
  listBirthdays,
  seedSampleBirthdays,
  updateBirthday,
} from './services/birthdayService';
import type {
  AppView,
  ComputedBirthday,
  FriendBirthday,
  FriendBirthdayInput,
  RelationshipGroup,
  SortMode,
} from './types/birthday';
import { computeBirthday, exportBirthdaysCsv } from './utils/birthdayMath';

export default function App() {
  const [friends, setFriends] = useState<FriendBirthday[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<AppView>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<RelationshipGroup | 'Todos'>(
    'Todos',
  );
  const [sortMode, setSortMode] = useState<SortMode>('upcoming');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFriend, setEditingFriend] = useState<FriendBirthday | null>(null);
  const [defaultMonth, setDefaultMonth] = useState<number | null>(null);

  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null);
  const [pendingDeleteFriend, setPendingDeleteFriend] =
    useState<ComputedBirthday | null>(null);
  const [isDeletingFromTable, setIsDeletingFromTable] = useState(false);

  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);

  const loadFriends = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await listBirthdays();
      setFriends(data);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Erro ao carregar a lista de aniversários.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFriends();
  }, [loadFriends]);

  const computedFriends = useMemo(() => {
    const now = new Date();
    return friends
      .map((f) => computeBirthday(f, now))
      .sort((a, b) => a.daysUntil - b.daysUntil || a.name.localeCompare(b.name, 'pt-BR'));
  }, [friends]);

  const filteredFriends = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = computedFriends.filter((friend) => {
      if (selectedGroup !== 'Todos' && friend.relationship !== selectedGroup) {
        return false;
      }
      if (!query) return true;
      return (
        friend.name.toLowerCase().includes(query) ||
        (friend.gift_ideas?.toLowerCase().includes(query) ?? false) ||
        (friend.notes?.toLowerCase().includes(query) ?? false) ||
        friend.shortDateLabel.toLowerCase().includes(query)
      );
    });

    if (sortMode === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    }
    if (sortMode === 'calendar') {
      return [...list].sort(
        (a, b) =>
          a.birth_month - b.birth_month ||
          a.birth_day - b.birth_day ||
          a.name.localeCompare(b.name, 'pt-BR'),
      );
    }
    return list;
  }, [computedFriends, searchQuery, selectedGroup, sortMode]);

  const selectedFriend = useMemo(
    () => computedFriends.find((f) => f.id === selectedFriendId) ?? null,
    [computedFriends, selectedFriendId],
  );

  const handleOpenNew = (month?: number) => {
    setEditingFriend(null);
    setDefaultMonth(month ?? null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (friend: ComputedBirthday) => {
    setEditingFriend(friend);
    setDefaultMonth(null);
    setIsFormOpen(true);
  };

  const handleSaveFriend = async (
    input: FriendBirthdayInput,
    existingId?: string,
  ) => {
    if (existingId) {
      const updated = await updateBirthday(existingId, input);
      setFriends((prev) =>
        prev.map((item) => (item.id === existingId ? updated : item)),
      );
    } else {
      const created = await createBirthday(input);
      setFriends((prev) => [...prev, created]);
    }
  };

  const handleSaveGiftInline = async (
    id: string,
    giftIdeas: string,
    notes: string,
  ) => {
    const updated = await updateBirthday(id, {
      gift_ideas: giftIdeas || null,
      notes: notes || null,
    });
    setFriends((prev) => prev.map((item) => (item.id === id ? updated : item)));
  };

  const handleDeleteById = async (id: string) => {
    await deleteBirthday(id);
    setFriends((prev) => prev.filter((item) => item.id !== id));
    if (selectedFriendId === id) {
      setSelectedFriendId(null);
    }
  };

  const handleConfirmTableDelete = async () => {
    if (!pendingDeleteFriend) return;
    setIsDeletingFromTable(true);
    try {
      await handleDeleteById(pendingDeleteFriend.id);
      setPendingDeleteFriend(null);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Erro ao excluir cadastro.',
      );
    } finally {
      setIsDeletingFromTable(false);
    }
  };

  const handleLoadSamples = async () => {
    setErrorMessage(null);
    try {
      const inserted = await seedSampleBirthdays();
      setFriends((prev) => [...prev, ...inserted]);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Erro ao carregar exemplos.',
      );
    }
  };

  const handleExportCsv = () => {
    const csv = exportBirthdaysCsv(filteredFriends);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'aniversarios-amigos.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopBar
        activeView={activeView}
        onNavigate={setActiveView}
        onAddNew={() => handleOpenNew()}
      />

      <main className="mx-auto w-full max-w-[1200px] flex-1 space-y-8 px-6 py-8 lg:px-10 lg:py-10">
        {errorMessage && (
          <div
            role="alert"
            className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-5 py-3.5 text-sm text-red-800"
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={loadFriends}
              className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-800 hover:bg-red-100 whitespace-nowrap shrink-0"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {activeView === 'overview' && (
          <>
            <div className="space-y-2">
              <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl text-balance">
                Aniversários dos amigos
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Cadastre datas importantes, acompanhe os próximos aniversariantes
                e mantenha suas ideias de presentes sempre organizadas.
              </p>
            </div>

            <OverviewMetrics
              friends={computedFriends}
              onSelectFriend={(friend) => setSelectedFriendId(friend.id)}
              onEditFriend={handleOpenEdit}
            />

            <section aria-label="Lista de aniversários" className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl font-medium text-slate-950">
                  Próximos da fila
                </h2>
                {computedFriends.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveView('list')}
                    className="text-xs font-medium text-indigo-700 hover:text-indigo-800"
                  >
                    Ver lista completa
                  </button>
                )}
              </div>

              <FilterToolbar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedGroup={selectedGroup}
                onGroupChange={setSelectedGroup}
                sortMode={sortMode}
                onSortChange={setSortMode}
                hasItems={computedFriends.length > 0}
                onExportCsv={handleExportCsv}
              />

              <BirthdayTable
                friends={filteredFriends}
                totalCount={computedFriends.length}
                isLoading={isLoading}
                onSelect={(friend) => setSelectedFriendId(friend.id)}
                onEdit={handleOpenEdit}
                onDelete={setPendingDeleteFriend}
                onAddNew={() => handleOpenNew()}
                onLoadSamples={handleLoadSamples}
                onClearFilters={() => {
                  setSearchQuery('');
                  setSelectedGroup('Todos');
                }}
              />
            </section>
          </>
        )}

        {activeView === 'list' && (
          <section aria-label="Lista completa de amigos" className="space-y-6">
            <div className="space-y-1">
              <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950 text-balance">
                Todos os aniversários
              </h1>
              <p className="text-sm text-slate-600">
                Filtre por grupo, pesquise por nome ou ordene pelo calendário do
                ano.
              </p>
            </div>

            <FilterToolbar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedGroup={selectedGroup}
              onGroupChange={setSelectedGroup}
              sortMode={sortMode}
              onSortChange={setSortMode}
              hasItems={computedFriends.length > 0}
              onExportCsv={handleExportCsv}
            />

            <BirthdayTable
              friends={filteredFriends}
              totalCount={computedFriends.length}
              isLoading={isLoading}
              onSelect={(friend) => setSelectedFriendId(friend.id)}
              onEdit={handleOpenEdit}
              onDelete={setPendingDeleteFriend}
              onAddNew={() => handleOpenNew()}
              onLoadSamples={handleLoadSamples}
              onClearFilters={() => {
                setSearchQuery('');
                setSelectedGroup('Todos');
              }}
            />
          </section>
        )}

        {activeView === 'calendar' && (
          <AnnualCalendar
            friends={computedFriends}
            onSelectFriend={(friend) => setSelectedFriendId(friend.id)}
            onAddInMonth={(month) => handleOpenNew(month)}
          />
        )}

        {activeView === 'gifts' && (
          <GiftsPlanner
            friends={computedFriends}
            onSaveGiftIdea={handleSaveGiftInline}
            onSelectFriend={(friend) => setSelectedFriendId(friend.id)}
            onAddNew={() => handleOpenNew()}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-3 px-6 py-5 text-xs text-slate-500 sm:flex-row sm:items-center lg:px-10">
          <span>Lembrar · Agenda de aniversários dos amigos</span>
          <div className="flex items-center gap-5">
            {computedFriends.length > 0 && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="font-medium text-slate-600 hover:text-slate-950"
              >
                Exportar CSV
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsSupabaseModalOpen(true)}
              className="font-medium text-slate-600 hover:text-slate-950"
            >
              Esquema SQL do Supabase
            </button>
          </div>
        </div>
      </footer>

      <BirthdayFormModal
        isOpen={isFormOpen}
        editingFriend={editingFriend}
        defaultMonth={defaultMonth}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSaveFriend}
      />

      <FriendDetailDrawer
        friend={selectedFriend}
        onClose={() => setSelectedFriendId(null)}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteById}
      />

      <SupabaseSchemaModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
      />

      {pendingDeleteFriend && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeletingFromTable) {
              setPendingDeleteFriend(null);
            }
          }}
        >
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2
              id="confirm-delete-title"
              className="font-display text-lg font-medium text-slate-950"
            >
              Remover cadastro
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Tem certeza que deseja excluir o aniversário de{' '}
              <strong className="font-semibold text-slate-900">
                {pendingDeleteFriend.name}
              </strong>
              ? Esta ação não pode ser desfeita.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isDeletingFromTable}
                onClick={() => setPendingDeleteFriend(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 min-h-[40px]"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isDeletingFromTable}
                onClick={handleConfirmTableDelete}
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 disabled:opacity-60 min-h-[40px]"
              >
                {isDeletingFromTable ? 'Excluindo...' : 'Excluir'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
