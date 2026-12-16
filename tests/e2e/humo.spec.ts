import { test, expect, type Page } from '@playwright/test';

// Prueba de humo: recorre las pantallas principales y falla si alguna da un error de JavaScript.
// Los mapas de OpenStreetMap pueden no cargar sin conexión: esos errores de red se ignoran.

function vigilarErrores(page: Page) {
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(`Error de página: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const t = m.text();
    if (t.includes('Failed to load resource') || t.includes('openstreetmap')) return;
    errores.push(`Consola: ${t}`);
  });
  return errores;
}

test('la bienvenida carga y permite entrar con la cuenta de demostración', async ({ page }) => {
  const errores = vigilarErrores(page);
  await page.goto('./');
  await expect(page).toHaveURL(/bienvenida/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Dale vida');
  await page.goto('entrar/');
  await page.getByRole('button', { name: 'Entrar con la cuenta de demostración' }).click();
  await expect(page).toHaveURL(/inicio/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Hola, Alba');
  expect(errores).toEqual([]);
});

const PANTALLAS: [string, RegExp][] = [
  ['inicio/', /Hola, Alba/],
  ['explorar/', /Explorar/],
  ['mapa/', /Mapa creativo/],
  ['mensajes/', /Mensajes/],
  ['notificaciones/', /Notificaciones/],
  ['perfil/', /Alba Marín/],
  ['crear/', /Qué quieres crear/],
  ['crear/proyecto/', /Publica tu proyecto/],
  ['crear/obra/', /.+/],
  ['crear/oportunidad/', /.+/],
  ['guardados/', /Guardados/],
  ['ajustes/', /Ajustes/],
  ['perfil/editar/', /.+/],
];

test('todas las pantallas principales se abren sin errores', async ({ page }) => {
  const errores = vigilarErrores(page);
  await page.goto('entrar/');
  await page.getByRole('button', { name: 'Entrar con la cuenta de demostración' }).click();
  await expect(page).toHaveURL(/inicio/);
  for (const [ruta, texto] of PANTALLAS) {
    await page.goto(ruta);
    await expect(page.locator('body'), `Pantalla ${ruta}`).toContainText(texto);
  }
  expect(errores).toEqual([]);
});

test('registro de una cuenta nueva y validaciones', async ({ page }) => {
  const errores = vigilarErrores(page);
  await page.goto('registro/');
  await page.locator('#name').fill('Lucía Prueba');
  await page.locator('#email').fill('lucia@example.com');
  await page.locator('#pw').fill('corta');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(page.locator('p[role=alert]')).toContainText('8 caracteres');
  await page.locator('#pw').fill('12345678');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(page.locator('p[role=alert]')).toContainText('18');
  await page.locator('input[type=checkbox]').nth(0).check();
  await page.locator('input[type=checkbox]').nth(1).check();
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(page).toHaveURL(/onboarding/);
  expect(errores).toEqual([]);
});

test('en el móvil se puede enviar una solicitud de colaboración (la barra inferior no tapa el botón)', async ({ page }) => {
  const errores = vigilarErrores(page);
  await page.goto('entrar/');
  await page.getByRole('button', { name: 'Entrar con la cuenta de demostración' }).click();
  await expect(page).toHaveURL(/inicio/);
  await page.goto('proyecto/?id=pr-corto');
  await page.getByRole('button', { name: 'Quiero colaborar' }).click();
  await page.locator('#m').fill('Hola, me encantaría participar en el proyecto.');
  // Con la ventana abierta, la barra de navegación inferior (si se ve) debe quedar por debajo, nunca encima
  const nav = page.getByRole('navigation', { name: 'Navegación principal' });
  if (await nav.isVisible()) {
    const r = (await nav.boundingBox())!;
    const encima = await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('nav'), [r.x + r.width / 2, r.y + r.height / 2]);
    expect(encima, 'la barra inferior tapa la ventana').toBe(false);
  }
  await page.getByRole('button', { name: 'Enviar solicitud' }).click();
  await expect(page.getByText('Solicitud enviada')).toBeVisible();
  expect(errores).toEqual([]);
});

test('en el perfil, los botones quedan separados de la portada', async ({ page }) => {
  const errores = vigilarErrores(page);
  await page.goto('entrar/');
  await page.getByRole('button', { name: 'Entrar con la cuenta de demostración' }).click();
  await expect(page).toHaveURL(/inicio/);
  for (const [ruta, boton] of [['perfil/', 'Editar perfil'], ['perfil/?id=p-dani', 'Mensaje']]) {
    await page.goto(ruta);
    const portada = page.locator('main section > div').first();
    const control = page.locator('main section').getByText(boton, { exact: true });
    await expect(control).toBeVisible();
    // Se mide hasta que termina la animación de entrada de la pantalla
    await expect.poll(async () => (await control.boundingBox())!.y - ((await portada.boundingBox())!.y + (await portada.boundingBox())!.height)).toBeGreaterThanOrEqual(16);
  }
  expect(errores).toEqual([]);
});
