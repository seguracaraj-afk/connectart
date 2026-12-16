# Recorridos end-to-end (Playwright para Python). Sirve out/ en el puerto 8790 antes de ejecutarlo:
#   cd out && python3 -m http.server 8790
# Ajusta executable_path a tu Chrome o quítalo para usar el de Playwright.
import asyncio
from playwright.async_api import async_playwright
U='http://localhost:8790'; S='./capturas/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':412,'height':915}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='es-ES')
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append('PAGEERROR '+str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' and 'tile.openstreetmap' not in m.text and 'Failed to load resource' not in m.text else None)
        # 1. Registro + onboarding
        await pg.goto(U+'/'); await pg.wait_for_url('**/bienvenida/', timeout=8000); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=S+'01-bienvenida.png', full_page=True)
        await pg.click('text=Crear mi cuenta'); await pg.wait_for_selector('#name')
        await pg.fill('#name','Lucía Prueba'); await pg.fill('#email','lucia@example.com'); await pg.fill('#pw','12345678')
        await pg.click('button:has-text("Crear cuenta")'); await pg.wait_for_timeout(300)
        print('error 18+ :', await pg.text_content('[role=alert]'))
        await pg.check('input[type=checkbox] >> nth=0'); await pg.check('input[type=checkbox] >> nth=1')
        await pg.click('button:has-text("Crear cuenta")'); await pg.wait_for_url('**/onboarding/')
        await pg.click('text=Continuar'); await pg.wait_for_timeout(400)
        await pg.click('text=Continuar'); await pg.wait_for_timeout(300); print('validación onboarding:', await pg.text_content('[role=alert]'))
        await pg.click('button:has-text("Fotografía")'); await pg.click('button:has-text("Cine")')
        await pg.screenshot(path=S+'02-onboarding.png')
        await pg.click('text=Continuar'); await pg.wait_for_timeout(400); await pg.click('button:has-text("Granada")')
        await pg.click('text=Continuar'); await pg.wait_for_timeout(400); await pg.click('text=Continuar'); await pg.wait_for_timeout(400)
        await pg.click('button:has-text("Videoclips")'); await pg.click('text=Continuar'); await pg.wait_for_timeout(400)
        await pg.click('text=Continuar'); await pg.wait_for_timeout(400); await pg.click('text=Empezar')
        await pg.wait_for_url('**/inicio/'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=S+'03-inicio.png', full_page=True)
        # 2. Explorar con filtro + vistas
        await pg.goto(U+'/explorar/?d=produccion-musical'); await pg.wait_for_timeout(1000)
        n=await pg.locator('article').count(); print('perfiles producción musical:', n)
        await pg.click('[aria-label=Lista]'); await pg.wait_for_timeout(300)
        await pg.click('[aria-label=Mapa]'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=S+'04-explorar-mapa.png')
        # 3. Publicar proyecto
        await pg.goto(U+'/crear/proyecto/'); await pg.wait_for_selector('#title')
        await pg.click('button:has-text("Publicar proyecto")'); await pg.wait_for_timeout(300); print('validación proyecto:', await pg.text_content('[role=alert]'))
        await pg.fill('#title','Documental «Agua escondida»'); await pg.fill('#tag','Los aljibes del desierto'); await pg.fill('#desc','Un documental corto sobre los aljibes y quienes los cuidan en la comarca.')
        await pg.fill('#rt0','Música original'); await pg.select_option('#rd0','musica')
        await pg.screenshot(path=S+'05-crear-proyecto.png', full_page=True)
        await pg.click('button:has-text("Publicar proyecto")'); await pg.wait_for_url('**/proyecto/?id=**'); await pg.wait_for_timeout(800)
        await pg.screenshot(path=S+'06-proyecto-propio.png', full_page=True)
        # 4. Solicitar colaboración + guardar
        await pg.goto(U+'/proyecto/?id=pr-corto'); await pg.wait_for_timeout(800)
        print('botón guardado presente:', await pg.locator('button:has-text("Guardad")').count())
        await pg.click('text=Quiero colaborar'); await pg.wait_for_selector('#m'); await pg.fill('#m','Puedo encargarme del sonido directo, tengo equipo propio.')
        await pg.click('label:has-text("Sonido directo")'); await pg.click('button:has-text("Enviar solicitud")'); await pg.wait_for_timeout(600)
        print('estado solicitud:', await pg.locator('text=Solicitud pendiente').count())
        await pg.screenshot(path=S+'07-proyecto-ajeno.png', full_page=True)
        # 7. Portfolio
        await pg.goto(U+'/crear/obra/'); await pg.wait_for_selector('#t'); await pg.fill('#t','Serie «Aljibes»'); await pg.click('button:has-text("Publicar en mi portfolio")'); await pg.wait_for_url('**/perfil/'); await pg.wait_for_timeout(600)
        print('obras en portfolio:', await pg.locator('text=Serie «Aljibes»').count())
        # 6. Mensajes (Rafa admite a todos)
        await pg.goto(U+'/perfil/?id=p-rafa'); await pg.wait_for_timeout(600); await pg.click('button:has-text("Mensaje")'); await pg.wait_for_url('**/mensajes/chat/**')
        await pg.fill('textarea[aria-label=Mensaje]','¡Hola Rafa! Me encanta tu idea del plano secuencia.'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(500)
        print('mensaje enviado:', await pg.locator('text=Me encanta tu idea').count())
        # 10. Denunciar y bloquear
        await pg.click('[aria-label="Denunciar conversación"]'); await pg.click('label:has-text("Spam")'); await pg.click('button:has-text("Enviar denuncia")'); await pg.wait_for_timeout(400)
        await pg.click('[aria-label="Bloquear"]'); await pg.wait_for_timeout(400); print('bloqueado:', await pg.locator('text=Conversación bloqueada').count())
        # Persistencia
        await pg.reload(); await pg.wait_for_timeout(1500); print('persistencia bloqueo tras recargar:', await pg.locator('text=Conversación bloqueada').count())
        await pg.goto(U+'/guardados/'); await pg.wait_for_timeout(800); print('guardados:', await pg.locator('text=Sal y viento').count())
        # Flujo demo: aceptar solicitud y gestionar equipo
        await pg.goto(U+'/ajustes/'); await pg.wait_for_timeout(600); await pg.click('text=Cerrar sesión'); await pg.wait_for_url('**/bienvenida/')
        await pg.click('text=Probar la demo sin registrarme'); await pg.wait_for_url('**/inicio/'); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=S+'08-inicio-demo.png', full_page=True)
        await pg.goto(U+'/proyecto/?id=pr-ep'); await pg.wait_for_timeout(800)
        await pg.screenshot(path=S+'09-gestion.png', full_page=True)
        await pg.click('button:has-text("Aceptar") >> nth=0'); await pg.wait_for_timeout(600)
        await pg.goto(U+'/proyecto/espacio/?id=pr-ep'); await pg.wait_for_timeout(600)
        await pg.click('role=tab[name=/Miembros/]'); await pg.wait_for_timeout(300); print('miembros EP:', await pg.locator('main li').count())
        await pg.click('role=tab[name=/Tareas/]'); await pg.fill('[aria-label="Nueva tarea"]','Grabar voces del tema 2'); await pg.click('button:has-text("Añadir")'); await pg.wait_for_timeout(300)
        await pg.click('role=tab[name=/Chat/]'); await pg.wait_for_timeout(300); await pg.fill('textarea[aria-label=Mensaje]','¡Bienvenido al equipo!'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(400)
        await pg.screenshot(path=S+'10-espacio-chat.png')
        await pg.goto(U+'/explorar/?for=pr-ep'); await pg.wait_for_timeout(900); await pg.screenshot(path=S+'11-matching.png', full_page=True)
        await pg.goto(U+'/explorar/?tab=proyectos'); await pg.wait_for_timeout(900); await pg.screenshot(path=S+'12-proyectos.png', full_page=True)
        await pg.goto(U+'/perfil/?id=p-irene'); await pg.wait_for_timeout(900); await pg.screenshot(path=S+'13-perfil.png', full_page=True)
        await pg.goto(U+'/mensajes/'); await pg.wait_for_timeout(600); await pg.screenshot(path=S+'14-mensajes.png')
        await pg.goto(U+'/ajustes/'); await pg.click('text=Activar panel de administración'); await pg.wait_for_url('**/admin/'); await pg.wait_for_timeout(600); await pg.screenshot(path=S+'15-admin.png', full_page=True)
        # Escritorio + oscuro
        await pg.emulate_media(color_scheme='dark'); await pg.set_viewport_size({'width':1366,'height':900})
        await pg.goto(U+'/inicio/'); await pg.wait_for_timeout(1500); await pg.screenshot(path=S+'16-desktop-dark.png')
        await pg.emulate_media(color_scheme='light'); await pg.goto(U+'/proyecto/?id=pr-corto'); await pg.wait_for_timeout(1000); await pg.screenshot(path=S+'17-desktop-proyecto.png')
        print('ERRORES:', errs[:10])
        await b.close()
asyncio.run(main())
