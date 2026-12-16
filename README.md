# ConnectArt · Prototipo funcional

> **Las ideas crecen en compañía.**
> Una plataforma para que artistas y profesionales creativos de cualquier disciplina encuentren con quién hacer realidad sus proyectos.

**Aviso importante:** este repositorio es un **prototipo conceptual** para presentarlo al equipo fundador de ConnectArt. **No es la aplicación oficial**: usa la identidad visual de sus canales públicos (logotipo, colores y tipografía) y **todos** los perfiles, proyectos, oportunidades, organizaciones y eventos son **ficticios** y van marcados como «Demo».

---

## 1. Investigación previa

| Fuente | Estado | Qué aporta |
|---|---|---|
| Ficha en la Feria de las Ideas (Universidad de Almería) | ✅ Leída | App para artistas de cualquier disciplina (actuación, pintura, canto, baile…) que les permite **publicar proyectos y contactar con profesionales** que les ayuden a llevarlos a cabo. Idea de sacar adelante el proyecto «guardado en el cajón» y de que nadie cree en aislamiento. Redes: Instagram y TikTok `@connectartofficial`. |
| Colegio de Economistas de Almería | ✅ Leída | Confirma la misma descripción: fomentar sinergias entre creadores. |
| Open Future Andalucía (El Cable II, 2024) | ✅ Leída | Solo figura en la lista de startups preseleccionadas del espacio de Almería; no la describe. |
| Instagram `@connectartoficial` | ❌ No accesible | Instagram bloquea el acceso automático. No se ha podido analizar el estilo de las publicaciones, el tono ni la web oficial. |
| Vídeo de YouTube | ❌ No accesible | El servicio de lectura alcanzó su límite. |
| Logotipo publicado en la ficha | ⚠️ No usado | Según tu descripción, es un monograma caligráfico oscuro con «CONNECTART» en mayúsculas sobre un fondo abstracto. **No se ha incrustado** por no constar autorización. |

**Información confirmada:** misión de conexión entre artistas y profesionales, publicación de proyectos, red de contactos, origen en Almería y apoyo de entidades locales.
**Propuestas creativas (no confirmadas):** paleta, tipografías, eslóganes, nombres de pantallas, arte generativo y toda la comunidad de ejemplo.
*Ojo:* existe otra app llamada «Conectarte» (directorio de artistas de Huelva). **No es la misma entidad**.

## 2. Dirección artística

- **Concepto:** galería contemporánea y revista editorial. Mucho aire, titulares grandes, composiciones variadas (tarjetas grandes y pequeñas, mosaicos, carruseles) y la obra como protagonista.
- **Paleta (tokens en `src/app/globals.css`):** rosa artístico `#F4B5F5`, turquesa eléctrico `#40EEF2`, lavanda `#D4B5F5`, amarillo pastel `#F5F5AF`, blanco lienzo `#FAFAFA` y negro tinta `#180D12`, con grises `#747178` y `#F2EFF4`. Coincide con el mármol de su web e Instagram; si su manual de marca da otros códigos, basta con cambiar los tokens. Se añade el lavanda intenso `#9D7CF0` de los rótulos de su Instagram.
- **Tipografía:** Poppins (la de su web) para títulos y texto, y Bebas Neue para rótulos tipo «Martes curioso», como en su Instagram. Incluidas en el proyecto (licencia OFL).
- **Imágenes:** en lugar de fotos de stock o imágenes de IA, cada obra, proyecto y avatar usa **arte generativo propio** (`src/components/Art.tsx`): ondas para sonido, marcos para imagen, arcos para escena, trazos para artes plásticas y renglones para la palabra. Cada semilla produce siempre la misma pieza.
- **Logotipo:** el de su perfil de Instagram (monograma caligráfico sobre círculo blanco con mármol). Solo se dispone de una versión de 150 px, ampliada a 512 px: para máxima nitidez, sustituye `public/brand/connectart-logo-512.png` por el original (SVG o PNG grande) y, si hace falta, cambia la ruta en `OFFICIAL_LOGO` (`src/components/Brand.tsx`). También se usa para los iconos de la app (`public/icons/`).
- Modo claro y oscuro, movimiento reducido, foco visible, objetivos táctiles de 44 px o más, navegación por teclado y etiquetas ARIA. El objetivo es WCAG 2.2 AA, pendiente de una auditoría profesional.

