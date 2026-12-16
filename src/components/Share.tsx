'use client';
import { Share2 } from 'lucide-react';
import { useStore } from '@/lib/store';

/** Comparte con el menú nativo del móvil o copia el enlace. */
export function ShareButton({ title, path, label }: { title: string; path: string; label?: string }) {
  const toast = useStore((s) => s.toast);
  const share = async () => {
    const url = `${location.origin}${process.env.NEXT_PUBLIC_BASE_PATH || ''}${path}`;
    try {
      if (navigator.share) { await navigator.share({ title, url }); return; }
      await navigator.clipboard.writeText(url); toast('Enlace copiado');
    } catch (e) { if ((e as Error).name !== 'AbortError') toast('No se pudo compartir. Copia la dirección del navegador.', 'error'); }
  };
  return <button type="button" className={`btn ${label ? 'btn-soft' : 'btn-ghost size-11 rounded-full p-0'}`} onClick={share} aria-label="Compartir"><Share2 size={20} />{label && <span>{label}</span>}</button>;
}
