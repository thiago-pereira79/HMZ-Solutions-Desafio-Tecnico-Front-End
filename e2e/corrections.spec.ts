import { test, expect } from '@playwright/test';
import { login, mocks } from './helpers';

test('resposta de criação com ID nulo não confirma nem persiste', async ({ page }) => {
  await mocks(page);
  await login(page);
  await page.route('**/api/users', (r) =>
    r.request().method() === 'POST'
      ? r.fulfill({ status: 201, json: { ...r.request().postDataJSON(), id: null } })
      : r.fallback(),
  );
  await page.getByRole('button', { name: 'Novo usuário' }).click();
  await page.getByLabel('Nome', { exact: true }).fill('Inválido');
  await page.getByLabel('Sobrenome', { exact: true }).fill('Teste');
  await page.getByLabel('E-mail', { exact: true }).fill('invalid@example.com');
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('formato inesperado');
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByLabel('Nome', { exact: true })).toHaveValue('Inválido');
  await expect(page.getByRole('status')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('hmz.users.v1'))).toBeNull();
});

test('Limpar cancela primeira consulta pendente sem reaplicar filtro', async ({ page }) => {
  await mocks(page);
  await login(page);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  let requested!: () => void;
  const started = new Promise<void>((resolve) => {
    requested = resolve;
  });
  await page.route('**/api/users/2', async (r) => {
    requested();
    await gate;
    await r.fulfill({
      json: {
        data: {
          id: 2,
          first_name: 'Resposta antiga',
          last_name: 'Teste',
          email: 'old@example.com',
          avatar: '',
        },
      },
    });
  });
  await page.getByLabel('Consultar usuário por ID').fill('2');
  await page.getByRole('button', { name: 'Consultar', exact: true }).click();
  await started;
  await page.getByRole('button', { name: 'Limpar', exact: true }).click();
  release();
  await expect(page.getByLabel('Consultar usuário por ID')).toHaveValue('');
  await expect(page.locator('.pagination')).toContainText('1–5 de 12');
  await expect(page.getByRole('button', { name: 'Consultar', exact: true })).toBeEnabled();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

for (const scenario of [
  { label: 'primeiro', total: 12, nextPages: 0, target: 'George', focus: 'Editar Janet Weaver' },
  { label: 'último', total: 12, nextPages: 2, target: 'Janet11', focus: 'Editar George10 Weaver' },
  {
    label: 'único na última página',
    total: 6,
    nextPages: 1,
    target: 'George5',
    focus: 'Editar Charles Weaver',
  },
  { label: 'lista vazia', total: 1, nextPages: 0, target: 'George', focus: 'Novo usuário' },
]) {
  test(`exclusão por teclado: foco após ${scenario.label}`, async ({ page }) => {
    await mocks(page);
    const users = Array.from({ length: scenario.total }, (_, i) => ({
      id: i + 1,
      first_name: ['George', 'Janet', 'Emma', 'Eve', 'Charles'][i % 5] + (i > 4 ? i : ''),
      last_name: 'Weaver',
      email: `user${i + 1}@reqres.in`,
      avatar: '',
    }));
    await page.route('**/api/users?*', (r) => {
      const n = Number(new URL(r.request().url()).searchParams.get('page'));
      return r.fulfill({
        json: {
          data: users.slice((n - 1) * 5, n * 5),
          total: users.length,
          total_pages: Math.ceil(users.length / 5),
        },
      });
    });
    await login(page);
    for (let i = 0; i < scenario.nextPages; i++)
      await page.getByRole('button', { name: 'Próxima página' }).click();
    await page.getByRole('button', { name: `Editar ${scenario.target} Weaver` }).press('Enter');
    await page.getByRole('button', { name: 'Excluir', exact: true }).press('Enter');
    await page.getByRole('button', { name: 'Excluir usuário', exact: true }).press('Enter');
    const target = page.getByRole('button', { name: scenario.focus, exact: true });
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe('BODY');
  });
}

test('logout com remoção bloqueada invalida sessão e protege após reload', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await mocks(page);
  await login(page);
  await page.evaluate(() => {
    const remove = Storage.prototype.removeItem;
    Storage.prototype.removeItem = function (key) {
      if (key === 'hmz.session') throw new DOMException('Blocked', 'SecurityError');
      return remove.call(this, key);
    };
  });
  await page.getByRole('button', { name: 'Sair da conta' }).click();
  await expect(page.getByRole('alert')).toContainText('foi invalidada');
  await page.reload();
  await page.goto('/usuarios');
  await expect(page.getByRole('button', { name: 'Entrar', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('logout com toda escrita bloqueada encerra memória e informa limite', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await mocks(page);
  await login(page);
  await page.evaluate(() => {
    Storage.prototype.removeItem = () => {
      throw new Error('Blocked');
    };
    Storage.prototype.setItem = () => {
      throw new Error('Blocked');
    };
  });
  await page.getByRole('button', { name: 'Sair da conta' }).click();
  await expect(page.getByRole('button', { name: 'Entrar', exact: true })).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('poderá reaparecer');
  expect(errors).toEqual([]);
});

test('atualização bem-sucedida remove erro de consulta anterior', async ({ page }) => {
  await mocks(page);
  await login(page);
  await page.route('**/api/users/999', (r) => r.fulfill({ status: 404, json: {} }));
  await page.getByLabel('Consultar usuário por ID').fill('999');
  await page.getByRole('button', { name: 'Consultar', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('não encontrado');
  await page.getByRole('button', { name: 'Atualizar lista' }).click();
  await expect(page.getByRole('button', { name: 'Editar George Weaver' })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});
