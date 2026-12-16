# Vídeo promocional de ConnectArt

Herramientas para volver a generar el vídeo promocional (1920×1080) grabando la app real.

1. Compilar la app: `npm run build:pages` (genera `out/`).
2. Preparar una carpeta de trabajo `V` con:
   - `root/connectart` → enlace a `out/`; `root/estudio` → copia de `estudio/` con
     `fonts/` (Poppins 400–800 y Bebas Neue de `node_modules/@fontsource`),
     `connectart-logo-512.png` y `icon-192.png` (de `public/`).
3. `python3 srv.py $V/root` (sirve en el puerto 8899).
4. `node director.js $V/toma` → graba (marca los tiempos de toques y pantallas de carga).
5. `python3 montar.py $V/toma video.mp4 '[[inicio,fin,2.2], ...]'` → monta a 30 fps (cámara lenta en el logo).
6. `python3 musica.py $V/toma/marcas.json musica.wav` → música original + sonidos de toque.
7. Unir: `ffmpeg -i video.mp4 -i musica.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-16:TP=-1.5 -c:a aac -b:a 192k -shortest final.mp4`
