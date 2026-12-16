'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { Home, Compass, Plus, MessageCircle, User, Bell, Map, Settings, Bookmark, Shield, Briefcase } from 'lucide-react';
import { useStore, useMe } from '@/lib/store';
import { Logo } from './Brand';
import { Loading } from './ui';
import { t } from '@/lib/i18n';

const MAIN = [
  { href: '/inicio/', label: t('nav.home'), icon: Home },
  { href: '/explorar/', label: t('nav.explore'), icon: Compass },
  { href: '/crear/', label: t('nav.create'), icon: Plus, center: true },
  { href: '/mensajes/', label: t('nav.messages'), icon: MessageCircle },
  { href: '/perfil/', label: t('nav.profile'), icon: User },
];
const EXTRA = [
  { href: '/mapa/', label: 'Mapa creativo', icon: Map },
  { href: '/explorar/?tab=oportunidades', label: 'Oportunidades', icon: Briefcase },
  { href: '/guardados/', label: 'Guardados', icon: Bookmark },
  { href: '/notificaciones/', label: 'Notificaciones', icon: Bell },
  { href: '/ajustes/', label: 'Ajustes', icon: Settings },
];

/** Aplica tema y preferencia de movimiento a <html>. */
export function ThemeSync() {
  const prefs = useStore((s) => s.prefs);
  useEffect(() => {
    const apply = () => {
      const dark = prefs.theme === 'oscuro' || (prefs.theme === 'sistema' && matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      document.documentElement.dataset.motion = prefs.reducedMotion ? 'reduced' : 'full';
      try { localStorage.setItem('ca-theme', dark ? 'dark' : 'light'); } catch { /* opcional */ }
    };
    apply();
    const mq = matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [prefs.theme, prefs.reducedMotion]);
  return null;
}

/** Protege las pantallas internas: exige sesión y onboarding completado. */
export function Guard({ children }: { children: ReactNode }) {
  const hydrated = useStore((s) => s.hydrated); const session = useStore((s) => s.session); const me = useMe();
  const router = useRouter();
  useEffect(() => {
    if (!hydrated) return;
    if (!session.userId || !me) router.replace('/bienvenida/');
    else if (!session.onboarded) router.replace('/onboarding/');
  }, [hydrated, session, me, router]);
  if (!hydrated || !session.userId || !me || !session.onboarded) return <Loading />;
  if (me.suspended) return <div className="mx-auto max-w-md p-10 text-center"><h1 className="text-3xl font-bold">Cuenta suspendida</h1><p className="mt-3 text-muted">El equipo de moderación ha suspendido esta cuenta. Escríbenos si crees que es un error.</p></div>;
  return <>{children}</>;
}

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const me = useMe();
  const unreadMsgs = useStore((s) => s.messages.filter((m) => m.senderId !== s.session.userId && s.session.userId && !m.readBy.includes(s.session.userId) && s.conversations.some((c) => c.id === m.conversationId && c.members.includes(s.session.userId!))).length);
  const unreadNotif = useStore((s) => s.notifications.filter((n) => !n.read).length);
  const active = (href: string) => path.startsWith(href.split('?')[0].replace(/\/$/, ''));
  const badge = (href: string) => (href === '/mensajes/' ? unreadMsgs : href === '/notificaciones/' ? unreadNotif : 0);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[264px_1fr]">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-canvas">Saltar al contenido</a>
      {/* Barra lateral (escritorio) */}
      <aside className="sticky top-0 hidden h-dvh flex-col gap-1 border-r border-line p-5 lg:flex">
        <Link href="/inicio/" className="mb-8 mt-2 px-2"><Logo size={36} /></Link>
        {MAIN.map((n) => <NavRow key={n.href} {...n} on={active(n.href)} count={badge(n.href)} />)}
        <div className="my-4 border-t border-line" />
        {EXTRA.map((n) => <NavRow key={n.href} {...n} on={active(n.href) && !n.href.includes('?')} count={badge(n.href)} />)}
        {me?.role === 'admin' && <NavRow href="/admin/" label="Administración" icon={Shield} on={active('/admin/')} count={0} />}
        <Link href="/perfil/" className="surface-2 mt-auto flex items-center gap-3 rounded-2xl p-3">
          <span className="grid size-9 place-items-center rounded-full bg-lavender font-display font-bold text-ink">{me?.name[0]}</span>
          <span className="min-w-0"><b className="block truncate text-sm">{me?.name}</b><span className="block truncate text-xs text-muted">@{me?.handle}</span></span>
        </Link>
      </aside>

      <main id="contenido" className="mx-auto w-full max-w-5xl px-5 pb-32 lg:px-10 lg:pb-16">{children}</main>

      {/* Navegación inferior (móvil) */}
      <nav aria-label="Navegación principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <ul className="mx-auto grid h-[72px] max-w-lg grid-cols-5 items-center">
          {MAIN.map(({ href, label, icon: Icon, center }) => {
            const on = active(href); const count = badge(href);
            return (
              <li key={href} className="grid place-items-center">
                {center ? (
                  <Link href={href} aria-label={label} className="btn-brand grid size-14 -translate-y-3 place-items-center rounded-[20px] shadow-lg shadow-pink/40 transition active:scale-90">
                    <Plus size={28} strokeWidth={2.4} />
                  </Link>
                ) : (
                  <Link href={href} aria-current={on ? 'page' : undefined} className={`relative grid justify-items-center gap-1 px-2 py-1 text-[11.5px] font-medium ${on ? '' : 'text-muted'}`}>
                    <Icon size={23} strokeWidth={on ? 2.4 : 1.8} aria-hidden />
                    <span>{label}</span>
                    {on && <span className="absolute -top-1.5 h-1 w-6 rounded-full bg-turquoise" />}
                    {count > 0 && <span className="absolute right-0 top-0 grid min-w-5 place-items-center rounded-full bg-pink px-1 text-[11px] font-bold text-ink">{count}</span>}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

function NavRow({ href, label, icon: Icon, on, count, center }: { href: string; label: string; icon: typeof Home; on: boolean; count: number; center?: boolean }) {
  return (
    <Link href={href} aria-current={on ? 'page' : undefined}
      className={`flex min-h-11 items-center gap-3 rounded-2xl px-3 font-medium transition ${center ? 'btn-brand my-2' : on ? 'surface-2' : 'text-muted hover:text-[var(--fg)]'}`}>
      <Icon size={21} aria-hidden strokeWidth={on || center ? 2.3 : 1.8} />
      <span className="flex-1">{center ? 'Crear' : label}</span>
      {count > 0 && <span className="grid min-w-6 place-items-center rounded-full bg-pink px-1.5 text-xs font-bold text-ink">{count}</span>}
    </Link>
  );
}

/** Cabecera móvil con campana de notificaciones y búsqueda. */
export function TopActions() {
  const unread = useStore((s) => s.notifications.filter((n) => !n.read).length);
  const router = useRouter();
  return (
    <div className="flex items-center gap-1">
      <button className="btn btn-ghost size-11 rounded-full p-0" aria-label="Buscar" onClick={() => router.push('/explorar/?focus=1')}><Compass size={22} /></button>
      <Link href="/notificaciones/" className="btn btn-ghost relative size-11 rounded-full p-0" aria-label={`Notificaciones${unread ? `, ${unread} sin leer` : ''}`}>
        <Bell size={22} />
        {unread > 0 && <span className="absolute right-1.5 top-1.5 grid min-w-5 place-items-center rounded-full bg-pink px-1 text-[11px] font-bold text-ink">{unread}</span>}
      </Link>
    </div>
  );
}
