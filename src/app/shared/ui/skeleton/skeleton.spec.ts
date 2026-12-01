import { TestBed } from '@angular/core/testing';

import { Skeleton } from './skeleton';

describe('Skeleton', () => {
  it('é escondido de leitores de tela e ocupa a largura toda por padrão', () => {
    const fixture = TestBed.createComponent(Skeleton);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.getAttribute('aria-hidden')).toBe('true');
    expect(element.style.width).toBe('100%');
    expect(element.classList).toContain('bg-disabled');
  });

  it('aceita largura, altura e o tom claro', () => {
    const fixture = TestBed.createComponent(Skeleton);
    fixture.componentRef.setInput('width', '40%');
    fixture.componentRef.setInput('height', '8px');
    fixture.componentRef.setInput('tone', 'soft');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.style.width).toBe('40%');
    expect(element.style.height).toBe('8px');
    expect(element.classList).toContain('bg-skeleton-soft');
  });
});
