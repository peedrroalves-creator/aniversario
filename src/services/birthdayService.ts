import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  FriendBirthday,
  FriendBirthdayInput,
  RelationshipGroup,
} from '../types/birthday';

const STORAGE_KEY = 'lembrar_birthdays_v1';
const TABLE_NAME = 'friends_birthdays';

function normalizeRelationship(value: string | null | undefined): RelationshipGroup {
  const valid: RelationshipGroup[] = [
    'Amigos',
    'Família',
    'Trabalho',
    'Faculdade',
    'Outro',
  ];
  if (value && valid.includes(value as RelationshipGroup)) {
    return value as RelationshipGroup;
  }
  return 'Amigos';
}

function readLocal(): FriendBirthday[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      id: String(item.id),
      name: String(item.name ?? ''),
      birth_day: Number(item.birth_day ?? 1),
      birth_month: Number(item.birth_month ?? 1),
      birth_year:
        item.birth_year !== null && item.birth_year !== undefined
          ? Number(item.birth_year)
          : null,
      relationship: normalizeRelationship(item.relationship),
      phone: item.phone ? String(item.phone) : null,
      gift_ideas: item.gift_ideas ? String(item.gift_ideas) : null,
      notes: item.notes ? String(item.notes) : null,
      created_at: String(item.created_at ?? new Date().toISOString()),
      updated_at: String(item.updated_at ?? new Date().toISOString()),
    }));
  } catch {
    return [];
  }
}

function writeLocal(items: FriendBirthday[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function createUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function listBirthdays(): Promise<FriendBirthday[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .order('birth_month', { ascending: true })
      .order('birth_day', { ascending: true });

    if (error) {
      console.error('Supabase listBirthdays error:', error);
      throw new Error(
        'Não foi possível carregar os aniversários no Supabase. Verifique se a tabela friends_birthdays foi criada.',
      );
    }

    return (data ?? []).map((row) => ({
      id: String(row.id),
      name: String(row.name),
      birth_day: Number(row.birth_day),
      birth_month: Number(row.birth_month),
      birth_year:
        row.birth_year !== null && row.birth_year !== undefined
          ? Number(row.birth_year)
          : null,
      relationship: normalizeRelationship(row.relationship),
      phone: row.phone ? String(row.phone) : null,
      gift_ideas: row.gift_ideas ? String(row.gift_ideas) : null,
      notes: row.notes ? String(row.notes) : null,
      created_at: String(row.created_at),
      updated_at: String(row.updated_at),
    }));
  }

  return readLocal();
}

export async function createBirthday(
  input: FriendBirthdayInput,
): Promise<FriendBirthday> {
  const payload = {
    name: input.name.trim(),
    birth_day: input.birth_day,
    birth_month: input.birth_month,
    birth_year: input.birth_year,
    relationship: input.relationship,
    phone: input.phone?.trim() || null,
    gift_ideas: input.gift_ideas?.trim() || null,
    notes: input.notes?.trim() || null,
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .insert(payload)
      .select('*')
      .single();

    if (error || !data) {
      console.error('Supabase createBirthday error:', error);
      throw new Error('Não foi possível salvar o aniversário no Supabase.');
    }

    return {
      id: String(data.id),
      name: String(data.name),
      birth_day: Number(data.birth_day),
      birth_month: Number(data.birth_month),
      birth_year:
        data.birth_year !== null && data.birth_year !== undefined
          ? Number(data.birth_year)
          : null,
      relationship: normalizeRelationship(data.relationship),
      phone: data.phone ? String(data.phone) : null,
      gift_ideas: data.gift_ideas ? String(data.gift_ideas) : null,
      notes: data.notes ? String(data.notes) : null,
      created_at: String(data.created_at),
      updated_at: String(data.updated_at),
    };
  }

  const now = new Date().toISOString();
  const created: FriendBirthday = {
    id: createUuid(),
    ...payload,
    created_at: now,
    updated_at: now,
  };
  const current = readLocal();
  writeLocal([...current, created]);
  return created;
}

export async function updateBirthday(
  id: string,
  input: Partial<FriendBirthdayInput>,
): Promise<FriendBirthday> {
  const patch: Record<string, unknown> = {};
  if (input.name !== undefined) patch.name = input.name.trim();
  if (input.birth_day !== undefined) patch.birth_day = input.birth_day;
  if (input.birth_month !== undefined) patch.birth_month = input.birth_month;
  if (input.birth_year !== undefined) patch.birth_year = input.birth_year;
  if (input.relationship !== undefined) patch.relationship = input.relationship;
  if (input.phone !== undefined) patch.phone = input.phone?.trim() || null;
  if (input.gift_ideas !== undefined) {
    patch.gift_ideas = input.gift_ideas?.trim() || null;
  }
  if (input.notes !== undefined) patch.notes = input.notes?.trim() || null;

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();

    if (error || !data) {
      console.error('Supabase updateBirthday error:', error);
      throw new Error('Não foi possível atualizar o cadastro no Supabase.');
    }

    return {
      id: String(data.id),
      name: String(data.name),
      birth_day: Number(data.birth_day),
      birth_month: Number(data.birth_month),
      birth_year:
        data.birth_year !== null && data.birth_year !== undefined
          ? Number(data.birth_year)
          : null,
      relationship: normalizeRelationship(data.relationship),
      phone: data.phone ? String(data.phone) : null,
      gift_ideas: data.gift_ideas ? String(data.gift_ideas) : null,
      notes: data.notes ? String(data.notes) : null,
      created_at: String(data.created_at),
      updated_at: String(data.updated_at),
    };
  }

  const current = readLocal();
  const idx = current.findIndex((item) => item.id === id);
  if (idx === -1) {
    throw new Error('Registro não encontrado.');
  }
  const updated: FriendBirthday = {
    ...current[idx],
    ...patch,
    updated_at: new Date().toISOString(),
  } as FriendBirthday;
  const next = [...current];
  next[idx] = updated;
  writeLocal(next);
  return updated;
}

