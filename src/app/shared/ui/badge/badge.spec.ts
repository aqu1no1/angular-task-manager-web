import { TestBed } from '@angular/core/testing';

import { Badge, BadgeTone } from './badge';

function render(tone?: BadgeTone) {
  const fixture = TestBed.createComponent(Badge);
  if (tone) fixture.componentRef.setInput('tone', tone);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('Badge', () => {
  it('usa o tom neutro por padrão', () => {
    expect(render().className).toContain('bg-pending-soft');
  });

  it.each([
    ['info', 'text-progress'],
    ['success', 'text-done'],
    ['muted', 'text-cancelled'],
    ['warning', 'text-warning'],
    ['danger', 'text-danger'],
    ['accent', 'text-accent'],
  ] as const)('aplica o tom %s', (tone, expected) => {
    expect(render(tone).className).toContain(expected);
  });
});