## 3. Qué funciona (recorridos comprobados)

Todos los botones visibles hacen algo real, validan los datos y guardan el estado en el navegador (IndexedDB).

1. **Registro y perfil:** registro con verificación de mayoría de edad y aceptación de condiciones, onboarding de 7 pasos y edición del perfil (foto, portada, disciplinas, habilidades, enlaces, disponibilidad y privacidad).
2. **Explorar artistas:** buscador y filtros por disciplina, especialidad, ciudad, distancia aproximada, experiencia, disponibilidad, modalidad, remuneración e intereses. Tres vistas: tarjetas, lista y mapa (zonas aproximadas).
3. **Publicar un proyecto:** todos los campos del documento (portada subida o generativa, roles con plazas y habilidades, referencias, documentos y visibilidad).
4. **Solicitar colaboración:** elegir rol y escribir una presentación. La solicitud se puede retirar.
5. **Aceptar o rechazar solicitudes:** la persona aceptada entra al equipo y al chat, el rol se cierra al completar sus plazas y se registra la actividad.
6. **Mensajes:** chats individuales y de proyecto, imágenes adjuntas, enlaces, no leídos, búsqueda y política de quién puede escribirte. En el modo demo, las respuestas automáticas están marcadas.
7. **Portfolio:** imagen, vídeo, audio (con una vista previa sonora generada), texto, documento y enlace. Se puede añadir y eliminar.
8. **Guardar** proyectos, perfiles, oportunidades y eventos.
9. **Gestionar el equipo** en el espacio de trabajo: resumen, estado, progreso, chat, tareas con responsable y fecha, miembros (cambiar rol o quitar) y publicación del resultado final.
10. **Bloquear y denunciar** perfiles, proyectos, obras y conversaciones. Las denuncias llegan al panel de moderación.

Además incluye:
- **Matching explicable:** 35 % disciplinas complementarias, 25 % intereses, 15 % disponibilidad, 15 % ubicación y modalidad, y 10 % preferencias. Los pesos se pueden ajustar en el panel de administración y cada sugerencia explica su motivo.
- Mapa creativo por capas.
- Oportunidades: inscripción, recordatorio y retirada. Solo los organizadores verificados pueden publicarlas.
- Eventos y notificaciones configurables.
- Exportación de datos personales y eliminación de la cuenta.
- Sección «Desde @connectartoficial» en Inicio, inspirada en sus series de Instagram (enlaza a su perfil; no copia sus publicaciones).
- Panel de administración: métricas calculadas sobre los datos demo, moderación, suspensiones, destacados, disciplinas, pesos del matching y registro de auditoría.

**Cuenta de demostración:** pulsa «Probar la demo sin registrarme» (perfil de Alba Marín, ficticio). No hay credenciales. Para ver el panel de administración: *Ajustes → Activar panel de administración (solo demo)*.

## 4. Arquitectura

```
src/
  app/                  Rutas (Next.js App Router, exportación estática)
    (app)/              Pantallas protegidas: inicio, explorar, crear, proyecto, espacio,
                        perfil, mensajes, mapa, notificaciones, guardados, ajustes, admin
    bienvenida, registro, entrar, onboarding
  components/           Shell (navegación inferior / barra lateral), Art, tarjetas, hojas, chat, mapa…
  lib/
    types.ts            Modelo de datos (espejo del esquema SQL)
    store.ts            Estado + acciones con las mismas reglas que imponen las políticas RLS
    match.ts            Algoritmo de matching explicable (puro y probado)
    seed.ts             Comunidad ficticia: 18 perfiles, 12 proyectos, 30 obras, 8 oportunidades, 6 eventos
    i18n/               Estructura de idiomas (es por defecto, en parcial)
supabase/
  migrations/           Esquema (27 tablas, claves, índices, restricciones) y políticas RLS
  seed.sql              Disciplinas y un evento de demo
tests/                  Pruebas del matching y de los datos
```

**Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Motion, Lucide, Zustand (persistencia en IndexedDB) y Leaflet con OpenStreetMap. Está preparado para Supabase (Auth, PostgreSQL, Storage y Realtime) en la fase 3.

## 5. Instalación y uso

```bash
npm install
npm run dev          # http://localhost:3000
npm run lint && npm run typecheck && npm test
npm run build        # genera la web estática en out/
```

### Publicarlo

- **GitHub Pages:**
  1. Compila con `NEXT_PUBLIC_BASE_PATH=/NombreDelRepo npm run build`.
  2. Sube el contenido de `out/` a la rama de Pages.
  3. Añade un archivo vacío `.nojekyll`, porque las carpetas `_next` lo necesitan.
- **Netlify o Vercel:** comando `npm run build` y carpeta de publicación `out`.
- En el móvil, abre la URL en Chrome y pulsa **⋮ → Instalar aplicación**. Es una PWA. Las pantallas visitadas se guardan en caché para abrirlas sin conexión; el mapa necesita conexión.

> Antes de publicar con el nombre ConnectArt, **pide autorización al equipo**. El documento original también lo exige.

## 6. Limitaciones (honestas)

- **No hay backend conectado.** Todos los datos viven en el navegador. Registro, inicio de sesión y recuperación de contraseña están **simulados** y la contraseña no se guarda. No hay verificación de correo, rate limiting real ni sesiones de servidor.
- Las migraciones SQL **se han validado sintácticamente** (parser de PostgreSQL), pero **no se han ejecutado** contra una base de datos Supabase real.
- Las «respuestas» de otros usuarios en la demo son automáticas y van marcadas. Los audios y vídeos de demo son representaciones generadas.
- Los documentos adjuntos solo guardan el nombre.
- Calendario, archivos y moodboard del espacio de trabajo aparecen como **próxima fase**.
- Usuarios activos y retención no se calculan sin backend, y no se muestran cifras inventadas.
- La traducción al inglés solo cubre las claves básicas.
- La auditoría de accesibilidad WCAG y la revisión legal (RGPD, condiciones, protección de menores) están **pendientes**. Este prototipo no declara cumplimiento.

## 7. Hoja de ruta

1. **Validación con ConnectArt:** recursos de marca oficiales, autorización, copy definitivo y entrevistas con artistas.
2. **Fase 3, backend:** Supabase Auth con verificación de correo, migraciones, Storage con límites por bucket, Realtime para chat y notificaciones, y edge functions para el rate limiting y el redondeo de ubicación.
3. **Fase 4:** calendario y archivos del equipo, moodboard, notificaciones push, recordatorios, mapa con espacios reales verificados y matching con historial de colaboraciones.
4. **Fase 5:** pruebas end-to-end en CI, auditoría de accesibilidad, revisión de seguridad y rendimiento.
5. **Modelo de negocio (sin cobros en el MVP):** ConnectArt Pro, portfolios ampliados, herramientas para empresas y promoción identificada de oportunidades. Las funciones esenciales de colaboración siempre serán gratuitas.
6. **Modalidad segura para menores** cuando se valide un sistema de protección específico.
7. **App nativa** con React Native y Expo sobre el mismo backend.

## 8. Decisiones tomadas

- **Exportación estática de Next.js:** se puede alojar gratis igual que una PWA. Las fichas usan `?id=` en vez de rutas dinámicas para funcionar sin servidor.
- **Arte generativo en lugar de fotografías:** evita imágenes genéricas y problemas de derechos, y da identidad propia.
- **Números de seguidores fuera de la interfaz:** la métrica principal del panel son las **colaboraciones creativas**, no las visitas.
- **Datos personales:** la ubicación siempre es aproximada (±1 km) y voluntaria. Ningún atributo sensible interviene en el matching porque el modelo ni siquiera los guarda.

## Licencias de terceros

Lucide (ISC), Poppins y Bebas Neue (SIL OFL 1.1), Leaflet (BSD-2) y mapas © colaboradores de OpenStreetMap.
