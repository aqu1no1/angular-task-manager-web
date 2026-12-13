import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { TaskCommand } from '@features/tasks/domain/task-rules';
import { TaskStatus } from '@features/tasks/models/task';
import { translocoTesting } from '@testing/i18n';
import { taskFixture } from '@testing/tasks';
import { TaskRowMenu } from './task-row-menu';

function setup(status: TaskStatus) {
  TestBed.configureTestingModule({ imports: [translocoTesting()], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(TaskRowMenu);
  fixture.componentRef.setInput('task', taskFixture('a', { status }));
  const commands: TaskCommand[] = [];
  fixture.componentInstance.command.subscribe((command) => commands.push(command));
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  (element.querySelector('[aria-haspopup="menu"]') as HTMLButtonElement).click();
  fixture.detectChanges();
  const items = () => Array.from(element.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
  const labels = () => items().map((item) => item.querySelector('span')?.textContent?.trim());
  const press = (key: string) => {
    items()[0].dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    fixture.detectChanges();
  };
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  return { element, items, labels, commands, press, navigate };
}

describe('TaskRowMenu', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it.each<[TaskStatus, string[]]>([
    ['Pending', ['Concluir', 'Editar', 'Cancelar tarefa', 'Excluir']],
    ['InProgress', ['Cancelar tarefa', 'Editar', 'Excluir']],
    ['Completed', ['Abrir', 'Excluir']],
    ['Cancelled', ['Abrir', 'Excluir']],
  ])('%s mostra %j', (status, expected) => {
    expect(setup(status).labels()).toEqual(expected);
  });

  it('emite a ação escolhida', () => {
    const { items, commands } = setup('Pending');

    items()[2].click();

    expect(commands).toEqual(['cancel']);
  });

  it('Editar leva ao detalhe com a edição aberta', () => {
    const { items, navigate, commands } = setup('Pending');

    items()[1].click();

    expect(navigate).toHaveBeenCalledWith(['/tasks', 'a'], { queryParams: { edit: true } });
    expect(commands).toEqual([]);
  });

  it('Del exclui e fecha o menu', () => {
    const { press, commands, items } = setup('Completed');

    press('Delete');

    expect(commands).toEqual(['delete']);
    expect(items()).toHaveLength(0);
  });

  it('E não edita quando o status não permite', () => {
    const { press, navigate } = setup('Completed');

    press('e');

    expect(navigate).not.toHaveBeenCalled();
  });
});
