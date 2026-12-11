export type RelationshipGroup =
  | 'Amigos'
  | 'Família'
  | 'Trabalho'
  | 'Faculdade'
  | 'Outro';

export const RELATIONSHIP_GROUPS: RelationshipGroup[] = [
  'Amigos',
  'Família',
  'Trabalho',
  'Faculdade',
  'Outro',
];

export interface FriendBirthday {
  id: string;
  name: string;
  birth_day: number;
  birth_month: number;
  birth_year: number | null;
  relationship: RelationshipGroup;
  phone: string | null;
  gift_ideas: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface FriendBirthdayInput {
  name: string;
  birth_day: number;
  birth_month: number;
  birth_year: number | null;
  relationship: RelationshipGroup;
  phone: string | null;
  gift_ideas: string | null;
  notes: string | null;
}

export interface ComputedBirthday extends FriendBirthday {
  daysUntil: number;
  nextDate: Date;
  turningAge: number | null;
  isToday: boolean;
  isThisWeek: boolean;
  isThisMonth: boolean;
  shortDateLabel: string;
  fullDateLabel: string;
  countdownLabel: string;
}

export type AppView = 'overview' | 'list' | 'calendar' | 'gifts';
export type SortMode = 'upcoming' | 'name' | 'calendar';
