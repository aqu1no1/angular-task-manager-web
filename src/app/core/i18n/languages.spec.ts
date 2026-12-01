import { isLanguage, matchLanguage } from './languages';

describe('matchLanguage', () => {
  it.each([
    ['pt-BR', 'pt-BR'],
    ['pt-PT', 'pt-BR'],
    ['pt', 'pt-BR'],
    ['en-US', 'en'],
    ['EN', 'en'],
    ['es-AR', 'es'],
    ['fr-FR', null],
  ])('%s vira %s', (tag, expected) => {
    expect(matchLanguage(tag)).toBe(expected);
  });
});

describe('isLanguage', () => {
  it('aceita só os idiomas disponíveis', () => {
    expect(isLanguage('en')).toBe(true);
    expect(isLanguage('pt')).toBe(false);
    expect(isLanguage(null)).toBe(false);
  });
});
