import { formatDate } from './format-date';

describe('formatDate', () => {
  const date = new Date(2026, 9, 28, 18, 0);

  it.each([
    ['pt-BR', '28 out 2026'],
    ['en', 'Oct 28, 2026'],
    ['es', '28 oct 2026'],
  ] as const)('mostra só a data em %s', (lang, expected) => {
    expect(formatDate(date, lang)).toBe(expected);
  });

  it.each([
    ['pt-BR', /^28 out 2026, 18:00$/],
    ['en', /^Oct 28, 2026, 6:00\sPM$/],
    ['es', /^28 oct 2026, 18:00$/],
  ] as const)('mostra data e hora em %s', (lang, expected) => {
    expect(formatDate(date, lang, 'dateTime')).toMatch(expected);
  });

  it.each([
    ['pt-BR', '28 out'],
    ['en', 'Oct 28'],
    ['es', '28 oct'],
  ] as const)('mostra dia e mês sem o ano em %s', (lang, expected) => {
    expect(formatDate(date, lang, 'dayMonth')).toBe(expected);
  });

  it('aceita texto ISO 8601', () => {
    expect(formatDate(date.toISOString(), 'pt-BR')).toBe('28 out 2026');
  });
});
