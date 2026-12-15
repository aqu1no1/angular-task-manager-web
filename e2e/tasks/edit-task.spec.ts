import { expect, test, toasts } from '@e2e/fixtures/tasks';

test.describe('Editar tarefa', () => {
  test('salva pelo modal e mostra os novos dados no detalhe', async ({ page, api }) => {
    const [task] = api.seed({ title: 'Revisar README', description: 'Versão antiga' });
    await page.goto(`/tasks/${task.id}`);

    await page.getByRole('button', { name: 'Editar' }).click();
    const dialog = page.getByRole('dialog', { name: 'Editar tarefa' });
    await dialog.getByLabel('Título').fill('Revisar README e CHANGELOG');
    await dialog.getByRole('radio', { name: 'Baixa' }).check();
    await dialog.getByRole('button', { name: 'Salvar alterações' }).click();

    await expect(toasts(page).getByText('Alterações salvas')).toBeVisible();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Revisar README e CHANGELOG');
    expect(api.find('Revisar README e CHANGELOG')?.priority).toBe('Low');
  });

  test('abre direto pelo menu da lista', async ({ page, api }) => {
    api.seed({ title: 'Configurar CI' });
    await page.goto('/tasks');

    await page.getByRole('button', { name: 'Mais ações: Configurar CI' }).click();
    await page.getByRole('menuitem', { name: 'Editar' }).click();

    await expect(page.getByRole('dialog', { name: 'Editar tarefa' })).toBeVisible();
    await expect(page.getByRole('dialog').getByLabel('Título')).toHaveValue('Configurar CI');
  });

  test('com 409, mantém o modal aberto com o que foi digitado', async ({ page, api }) => {
    const [task] = api.seed({ title: 'Tarefa antiga' });
    await page.goto(`/tasks/${task.id}`);
    await page.getByRole('button', { name: 'Editar' }).click();
    const dialog = page.getByRole('dialog', { name: 'Editar tarefa' });

    task.status = 'Completed';
    await dialog.getByLabel('Título').fill('Título novo');
    await dialog.getByRole('button', { name: 'Salvar alterações' }).click();

    await expect(
      dialog.getByText('A tarefa foi concluída ou cancelada', { exact: false }),
    ).toBeVisible();
    await expect(dialog.getByLabel('Título')).toHaveValue('Título novo');
    expect(api.find('Tarefa antiga')).toBeDefined();
  });

  test('pede confirmação antes de descartar alterações', async ({ page, api }) => {
    const [task] = api.seed({ title: 'Tarefa com rascunho' });
    await page.goto(`/tasks/${task.id}`);
    await page.getByRole('button', { name: 'Editar' }).click();
    const dialog = page.getByRole('dialog', { name: 'Editar tarefa' });

    await dialog.getByLabel('Título').fill('Rascunho');
    await page.keyboard.press('Escape');
    const confirm = page.getByRole('alertdialog', { name: 'Descartar alterações?' });
    await confirm.getByRole('button', { name: 'Continuar editando' }).click();
    await expect(dialog.getByLabel('Título')).toHaveValue('Rascunho');

    await dialog.getByRole('button', { name: 'Cancelar' }).click();
    await confirm.getByRole('button', { name: 'Descartar' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tarefa com rascunho');
  });
});
