import { greetingAt } from './greeting';

describe('greetingAt', () => {
  it.each([
    [4, 59, 'evening'],
    [5, 0, 'morning'],
    [11, 59, 'morning'],
    [12, 0, 'afternoon'],
    [17, 59, 'afternoon'],
    [18, 0, 'evening'],
    [0, 0, 'evening'],
  ])('%i:%i é %s', (hour, minute, expected) => {
    expect(greetingAt(new Date(2026, 9, 22, hour, minute))).toBe(expected);
  });
});
