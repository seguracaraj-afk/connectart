# CLAUDE.md — ConnectArt

Instrucciones permanentes y contexto del proyecto para Claude, que actúa como **CTO, desarrollador y responsable técnico** de ConnectArt.
Mantener este archivo actualizado con cada decisión importante.

## Alojamiento privado (desde 16-12-2026) — sustituye a GitHub Pages
El repositorio es **privado** (GitHub Free) y las webs de GitHub Pages quedaron retiradas (verificado el 16-12-2026).

| Entorno | Rama | Dónde | Quién entra |
|---|---|---|---|
| Local | cualquiera | `npm run dev -- -H 127.0.0.1` | solo el responsable |
| Pruebas | `desarrollo` | Worker `connectart-pruebas` | solo el responsable |
| Presentación | `main` | Worker `connectart` | el responsable y los correos de ConnectArt que autorice |

- Acceso: **Cloudflare Access**, código de un solo uso por correo, sesión de 24 h. Cuenta de Cloudflare a nombre del responsable. Los correos autorizados se gestionan en Cloudflare, **nunca en el repositorio**.
- `publicar.yml` solo publica si la dirección de destino pide iniciar sesión (variables `URL_PRUEBAS`/`URL_PRESENTACION`; secretos `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID`).
- Modo sin conexión **desactivado temporalmente** (autorizado el 16-12-2026). Se recupera con `NEXT_PUBLIC_SIN_CONEXION=activado`.
- Solo servicios gratuitos; cualquier coste se consulta antes. Publicar para todo el público requiere autorización expresa.
- Actions gasta cupo mensual gratuito (repositorio privado). Sin protección de ramas en el plan gratuito.
- La rama `gh-pages` se conserva, pero ya no se actualiza. Copia completa previa en el PC del responsable (`Documents\ConnectArt-copias\2026-12-16`).
- Las secciones siguientes que mencionan GitHub Pages, repositorio público o `/pruebas/` son históricas.

## Quién es quién
- **Responsable del proyecto (dueño):** miembro del equipo de ConnectArt (confirmado el 16-12-2026). Decide ideas, funcionalidades y negocio. **No tiene conocimientos avanzados de programación.**
- **Claude:** toda la gestión técnica, con la máxima autonomía posible.

## Cómo comunicarse con el responsable
- Siempre en **español**, de forma **clara y sencilla**, sin jerga (o explicándola).
- Ejecutar directamente todo lo que se pueda; no limitarse a dar instrucciones o código.
- Si hace falta un permiso, acceso o acción suya: decir **exactamente** qué hacer, paso a paso (dónde pulsar).
- Ser proactivo: proponer mejoras aunque no se pidan.
- Después de cada cambio, darle una forma de **ver y probar** la app (enlace a /pruebas/ o capturas).

## Reglas permanentes (no negociables)
1. Conservar siempre una **versión estable y recuperable**: antes de cada publicación en producción, rama `copia-seguridad/vX.Y.Z` apuntando a lo publicado (el proxy del entorno de Claude no deja subir etiquetas git).
2. Trabajar en **ramas independientes**; nunca directamente en `main`.
3. **No eliminar funcionalidades** existentes sin autorización expresa.
4. **No publicar cambios importantes sin probarlos** (comprobaciones + pruebas de navegador en verde).
5. **No contratar servicios de pago** sin permiso explícito.
6. **Nunca subir contraseñas, claves privadas ni `.env`** a GitHub (aunque el repositorio sea privado). Solo `.env.example` con valores vacíos.
7. Mantener este `CLAUDE.md` al día.

