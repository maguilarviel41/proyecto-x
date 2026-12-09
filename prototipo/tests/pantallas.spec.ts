/**
 * Cada pantalla carga, no da errores en la consola y pasa axe (WCAG 2.2 A y AA).
 * Para un producto pensado para alumnado con NEE, la accesibilidad no es opcional.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PANTALLAS = [
  '/',
  '/especialista/',
  '/especialista/alumnado/',
  '/especialista/alumnado/lola/',
  '/especialista/alumnado/lola/#seguimiento',
  '/especialista/alumnado/lola/#horario',
  '/especialista/alumnado/lola/#acceso',
  '/especialista/agenda/',
  '/especialista/recursos/',
  '/especialista/recursos/comunidad/',
  '/especialista/recursos/favoritos/',
  '/especialista/recursos/crear/',
  '/especialista/recursos/vista/?recurso=que-hora-es',
  '/especialista/guia/',
  '/especialista/guia/motriz/',
  '/alumno/',
  '/alumno/lola/',
  '/alumno/lola/avatar/',
  '/alumno/lola/asignaturas/',
  '/alumno/lola/asignaturas/val/',
  '/alumno/lola/actividad/?recurso=como-se-siente',
  '/alumno/lola/horario/',
  '/alumno/lola/agenda/',
  '/alumno/hugo/',
  '/familia/',
  '/familia/lola/',
];

for (const ruta of PANTALLAS) {
  test(`${ruta} carga sin errores y es accesible`, async ({ page }) => {
    const errores: string[] = [];
    page.on('pageerror', (e) => errores.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errores.push(m.text());
    });

    await page.goto(ruta);
    await expect(page.locator('h1').first()).toBeVisible();

    const resultado = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const resumen = resultado.violations.map(
      (v) => `${v.id}: ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
    );
    expect(resumen, 'Problemas de accesibilidad').toEqual([]);
    expect(errores, 'Errores en la consola').toEqual([]);
  });
}

test('una ruta que no existe enseña la página 404', async ({ page }) => {
  const respuesta = await page.goto('/no-existe/');
  expect(respuesta?.status()).toBe(404);
  await expect(
    page.getByRole('heading', { name: 'Esta pantalla todavía no existe' }),
  ).toBeVisible();
});

test.describe('tablet en vertical', () => {
  test.use({ viewport: { width: 820, height: 1180 } });
  for (const ruta of PANTALLAS) {
    test(`${ruta} no se sale de ancho`, async ({ page }) => {
      await page.goto(ruta);
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(ancho).toBeLessThanOrEqual(820);
    });
  }
});
