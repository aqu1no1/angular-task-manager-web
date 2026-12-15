import { expect, test } from '@e2e/fixtures/tasks';

test.describe('Idioma', () => {
  test('troca o idioma na hora e guarda a escolha', async ({ page, api }) => {
    api.seed({ title: 'Revisar README' });
    await page.goto('/tasks');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tarefas');

    await page.getByRole('button', { name: 'Idioma: Português (Brasil)' }).click();
    await page.getByRole('menuitemradio', { name: /English/ }).click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tasks');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('link', { name: /New task/ }).first()).toBeVisible();

    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tasks');

    await page.getByRole('button', { name: 'Language: English' }).click();
    await page.getByRole('menuitemradio', { name: /Español/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tareas');
  });
});
