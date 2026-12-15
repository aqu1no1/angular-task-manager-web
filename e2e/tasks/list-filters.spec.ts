import { daysFromNow, expect, test } from '@e2e/fixtures/tasks';

test.describe('Lista de tarefas', () => {
  test('mostra o título, o total e abre o detalhe', async ({ page, api }) => {
    api.seed({ title: 'Criar migration InitialCreate' }, { title: 'Revisar README' });
    await page.goto('/tasks');

    await expect(page.getByRole('heading', { level: 1, name: 'Tarefas' })).toBeVisible();
    await expect(page.getByTestId('task-count')).toHaveText('2 tarefas');

    await page.getByRole('link', { name: 'Revisar README' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Revisar README');

    await page.getByRole('link', { name: 'Voltar para tarefas' }).click();
    await expect(page).toHaveURL(/\/tasks$/);
  });

  test('filtra por status e grava o filtro na URL', async ({ page, api }) => {
    api.seed(
      { title: 'Pendente A' },
      { title: 'Concluída B', status: 'Completed', completedAt: daysFromNow(-1) },
      { title: 'Em andamento C', status: 'InProgress' },
    );
    await page.goto('/tasks');

    await page.getByRole('tab', { name: /Concluídas/ }).click();

    await expect(page).toHaveURL(/status=Completed/);
    await expect(page.getByRole('row').filter({ has: page.getByRole('cell') })).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'Concluída B' })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('tab', { name: /Concluídas/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  test('busca, filtra atrasadas e limpa os filtros', async ({ page, api }) => {
    api.seed(
      { title: 'Configurar Docker', description: 'compose do banco' },
      { title: 'Revisar README' },
      { title: 'Entregar relatório', dueDate: daysFromNow(-2) },
    );
    await page.goto('/tasks');

    await page.getByRole('searchbox', { name: 'Buscar tarefas' }).fill('compose');
    await expect(page).toHaveURL(/search=compose/);
    await expect(page.getByRole('link', { name: 'Configurar Docker' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Revisar README' })).toHaveCount(0);

    await page.getByRole('searchbox', { name: 'Buscar tarefas' }).fill('');
    await page.getByLabel('Somente atrasadas').check();
    await expect(page).toHaveURL(/overdue=true/);
    await expect(page.getByRole('link', { name: 'Entregar relatório' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Revisar README' })).toHaveCount(0);

    await page.getByRole('searchbox', { name: 'Buscar tarefas' }).fill('nada disso');
    await expect(page.getByText('Nenhuma tarefa encontrada')).toBeVisible();
    await page.getByRole('button', { name: 'Limpar filtros' }).click();
    await expect(page).toHaveURL(/\/tasks$/);
    await expect(page.getByTestId('task-count')).toContainText('3 tarefas');
  });

  test('pagina de 8 em 8', async ({ page, api }) => {
    api.seedMany(10);
    await page.goto('/tasks');

    await expect(page.getByTestId('showing')).toHaveText('Mostrando 1–8 de 10');
    await page.getByRole('button', { name: /Próxima/ }).click();

    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByTestId('showing')).toHaveText('Mostrando 9–10 de 10');
    await expect(page.getByRole('link', { name: /^Tarefa \d+$/ })).toHaveCount(2);
  });

  test('mostra o erro da API e tenta de novo', async ({ page, api }) => {
    api.seed({ title: 'Revisar README' });
    api.failNext('GET', /^\/tasks$/, 500, { title: 'Server error' });
    await page.goto('/tasks');

    await expect(page.getByText('Não foi possível carregar as tarefas')).toBeVisible();
    await page.getByRole('button', { name: 'Tentar novamente' }).click();

    await expect(page.getByRole('link', { name: 'Revisar README' })).toBeVisible();
  });
});
