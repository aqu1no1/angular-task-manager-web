import { daysFromNow, expect, test } from '@e2e/fixtures/tasks';

const ROUTES = ['/', '/tasks', '/tasks/new', '/tasks/archived'];

test.describe('Layout', () => {
  test.beforeEach(({ api }) => {
    api.seed(
      { title: 'Configurar Docker Compose do PostgreSQL', status: 'InProgress', priority: 'High' },
      { title: 'Criar migration InitialCreate', dueDate: daysFromNow(3) },
      { title: 'Estudar EF Core', status: 'Completed', completedAt: daysFromNow(-1) },
      {
        title: 'Arquivada antiga',
        status: 'Completed',
        completedAt: daysFromNow(-9),
        isArchived: true,
      },
    );
  });

  for (const route of ROUTES) {
    test(`${route} não rola na horizontal`, async ({ page }) => {
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
      await page.waitForLoadState('networkidle');

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test('o detalhe não rola na horizontal', async ({ page, api }) => {
    const task = api.find('Configurar Docker Compose do PostgreSQL');
    await page.goto(`/tasks/${task?.id}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
