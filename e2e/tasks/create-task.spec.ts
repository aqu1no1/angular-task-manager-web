import { expect, test, toasts } from '@e2e/fixtures/tasks';

test.describe('Criar tarefa', () => {
  test('cria pelo formulário e abre o detalhe com a confirmação', async ({ page, api }) => {
    await page.goto('/tasks/new');

    await page.getByLabel('Título').fill('Configurar Docker Compose');
    await page.getByLabel('Descrição').fill('Subir PostgreSQL para os testes');
    await page.getByRole('radio', { name: 'Alta' }).check();
    await page.getByRole('button', { name: 'Criar tarefa' }).click();

    await expect(toasts(page).getByText('Tarefa criada como Pendente')).toBeVisible();
    await expect(page).toHaveURL(/\/tasks\/task-\d+$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Configurar Docker Compose');
    expect(api.find('Configurar Docker Compose')).toMatchObject({
      priority: 'High',
      status: 'Pending',
    });
  });

  test('valida o título antes de enviar', async ({ page, api }) => {
    await page.goto('/tasks/new');

    await page.getByRole('button', { name: 'Criar tarefa' }).click();

    await expect(page.getByLabel('Título')).toBeFocused();
    await expect(page.getByLabel('Título')).toHaveAttribute('aria-invalid', 'true');
    expect(api.requests.filter((request) => request.startsWith('POST'))).toHaveLength(0);
  });

  test('mostra o 400 da API no campo e mantém o que foi digitado', async ({ page, api }) => {
    api.failNext('POST', /^\/tasks$/, 400, {
      title: 'One or more validation errors occurred.',
      errors: { Description: ['Description is invalid.'] },
    });
    await page.goto('/tasks/new');

    await page.getByLabel('Título').fill('Estudar Signals');
    await page.getByLabel('Descrição').fill('Texto recusado');
    await page.getByRole('button', { name: 'Criar tarefa' }).click();

    await expect(page.getByText('Não foi possível salvar.')).toBeVisible();
    await expect(page.getByLabel('Descrição')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByLabel('Título')).toHaveValue('Estudar Signals');
    await expect(page).toHaveURL(/\/tasks\/new$/);
  });
});
