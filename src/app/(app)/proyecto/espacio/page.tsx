'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Lock, Trash2, Plus, CalendarDays, FolderOpen, Images, Check } from 'lucide-react';
import { useStore, useMe, useList } from '@/lib/store';
import { ChatView } from '@/components/ChatView';
import { ProfileRow } from '@/components/cards';
import { Empty, Loading, StatusBadge, STATUS, FormError, fmtShort } from '@/components/ui';
import type { ProjectStatus } from '@/lib/types';

const TABS = [['resumen', 'Resumen'], ['chat', 'Chat'], ['tareas', 'Tareas'], ['miembros', 'Miembros'], ['mas', 'Más']] as const;
const ORDER: ProjectStatus[] = ['idea', 'buscando', 'desarrollo', 'finalizado'];

export default function WorkspacePage() { return <Suspense fallback={<Loading />}><Workspace /></Suspense>; }

function Workspace() {
  const id = useSearchParams().get('id'); const me = useMe()!;
  const p = useStore((s) => s.projects.find((x) => x.id === id));
  const members = useList((s) => s.members.filter((m) => m.projectId === id));
  const profiles = useList((s) => s.profiles);
  const tasks = useList((s) => s.tasks.filter((t) => t.projectId === id));
  const conv = useStore((s) => s.conversations.find((c) => c.projectId === id));
  const a = useStore.getState;
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('resumen');
  const [task, setTask] = useState({ title: '', assignee: '', due: '' }); const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState(p?.finalResult ?? '');

  if (!p) return <div className="pt-10"><Empty title="Proyecto no encontrado" text="Vuelve a tus proyectos." /></div>;
  if (!members.some((m) => m.profileId === me.id)) return <div className="pt-10"><Empty icon={Lock} title="Espacio privado del equipo" text="Solo los miembros aceptados pueden entrar." action={<Link href={`/proyecto/?id=${p.id}`} className="btn btn-primary">Ver el proyecto</Link>} /></div>;
  const isOwner = p.ownerId === me.id;
  const done = tasks.filter((t) => t.done).length;
  const progress = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const prof = (pid?: string) => profiles.find((x) => x.id === pid);

  return (
    <div className="animate-rise">
      <Link href={`/proyecto/?id=${p.id}`} className="btn btn-ghost -ml-3 mt-4 px-3"><ArrowLeft size={20} /> Proyecto</Link>
      <header className="mt-2 flex flex-wrap items-end justify-between gap-3"><div><p className="caption">Espacio de trabajo · privado</p><h1 className="text-[32px] font-bold sm:text-[42px]">{p.title}</h1></div><StatusBadge status={p.status} /></header>
      <div role="tablist" className="scroll-x -mx-5 mt-5 px-5 lg:mx-0 lg:px-0">{TABS.map(([v, l]) => <button key={v} role="tab" aria-selected={tab === v} className={`chip h-11 ${tab === v ? 'on' : ''}`} onClick={() => setTab(v)}>{l}{v === 'tareas' && tasks.length > 0 && <span className="opacity-60">{done}/{tasks.length}</span>}</button>)}</div>

      <div className="mt-6">
        {tab === 'resumen' && (
          <div className="grid gap-5 lg:grid-cols-2">
            <section className="surface rounded-[22px] p-5">
              <h2 className="text-xl font-bold">Estado del proyecto</h2>
              <ol className="mt-4 grid grid-cols-4 gap-1.5">{ORDER.map((s, i) => { const on = ORDER.indexOf(p.status) >= i; return <li key={s} className="grid gap-1.5"><span className="h-2 rounded-full" style={{ background: on ? STATUS[s].color : 'var(--surface-2)' }} /><span className={`text-xs ${on ? '' : 'text-muted'}`}>{STATUS[s].label}</span></li>; })}</ol>
              {isOwner && <select className="field mt-4" aria-label="Cambiar estado" value={p.status} onChange={(e) => a().updateProject(p.id, { status: e.target.value as ProjectStatus })}>{ORDER.map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}</select>}
            </section>
            <section className="surface rounded-[22px] p-5">
              <h2 className="text-xl font-bold">Progreso</h2>
              <p className="mt-3 font-display text-5xl font-bold">{progress} %</p>
              <div className="surface-2 mt-3 h-3 overflow-hidden rounded-full"><div className="h-full rounded-full bg-turquoise transition-all" style={{ width: `${progress}%` }} /></div>
              <p className="caption mt-2">{done} de {tasks.length} tareas completadas · {members.length} personas en el equipo</p>
            </section>
            <section className="surface rounded-[22px] p-5 lg:col-span-2">
              <h2 className="text-xl font-bold">Información general</h2>
              <p className="mt-2 text-muted">{p.objective || p.tagline}</p>
              <p className="mt-3 text-sm">{p.city} · {fmtShort(p.date)} · {p.roles.filter((r) => r.open).length} roles abiertos</p>
            </section>
          </div>
        )}

        {tab === 'chat' && (conv ? <ChatView conversationId={conv.id} /> : <Empty title="Sin chat" text="Este proyecto no tiene chat de equipo." />)}

        {tab === 'tareas' && (
          <section>
            <form className="surface grid gap-3 rounded-[22px] p-4 sm:grid-cols-[1fr_180px_160px_auto]" onSubmit={(e) => { e.preventDefault(); const r = a().addTask(p.id, task.title, task.assignee || undefined, task.due || undefined); if (!r.ok) return setError(r.error); setTask({ title: '', assignee: '', due: '' }); setError(null); }}>
              <input className="field" placeholder="Nueva tarea" aria-label="Nueva tarea" maxLength={120} value={task.title} onChange={(e) => setTask({ ...task, title: e.target.value })} />
              <select className="field" aria-label="Asignar a" value={task.assignee} onChange={(e) => setTask({ ...task, assignee: e.target.value })}><option value="">Sin asignar</option>{members.map((m) => <option key={m.profileId} value={m.profileId}>{prof(m.profileId)?.name}</option>)}</select>
              <input type="date" className="field" aria-label="Fecha límite" value={task.due} onChange={(e) => setTask({ ...task, due: e.target.value })} />
              <button className="btn btn-primary"><Plus size={18} /> Añadir</button>
            </form>
            <FormError error={error} />
            {tasks.length === 0 ? <div className="mt-4"><Empty title="Sin tareas" text="Divide el proyecto en pasos pequeños y asígnalos." /></div> : (
              <ul className="mt-4 grid gap-2">{[...tasks].sort((x, y) => Number(x.done) - Number(y.done)).map((t) => (
                <li key={t.id} className="surface flex items-center gap-3 rounded-2xl px-4 py-3">
                  <button className={`grid size-7 shrink-0 place-items-center rounded-full border-2 ${t.done ? 'border-ok bg-ok text-white' : 'border-line'}`} onClick={() => a().toggleTask(t.id)} aria-label={t.done ? 'Marcar como pendiente' : 'Marcar como hecha'} aria-pressed={t.done}>{t.done && <Check size={15} />}</button>
                  <span className={`flex-1 ${t.done ? 'text-muted line-through' : ''}`}>{t.title}<span className="caption block">{prof(t.assigneeId)?.name ?? 'Sin asignar'}{t.due ? ` · hasta el ${fmtShort(t.due)}` : ''}</span></span>
                  <button className="btn btn-ghost size-10 rounded-full p-0 text-muted" onClick={() => a().deleteTask(t.id)} aria-label="Eliminar tarea"><Trash2 size={17} /></button>
                </li>))}</ul>
            )}
          </section>
        )}

        {tab === 'miembros' && (
          <ul className="surface divide-y divide-[var(--line)] rounded-[22px] px-4">{members.map((m) => { const who = prof(m.profileId); if (!who) return null; const editable = isOwner && m.profileId !== me.id; return (
            <li key={m.profileId} className="py-1"><ProfileRow p={who} right={editable ? (
              <div className="flex items-center gap-1">
                <input className="field w-36 py-2 text-sm" aria-label={`Rol de ${who.name}`} defaultValue={m.roleTitle} onBlur={(e) => e.target.value.trim() && a().setMemberRole(p.id, m.profileId, e.target.value.trim())} />
                <button className="btn btn-ghost size-10 rounded-full p-0 text-danger" aria-label={`Quitar a ${who.name}`} onClick={() => { a().removeMember(p.id, m.profileId); a().toast(`${who.name} ya no forma parte del equipo`); }}><Trash2 size={17} /></button>
              </div>) : <span className="caption">{m.roleTitle}</span>} /></li>); })}</ul>
        )}

        {tab === 'mas' && (
          <div className="grid gap-4">
            {isOwner && (
              <section className="surface rounded-[22px] p-5">
                <h2 className="text-xl font-bold">Publicar el resultado final</h2>
                <p className="caption mt-1">Cuando terminéis, cuenta qué ha salido. Se mostrará en la ficha y el proyecto pasará a «Finalizado».</p>
                <textarea className="field mt-3 min-h-24" maxLength={600} value={result} onChange={(e) => setResult(e.target.value)} placeholder="Ej.: El EP salió el 12 de marzo y lo presentamos en directo…" aria-label="Resultado final" />
                <button className="btn btn-primary mt-3" disabled={result.trim().length < 10} onClick={() => { a().updateProject(p.id, { finalResult: result.trim(), status: 'finalizado', callOpen: false }); a().toast('¡Enhorabuena! Proyecto finalizado y publicado.'); }}>Publicar resultado</button>
              </section>
            )}
            <div className="grid gap-3 sm:grid-cols-3">
              {[[CalendarDays, 'Calendario compartido'], [FolderOpen, 'Archivos del equipo'], [Images, 'Moodboard']].map(([Icon, l]) => { const I = Icon as typeof CalendarDays; return (
                <div key={l as string} className="surface-2 rounded-[22px] p-5 opacity-80"><I size={22} aria-hidden /><b className="mt-3 block">{l as string}</b><span className="caption">Próxima fase: no disponible en el MVP.</span></div>); })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
