import { expect, type Page } from '@playwright/test';
const users = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  first_name: ['George', 'Janet', 'Emma', 'Eve', 'Charles'][i % 5] + (i > 4 ? i : ''),
  last_name: 'Weaver',
  email: `user${i + 1}@reqres.in`,
  avatar: '',
}));
export async function mocks(page: Page) {
  await page.route('https://reqres.in/api/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const id = url.pathname.split('/').pop();
    if (url.pathname.endsWith('/login'))
      return route.fulfill({ json: { token: 'controlled-test-token' } });
    if (req.method() === 'PUT')
      return route.fulfill({
        json: { ...req.postDataJSON(), updatedAt: new Date().toISOString() },
      });
    if (req.method() === 'POST')
      return route.fulfill({
        status: 201,
        json: { ...req.postDataJSON(), id: '99', createdAt: new Date().toISOString() },
      });
    if (req.method() === 'DELETE') return route.fulfill({ status: 204 });
    if (id !== 'users')
      return route.fulfill({ json: { data: users.find((u) => String(u.id) === id) } });
    const n = Number(url.searchParams.get('page') || 1);
    return route.fulfill({
      json: {
        data: users.slice((n - 1) * 5, n * 5),
        total: 12,
        total_pages: 3,
        page: n,
        per_page: 5,
      },
    });
  });
}
export async function login(page: Page) {
  await page.goto('/usuarios');
  await page.getByLabel('E-mail', { exact: true }).fill('eve.holt@reqres.in');
  await page.getByLabel('Senha', { exact: true }).fill('Hmz#26Demo8!');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Editar George Weaver' })).toBeVisible();
}
export async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
}
