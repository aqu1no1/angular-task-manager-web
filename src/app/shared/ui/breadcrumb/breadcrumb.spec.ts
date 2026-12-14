import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { translocoTesting } from '@testing/i18n';
import { Breadcrumb } from './breadcrumb';

describe('Breadcrumb', () => {
  it('liga as páginas anteriores e marca a atual', () => {
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [provideRouter([])],
    });
    const fixture = TestBed.createComponent(Breadcrumb);
    fixture.componentRef.setInput('parents', [{ label: 'Tarefas', link: '/tasks' }]);
    fixture.componentRef.setInput('current', 'Nova tarefa');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('nav')?.getAttribute('aria-label')).toBe('Trilha');
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/tasks');
    expect(element.querySelector('[aria-current="page"]')?.textContent).toBe('Nova tarefa');
  });
});
