import { TestBed } from '@angular/core/testing';

import { Viewport } from './viewport';

function stubWidth(initial: number) {
  let width = initial;
  const listeners: (() => void)[] = [];
  vi.stubGlobal('matchMedia', (media: string) => ({
    get matches() {
      return width >= Number(/(\d+)px/.exec(media)?.[1]);
    },
    addEventListener: (_: string, listener: () => void) => listeners.push(listener),
    removeEventListener: () => undefined,
  }));
  return (next: number) => {
    width = next;
    listeners.forEach((listener) => listener());
  };
}

describe('Viewport', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    [360, true, false],
    [639, true, false],
    [640, false, false],
    [1023, false, false],
    [1024, false, true],
  ])('%i px: celular %s, desktop %s', (width, phone, desktop) => {
    stubWidth(width);
    const viewport = TestBed.inject(Viewport);

    expect([viewport.phone(), viewport.desktop()]).toEqual([phone, desktop]);
  });

  it('acompanha a mudança de largura', () => {
    const resize = stubWidth(1280);
    const viewport = TestBed.inject(Viewport);

    resize(375);

    expect([viewport.phone(), viewport.desktop()]).toEqual([true, false]);
  });
});
