'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, Users, UserPlus } from 'lucide-react';
import { useStore, useMe, useList } from '@/lib/store';
import { Avatar, Art } from '@/components/Art';
import { PageTitle, Empty, timeAgo } from '@/components/ui';

export default function Messages() {
  const me = useMe()!;
  const convs = useList((s) => s.conversations.filter((c) => c.members.includes(me.id)));
  const messages = useList((s) => s.messages);
  const profiles = useList((s) => s.profiles); const projects = useList((s) => s.projects);
  const blocks = useList((s) => s.blocks);
  const blocked = useMemo(() => new Set(blocks.filter((b) => b.blocker === me.id).map((b) => b.blocked).concat(blocks.filter((b) => b.blocked === me.id).map((b) => b.blocker))), [blocks, me.id]);
  const incoming = useStore((s) => s.connections.filter((c) => c.to === me.id && c.status === 'pendiente').length);
  const [q, setQ] = useState(''); const [kind, setKind] = useState<'todas' | 'directa' | 'proyecto'>('todas');

  const rows = useMemo(() => convs.map((c) => {
    const msgs = messages.filter((m) => m.conversationId === c.id);
    const last = msgs[msgs.length - 1];
    const other = c.kind === 'directa' ? profiles.find((p) => p.id === c.members.find((x) => x !== me.id)) : undefined;
    const project = c.projectId ? projects.find((p) => p.id === c.projectId) : undefined;
    const unread = msgs.filter((m) => m.senderId !== me.id && !m.readBy.includes(me.id) && !m.system).length;
    return { c, last, other, project, unread, title: other?.name ?? project?.title ?? 'Conversación' };
  }).filter((r) => (kind === 'todas' || r.c.kind === kind) && (!r.other || !blocked.has(r.other.id)) && (!q || r.title.toLowerCase().includes(q.toLowerCase()) || r.last?.text.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => (b.last?.createdAt ?? b.c.createdAt).localeCompare(a.last?.createdAt ?? a.c.createdAt)), [convs, messages, profiles, projects, me.id, kind, q, blocked]);

  return (
    <div className="animate-rise">
      <PageTitle title="Mensajes" />
      {incoming > 0 && <Link href="/perfil/?tab=contactos" className="mb-4 flex items-center gap-3 rounded-[22px] bg-lavender p-4 text-ink"><UserPlus size={22} aria-hidden /><b className="flex-1">{incoming} {incoming === 1 ? 'solicitud de contacto' : 'solicitudes de contacto'}</b><span className="text-sm">Revisar</span></Link>}
      <label className="surface flex h-12 items-center gap-3 rounded-full border border-line px-4"><Search size={18} className="text-muted" aria-hidden /><input type="search" className="h-full flex-1 bg-transparent outline-none" placeholder="Buscar conversaciones" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar conversaciones" /></label>
      <div className="mt-3 flex gap-2">{([['todas', 'Todas'], ['directa', 'Personas'], ['proyecto', 'Proyectos']] as const).map(([v, l]) => <button key={v} className="chip" aria-pressed={kind === v} onClick={() => setKind(v)}>{l}</button>)}</div>
      {rows.length === 0 ? <div className="mt-6"><Empty title="Sin conversaciones" text="Escribe a alguien desde su perfil o únete a un proyecto para hablar con su equipo." /></div> : (
        <ul className="mt-4 grid gap-1">{rows.map((r) => (
          <li key={r.c.id}><Link href={`/mensajes/chat/?id=${r.c.id}`} className="flex items-center gap-3 rounded-2xl p-3 transition hover:bg-[var(--surface-2)]">
            {r.other ? <Avatar profile={r.other} size={52} /> : <span className="relative grid size-[52px] shrink-0 place-items-center overflow-hidden rounded-2xl"><span className="absolute inset-0"><Art seed={r.project?.seed ?? 1} discipline={r.project?.category} grain={false} /></span><Users size={20} className="relative text-ink" aria-hidden /></span>}
            <span className="min-w-0 flex-1"><span className="flex items-baseline justify-between gap-2"><b className="truncate">{r.title}</b><span className="caption shrink-0">{r.last && timeAgo(r.last.createdAt)}</span></span>
              <span className={`block truncate text-[15px] ${r.unread ? 'font-medium' : 'text-muted'}`}>{r.last ? `${r.last.senderId === me.id && !r.last.system ? 'Tú: ' : ''}${r.last.text || 'Imagen'}` : 'Sin mensajes'}</span></span>
            {r.unread > 0 && <span className="grid min-w-6 place-items-center rounded-full bg-pink px-1.5 text-xs font-bold text-ink" aria-label={`${r.unread} sin leer`}>{r.unread}</span>}
          </Link></li>))}</ul>
      )}
      <p className="caption mt-8">Los mensajes están protegidos con autenticación y políticas de acceso en la versión con backend. No usan cifrado de extremo a extremo.</p>
    </div>
  );
}
