// Guion del vídeo promocional de ConnectArt: dirige el escenario y la app real, y lo graba.
const { chromium } = require('playwright');
const startRecording = require('./grabadora');
const OUT = process.argv[2];
const BASE = 'http://localhost:8899';

(async () => {
  const browser = await chromium.launch({ args: ['--force-device-scale-factor=1'] });
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, locale: 'es-ES', serviceWorkers: 'block' });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('ERROR escenario:', e.message));
  await p.goto(BASE + '/estudio/');
  await p.evaluate(() => document.fonts.ready);
  const S = (fn, ...a) => p.evaluate(([f, args]) => window.S[f](...args), [fn, a]);
  const wait = (ms) => p.waitForTimeout(ms);
  const app = p.frameLocator('#app');
  const web = p.frameLocator('#web');
  const frameOf = async (sel) => (await p.$(sel)).contentFrame();

  let rec;
  const mark = (n) => rec && rec.mark(n);
  globalThis.__p = p;
  async function tap(loc, { pause = 220, cursor = false } = {}) {
    await loc.scrollIntoViewIfNeeded();
    const b = await loc.boundingBox();
    const x = b.x + b.width / 2, y = b.y + b.height / 2;
    if (cursor) { await S('cursorTo', x - 4, y - 4); await wait(1000); }
    await S('tapAt', x, y); mark('tap'); await wait(pause);
    await loc.click({ force: true });
  }
  async function scroll(sel, to, ms) {
    const f = await frameOf(sel);
    await f.evaluate(([to, ms]) => new Promise((res) => {
      const from = window.scrollY, t0 = performance.now();
      const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const step = (now) => { const k = Math.min(1, (now - t0) / ms); window.scrollTo(0, from + (to - from) * ease(k)); k < 1 ? requestAnimationFrame(step) : res(); };
      requestAnimationFrame(step);
    }), [to, ms]);
  }
  const type = (loc, text, delay = 55) => loc.pressSequentially(text, { delay });

  // Precargar las teselas del mapa en la caché del navegador
  await p.evaluate((u) => { document.getElementById('web').src = u; }, BASE + '/connectart/bienvenida/');
  await web.getByText('Probar la demo sin registrarme').evaluate((el) => el.click());
  await web.locator('h1').filter({ hasText: 'Hola' }).waitFor();
  await p.evaluate((u) => { document.getElementById('app').src = u; }, BASE + '/connectart/mapa/');
  await p.waitForTimeout(5000);
  await app.getByRole('button', { name: 'Zoom in' }).evaluate((el) => el.click());
  await p.waitForTimeout(4000);
  await p.evaluate(() => { document.getElementById('web').src = 'about:blank'; document.getElementById('app').src = 'about:blank'; });
  await p.waitForTimeout(500);

  // Estado limpio: sin sesión, para ver la entrada completa con el logo
  await p.evaluate(async () => { localStorage.clear(); await new Promise((r) => { const q = indexedDB.deleteDatabase('connectart'); q.onsuccess = q.onerror = q.onblocked = () => r(); }); });

  rec = await startRecording(p, OUT);
  await wait(400);

  // ── 1. Portada 
  console.log('Escena 1. Portada');
  await S('veil', false);
  await wait(300);
  await S('titleCard', 'Nosotros somos tú · Para todos los rincones del arte', 'Las ideas crecen en compañía');
  await wait(3800);
  await S('titleOut');
  await wait(700);

  // ── 2. El enlace 
  console.log('Escena 2. El enlace');
  await S('show', 'brand'); await S('show', 'url');
  await S('show', 'chat');
  await S('phoneIn', 1160);
  await S('caption', '01 · Todo empieza con un enlace', 'Te pasan|un enlace', 'Sin descargas ni registros: se abre en cualquier móvil.');
  await wait(900); await S('bubble', 'm1');
  await wait(900); await S('bubble', 'm2');
  await wait(900); await S('bubble', 'm3');
  await wait(1400);
  const lb = await p.locator('#link').boundingBox();
  await S('tapAt', lb.x + lb.width / 2, lb.y + lb.height / 2); mark('tap');
  await wait(350);
  await S('show', 'chat', false);
  await wait(450);
  await p.evaluate(() => { document.getElementById('phone').style.transform = 'scale(1.16)'; });
  mark('splash-start');
  await p.evaluate((u) => { document.getElementById('app').src = u; }, BASE + '/connectart/');
  await S('caption', '02 · Bienvenida', 'Dale vida|a tu idea', 'Nosotros somos tú · Para todos los rincones del arte.');
  await p.waitForFunction(() => { try { return document.getElementById('app').contentWindow.location.pathname.includes('bienvenida'); } catch { return false; } }, null, { timeout: 15000 });
  mark('splash-end');
  await wait(700);
  await p.evaluate(() => { document.getElementById('phone').style.transform = 'none'; });
  await wait(1900);

  // ── 3. Entrar 
  console.log('Escena 3. Entrar');
  await scroll('#app', 400, 1400);
  await wait(500);
  await tap(app.getByText('Probar la demo sin registrarme'));
  await app.locator('h1').filter({ hasText: 'Hola' }).waitFor();
  await S('caption', '03 · Tu espacio', 'Todo lo que|te importa', 'Solicitudes, proyectos destacados y artistas cerca de ti.');
  await wait(1200);
  await scroll('#app', 1600, 3400); await wait(700);

  // ── 4. Explorar 
  console.log('Escena 4. Explorar');
  await tap(app.locator('nav').getByText('Explorar'));
  await S('caption', '04 · Explorar', 'Encuentra|tu equipo', 'Talentos complementarios y un matching que te explica por qué encajáis.');
  await wait(1200);
  await scroll('#app', 1400, 3000); await wait(400);
  await scroll('#app', 0, 1200); await wait(300);
  await tap(app.locator('main').getByText('Proyectos', { exact: true }).first());
  await wait(1000);
  await scroll('#app', 700, 2000); await wait(400);

  // ── 5. Proyecto y solicitud 
  console.log('Escena 5. Proyecto y solicitud');
  const card = app.getByText('Corto «Sal y viento» en el Cabo de Gata').first();
  await tap(card);
  await app.getByRole('button', { name: 'Quiero colaborar' }).waitFor();
  await S('caption', '05 · Colabora', 'Súmate a|proyectos', 'Elige tu rol, preséntate y envía tu solicitud en un minuto.');
  await scroll('#app', 0, 10); await wait(1100);
  await scroll('#app', 1100, 2600); await wait(300);
  await scroll('#app', 0, 1200); await wait(300);
  await tap(app.getByRole('button', { name: 'Quiero colaborar' }));
  await wait(900);
  await tap(app.getByRole('dialog').getByText('Música original').first());
  await wait(500);
  await tap(app.locator('#m'), { pause: 150 });
  await type(app.locator('#m'), 'Hola, Marco. Hago música para cine y me encantaría poner sonido al Cabo de Gata 🌊', 40);
  await wait(600);
  await tap(app.getByRole('button', { name: 'Enviar solicitud' }));
  await wait(2200);

  // ── 6. Mapa 
  console.log('Escena 6. Mapa');
  await S('caption', '06 · Mapa creativo', 'Descubre quién|crea cerca', 'Artistas, proyectos, eventos y espacios. Siempre con ubicación aproximada.');
  await (await frameOf('#app')).goto(BASE + '/connectart/mapa/');
  await wait(2300);
  await tap(app.getByRole('button', { name: 'Zoom in' }));
  await wait(2000);

  // ── 7. Mensajes 
  console.log('Escena 7. Mensajes');
  await tap(app.locator('nav').getByText('Mensajes'));
  await S('caption', '07 · En equipo', 'Crea|en compañía', 'Chats individuales y de proyecto, tareas y un espacio de trabajo compartido.');
  await wait(1200);
  await tap(app.getByText('Dani Ortega').first());
  await app.getByPlaceholder('Escribe un mensaje').waitFor();
  await wait(900);
  await tap(app.getByPlaceholder('Escribe un mensaje'), { pause: 150 });
  await type(app.getByPlaceholder('Escribe un mensaje'), '¡Suena genial! ¿Grabamos el jueves? 🎧', 45);
  await wait(500);
  await tap(app.getByRole('button', { name: 'Enviar' }));
  await wait(2000);

  // ── 8. Crear proyecto 
  console.log('Escena 8. Crear proyecto');
  await (await frameOf('#app')).goto(BASE + '/connectart/crear/');
  await S('caption', '08 · Publica', 'Saca tu idea|del cajón', 'Cuenta tu proyecto y di qué perfiles necesitas.');
  await wait(1200);
  await tap(app.getByText('Un proyecto').first());
  await app.locator('#title').waitFor(); await wait(500);
  await tap(app.locator('#title'), { pause: 150 });
  await type(app.locator('#title'), 'Documental «Voces del Levante»', 45);
  await tap(app.locator('#tag'), { pause: 150 });
  await type(app.locator('#tag'), 'Artistas de Almería contados por ellos mismos', 35);
  await wait(500);
  await scroll('#app', 1300, 2600); await wait(600);

  // ── 9. Perfil 
  console.log('Escena 9. Perfil');
  await (await frameOf('#app')).goto(BASE + '/connectart/perfil/');
  await S('caption', '09 · Tu perfil', 'Tu talento,|tu escaparate', 'Un portfolio con imagen, vídeo, audio y texto.');
  await wait(1500);
  await scroll('#app', 1300, 3000); await wait(800);

  // ── 10. Web en el ordenador 
  console.log('Escena 10. Web en el ordenador');
  await S('phoneOut');
  await p.evaluate((u) => { document.getElementById('web').src = u; }, BASE + '/connectart/inicio/');
  await S('caption', '10 · En la web', 'También en|el ordenador', 'La misma experiencia, en pantalla grande.', true);
  await wait(900);
  await S('browserIn');
  await web.locator('h1').filter({ hasText: 'Hola' }).waitFor();
  await wait(1400);
  await scroll('#web', 900, 2600); await wait(500);
  await tap(web.getByRole('link', { name: 'Explorar' }).first(), { cursor: true });
  await wait(1300);
  await scroll('#web', 1000, 2400); await wait(400);
  await (await frameOf('#web')).goto(BASE + '/connectart/proyecto/?id=pr-festival');
  await wait(1600);
  await scroll('#web', 700, 2200); await wait(600);
  await S('cursorTo', 1500, 1000, false);

  // ── 11. Instalar como app 
  console.log('Escena 11. Instalar como app');
  await S('browserOut');
  await S('caption', '11 · Instálala', 'Llévala|como app', 'Añádela a tu pantalla de inicio en un toque. Sin tiendas, sin esperas.');
  await p.evaluate(() => { document.getElementById('app').src = 'about:blank'; });
  await S('show', 'home');
  await wait(700);
  await S('phoneIn', 1160);
  await wait(2000);
  const ib = await p.locator('#icon img').boundingBox();
  await S('tapAt', ib.x + ib.width / 2, ib.y + ib.height / 2); mark('tap');
  await wait(300);
  await S('show', 'home', false);
  await wait(450);
  await p.evaluate(() => { document.getElementById('phone').style.transform = 'scale(1.16)'; });
  mark('splash2-start');
  await p.evaluate((u) => { document.getElementById('app').src = u; }, BASE + '/connectart/');
  await p.waitForFunction(() => { try { return document.getElementById('app').contentWindow.location.pathname.includes('inicio'); } catch { return false; } }, null, { timeout: 15000 });
  mark('splash2-end');
  await wait(700);
  await p.evaluate(() => { document.getElementById('phone').style.transform = 'none'; });
  await wait(1500);

  // ── 12. Cierre 
  console.log('Escena 12. Cierre');
  await S('hideCaption');
  await S('phoneOut');
  await S('show', 'brand', false); await S('show', 'url', false);
  await wait(900);
  await S('titleCard', 'Para todos los rincones del arte', 'seguracaraj-afk.github.io/connectart');
  await wait(4500);
  await S('veil', true);
  await wait(1200);

  const r = await rec.stop();
  console.log('Grabado:', r.frames, 'imágenes,', r.dur.toFixed(1), 's, fps≈', (r.frames / r.dur).toFixed(1));
  await browser.close();
})().catch(async (e) => { console.error('FALLO:', e.message.split('\n')[0]); if (globalThis.__p) await globalThis.__p.screenshot({ path: 'fallo.png' }).catch(() => {}); try { const pg = (await require('playwright')).chromium; } catch {} process.exit(1); });