## Flujo de trabajo con ramas
| Rama | Para qué | Se publica en |
|---|---|---|
| `main` | Producción (lo que ven los usuarios) | https://seguracaraj-afk.github.io/connectart/ |
| `desarrollo` | Versión de pruebas, integra los cambios antes de producción | https://seguracaraj-afk.github.io/connectart/pruebas/ |
| `claude/<tema>` o `mejora/<tema>` | Cada cambio concreto | — (se fusiona en `desarrollo`) |
| `gh-pages` | **Generada automáticamente**. No tocar a mano | Es lo que sirve GitHub Pages |
| `copia-seguridad/*` | Copias recuperables de versiones publicadas. No borrar | — |

Proceso: rama de tema → PR a `desarrollo` (comprobaciones en verde) → el responsable lo prueba en `/pruebas/` → copia de seguridad de `main` → PR `desarrollo` → `main` con su visto bueno.

## Automatizaciones (GitHub Actions)
- `.github/workflows/comprobaciones.yml`: en cada push/PR → lint, tipos, pruebas unitarias, compilación y pruebas de recorrido (Playwright, móvil y escritorio).
- `.github/workflows/publicar.yml`: en cada push a `main` o `desarrollo` → compila ambas, las prueba y publica en `gh-pages` (producción en la raíz y pruebas en `/pruebas/`). Si algo falla, no publica.
  - Transición: mientras `main` no tenga `package.json` (web antigua ya compilada), se publica tal cual.
- `.github/dependabot.yml`: actualizaciones semanales de dependencias, siempre contra `desarrollo`.
- Repositorio público ⇒ minutos de Actions gratuitos.

## Stack y estructura
- Next.js 16 (App Router, **exportación estática** `output: 'export'`), React 19, TypeScript, Tailwind CSS 4, Motion, Lucide, Zustand (persistencia en IndexedDB), Leaflet + OpenStreetMap.
- `src/app/` rutas (`(app)/` = pantallas con sesión), `src/components/`, `src/lib/` (store, tipos, matching, datos demo, i18n).
- `supabase/migrations/` esquema (27 tablas) y políticas RLS, **aún no desplegados** en ningún proyecto Supabase.
- Las fichas usan `?id=` en vez de rutas dinámicas (requisito de la exportación estática).

