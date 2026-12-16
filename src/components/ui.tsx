'use client';
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import * as L from 'lucide-react';
import { useStore } from '@/lib/store';
import { DISCIPLINES } from '@/lib/disciplines';
import type { ProjectStatus, RequestStatus } from '@/lib/types';

// Icono de disciplina por nombre (lista cerrada, sin importar toda la librería dinámicamente)
const DISC_ICONS: Record<string, L.LucideIcon> = {
  Music: L.Music, Mic: L.Mic, AudioLines: L.AudioLines, Camera: L.Camera, Clapperboard: L.Clapperboard, Video: L.Video, Film: L.Film,
  Sparkles: L.Sparkles, Drama: L.Drama, Theater: L.Theater, Footprints: L.Footprints, Paintbrush: L.Paintbrush, Shapes: L.Shapes,
  PenTool: L.PenTool, Hand: L.Hand, Palette: L.Palette, Shirt: L.Shirt, Building2: L.Building2, Feather: L.Feather, BookOpen: L.BookOpen,
  CalendarHeart: L.CalendarHeart, Eye: L.Eye, Plus: L.Plus,
};
export function DisciplineIcon({ id, size = 18 }: { id: string; size?: number }) {
  const Icon = DISC_ICONS[DISCIPLINES.find((d) => d.id === id)?.icon ?? 'Plus'] ?? L.Sparkles;
  return <Icon size={size} aria-hidden />;
}

export const STATUS: Record<ProjectStatus, { label: string; color: string }> = {
  idea: { label: 'Idea inicial', color: 'var(--color-butter)' },
  buscando: { label: 'Buscando colaboradores', color: 'var(--color-turquoise)' },
  desarrollo: { label: 'En desarrollo', color: 'var(--color-lavender)' },
  finalizado: { label: 'Finalizado', color: 'var(--color-pink)' },
};
export function StatusBadge({ status }: { status: ProjectStatus }) {
  return <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-ink" style={{ background: STATUS[status].color }}>{STATUS[status].label}</span>;
}
export const REQ_LABEL: Record<RequestStatus, string> = { pendiente: 'Pendiente', aceptada: 'Aceptada', rechazada: 'Rechazada', retirada: 'Retirada' };

export function DemoTag({ className = '' }: { className?: string }) {
  return <span className={`demo-tag ${className}`} title="Contenido ficticio de demostración">Demo</span>;
}

export function PageTitle({ title, sub, action }: { title: ReactNode; sub?: ReactNode; action?: ReactNode }) {
  return (
    <header className="flex items-end justify-between gap-4 pb-5 pt-6 lg:pt-10">
      <div><h1 className="text-[34px] font-bold sm:text-[44px]">{title}</h1>{sub && <p className="mt-2 text-muted">{sub}</p>}</div>
      {action}
    </header>
  );
}

export function SectionHead({ title, action }: { title: string; action?: ReactNode }) {
  return <div className="mb-3 mt-9 flex items-end justify-between gap-3"><h2 className="text-2xl font-bold">{title}</h2>{action}</div>;
}

export function Empty({ icon: Icon = L.Sparkles, title, text, action }: { icon?: L.LucideIcon; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="surface-2 grid justify-items-center gap-2 rounded-xl2 px-6 py-10 text-center">
      <Icon size={30} aria-hidden className="text-muted" />
      <b className="font-display text-lg">{title}</b>
      <p className="max-w-[34ch] text-muted">{text}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) { return <div className={`skeleton ${className}`} aria-hidden />; }

export function Loading() {
  return (
    <div className="mx-auto max-w-5xl space-y-4 px-5 pt-10" aria-busy="true" aria-label="Cargando">
      <Skeleton className="h-10 w-1/2" /><Skeleton className="h-48 w-full" />
      <div className="grid grid-cols-2 gap-4"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>
    </div>
  );
}

/** Hoja inferior en móvil, diálogo centrado en escritorio. Cierra con Escape y clic fuera. */
const noopSubscribe = () => () => {};

export function Sheet({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    setTimeout(() => ref.current?.querySelector<HTMLElement>('input,textarea,select,button:not([data-close])')?.focus(), 60);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; prev?.focus?.(); };
  }, [open, onClose]);
  // Se dibuja directamente en <body> para quedar siempre por encima de la barra de navegación inferior
  // (dentro de la página, una animación crea otro «contexto de apilamiento» y la barra tapaba los botones).
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  if (!isClient) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center lg:items-center">
          <motion.div className="absolute inset-0 bg-ink/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={title}
            className={`surface relative max-h-[90dvh] w-full overflow-y-auto rounded-t-[28px] p-5 pb-8 shadow-2xl lg:rounded-[28px] ${wide ? 'lg:max-w-2xl' : 'lg:max-w-lg'}`}
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-2xl font-bold">{title}</h2>
              <button data-close className="btn btn-ghost size-11 rounded-full p-0" onClick={onClose} aria-label="Cerrar"><L.X size={22} /></button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function Toasts() {
  const toasts = useStore((s) => s.toasts); const dismiss = useStore((s) => s.dismiss);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] grid justify-items-center gap-2 px-4 lg:bottom-6" role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} initial={{ y: 16, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ opacity: 0, y: 8 }}
            className={`pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium shadow-xl ${t.tone === 'error' ? 'bg-danger text-white' : 'bg-ink text-canvas dark:bg-canvas dark:text-ink'}`}>
            {t.tone === 'error' ? <L.TriangleAlert size={18} aria-hidden /> : <L.Check size={18} aria-hidden />}
            <span>{t.text}</span>
            {t.action && <button className="font-bold text-turquoise underline-offset-2 hover:underline dark:text-ink" onClick={() => { t.action!.run(); dismiss(t.id); }}>{t.action.label}</button>}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function FormError({ error }: { error?: string | null }) {
  if (!error) return null;
  return <p role="alert" className="flex items-start gap-2 rounded-2xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger"><L.TriangleAlert size={18} aria-hidden className="mt-0.5 shrink-0" />{error}</p>;
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-3">
      <span><span className="block font-medium">{label}</span>{hint && <span className="text-sm text-muted">{hint}</span>}</span>
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
        className={`relative h-8 w-14 shrink-0 rounded-full transition ${checked ? 'bg-ink dark:bg-turquoise' : 'surface-2 border border-line'}`}>
        <span className={`absolute top-1 size-6 rounded-full bg-paper shadow transition ${checked ? 'left-7 dark:bg-ink' : 'left-1'}`} />
      </button>
    </label>
  );
}

export const timeAgo = (iso: string) => {
  const s = (Date.now() - +new Date(iso)) / 1000;
  if (s < 60) return 'ahora';
  if (s < 3600) return `hace ${Math.floor(s / 60)} min`;
  if (s < 86400) return `hace ${Math.floor(s / 3600)} h`;
  if (s < 86400 * 30) return `hace ${Math.floor(s / 86400)} d`;
  return new Date(iso).toLocaleDateString('es-ES');
};
export const fmtDate = (iso: string) => new Date(iso.length === 10 ? iso + 'T12:00:00' : iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
export const fmtShort = (iso: string) => new Date(iso.length === 10 ? iso + 'T12:00:00' : iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
