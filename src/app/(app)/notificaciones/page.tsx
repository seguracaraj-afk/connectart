'use client';
import Link from 'next/link';
import { Bell, UserPlus, Inbox, MessageCircle, Mail, FolderKanban, Briefcase, CalendarDays, Settings } from 'lucide-react';
import { useStore, useList } from '@/lib/store';
import { PageTitle, Empty, timeAgo } from '@/components/ui';
import type { NotificationType } from '@/lib/types';

const ICON: Record<NotificationType, typeof Bell> = { conexion: UserPlus, solicitud: Inbox, mensaje: MessageCircle, invitacion: Mail, proyecto: FolderKanban, oportunidad: Briefcase, evento: CalendarDays };

export default function Notifications() {
  const list = useList((s) => s.notifications); const mark = useStore((s) => s.markNotification); const all = useStore((s) => s.markAllNotifications);
  return (
    <div className="animate-rise">
      <PageTitle title="Notificaciones" action={<div className="flex gap-1"><button className="btn btn-ghost text-sm" onClick={all}>Marcar todo leído</button><Link href="/ajustes/#notificaciones" className="btn btn-ghost size-11 rounded-full p-0" aria-label="Preferencias de notificaciones"><Settings size={20} /></Link></div>} />
      {list.length === 0 ? <Empty icon={Bell} title="Todo al día" text="Aquí verás solicitudes, mensajes y oportunidades." /> : (
        <ul className="grid gap-1">{list.map((n) => { const I = ICON[n.type]; return (
          <li key={n.id}><Link href={n.href} onClick={() => mark(n.id)} className={`flex items-start gap-3 rounded-2xl p-3 transition hover:bg-[var(--surface-2)] ${n.read ? '' : 'surface'}`}>
            <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${n.read ? 'surface-2' : 'bg-turquoise text-ink'}`}><I size={20} aria-hidden /></span>
            <span className="flex-1"><span className={n.read ? 'text-muted' : 'font-medium'}>{n.text}</span><span className="caption block">{timeAgo(n.createdAt)}</span></span>
            {!n.read && <span className="mt-2 size-2.5 rounded-full bg-pink" aria-label="Sin leer" />}
          </Link></li>); })}</ul>
      )}
    </div>
  );
}
