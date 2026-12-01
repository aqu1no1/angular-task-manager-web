import { Language } from './languages';

export type DateFormat = 'date' | 'dateTime';

export function formatDate(
  value: string | Date,
  lang: Language,
  format: DateFormat = 'date',
): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  const parts = new Intl.DateTimeFormat(lang, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';
  const month = part('month').replace('.', '');

  const day =
    lang === 'en'
      ? `${month} ${part('day')}, ${part('year')}`
      : `${part('day')} ${month.toLowerCase()} ${part('year')}`;

  if (format === 'date') return day;

  const time = new Intl.DateTimeFormat(lang, { hour: 'numeric', minute: '2-digit' }).format(date);
  return `${day}, ${time}`;
}
