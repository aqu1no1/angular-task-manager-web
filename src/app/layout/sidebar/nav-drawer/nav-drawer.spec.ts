import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { translocoTesting } from '@testing/i18n';
import { NavDrawer } from './nav-drawer';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Blank {}

@Component({
  imports: [NavDrawer],
  template: '<app-nav-drawer [tasksCount]="32" [archivedCount]="0" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {}

async function setup(url: string) {
  TestBed.configureTestingModule({
    imports: [translocoTesting()],
    providers: [
      provideRouter([
        { path: '', component: Blank },
        { path: 'tasks', component: Blank },
        { path: 'tasks/new', component: Blank },
        { path: 'tasks/archived', component: Blank },
        { path: 'tasks/:id', component: Blank },
      ]),
    ],
  });
  const harness = await RouterTestingHarness.create(url);
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  const link = (name: string) =>
    Array.from(element.querySelectorAll<HTMLAnchorElement>('nav a')).find((a) =>
      a.textContent?.includes(name),
    );
  return { harness, fixture, element, link };
}

describe('NavDrawer', () => {
  it('lista Início, Tarefas e Arquivadas com os links certos', async () => {
    const { link } = await setup('/');

    expect(link('Início')?.getAttribute('href')).toBe('/');
    expect(link('Tarefas')?.getAttribute('href')).toBe('/tasks');
    expect(link('Arquivadas')?.getAttribute('href')).toBe('/tasks/archived');
  });

  it('mostra os contadores informados, inclusive zero', async () => {
    const { link } = await setup('/');

    expect(link('Tarefas')?.textContent).toContain('32');
    expect(link('Arquivadas')?.textContent).toContain('0');
    expect(link('Início')?.textContent?.trim()).toBe('Início');
  });

  it.each([
    ['/', 'Início'],
    ['/tasks', 'Tarefas'],
    ['/tasks/new', 'Tarefas'],
    ['/tasks/3f9c2a1e', 'Tarefas'],
    ['/tasks/archived', 'Arquivadas'],
  ])('em %s marca %s como página atual', async (url, name) => {
    const { element, link } = await setup(url);

    expect(link(name)?.getAttribute('aria-current')).toBe('page');
    expect(element.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
  });

  it('atualiza o item atual ao navegar', async () => {
    const { harness, fixture, link } = await setup('/tasks');

    await harness.navigateByUrl('/tasks/archived');
    fixture.detectChanges();

    expect(link('Arquivadas')?.getAttribute('aria-current')).toBe('page');
    expect(link('Tarefas')?.hasAttribute('aria-current')).toBe(false);
  });

  it('só usa links e botões nativos, alcançáveis pelo Tab', async () => {
    const { element } = await setup('/');

    const interactive = Array.from(element.querySelectorAll<HTMLElement>('a, button'));

    expect(interactive).toHaveLength(5);
    expect(interactive.at(-2)?.textContent).toContain('Nova tarefa');
    expect(interactive.at(-1)?.textContent).toContain('Português');
    expect(interactive.every((el) => el.tabIndex === 0)).toBe(true);
    expect(element.querySelector('aside')?.hasAttribute('data-drawer')).toBe(true);
  });
});
