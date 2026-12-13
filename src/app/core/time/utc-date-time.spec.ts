import { formatUtc, localInputToUtc, utcToLocalInput } from './utc-date-time';

describe('datas em UTC', () => {
  it('converte o horário local do campo para UTC', () => {
    const local = new Date(2026, 10, 2, 18, 0);

    expect(localInputToUtc('2026-11-02T18:00')).toBe(local.toISOString().replace('.000Z', 'Z'));
  });

  it('volta do UTC para o mesmo horário local', () => {
    const utc = localInputToUtc('2026-01-05T08:09');

    expect(utcToLocalInput(utc)).toBe('2026-01-05T08:09');
  });

  it('campo vazio ou inválido não tem data', () => {
    expect(localInputToUtc('')).toBeNull();
    expect(localInputToUtc('abc')).toBeNull();
    expect(utcToLocalInput(null)).toBe('');
  });

  it('mostra o UTC sem frações de segundo', () => {
    expect(formatUtc('2026-11-02T21:00:00.123456Z')).toBe('2026-11-02T21:00:00Z');
  });
});
