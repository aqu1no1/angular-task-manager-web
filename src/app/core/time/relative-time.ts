import { Language } from '@core/i18n/languages';

const DAY_MS = 24 * 60 * 60 * 1000;

function dayNumber(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
}

export function relativeDay(value: string, now: Date, lang: Language): string {
  const days = dayNumber(new Date(value)) - dayNumber(now);
  const numeric = Math.abs(days) <= 1 ? 'auto' : 'always';
  return new Intl.RelativeTimeFormat(lang, { numeric }).format(days, 'day');
}
