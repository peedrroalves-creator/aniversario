import { Check, Copy, ExternalLink, Pencil, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ComputedBirthday } from '../types/birthday';
import {
  buildGreetingOptions,
  formatWhatsAppHref,
  getInitials,
} from '../utils/birthdayMath';

interface FriendDetailDrawerProps {
  friend: ComputedBirthday | null;
  onClose: () => void;
  onEdit: (friend: ComputedBirthday) => void;
  onDelete: (id: string) => Promise<void>;
}

export function FriendDetailDrawer({
  friend,
  onClose,
  onEdit,
  onDelete,
}: FriendDetailDrawerProps) {
  const [selectedGreetingIdx, setSelectedGreetingIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setSelectedGreetingIdx(0);
    setCopied(false);
    setConfirmingDelete(false);
  }, [friend?.id]);

  useEffect(() => {
    if (!friend) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [friend, onClose]);

  if (!friend) return null;

  const greetings = buildGreetingOptions(friend);
  const activeGreeting = greetings[selectedGreetingIdx] ?? greetings[0];
  const whatsappHref = formatWhatsAppHref(friend.phone, activeGreeting.text);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeGreeting.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(friend.id);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/35"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-friend-name"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <span className="text-xs font-medium text-slate-500">
            Detalhes do amigo
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-950"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-800">
              {getInitials(friend.name)}
            </div>
            <div className="min-w-0">
              <h2
                id="drawer-friend-name"
                className="font-display text-2xl font-medium text-slate-950"
              >
                {friend.name}
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                {friend.relationship}
                {friend.phone ? ` · ${friend.phone}` : ''}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 divide-x divide-slate-200 rounded-xl border border-slate-200">
            <div className="p-4">
              <p className="text-xs text-slate-500">Data de nascimento</p>
              <p className="mt-1 font-mono text-sm font-medium text-slate-950 tabular-nums">
                {friend.fullDateLabel}
              </p>
            </div>
            <div className="p-4">
              <p className="text-xs text-slate-500">Contagem</p>
              <p className="mt-1 font-mono text-sm font-medium text-indigo-700 tabular-nums">
                {friend.countdownLabel}
                {friend.turningAge !== null
                  ? ` · ${friend.turningAge} anos`
                  : ''}
              </p>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-5">
            <div>
              <h3 className="text-xs font-medium text-slate-500">
                Ideias de presente
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                {friend.gift_ideas || 'Nenhuma ideia registrada ainda.'}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-medium text-slate-500">Observações</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                {friend.notes || 'Sem observações registradas.'}
              </p>
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-medium text-slate-500">
                Mensagem de parabéns
              </h3>
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5">
                {greetings.map((option, idx) => (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => setSelectedGreetingIdx(idx)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      selectedGreetingIdx === idx
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700">
              {activeGreeting.text}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 min-h-[38px]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-700">Mensagem copiada</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copiar mensagem</span>
                  </>
                )}
              </button>

              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-800 min-h-[38px]"
                >
                  <span>Enviar no WhatsApp</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 px-6 py-4">
          {confirmingDelete ? (
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-red-700">
                Confirmar exclusão?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setConfirmingDelete(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 min-h-[36px]"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleConfirmDelete}
                  className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-800 disabled:opacity-60 min-h-[36px]"
                >
                  {isDeleting ? 'Excluindo...' : 'Excluir'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 min-h-[38px]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Excluir</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(friend);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 min-h-[38px]"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Editar cadastro</span>
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
