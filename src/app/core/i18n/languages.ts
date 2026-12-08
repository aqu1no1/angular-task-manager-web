export const LANGUAGES = ['pt-BR', 'en', 'es'] as const;

export type Language = (typeof LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = 'pt-BR';

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value);
}

export function matchLanguage(tag: string): Language | null {
  const base = tag.toLowerCase().split('-')[0];
  if (base === 'pt') return 'pt-BR';
  if (base === 'en') return 'en';
  if (base === 'es') return 'es';
  return null;
}

export interface LanguageOption {
  code: Language;
  flag: string;
  name: string;
  label: string;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: 'pt-BR', flag: '🇧🇷', name: 'Português', label: 'PT-BR' },
  { code: 'en', flag: '🇺🇸', name: 'English', label: 'EN' },
  { code: 'es', flag: '🇪🇸', name: 'Español', label: 'ES' },
];
