import { test, expect } from '@playwright/test';
import { mocks, login, noOverflow } from './helpers';
const sizes = [
  [320, 568],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1512, 982],
  [1920, 1080],
  [2560, 1440],
];
const responsiveMatrix = [
  [240, 320],
  [280, 360],
  [280, 653],
  [320, 568],
  [344, 882],
  [360, 640],
  [360, 800],
  [360, 880],
  [375, 667],
  [375, 812],
  [390, 844],
  [393, 852],
  [412, 915],
  [412, 1000],
  [414, 896],
  [430, 932],
  [440, 956],
  [480, 960],
  [540, 720],
  [600, 720],
  [640, 480],
  [673, 841],
  [720, 800],
  [820, 620],
  [768, 720],
  [1024, 768],
  [1200, 900],
  [600, 960],
  [744, 1133],
  [768, 1024],
  [810, 1080],
  [820, 1180],
  [834, 1194],
  [1024, 1366],
  [1032, 1376],
  [1024, 600],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1536, 864],
  [1600, 900],
  [1728, 1117],
  [1920, 1200],
  [1920, 1080],
  [2560, 1440],
  [2560, 1080],
  [3440, 1440],
  [3840, 1600],
  [5120, 1440],
  [7680, 2160],
  [3840, 2160],
  [5120, 2880],
  [6016, 3384],
  [7680, 4320],
  [1280, 800],
  [800, 1280],
  [1365, 768],
  [1023, 768],
  [320, 740],
  [390, 740],
  [900, 900],
  [1024, 900],
  [1920, 1000],
  [3840, 1440],
];
for (const [width, height] of sizes) {
  test(`layout ${width}x${height}, login, navegação e densidade`, async ({ page }) => {
    await mocks(page);
    await page.setViewportSize({ width, height });
    await page.goto('/login');
    await page.locator('summary').click();
    await noOverflow(page);
    await page.getByRole('button', { name: 'Entrar', exact: true }).scrollIntoViewIfNeeded();
    await expect(page.getByRole('button', { name: 'Entrar', exact: true })).toBeInViewport();
    if (width >= 1024)
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(
        height,
      );
    await login(page);
    await noOverflow(page);
    if (width >= 1024) {
      await expect(page.locator('.pagination')).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(
        height,
      );
    }
    if (width >= 768) {
      await page.getByRole('button', { name: 'Recolher navegação' }).click();
      await expect(page.locator('.sidebar')).toHaveCSS('width', '68px');
      await expect(page.getByRole('link', { name: 'Usuários', exact: true })).toHaveAttribute(
        'title',
        'Usuários',
      );
      await page.getByRole('button', { name: 'Expandir navegação' }).click();
      await expect(page.locator('.sidebar')).toHaveCSS('width', '224px');
    } else {
      await page.getByRole('button', { name: 'Abrir navegação' }).click();
      const link = page.getByRole('link', { name: 'Usuários', exact: true });
      await link.focus();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('button', { name: 'Abrir navegação' })).toBeFocused();
      await page.getByRole('button', { name: 'Abrir navegação' }).click();
      await link.click();
      await expect(page.locator('#main')).toBeFocused();
    }
    await page.getByLabel('Registros por página').selectOption('25');
    await page.evaluate(() => window.scrollTo(0, 500));
    await expect(page.locator('.header')).toBeInViewport();
    expect(await page.locator('.header').evaluate((e) => e.getBoundingClientRect().top)).toBe(0);
    if (width >= 768)
      await expect(page.getByRole('link', { name: 'Usuários', exact: true })).toBeInViewport();
    await page.getByRole('button', { name: 'Editar George Weaver' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Salvar', exact: true }).scrollIntoViewIfNeeded();
    await expect(page.getByRole('button', { name: 'Salvar', exact: true })).toBeInViewport();
    await noOverflow(page);
    await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
    await page.getByRole('button', { name: 'Sair da conta' }).click();
    await expect(page.getByRole('heading', { name: 'Bem-vindo de volta' })).toBeVisible();
  });
}
test('matriz responsiva completa preserva conteúdo e controles', async ({ page }) => {
  await mocks(page);
  await page.goto('/login');
  await page.locator('summary').click();
  for (const [width, height] of responsiveMatrix) {
    await page.setViewportSize({ width, height });
    const layout = await page.evaluate(() => {
      const heading = document.querySelector('.institutional h1');
      const interactive = Array.from(
        document.querySelectorAll<HTMLElement>('button, input, select, summary, a'),
      )
        .filter((element) => element.getClientRects().length > 0)
        .filter((element) => !element.classList.contains('skip-link'))
        .map((element) => {
          const rect = element.getBoundingClientRect();
          return { left: rect.left, right: rect.right };
        })
        .filter(({ left, right }) => left < -1 || right > window.innerWidth + 1);
      return {
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        headingFits: !heading || heading.scrollWidth <= heading.clientWidth + 1,
        interactive,
      };
    });
    expect(layout.documentWidth, `${width}x${height}: document width`).toBeLessThanOrEqual(width);
    expect(layout.headingFits, `${width}x${height}: login heading`).toBe(true);
    expect(layout.interactive, `${width}x${height}: login controls`).toEqual([]);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await login(page);
  for (const [width, height] of responsiveMatrix) {
    await page.setViewportSize({ width, height });
    const layout = await page.evaluate(() => {
      const selectors = [
        '.header',
        '.main',
        '.page-heading',
        '.toolbar',
        '.table-card',
        '.pagination',
        '.demo-banner',
      ];
      const outside = selectors.flatMap((selector) => {
        const element = document.querySelector(selector);
        if (!element) return [];
        const rect = element.getBoundingClientRect();
        return rect.left < -1 || rect.right > window.innerWidth + 1
          ? [{ selector, left: rect.left, right: rect.right }]
          : [];
      });
      const controls = Array.from(
        document.querySelectorAll<HTMLElement>('button, input, select, summary, a'),
      )
        .filter((element) => element.getClientRects().length > 0)
        .filter((element) => !element.classList.contains('skip-link'))
        .filter((element) => !element.closest('.table-scroll'))
        .map((element) => {
          const rect = element.getBoundingClientRect();
          return { left: rect.left, right: rect.right };
        })
        .filter(({ left, right }) => left < -1 || right > window.innerWidth + 1);
      return {
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        outside,
        controls,
      };
    });
    expect(layout.documentWidth, `${width}x${height}: document width`).toBeLessThanOrEqual(width);
    expect(layout.outside, `${width}x${height}: main layout bounds`).toEqual([]);
    expect(layout.controls, `${width}x${height}: interactive bounds`).toEqual([]);
  }

  await page.setViewportSize({ width: 240, height: 320 });
  await page.locator('.table-scroll').evaluate((element) => {
    element.scrollLeft = element.scrollWidth;
  });
  await page.getByRole('button', { name: 'Editar George Weaver' }).click();
  const editDialog = page.getByRole('dialog', { name: 'Editar usuário' });
  await expect(editDialog).toBeVisible();
  const editBounds = await editDialog.boundingBox();
  expect(editBounds).not.toBeNull();
  expect(editBounds!.x).toBeGreaterThanOrEqual(0);
  expect(editBounds!.x + editBounds!.width).toBeLessThanOrEqual(240);
  await editDialog.getByRole('button', { name: 'Excluir', exact: true }).click();
  const confirmation = page.getByRole('dialog', { name: 'Excluir usuário?' });
  await expect(confirmation).toBeVisible();
  const confirmationBounds = await confirmation.boundingBox();
  expect(confirmationBounds).not.toBeNull();
  expect(confirmationBounds!.x).toBeGreaterThanOrEqual(0);
  expect(confirmationBounds!.x + confirmationBounds!.width).toBeLessThanOrEqual(240);
  await confirmation.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await editDialog.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await page.getByRole('button', { name: 'Novo usuário', exact: true }).click();
  const createDialog = page.getByRole('dialog', { name: 'Novo usuário' });
  await expect(createDialog).toBeVisible();
  const createBounds = await createDialog.boundingBox();
  expect(createBounds).not.toBeNull();
  expect(createBounds!.x).toBeGreaterThanOrEqual(0);
  expect(createBounds!.x + createBounds!.width).toBeLessThanOrEqual(240);
  await createDialog.getByRole('button', { name: 'Cancelar', exact: true }).click();
});
test('tamanhos, intervalos e colunas estáveis em todas as páginas e carregamento', async ({
  page,
}) => {
  await mocks(page);
  await login(page);
  const columns = () =>
    page
      .locator('th')
      .evaluateAll((es) =>
        es.map((e) => ({ x: e.getBoundingClientRect().x, width: e.getBoundingClientRect().width })),
      );
  const reference = await columns();
  for (const size of [5, 10, 25]) {
    await page.getByLabel('Registros por página').selectOption(String(size));
    for (let n = 1; n <= Math.ceil(12 / size); n++) {
      await expect(page.locator('.pagination')).toContainText(
        `${(n - 1) * size + 1}–${Math.min(n * size, 12)} de 12 usuários`,
      );
      await expect(page.locator('tbody tr')).toHaveCount(Math.min(size, 12 - (n - 1) * size));
      expect(await columns()).toEqual(reference);
      if (n < Math.ceil(12 / size))
        await page.getByRole('button', { name: 'Próxima página' }).click();
    }
    await expect(page.getByRole('button', { name: 'Próxima página' })).toBeDisabled();
  }
  await page.route('**/api/users?*', async (route) => {
    await new Promise((r) => setTimeout(r, 300));
    await route.fallback();
  });
  await page.getByRole('button', { name: 'Atualizar lista' }).click();
  await expect(page.locator('.skeleton').first()).toBeVisible();
  expect(await columns()).toEqual(reference);
  await expect(page.locator('.skeleton')).toHaveCount(0);
  expect(await columns()).toEqual(reference);
});
test('consulta por ID: vazio, inválido, inexistente, rede e carregamento', async ({ page }) => {
  await mocks(page);
  await login(page);
  const widths = await page
    .locator('th')
    .evaluateAll((es) => es.map((e) => e.getBoundingClientRect().width));
  const input = page.getByLabel('Consultar usuário por ID');
  const submit = page.getByRole('button', { name: 'Consultar', exact: true });
  await input.fill('abc');
  await submit.click();
  await expect(page.getByRole('alert')).toContainText('ID numérico válido');
  await input.fill('');
  await submit.click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.locator('tbody tr')).toHaveCount(5);
  await page.route('**/api/users/999', (r) => r.fulfill({ status: 404, json: {} }));
  await input.fill('999');
  await submit.click();
  await expect(page.getByRole('alert')).toContainText('não encontrado');
  await expect(page.getByText('Nenhum usuário encontrado')).toBeVisible();
  expect(
    await page.locator('th').evaluateAll((es) => es.map((e) => e.getBoundingClientRect().width)),
  ).toEqual(widths);
  await page.route('**/api/users/2', (r) => r.abort());
  await input.fill('2');
  await submit.click();
  await expect(page.getByRole('alert')).toContainText('conectar');
  await page.route('**/api/users/1', async (r) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await r.fallback();
  });
  await input.fill('001');
  await submit.click();
  await expect(page.getByRole('button', { name: 'Consultando…' })).toBeDisabled();
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await expect(page.getByText('George', { exact: true })).toBeVisible();
});
test('200%: ampliação CSS e reflow equivalente sem perda de controles', async ({ page }) => {
  await mocks(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  await login(page);
  await page.evaluate(() => {
    document.documentElement.style.zoom = '2';
  });
  await noOverflow(page);
  await page.getByLabel('Registros por página').selectOption('10');
  await page.getByRole('button', { name: 'Próxima página' }).click();
  await expect(page.locator('.pagination')).toContainText('11–12');
  await page.getByRole('button', { name: 'Sair da conta' }).click();
  await page.locator('summary').click();
  await page.getByRole('button', { name: 'Entrar', exact: true }).scrollIntoViewIfNeeded();
  await expect(page.getByRole('button', { name: 'Entrar', exact: true })).toBeInViewport();
  await page.evaluate(() => {
    document.documentElement.style.zoom = '1';
  });
  await page.setViewportSize({ width: 640, height: 360 });
  await login(page);
  await noOverflow(page);
  await page.getByRole('button', { name: 'Abrir navegação' }).click();
  await expect(page.getByRole('link', { name: 'Usuários', exact: true })).toBeVisible();
});
