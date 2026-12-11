import { Check, Copy, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SupabaseSchemaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SQL_SNIPPET = `create extension if not exists pgcrypto;

create table if not exists public.friends_birthdays (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  birth_day smallint not null check (birth_day between 1 and 31),
  birth_month smallint not null check (birth_month between 1 and 12),
  birth_year smallint check (birth_year is null or (birth_year between 1900 and 2100)),
  relationship text not null default 'Amigos',
  phone text,
  gift_ideas text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.friends_birthdays enable row level security;

create policy "friends_birthdays_select"
  on public.friends_birthdays for select to anon, authenticated using (true);

create policy "friends_birthdays_insert"
  on public.friends_birthdays for insert to anon, authenticated with check (true);

create policy "friends_birthdays_update"
  on public.friends_birthdays for update to anon, authenticated using (true) with check (true);

create policy "friends_birthdays_delete"
  on public.friends_birthdays for delete to anon, authenticated using (true);

insert into storage.buckets (id, name, public)
values ('friend-avatars', 'friend-avatars', true)
on conflict (id) do nothing;

create policy "friend_avatars_select"
  on storage.objects for select to anon, authenticated using (bucket_id = 'friend-avatars');

create policy "friend_avatars_insert"
  on storage.objects for insert to anon, authenticated with check (bucket_id = 'friend-avatars');

create policy "friend_avatars_update"
  on storage.objects for update to anon, authenticated using (bucket_id = 'friend-avatars') with check (bucket_id = 'friend-avatars');

create policy "friend_avatars_delete"
  on storage.objects for delete to anon, authenticated using (bucket_id = 'friend-avatars');`;

export function SupabaseSchemaModal({
  isOpen,
  onClose,
}: SupabaseSchemaModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SQL_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="supabase-guide-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2
            id="supabase-guide-title"
            className="font-display text-xl font-medium text-slate-950"
          >
            Esquema SQL para o Supabase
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

        <div className="mt-5 space-y-4 text-sm text-slate-600">
          <p>
            1. No painel do seu projeto Supabase, abra o{' '}
            <strong className="font-semibold text-slate-900">SQL Editor</strong>{' '}
            e execute o comando abaixo para criar a tabela{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-900">
              friends_birthdays
            </code>
            :
          </p>

          <div className="relative rounded-lg border border-slate-200 bg-slate-950 p-4 text-slate-100">
            <button
              type="button"
              onClick={handleCopySql}
              className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copiar SQL</span>
                </>
              )}
            </button>
            <pre className="overflow-x-auto pr-24 font-mono text-xs leading-relaxed">
              <code>{SQL_SNIPPET}</code>
            </pre>
          </div>

          <p>
            2. Configure as variáveis{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-900">
              VITE_SUPABASE_URL
            </code>{' '}
            e{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-900">
              VITE_SUPABASE_ANON_KEY
            </code>{' '}
            nas configurações de ambiente (Secrets) do aplicativo. Enquanto não
            estiverem configuradas, seus cadastros ficam salvos localmente no
            navegador.
          </p>
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 min-h-[40px]"
          >
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
}
