import { Check, Gift, Pencil } from 'lucide-react';
import { useState } from 'react';
import type { ComputedBirthday } from '../types/birthday';

interface GiftsPlannerProps {
  friends: ComputedBirthday[];
  onSaveGiftIdea: (id: string, giftIdeas: string, notes: string) => Promise<void>;
  onSelectFriend: (friend: ComputedBirthday) => void;
  onAddNew: () => void;
}

export function GiftsPlanner({
  friends,
  onSaveGiftIdea,
  onSelectFriend,
  onAddNew,
}: GiftsPlannerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftGift, setDraftGift] = useState('');
  const [draftNotes, setDraftNotes] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  const startEditing = (friend: ComputedBirthday) => {
    setEditingId(friend.id);
    setDraftGift(friend.gift_ideas ?? '');
    setDraftNotes(friend.notes ?? '');
  };

  const handleSave = async (id: string) => {
    setSavingId(id);
    try {
      await onSaveGiftIdea(id, draftGift, draftNotes);
      setEditingId(null);
    } finally {
      setSavingId(null);
    }
  };

  if (friends.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600">
          <Gift className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-display text-xl font-medium text-slate-950">
          Planejador de presentes vazio
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          Cadastre seus amigos para anotar ideias de presentes ao longo do ano e
          nunca escolher na última hora.
        </p>
        <button
          type="button"
          onClick={onAddNew}
          className="mt-6 rounded-lg bg-indigo-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-800 min-h-[40px]"
        >
          Cadastrar amigo
        </button>
      </div>
    );
  }

  return (
    <section aria-label="Planejador de presentes" className="space-y-6">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-2xl font-medium text-slate-950">
          Ideias de presentes e notas
        </h2>
        <p className="text-sm text-slate-600">
          Ordenados pelo próximo aniversário para você se antecipar com calma.
        </p>
      </div>

      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {friends.map((friend) => {
          const isEditing = editingId === friend.id;
          const isSaving = savingId === friend.id;

          return (
            <div key={friend.id} className="p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectFriend(friend)}
                    className="text-left font-medium text-slate-950 hover:text-indigo-700"
                  >
                    {friend.name}
                  </button>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums text-slate-700">
                      {friend.shortDateLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {friend.countdownLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{friend.relationship}</span>
                  </div>
                </div>

                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => startEditing(friend)}
                    className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 min-h-[36px]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {friend.gift_ideas || friend.notes
                        ? 'Editar notas'
                        : 'Anotar presente'}
                    </span>
                  </button>
                )}
              </div>

              {isEditing ? (
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`gift-${friend.id}`}
                      className="block text-xs font-medium text-slate-700"
                    >
                      Ideias de presente
                    </label>
                    <textarea
                      id={`gift-${friend.id}`}
                      rows={2}
                      value={draftGift}
                      onChange={(e) => setDraftGift(e.target.value)}
                      placeholder="Ex: Livro de crônicas, café especial..."
                      className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`notes-${friend.id}`}
                      className="block text-xs font-medium text-slate-700"
                    >
                      Observações
                    </label>
                    <textarea
                      id={`notes-${friend.id}`}
                      rows={2}
                      value={draftNotes}
                      onChange={(e) => setDraftNotes(e.target.value)}
                      placeholder="Ex: Tamanho de camisa, gostos, endereço..."
                      className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2 md:col-span-2">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => handleSave(friend.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-800 disabled:opacity-60 min-h-[36px]"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isSaving ? 'Salvando...' : 'Salvar'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => setEditingId(null)}
                      className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 min-h-[36px]"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium text-slate-400">
                      Ideia de presente
                    </p>
                    <p className="mt-1 text-slate-700">
                      {friend.gift_ideas || 'Nenhuma ideia registrada.'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-400">
                      Observações
                    </p>
                    <p className="mt-1 text-slate-700">
                      {friend.notes || 'Sem observações.'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
