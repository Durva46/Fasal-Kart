/**
 * Single source of truth for the AI guide's display name.
 * Update this constant to rename the character across the entire application.
 */
export const ASSISTANT_NAME = 'Kisan Mitra';

export type KisanMitraState =
  | 'idle'
  | 'greeting'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'pointing';

export const KISAN_MITRA_STATES: readonly KisanMitraState[] = [
  'idle',
  'greeting',
  'listening',
  'thinking',
  'speaking',
  'pointing',
] as const;

export const ASSISTANT_OPEN_STORAGE_KEY = 'fasalkart_assistant_open';
export const ASSISTANT_SEEN_STORAGE_KEY = 'fasalkart_assistant_seen';
export const ASSISTANT_MUTE_STORAGE_KEY = 'fasalkart_assistant_muted';
export const ASSISTANT_TOUR_SEEN_STORAGE_KEY = 'fasalkart_assistant_tour_seen';
