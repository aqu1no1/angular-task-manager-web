import { Language } from '@core/i18n/languages';
import { relativeDay } from './relative-time';

const now = new Date(2026, 9, 22, 9, 0);
const inDays = (days: number, hour = 18) => new Date(2026, 9, 22 + days, hour).toISOString();

describe('relativeDay', () => {
  it.each<[number, Language, string]>([
    [-3, 'pt-BR', 'há 3 dias'],
    [-2, 'pt-BR', 'há 2 dias'],
    [-1, 'pt-BR', 'ontem'],
    [0, 'pt-BR', 'hoje'],
    [6, 'pt-BR', 'em 6 dias'],
    [-3, 'en', '3 days ago'],
    [6, 'es', 'dentro de 6 días'],
  ])('%i dias em %s é "%s"', (days, lang, expected) => {
    expect(relativeDay(inDays(days), now, lang)).toBe(expected);
  });

  it('conta dias do calendário, não períodos de 24 horas', () => {
    expect(relativeDay(inDays(-1, 23), now, 'pt-BR')).toBe('ontem');
    expect(relativeDay(inDays(1, 1), now, 'pt-BR')).toBe('amanhã');
  });
});
