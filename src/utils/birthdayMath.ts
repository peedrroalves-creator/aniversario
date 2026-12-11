import type { ComputedBirthday, FriendBirthday } from '../types/birthday';

export const MONTHS_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

export const MONTHS_SHORT_PT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
] as const;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(month: number, year?: number | null): number {
  const effectiveYear = year ?? 2024; // 2024 allows Feb 29 when birth_year is unknown
  return new Date(effectiveYear, month, 0).getDate();
}

function buildOccurrenceDate(year: number, month: number, day: number): Date {
  // Handle Feb 29 on non-leap years gracefully by celebrating on Feb 28
  if (month === 2 && day === 29 && !isLeapYear(year)) {
    return new Date(year, 1, 28);
  }
  const maxDay = new Date(year, month, 0).getDate();
  return new Date(year, month - 1, Math.min(day, maxDay));
}

export function computeBirthday(
  friend: FriendBirthday,
  referenceDate = new Date(),
): ComputedBirthday {
  const todayMidnight = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );

  let nextDate = buildOccurrenceDate(
    todayMidnight.getFullYear(),
    friend.birth_month,
    friend.birth_day,
  );

  if (nextDate.getTime() < todayMidnight.getTime()) {
    nextDate = buildOccurrenceDate(
      todayMidnight.getFullYear() + 1,
      friend.birth_month,
      friend.birth_day,
    );
  }

  const daysUntil = Math.round(
    (nextDate.getTime() - todayMidnight.getTime()) / MS_PER_DAY,
  );

  const turningAge =
    friend.birth_year !== null
      ? nextDate.getFullYear() - friend.birth_year
      : null;

  const isToday = daysUntil === 0;
  const isThisWeek = daysUntil >= 0 && daysUntil <= 7;
  const isThisMonth =
    nextDate.getMonth() === todayMidnight.getMonth() &&
    nextDate.getFullYear() === todayMidnight.getFullYear();

  const monthName = MONTHS_PT[friend.birth_month - 1] ?? 'Janeiro';
  const paddedDay = String(friend.birth_day).padStart(2, '0');
  const shortDateLabel = `${paddedDay} de ${monthName.toLowerCase()}`;
  const fullDateLabel =
    friend.birth_year !== null
      ? `${paddedDay} de ${monthName.toLowerCase()} de ${friend.birth_year}`
      : shortDateLabel;

  let countdownLabel: string;
  if (daysUntil === 0) {
    countdownLabel = 'Hoje';
  } else if (daysUntil === 1) {
    countdownLabel = 'Amanhã';
  } else {
    countdownLabel = `Em ${daysUntil} dias`;
  }

  return {
    ...friend,
    daysUntil,
    nextDate,
    turningAge,
    isToday,
    isThisWeek,
    isThisMonth,
    shortDateLabel,
    fullDateLabel,
    countdownLabel,
  };
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function buildGreetingOptions(
  friend: ComputedBirthday,
): Array<{ label: string; text: string }> {
  const firstName = friend.name.trim().split(/\s+/)[0] || friend.name;
  const agePart =
    friend.turningAge !== null && friend.turningAge > 0
      ? ` Pelos seus ${friend.turningAge} anos,`
      : '';

  return [
    {
      label: 'Carinhoso',
      text: `Feliz aniversário, ${firstName}!${agePart} desejo um novo ciclo cheio de saúde, conquistas e momentos felizes ao lado de quem você ama.`,
    },
    {
      label: 'Descontraído',
      text: `Parabéns, ${firstName}! Que o seu dia seja incrível e que não falte motivo para comemorar muito hoje e o ano inteiro!`,
    },
    {
      label: 'Direto',
      text: `Feliz aniversário, ${firstName}! Tudo de melhor para você hoje e sempre. Um grande abraço!`,
    },
  ];
}

export function formatWhatsAppHref(phone: string | null, message: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 8) return null;
  const withCountry =
    digits.length <= 11 && !digits.startsWith('55') ? `55${digits}` : digits;
  return `https://wa.me/${withCountry}?text=${encodeURIComponent(message)}`;
}

export function exportBirthdaysCsv(friends: ComputedBirthday[]): string {
  const escape = (val: string | number | null | undefined) => {
    const str = val === null || val === undefined ? '' : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };

  const headers = [
    'Nome',
    'Dia',
    'Mês',
    'Ano',
    'Relação',
    'Telefone',
    'Ideias de Presente',
    'Observações',
  ];

  const rows = friends.map((f) =>
    [
      escape(f.name),
      escape(f.birth_day),
      escape(f.birth_month),
      escape(f.birth_year),
      escape(f.relationship),
      escape(f.phone),
      escape(f.gift_ideas),
      escape(f.notes),
    ].join(','),
  );

  return [headers.join(','), ...rows].join('\n');
}
