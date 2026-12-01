import en from '../../../../public/i18n/en.json';
import es from '../../../../public/i18n/es.json';
import ptBR from '../../../../public/i18n/pt-BR.json';

function leaves(value: unknown, prefix = ''): [string, unknown][] {
  if (typeof value !== 'object' || value === null) return [[prefix, value]];
  return Object.entries(value).flatMap(([key, child]) =>
    leaves(child, prefix ? `${prefix}.${key}` : key),
  );
}

const keysOf = (translation: unknown) => new Set(leaves(translation).map(([key]) => key));

describe('arquivos de tradução', () => {
  it.each([
    ['en', en],
    ['es', es],
  ])('%s tem as mesmas chaves do pt-BR', (_, translation) => {
    expect(keysOf(translation)).toEqual(keysOf(ptBR));
  });

  it.each([
    ['pt-BR', ptBR],
    ['en', en],
    ['es', es],
  ])('%s não tem texto vazio', (_, translation) => {
    const empty = leaves(translation)
      .filter(([, text]) => typeof text !== 'string' || text.trim() === '')
      .map(([key]) => key);

    expect(empty).toEqual([]);
  });
});
