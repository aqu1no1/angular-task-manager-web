import { daysFromNow, expect, test, toasts } from '@e2e/fixtures/tasks';

test.describe('Arquivar e desarquivar', () => {
  test('arquiva uma concluída pela lista e desfaz pelo aviso', async ({ page, api }) => {
    api.seed({ title: 'Estudar EF Core', status: 'Completed', completedAt: daysFromNow(-1) });
    await page.goto('/tasks');

    await page
      .getByRole('row', { name: /Estudar EF Core/ })
      .getByRole('button', { name: 'Arquivar' })
      .click();
    await expect(toasts(page).getByText('Tarefa arquivada')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Estudar EF Core' })).toHaveCount(0);

    await toasts(page).getByRole('button', { name: 'Desfazer' }).click();
    await expect(page.getByRole('link', { name: 'Estudar EF Core' })).toBeVisible();
    expect(api.find('Estudar EF Core')?.isArchived).toBe(false);
  });

  test('a arquivada aparece em Arquivadas, só para leitura, e volta ao desarquivar', async ({
    page,
    api,
  }) => {
    const [task] = api.seed({
      title: 'Configurar Docker',
      status: 'Completed',
      completedAt: daysFromNow(-3),
      isArchived: true,
    });
    await page.goto('/tasks/archived');

    await expect(page.getByTestId('archived-row')).toHaveCount(1);
    await page.getByRole('link', { name: 'Configurar Docker' }).click();
    await expect(page).toHaveURL(new RegExp(`/tasks/${task.id}$`));
    await expect(page.getByTestId('notice')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Editar' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Excluir' })).toHaveCount(0);

    await page.goBack();
    await page.getByRole('button', { name: 'Desarquivar' }).click();
    await expect(toasts(page).getByText('“Configurar Docker” voltou para a lista')).toBeVisible();
    await expect(page.getByText('Nenhuma tarefa arquivada')).toBeVisible();

    await page.goto('/tasks');
    await expect(page.getByRole('link', { name: 'Configurar Docker' })).toBeVisible();
  });
});
