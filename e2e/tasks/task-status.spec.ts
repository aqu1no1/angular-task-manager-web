import { expect, test, toasts } from '@e2e/fixtures/tasks';

test.describe('Mudar status', () => {
  test('inicia e conclui pela linha da lista', async ({ page, api }) => {
    api.seed({ title: 'Criar migration' });
    await page.goto('/tasks');
    const row = page.getByRole('row', { name: /Criar migration/ });

    await row.getByRole('button', { name: 'Iniciar' }).click();
    await expect(toasts(page).getByText('Tarefa iniciada')).toBeVisible();
    await expect(row.getByText('Em andamento')).toBeVisible();

    await row.getByRole('button', { name: 'Concluir' }).click();
    await expect(toasts(page).getByText('Tarefa concluída')).toBeVisible();
    await expect(row.getByText('Concluída')).toBeVisible();
    expect(api.find('Criar migration')?.status).toBe('Completed');
  });

  test('cancela pelo menu da linha depois de confirmar', async ({ page, api }) => {
    api.seed({ title: 'Estudar EF Core' });
    await page.goto('/tasks');

    await page.getByRole('button', { name: 'Mais ações: Estudar EF Core' }).click();
    await page.getByRole('menuitem', { name: 'Cancelar tarefa' }).click();
    const dialog = page.getByRole('alertdialog', { name: 'Cancelar tarefa?' });
    await dialog.getByRole('button', { name: 'Voltar' }).click();
    expect(api.find('Estudar EF Core')?.status).toBe('Pending');

    await page.getByRole('button', { name: 'Mais ações: Estudar EF Core' }).click();
    await page.getByRole('menuitem', { name: 'Cancelar tarefa' }).click();
    await dialog.getByRole('button', { name: 'Cancelar tarefa' }).click();

    await expect(toasts(page).getByText('Tarefa cancelada')).toBeVisible();
    expect(api.find('Estudar EF Core')?.status).toBe('Cancelled');
  });

  test('inicia e conclui pelo detalhe, que só mostra as ações permitidas', async ({
    page,
    api,
  }) => {
    const [task] = api.seed({ title: 'Implementar PATCH' });
    await page.goto(`/tasks/${task.id}`);
    const header = page.locator('header').filter({ has: page.getByRole('heading', { level: 1 }) });

    await header.getByRole('button', { name: 'Iniciar' }).click();
    await expect(toasts(page).getByText('Tarefa iniciada')).toBeVisible();
    await header.getByRole('button', { name: 'Concluir' }).click();

    await expect(toasts(page).getByText('Tarefa concluída')).toBeVisible();
    await expect(header.getByRole('button', { name: 'Arquivar' })).toBeVisible();
    await expect(header.getByRole('button', { name: 'Editar' })).toHaveCount(0);
    await expect(page.getByTestId('notice')).toBeVisible();
  });

  test('mostra o 409 da API sem mudar a tarefa', async ({ page, api }) => {
    api.seed({ title: 'Tarefa disputada' });
    api.failNext('PATCH', /\/status$/, 409, {
      title: 'Conflict',
      detail: 'Invalid transition.',
      code: 'INVALID_TRANSITION',
    });
    await page.goto('/tasks');

    await page
      .getByRole('row', { name: /Tarefa disputada/ })
      .getByRole('button', { name: 'Iniciar' })
      .click();

    await expect(
      page.getByText('Essa mudança de status não é permitida.', { exact: false }),
    ).toBeVisible();
    expect(api.find('Tarefa disputada')?.status).toBe('Pending');
  });
});
