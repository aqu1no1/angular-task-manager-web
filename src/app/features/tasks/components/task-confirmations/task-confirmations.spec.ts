import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { TaskCommands } from '@features/tasks/data-access/task-commands';
import { translocoTesting } from '@testing/i18n';
import { taskFixture } from '@testing/tasks';
import { TaskConfirmations } from './task-confirmations';

function setup() {
  TestBed.configureTestingModule({
    imports: [translocoTesting()],
    providers: [provideHttpClient(), provideHttpClientTesting()],
  });
  const fixture = TestBed.createComponent(TaskConfirmations);
  const commands = TestBed.inject(TaskCommands);
  const element = fixture.nativeElement as HTMLElement;
  const buttons = () => Array.from(element.querySelectorAll<HTMLButtonElement>('button'));
  fixture.detectChanges();
  return { fixture, commands, element, buttons, http: TestBed.inject(HttpTestingController) };
}

describe('TaskConfirmations', () => {
  it('pergunta antes de excluir e fecha depois da resposta', () => {
    const { fixture, commands, element, buttons, http } = setup();
    expect(element.querySelector('[role="alertdialog"]')).toBeNull();

    commands.request('delete', taskFixture('a'));
    fixture.detectChanges();
    expect(element.querySelector('h2')?.textContent).toBe('Excluir tarefa?');
    expect(element.querySelector('p')?.textContent).toContain('“Tarefa a”');

    buttons()[1].click();
    fixture.detectChanges();
    expect(buttons()[1].getAttribute('aria-busy')).toBe('true');

    http.expectOne('/api/tasks/a').flush(null);
    fixture.detectChanges();
    expect(element.querySelector('[role="alertdialog"]')).toBeNull();
  });

  it('voltar não chama a API', () => {
    const { fixture, commands, element, buttons, http } = setup();
    commands.request('cancel', taskFixture('a'));
    fixture.detectChanges();
    expect(element.querySelector('h2')?.textContent).toBe('Cancelar tarefa?');

    buttons()[0].click();
    fixture.detectChanges();

    expect(element.querySelector('[role="alertdialog"]')).toBeNull();
    http.expectNone('/api/tasks/a/status');
  });

  it('sair da página descarta a confirmação', () => {
    const { fixture, commands } = setup();
    commands.request('delete', taskFixture('a'));

    fixture.destroy();

    expect(commands.confirmation()).toBeNull();
  });
});