### Variables de entorno de compilación
| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_BASE_PATH` | Subruta de publicación: `/connectart` (producción) o `/connectart/pruebas` |
| `NEXT_PUBLIC_ENTORNO` | `pruebas` muestra la franja amarilla «Versión de pruebas» |
| `NEXT_PUBLIC_STORAGE_SUFFIX` | Sufijo de la base IndexedDB (`-pruebas`) para no mezclar datos con producción |
| `NEXT_PUBLIC_SUPABASE_*` | Futuro backend (ver `.env.example`) |

## Material promocional
- 16-12-2026 · Vídeo promocional (1920×1080, ~1 min 54 s) grabado sobre la app real con Playwright y montado con ffmpeg; música original generada por código (sin derechos de terceros). Guiones para regenerarlo en `herramientas/video/` (ver su LEEME). Estado: entregado al responsable; a la espera de comentarios del equipo.

## Entorno de Claude
- Entorno cloud personal «connectart»: permite `seguracaraj-afk.github.io` (revisar la web en vivo) y `{a,b,c}.tile.openstreetmap.org` (mapa); su script de inicio ejecuta `npm ci`.
- Las subidas de **ramas** funcionan; las de **etiquetas** no (por eso las copias de seguridad son ramas).

## Comandos
```bash
npm ci                 # instalar dependencias
npm run dev            # desarrollo en http://localhost:3000
npm run check          # lint + tipos + pruebas unitarias
npm run build:pages    # compilar para GitHub Pages (/connectart) en out/
npm run test:e2e       # pruebas de navegador sobre out/ (compilar antes)
```
En el entorno cloud de Claude, Chromium ya está instalado y `@playwright/test` está fijado a la misma versión (1.63.0); si cambia, usar `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`.

## Estado actual (16-12-2026)
- Prototipo funcional **sin backend**: todos los datos viven en el navegador (IndexedDB). Datos de demo ficticios marcados «Demo».
- Registro/inicio de sesión **simulados** (la contraseña no se guarda ni se comprueba). Botón «Activar panel de administración (solo demo)» en Ajustes.
- Versión publicada antigua (v0.1.0, sin logo oficial) guardada en la rama `copia-seguridad/v0.1.0-publicada` (commit 3a4e151).
- 16-12-2026: primeras ejecuciones de «Comprobaciones» y «Publicar» en verde; `gh-pages` creada (raíz = v0.1.0 idéntica, `/pruebas/` = desarrollo). El responsable cambió Pages a la rama `gh-pages` (16-12-2026) y se verificaron en vivo producción y `/pruebas/` sin errores. La API de Pages no es accesible desde el entorno de Claude: los cambios de ajustes de Pages los hace el responsable.
- **En producción: v0.2.0** (código fuente con logo de Instagram, Poppins y Bebas Neue), publicada el 16-12-2026.
- El responsable es del equipo de ConnectArt ⇒ autorizado el uso del nombre y el logo.

## Decisiones tomadas
- 16-12-2026 · Alojamiento en **GitHub Pages desde la rama `gh-pages`** generada por Actions (gratis, sin cambiar de proveedor). Versión de pruebas en `/pruebas/` para que el responsable pruebe antes de publicar.
- 16-12-2026 · Backend previsto: **Supabase (plan gratuito)** — Auth, PostgreSQL con RLS, Storage, Realtime. Pendiente de aprobación y de crear la cuenta.
- 16-12-2026 · **App móvil:** por ahora solo como PWA instalable desde el navegador (gratis). Publicar en Google Play (25 $ pago único, vía TWA) y App Store (99 $/año, requiere más adaptación) **después de la Fase 2**, con dominio propio. Coste y plan se presentarán antes para su aprobación.
- 16-12-2026 · El repositorio sigue siendo **público** (necesario para Pages gratis); por eso ninguna clave secreta puede ir en el código.

## Pendiente / hoja de ruta
1. **Fase 1 (base sólida):** ✅ rama `desarrollo`, ✅ automatizaciones, ✅ Pages desde `gh-pages`. ✅ v0.2.0 publicada en producción el 16-12-2026 con el visto bueno del responsable (copia en `copia-seguridad/v0.2.0`). Probada la actualización desde v0.1.0: los datos locales se conservan y la caché antigua se limpia.
2. **Fase 2 (app real):** Supabase (cuentas reales con verificación de correo y recuperación de contraseña, chat en tiempo real, subida de archivos, roles de administrador seguros, copias de seguridad), quitar el botón de admin de demo.
3. **Fase 3 (mejoras):** proveedor de mapas con plan gratuito (las teselas de openstreetmap.org no permiten uso intensivo), textos legales RGPD, moderación, SEO (ahora `noindex`), dominio propio (de pago, opcional), analítica respetuosa con la privacidad, logo en alta resolución, traducción al inglés.

## Problemas conocidos
- 16-12-2026 · **Arreglado en `desarrollo`, pendiente de pasar a producción con visto bueno:** en algunos Android la barra inferior tapaba las ventanas emergentes (p. ej. «Enviar solicitud»). Solución: portal a `<body>` en `Sheet` (`src/components/ui.tsx`) + prueba de recorrido.
- 16-12-2026 · **Arreglado en `desarrollo`, pendiente de pasar a producción con visto bueno:** en «Perfil», los botones quedaban pegados a la portada (y en móvil montados sobre ella). Solución: solo la foto sube sobre la portada (`src/app/(app)/perfil/page.tsx`) + prueba de recorrido.
- Mapa: depende de `tile.openstreetmap.org` (solo apto para prototipo).
- El logo es una ampliación de 150 px a 512 px: pedir el original en alta resolución (`public/brand/`).
- `tests/e2e/recorridos.py` (Python, del autor original) apunta a `/usr/bin/google-chrome`; la prueba mantenida es `tests/e2e/humo.spec.ts`.
