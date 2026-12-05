import { test, expect } from '@playwright/test';
import { mocks, login, noOverflow } from './helpers';
for (const width of [320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1440, 1920, 2560]) {
  test(`responsividade ${width}px (API controlada)`, async ({ page }) => {
    await mocks(page);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/login');
    await noOverflow(page);
    await login(page);
    await noOverflow(page);
    if (width === 1440 || width === 390)
      await page.screenshot({ path: `test-results/usuarios-${width}.png`, fullPage: true });
    await page.getByRole('button', { name: 'Editar George Weaver' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await noOverflow(page);
    const box = await page.getByRole('dialog').boundingBox();
    expect(box!.width).toBeLessThanOrEqual(width);
    expect(box!.x).toBeGreaterThanOrEqual(0);
    await expect(page.getByRole('button', { name: 'Salvar', exact: true })).toBeInViewport();
    if (width === 390)
      await page.screenshot({ path: 'test-results/modal-390.png', fullPage: true });
    await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
    await page.getByRole('button', { name: 'Sair da conta' }).click();
    await noOverflow(page);
  });
}
test('CRUD, persistência, foco e confirmação (API controlada)', async ({ page }) => {
  await mocks(page);
  await login(page);
  const columnWidths = () =>
    page.locator('th').evaluateAll((es) => es.map((e) => e.getBoundingClientRect().width));
  const originalWidths = await columnWidths();
  await page.getByRole('button', { name: 'Próxima página' }).click();
  await expect(page.getByText('George5', { exact: true })).toBeVisible();
  expect(await columnWidths()).toEqual(originalWidths);
  await page.getByRole('button', { name: 'Página anterior' }).click();
  const edit = page.getByRole('button', { name: 'Editar George Weaver' });
  await edit.click();
  await page.getByLabel('Nome', { exact: true }).fill('Alterado');
  await page.keyboard.press('Escape');
  const discard = page.getByRole('dialog', { name: 'Descartar alterações?' });
  await expect(discard).toBeVisible();
  await discard.getByRole('button', { name: 'Cancelar', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Editar usuário' });
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  }
  await dialog.getByRole('button', { name: 'Salvar', exact: true }).click();
  await expect(page.getByText('Alterado', { exact: true })).toBeVisible();
  expect(await columnWidths()).toEqual(originalWidths);
  await page.reload();
  await expect(page.getByText('Alterado', { exact: true })).toBeVisible();
  expect(await columnWidths()).toEqual(originalWidths);
  await page.getByLabel('Consultar usuário por ID').fill('1');
  await page.getByRole('button', { name: 'Consultar', exact: true }).click();
  await expect(page.getByText('Alterado', { exact: true })).toBeVisible();
  expect(await columnWidths()).toEqual(originalWidths);
  await page.getByRole('button', { name: 'Limpar', exact: true }).click();
  await page.getByRole('button', { name: 'Editar Alterado Weaver' }).click();
  await page.getByRole('button', { name: 'Excluir', exact: true }).click();
  await page.getByRole('button', { name: 'Excluir usuário', exact: true }).click();
  await expect(page.getByText('Alterado', { exact: true })).toHaveCount(0);
  await expect(page.getByText('George5', { exact: true })).toBeVisible();
  expect(await columnWidths()).toEqual(originalWidths);
  await page.getByRole('button', { name: 'Novo usuário' }).click();
  await page.getByLabel('Nome', { exact: true }).fill('Criado');
  await page.getByLabel('Sobrenome', { exact: true }).fill('Agora');
  await page.getByLabel('E-mail', { exact: true }).fill('new@example.com');
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();
  await expect(page.getByText('Criado', { exact: true })).toBeVisible();
  expect(await columnWidths()).toEqual(originalWidths);
  await page.getByRole('button', { name: 'Restaurar dados', exact: true }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Restaurar dados', exact: true })
    .click();
  await expect(page.getByText('George', { exact: true })).toBeVisible();
  await expect(page.getByText('Criado', { exact: true })).toHaveCount(0);
  expect(await columnWidths()).toEqual(originalWidths);
  await edit.click();
  await page.keyboard.press('Escape');
  await expect(edit).toBeFocused();
});
test('login e listagem reais ReqRes (sem interceptação)', async ({ page }) => {
  test.skip(process.env.REAL_API !== '1', 'Execute REAL_API=1 para consumir a API pública.');
  await page.goto('/login');
  await page.getByLabel('E-mail', { exact: true }).fill('eve.holt@reqres.in');
  await page.getByLabel('Senha', { exact: true }).fill('Hmz#26Demo8!');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Usuários', exact: true })).toBeVisible();
  await expect(page.getByText('George', { exact: true })).toBeVisible();
  await page.screenshot({ path: 'test-results/reqres-real.png', fullPage: true });
});
