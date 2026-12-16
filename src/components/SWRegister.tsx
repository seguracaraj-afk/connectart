'use client';
import { useEffect } from 'react';

// Modo sin conexión (service worker). Está DESACTIVADO en las versiones privadas: la copia guardada en el
// dispositivo seguiría viéndose aunque se le quite el acceso a la persona.
// Para recuperarlo (p. ej. en una publicación abierta a todo el público), compila con NEXT_PUBLIC_SIN_CONEXION=activado.
const OFFLINE = process.env.NEXT_PUBLIC_SIN_CONEXION === 'activado';

export function SWRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
    if (OFFLINE) {
      navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` }).catch(() => {});
      return;
    }
    // Desactivado: retira el service worker y las copias que hubiera dejado una compilación anterior.
    navigator.serviceWorker.getRegistrations().then((r) => r.forEach((x) => x.unregister())).catch(() => {});
    if ('caches' in window) caches.keys().then((k) => k.filter((x) => x.startsWith('connectart')).forEach((x) => caches.delete(x))).catch(() => {});
  }, []);
  return null;
}