export async function deleteBirthday(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from(TABLE_NAME).delete().eq('id', id);
    if (error) {
      console.error('Supabase deleteBirthday error:', error);
      throw new Error('Não foi possível excluir o cadastro no Supabase.');
    }
    return;
  }

  const current = readLocal();
  writeLocal(current.filter((item) => item.id !== id));
}

export async function seedSampleBirthdays(
  referenceDate = new Date(),
): Promise<FriendBirthday[]> {
  const addDays = (offset: number) => {
    const d = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() + offset,
    );
    return { day: d.getDate(), month: d.getMonth() + 1 };
  };

  const today = addDays(0);
  const inThreeDays = addDays(3);
  const inEighteenDays = addDays(18);
  const inFortyTwoDays = addDays(42);

  const samples: FriendBirthdayInput[] = [
    {
      name: 'Marina Duarte',
      birth_day: today.day,
      birth_month: today.month,
      birth_year: 1996,
      relationship: 'Faculdade',
      phone: '11998765432',
      gift_ideas: 'Caneca de cerâmica artesanal ou livro de crônicas',
      notes: 'Adora café especial e música brasileira.',
    },
    {
      name: 'Lucas Ferreira',
      birth_day: inThreeDays.day,
      birth_month: inThreeDays.month,
      birth_year: 1994,
      relationship: 'Amigos',
      phone: '11991234567',
      gift_ideas: 'Vinil clássico ou camisa de basquete retrô',
      notes: 'Costuma comemorar com churrasco no sábado.',
    },
    {
      name: 'Camila Nogueira',
      birth_day: inEighteenDays.day,
      birth_month: inEighteenDays.month,
      birth_year: 1998,
      relationship: 'Trabalho',
      phone: null,
      gift_ideas: 'Vela aromática de cedro ou caderno pontilhado',
      notes: 'Combinar cartão assinado pela equipe.',
    },
    {
      name: 'Rafael Mendes',
      birth_day: inFortyTwoDays.day,
      birth_month: inFortyTwoDays.month,
      birth_year: null,
      relationship: 'Família',
      phone: '21995551122',
      gift_ideas: 'Kit de temperos defumados',
      notes: 'Sempre reúne todo mundo para jantar.',
    },
  ];

  const created: FriendBirthday[] = [];
  for (const sample of samples) {
    const row = await createBirthday(sample);
    created.push(row);
  }
  return created;
}
