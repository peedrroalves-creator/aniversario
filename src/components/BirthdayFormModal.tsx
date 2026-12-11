import { X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  RELATIONSHIP_GROUPS,
  type FriendBirthday,
  type FriendBirthdayInput,
  type RelationshipGroup,
} from '../types/birthday';
import { getDaysInMonth, MONTHS_PT } from '../utils/birthdayMath';

interface BirthdayFormModalProps {
  isOpen: boolean;
  editingFriend: FriendBirthday | null;
  defaultMonth?: number | null;
  onClose: () => void;
  onSubmit: (data: FriendBirthdayInput, existingId?: string) => Promise<void>;
}

export function BirthdayFormModal({
  isOpen,
  editingFriend,
  defaultMonth,
  onClose,
  onSubmit,
}: BirthdayFormModalProps) {
  const [name, setName] = useState('');
  const [birthMonth, setBirthMonth] = useState(1);
  const [birthDay, setBirthDay] = useState(1);
  const [birthYear, setBirthYear] = useState('');
  const [relationship, setRelationship] = useState<RelationshipGroup>('Amigos');
  const [phone, setPhone] = useState('');
  const [giftIdeas, setGiftIdeas] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (editingFriend) {
      setName(editingFriend.name);
      setBirthMonth(editingFriend.birth_month);
      setBirthDay(editingFriend.birth_day);
      setBirthYear(
        editingFriend.birth_year !== null
          ? String(editingFriend.birth_year)
          : '',
      );
      setRelationship(editingFriend.relationship);
      setPhone(editingFriend.phone ?? '');
      setGiftIdeas(editingFriend.gift_ideas ?? '');
      setNotes(editingFriend.notes ?? '');
    } else {
      const now = new Date();
      setName('');
      setBirthMonth(defaultMonth ?? now.getMonth() + 1);
      setBirthDay(defaultMonth ? 1 : now.getDate());
      setBirthYear('');
      setRelationship('Amigos');
      setPhone('');
      setGiftIdeas('');
      setNotes('');
    }
  }, [isOpen, editingFriend, defaultMonth]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const parsedYear = birthYear.trim() ? Number(birthYear.trim()) : null;
  const maxDays = getDaysInMonth(birthMonth, parsedYear);
  const clampedDay = Math.min(birthDay, maxDays);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg('Informe o nome do amigo.');
      return;
    }

    const currentYear = new Date().getFullYear();
    if (
      parsedYear !== null &&
      (Number.isNaN(parsedYear) || parsedYear < 1900 || parsedYear > currentYear)
    ) {
      setErrorMsg(`Informe um ano de nascimento válido entre 1900 e ${currentYear}.`);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(
        {
          name: name.trim(),
          birth_day: clampedDay,
          birth_month: birthMonth,
          birth_year: parsedYear,
          relationship,
          phone: phone.trim() || null,
          gift_ideas: giftIdeas.trim() || null,
          notes: notes.trim() || null,
        },
        editingFriend?.id,
      );
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Erro ao salvar cadastro.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="birthday-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2
            id="birthday-modal-title"
            className="font-display text-xl font-medium text-slate-950"
          >
            {editingFriend ? 'Editar aniversário' : 'Novo aniversário'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-950"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
            >
              {errorMsg}
            </div>
          )}

          <div>
            <label
              htmlFor="friend-name"
              className="block text-xs font-medium text-slate-700"
            >
              Nome completo
            </label>
            <input
              id="friend-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Marina Duarte"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-700 focus:outline-none min-h-[40px]"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="birth-day"
                className="block text-xs font-medium text-slate-700"
              >
                Dia
              </label>
              <select
                id="birth-day"
                value={clampedDay}
                onChange={(e) => setBirthDay(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-indigo-700 focus:outline-none min-h-[40px]"
              >
                {Array.from({ length: maxDays }, (_, idx) => idx + 1).map(
                  (day) => (
                    <option key={day} value={day}>
                      {String(day).padStart(2, '0')}
                    </option>
                  ),
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="birth-month"
                className="block text-xs font-medium text-slate-700"
              >
                Mês
              </label>
              <select
                id="birth-month"
                value={birthMonth}
                onChange={(e) => setBirthMonth(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none min-h-[40px]"
              >
                {MONTHS_PT.map((label, idx) => (
                  <option key={label} value={idx + 1}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="birth-year"
                className="block text-xs font-medium text-slate-700"
              >
                Ano (opcional)
              </label>
              <input
                id="birth-year"
                type="number"
                min={1900}
                max={new Date().getFullYear()}
                value={birthYear}
                onChange={(e) => setBirthYear(e.target.value)}
                placeholder="1995"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-indigo-700 focus:outline-none min-h-[40px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="friend-group"
                className="block text-xs font-medium text-slate-700"
              >
                Grupo
              </label>
              <select
                id="friend-group"
                value={relationship}
                onChange={(e) =>
                  setRelationship(e.target.value as RelationshipGroup)
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none min-h-[40px]"
              >
                {RELATIONSHIP_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="friend-phone"
                className="block text-xs font-medium text-slate-700"
              >
                WhatsApp / Telefone (opcional)
              </label>
              <input
                id="friend-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(11) 99999-9999"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-indigo-700 focus:outline-none min-h-[40px]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="friend-gifts"
              className="block text-xs font-medium text-slate-700"
            >
              Ideias de presente (opcional)
            </label>
            <textarea
              id="friend-gifts"
              rows={2}
              value={giftIdeas}
              onChange={(e) => setGiftIdeas(e.target.value)}
              placeholder="Livros, discos, experiências ou algo que comentou recentemente"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="friend-notes"
              className="block text-xs font-medium text-slate-700"
            >
              Observações (opcional)
            </label>
            <textarea
              id="friend-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Restrições alimentares, tamanho de roupa ou detalhes da festa"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-700 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 min-h-[40px]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-indigo-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-800 disabled:opacity-60 min-h-[40px]"
            >
              {isSubmitting
                ? 'Salvando...'
                : editingFriend
                  ? 'Salvar alterações'
                  : 'Cadastrar amigo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
