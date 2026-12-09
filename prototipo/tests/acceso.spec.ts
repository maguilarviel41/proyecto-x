/** La forma de acceso que elige la especialista cambia la pantalla del alumno. */
import { expect, test } from '@playwright/test';

test('con pulsador, la pantalla del alumno hace barrido y se elige con la barra espaciadora', async ({
  page,
}) => {
  await page.goto('/especialista/alumnado/lola/#acceso');
  await page.getByText('Con pulsador (barrido)').click();

  await page.goto('/alumno/lola/');
  await expect(page.locator('body')).toHaveAttribute('data-acceso', 'pulsador');
  await expect(page.getByText(/Modo pulsador/)).toBeVisible();
  await expect(page.locator('[data-barrido-foco]')).toHaveCount(1, { timeout: 5000 });

  // Espera a que el barrido llegue a "Asignaturas" y pulsa.
  await expect(page.locator('[data-barrido-foco]')).toHaveText(/Asignaturas/, { timeout: 15000 });
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/\/alumno\/lola\/asignaturas\/$/);
});

test('la contraseña de dibujos deja entrar a Lola', async ({ page }) => {
  await page.goto('/alumno/');
  await page.getByRole('button', { name: 'Lola' }).click();
  await page.getByRole('button', { name: 'Gato' }).click();
  await page.getByRole('button', { name: 'Sol' }).click();
  await page.getByRole('button', { name: 'Flor' }).click();
  await expect(page.getByText('Casi. Vuelve a probar.')).toBeVisible();
  await expect(page.locator('.huecos li.lleno')).toHaveCount(0);

  await page.getByRole('button', { name: 'Sol' }).click();
  await page.getByRole('button', { name: 'Gato' }).click();
  await page.getByRole('button', { name: 'Flor' }).click();
  await expect(page).toHaveURL(/\/alumno\/lola\/$/);
  await expect(page.getByRole('heading', { name: '¡Hola, Lola!' })).toBeVisible();
});
