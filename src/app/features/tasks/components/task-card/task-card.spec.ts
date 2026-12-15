import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TaskCommand } from '@features/tasks/domain/task-rules';
import { Task } from '@features/tasks/models/task';
import { translocoTesting } from '@testing/i18n';
import { taskFixture } from '@testing/tasks';
import { TaskCard } from './task-card';

@Component({
  imports: [TaskCard],
  template: `<app-task-card [task]="task()" [busy]="busy()" (command)="commands.push($event)" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly task = signal<Task>(taskFixture('a', { title: 'Criar migration' }));
  readonly busy = signal(false);
  commands: TaskCommand[] = [];
}

function setup() {
  TestBed.configureTestingModule({
    imports: [translocoTesting()],
    providers: [provideRouter([])],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  const quick = () =>
    Array.from(element.querySelectorAll('button')).find(
      (button) => !button.hasAttribute('aria-haspopup'),
    );
  return { fixture, element, quick, host: fixture.componentInstance };
}

describe('TaskCard', () => {
  it('mostra título com link para o detalhe, status e prioridade', () => {
    const { element } = setup();

    const link = element.querySelector('a');
    expect(link?.textContent?.trim()).toBe('Criar migration');
    expect(link?.getAttribute('href')).toBe('/tasks/a');
    expect(element.querySelector('app-task-status-badge')).not.toBeNull();
    expect(element.querySelector('app-priority-indicator')).not.toBeNull();
  });

  it.each([
    ['Pending', 'Iniciar', 'start'],
    ['InProgress', 'Concluir', 'complete'],
    ['Completed', 'Arquivar', 'archive'],
  ] as const)('%s tem a ação rápida %s', (status, label, command) => {
    const { fixture, host, quick } = setup();
    host.task.set(taskFixture('a', { status }));
    fixture.detectChanges();

    expect(quick()?.textContent?.trim()).toBe(label);
    quick()?.click();

    expect(host.commands).toEqual([command]);
  });

  it('canceladas aparecem riscadas e sem ação rápida', () => {
    const { fixture, host, element, quick } = setup();
    host.task.set(taskFixture('a', { status: 'Cancelled' }));
    fixture.detectChanges();

    expect(element.querySelector('a')?.classList).toContain('line-through');
    expect(quick()).toBeUndefined();
  });

  it('bloqueia a ação rápida enquanto a API responde', () => {
    const { fixture, host, quick } = setup();
    host.busy.set(true);
    fixture.detectChanges();

    expect(quick()?.getAttribute('aria-busy')).toBe('true');
  });
});
