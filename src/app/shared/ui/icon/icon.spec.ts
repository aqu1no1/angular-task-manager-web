import { TestBed } from '@angular/core/testing';

import { Icon } from './icon';
import { ICON_NAMES, IconName } from './icon-name';

function render(name: IconName, inputs: { size?: number; strokeWidth?: number } = {}) {
  const fixture = TestBed.createComponent(Icon);
  fixture.componentRef.setInput('name', name);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture.nativeElement.querySelector('svg') as SVGSVGElement;
}

describe('Icon', () => {
  it.each(ICON_NAMES)('desenha o ícone %s', (name) => {
    expect(render(name).children.length).toBeGreaterThan(0);
  });

  it('é decorativo e usa 16 px com traço 1.75 por padrão', () => {
    const svg = render('plus');

    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('width')).toBe('16');
    expect(svg.getAttribute('stroke-width')).toBe('1.75');
    expect(svg.getAttribute('fill')).toBe('none');
  });

  it('aceita tamanho e traço próprios', () => {
    const svg = render('check', { size: 12, strokeWidth: 2.5 });

    expect(svg.getAttribute('height')).toBe('12');
    expect(svg.getAttribute('stroke-width')).toBe('2.5');
  });

  it('preenche o ícone more em vez de usar traço', () => {
    const svg = render('more');

    expect(svg.getAttribute('fill')).toBe('currentColor');
    expect(svg.hasAttribute('stroke')).toBe(false);
  });
});
