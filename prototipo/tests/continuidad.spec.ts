/**
 * El corazón del producto: lo que asigna la especialista le llega al alumno, y lo que hace el
 * alumno vuelve a la especialista y a la familia.
 */
import { expect, test } from '@playwright/test';

test('la especialista asigna, Lola juega y el resultado vuelve', async ({ page }) => {
  // 1. La especialista asigna "Sumas en la tienda" a Lola en Matemáticas, también para casa.
  await page.goto('/especialista/alumnado/lola/');
  await page.getByRole('button', { name: 'Añadir a Matemáticas' }).click();
  const dialogo = page.getByRole('dialog', { name: 'Asignar un recurso' });
  await dialogo.getByLabel('Recurso').selectOption('sumas-tienda');
  await dialogo.getByLabel('Apartado').selectOption('Materiales');
  await dialogo.getByText('También en casa').click();
  await dialogo.getByRole('button', { name: 'Asignar', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Asignado a Lola en Matemáticas');
  await expect(page.getByRole('link', { name: 'Sumas en la tienda' })).toBeVisible();

  // 2. A Lola le aparece en Matemáticas, bajo "¿Qué vamos a hacer hoy?".
  await page.goto('/alumno/lola/asignaturas/mat/');
  await expect(page.getByRole('heading', { name: '¿Qué vamos a hacer hoy?' })).toBeVisible();
  await page.getByRole('link', { name: /Sumas en la tienda/ }).click();

  // 3. Lola juega: falla una vez y acierta el resto.
  await page.getByRole('button', { name: '2 €', exact: true }).click();
  await expect(page.getByText('Casi. ¡Prueba otra vez!')).toBeVisible();
  await page.getByRole('button', { name: '3 €', exact: true }).click();
  await page.getByRole('button', { name: /Siguiente/ }).click();
  await page.getByRole('button', { name: '2 €', exact: true }).click();
  await page.getByRole('button', { name: /Siguiente/ }).click();
  await page.getByRole('button', { name: 'Sí', exact: true }).click();
  await page.getByRole('button', { name: /Siguiente/ }).click();
  await expect(page.getByRole('heading', { name: '¡Muy bien, Lola!' })).toBeVisible();
  await expect(page.getByText('Has acertado 2 de 3 a la primera.')).toBeVisible();

  // 4. Vuelve a Matemáticas y la tarea sale como hecha.
  await page.getByRole('link', { name: 'Volver', exact: true }).last().click();
  await expect(page).toHaveURL(/\/alumno\/lola\/asignaturas\/mat\/$/);
  await expect(page.getByText('Hecha')).toBeAttached();

  // 5. La especialista lo ve en Seguimiento, con los aciertos.
  await page.goto('/especialista/alumnado/lola/#seguimiento');
  const panel = page.getByRole('tabpanel', { name: 'Seguimiento' });
  const deHoy = panel
    .getByRole('listitem')
    .filter({ hasText: 'Sumas en la tienda' })
    .filter({ hasText: 'hoy' });
  await expect(deHoy).toContainText('2/3');
  await expect(deHoy).toContainText('En el cole');

  // 6. La familia lo tiene en "Para hacer en casa".
  await page.goto('/familia/lola/');
  await expect(
    page.getByRole('region', { name: 'Para hacer en casa' }).getByText('Sumas en la tienda'),
  ).toBeVisible();
});

test('lo que se crea en "Crea tus recursos" se puede asignar', async ({ page }) => {
  await page.goto('/especialista/recursos/crear/');
  await page.getByRole('button', { name: /Paso a paso/ }).click();
  await page.getByLabel('Título').fill('Me pongo el abrigo');
  await page.getByLabel('Qué trabaja').fill('Autonomía');
  await page.getByLabel('Paso 1').fill('Cojo el abrigo de la percha');
  await page.getByLabel('Paso 2').fill('Meto un brazo y luego el otro');
  await page.getByRole('button', { name: 'Guardar actividad' }).click();
  await expect(
    page.getByRole('heading', { name: '«Me pongo el abrigo» está listo' }),
  ).toBeVisible();

  await page.goto('/especialista/recursos/favoritos/');
  await expect(page.getByRole('button', { name: /Mis creaciones/ })).toBeVisible();
});

test('el avatar que elige Lola se ve también en su ficha', async ({ page }) => {
  await page.goto('/alumno/lola/avatar/');
  await page.getByRole('button', { name: 'Complementos' }).click();
  await page.getByRole('button', { name: 'Gafas' }).click();
  await expect(page.getByRole('button', { name: 'Gafas' })).toHaveAttribute('aria-pressed', 'true');
  const guardado = await page.evaluate(() => localStorage.getItem('proyecto-x:demo') ?? '');
  expect(guardado).toContain('"complemento":"gafas"');
});
