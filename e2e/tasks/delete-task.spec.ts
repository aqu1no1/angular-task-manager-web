import { expect, test, toasts } from '@e2e/fixtures/tasks';

test.describe('Excluir tarefa', () => {
  test('exclui pelo detalhe depois de confirmar e volta para a lista', async ({ page, api }) => {
    const [task] = api.seed({ title: 'Tarefa descartável' }, { title: 'Tarefa que fica' });
    await page.goto(`/tasks/${task.id}`);

    await page.getByRole('button', { name: 'Excluir' }).click();
    const dialog = page.getByRole('alertdialog', { name: 'Excluir tarefa?' });
    await expect(dialog).toContainText('“Tarefa descartável” será removida permanentemente');
    await dialog.getByRole('button', { name: 'Excluir' }).click();

    await expect(toasts(page).getByText('Tarefa excluída')).toBeVisible();
    await expect(page).toHaveURL(/\/tasks$/);
    await expect(page.getByRole('link', { name: 'Tarefa descartável' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Tarefa que fica' })).toBeVisible();
    expect(api.find('Tarefa descartável')).toBeUndefined();
  });

  test('exclui pelo menu da lista', async ({ page, api }) => {
    api.seed({ title: 'Remover pela lista' });
    await page.goto('/tasks');

    await page.getByRole('button', { name: 'Mais ações: Remover pela lista' }).click();
    await page.getByRole('menuitem', { name: 'Excluir' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Excluir' }).click();

    await expect(toasts(page).getByText('Tarefa excluída')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Remover pela lista' })).toHaveCount(0);
  });

  test('um endereço sem tarefa mostra "Tarefa não encontrada"', async ({ page }) => {
    await page.goto('/tasks/nao-existe');

    await expect(page.getByText('Tarefa não encontrada')).toBeVisible();
  });
});
