import { test, expect, type Page, type Locator } from '@playwright/test';
import { login, mocks, noOverflow } from './helpers';
const viewports = [
  [320, 568],
  [360, 640],
  [375, 667],
  [390, 844],
  [393, 852],
  [412, 915],
  [430, 932],
  [480, 800],
  [600, 960],
  [768, 1024],
  [810, 1080],
  [820, 1180],
  [834, 1194],
  [1024, 768],
  [1080, 810],
  [1112, 834],
  [1180, 820],
  [1194, 834],
  [1366, 1024],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1536, 864],
  [1600, 900],
  [1728, 1117],
  [1920, 1080],
  [2560, 1440],
  [3440, 1440],
  [3840, 2160],
  [568, 320],
  [844, 390],
  [915, 412],
];
async function reachable(page: Page, target: Locator) {
  await target.scrollIntoViewIfNeeded();
  await expect(target).toBeVisible();
  const geometry = await target.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return {
      width: r.width,
      height: r.height,
      left: r.left,
      right: r.right,
      top: r.top,
      bottom: r.bottom,
      hit: hit === el || el.contains(hit),
    };
  });
  const viewport = page.viewportSize()!;
  expect(geometry.width).toBeGreaterThanOrEqual(24);
  expect(geometry.height).toBeGreaterThanOrEqual(24);
  expect(geometry.left).toBeGreaterThanOrEqual(-1);
  expect(geometry.right).toBeLessThanOrEqual(viewport.width + 1);
  expect(geometry.top).toBeGreaterThanOrEqual(-1);
  expect(geometry.bottom).toBeLessThanOrEqual(viewport.height + 1);
  expect(geometry.hit).toBe(true);
}
async function nonOverlapping(page: Page, selector: string) {
  const overlaps = await page.locator(selector).evaluateAll((elements) => {
    const visible = elements
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.width && r.height);
    return visible.flatMap((a, i) =>
      visible
        .slice(i + 1)
        .filter(
          (b) =>
            a.r.left < b.r.right - 1 &&
            a.r.right > b.r.left + 1 &&
            a.r.top < b.r.bottom - 1 &&
            a.r.bottom > b.r.top + 1,
        )
        .map((b) => [a.el.textContent, b.el.textContent]),
    );
  });
  expect(overlaps).toEqual([]);
}
for (const [width, height] of viewports) {
  test(`auditoria ${width}x${height}`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width, height });
    await mocks(page);
    await page.goto('/login');
    await page.locator('summary').click();
    await noOverflow(page);
    await nonOverlapping(page, '.login-card > *, .login-footer');
    await reachable(page, page.getByLabel('E-mail', { exact: true }));
    await reachable(page, page.getByLabel('Senha', { exact: true }));
    await reachable(page, page.getByRole('button', { name: 'Entrar', exact: true }));
    await login(page);
    await noOverflow(page);
    await nonOverlapping(page, '.header > *');
    await nonOverlapping(page, '.page-heading, .toolbar, .table-card, .demo-banner');
    for (const size of ['5', '10', '25']) {
      await page.getByLabel('Registros por página').selectOption(size);
      await noOverflow(page);
      await reachable(page, page.getByLabel('Registros por página'));
    }
    await page.getByLabel('Registros por página').selectOption('5');
    await reachable(page, page.getByRole('button', { name: 'Editar George Weaver' }));
    await page.getByRole('button', { name: 'Editar George Weaver' }).click();
    await noOverflow(page);
    await reachable(page, page.getByLabel('Nome', { exact: true }));
    await reachable(page, page.getByRole('button', { name: 'Salvar', exact: true }));
    await page.getByLabel('Nome', { exact: true }).fill('Auditado');
    await page.getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(page.getByText('Auditado', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Editar Auditado Weaver' }).click();
    await page.getByRole('button', { name: 'Excluir', exact: true }).click();
    await page
      .getByRole('dialog', { name: 'Excluir usuário?' })
      .getByRole('button', { name: 'Cancelar' })
      .click();
    await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
    await page.getByRole('button', { name: 'Novo usuário' }).click();
    await reachable(page, page.getByRole('button', { name: 'Salvar', exact: true }));
    await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
    await page.getByRole('button', { name: 'Fechar mensagem' }).click();
    if ([320, 834, 1194, 3840].includes(width)) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: info.outputPath('painel.png'), fullPage: true });
    }
    await page.getByRole('button', { name: 'Sair da conta' }).click();
    expect(errors).toEqual([]);
  });
}
test('campos máximos válidos não escapam da tabela ou modal', async ({ page }) => {
  await mocks(page);
  await page.setViewportSize({ width: 320, height: 568 });
  await login(page);
  await page.getByRole('button', { name: 'Novo usuário' }).click();
  await page.getByLabel('Nome', { exact: true }).fill('A'.repeat(80));
  await page.getByLabel('Sobrenome', { exact: true }).fill('B'.repeat(80));
  await page.getByLabel('E-mail', { exact: true }).fill('longo@example.com');
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();
  await page.getByRole('button', { name: `Editar ${'A'.repeat(80)} ${'B'.repeat(80)}` }).click();
  const overflow = await page
    .getByRole('dialog')
    .evaluate((el) => el.scrollWidth > el.clientWidth + 1);
  expect(overflow).toBe(false);
  await noOverflow(page);
  await reachable(page, page.getByRole('button', { name: 'Salvar', exact: true }));
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press('Shift+Tab');
    expect(
      await page.getByRole('dialog').evaluate((el) => el.contains(document.activeElement)),
    ).toBe(true);
  }
});

test('toque e mudança de orientação preservam controles', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await mocks(page);
    await page.goto('http://127.0.0.1:5173/login');
    await page.getByLabel('E-mail', { exact: true }).fill('eve.holt@reqres.in');
    await page.getByLabel('Senha', { exact: true }).fill('Hmz#26Demo8!');
    await page.getByRole('button', { name: 'Entrar', exact: true }).tap();
    await expect(page.getByText('George', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Abrir navegação' }).tap();
    await page.getByRole('link', { name: 'Usuários', exact: true }).tap();
    await page.getByRole('button', { name: 'Editar George Weaver' }).tap();
    await page.setViewportSize({ width: 844, height: 390 });
    await noOverflow(page);
    await page.getByRole('button', { name: 'Cancelar', exact: true }).tap();
    await page.getByRole('button', { name: 'Recolher navegação' }).tap();
    await page.setViewportSize({ width: 390, height: 844 });
    await noOverflow(page);
    await page.getByRole('button', { name: 'Sair da conta' }).tap();
    await expect(page.getByRole('heading', { name: 'Bem-vindo de volta' })).toBeVisible();
  } finally {
    await context.close();
  }
});
