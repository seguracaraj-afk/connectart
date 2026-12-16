'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { ArrowLeft, MapPin, Calendar, Wifi, Euro, Target, Users, Lock, Flag, Check, X, LayoutDashboard, FileText, Plus, Sparkles, Trash2, Undo2 } from 'lucide-react';
import { useStore, useMe, useList } from '@/lib/store';
import { disciplineName, DISCIPLINES } from '@/lib/disciplines';
import { Art, Avatar } from '@/components/Art';
import { SaveButton, ProfileRow } from '@/components/cards';
import { ShareButton } from '@/components/Share';
import { ReportSheet } from '@/components/ReportSheet';
import { StatusBadge, DemoTag, Sheet, FormError, Empty, Loading, SectionHead, STATUS, REQ_LABEL, fmtDate, timeAgo } from '@/components/ui';
import type { ProjectStatus } from '@/lib/types';

export default function ProjectPage() { return <Suspense fallback={<Loading />}><Project /></Suspense>; }

function Project() {
  const id = useSearchParams().get('id'); const router = useRouter();
  const me = useMe()!;
  const p = useStore((s) => s.projects.find((x) => x.id === id));
  const owner = useStore((s) => s.profiles.find((x) => x.id === p?.ownerId));
  const members = useList((s) => s.members.filter((m) => m.projectId === id));
  const profiles = useList((s) => s.profiles);
  const requests = useList((s) => s.requests.filter((r) => r.projectId === id));
  const blocked = useStore((s) => s.blocks.some((b) => b.blocker === me.id && b.blocked === p?.ownerId));
  const a = useStore.getState;
  const [applyOpen, setApplyOpen] = useState(false); const [reportOpen, setReportOpen] = useState(false); const [roleOpen, setRoleOpen] = useState(false); const [confirmDel, setConfirmDel] = useState(false);

  if (!p || !owner) return <div className="pt-10"><Empty title="Proyecto no encontrado" text="Puede que se haya eliminado o que el enlace no sea correcto." action={<Link className="btn btn-primary" href="/explorar/?tab=proyectos">Ver proyectos</Link>} /></div>;
  const isOwner = p.ownerId === me.id;
  const isMember = members.some((m) => m.profileId === me.id);
  if ((p.visibility === 'privado' && !isMember) || p.hidden && !isOwner) return <div className="pt-10"><Empty icon={Lock} title="Proyecto privado" text="Solo su equipo puede verlo." /></div>;
  const myReq = requests.find((r) => r.profileId === me.id && r.status === 'pendiente');
  const pending = requests.filter((r) => r.status === 'pendiente');
  const prof = (pid: string) => profiles.find((x) => x.id === pid);
  const toast = a().toast;
  const activity = [
    { at: p.createdAt, text: `${owner.name} publicó el proyecto` },
    ...members.filter((m) => m.roleTitle !== 'Creador/a').map((m) => ({ at: m.joinedAt, text: `${prof(m.profileId)?.name} se unió como ${m.roleTitle.toLowerCase()}` })),
    ...requests.filter((r) => r.status !== 'pendiente' && isOwner).map((r) => ({ at: r.updatedAt, text: `Solicitud de ${prof(r.profileId)?.name}: ${REQ_LABEL[r.status].toLowerCase()}` })),
  ].sort((x, y) => y.at.localeCompare(x.at));

  return (
    <div className="animate-rise pb-6">
      <button onClick={() => router.back()} className="btn btn-ghost -ml-3 mt-4 px-3"><ArrowLeft size={20} /> Volver</button>

      <section className="relative mt-3 overflow-hidden rounded-[30px]">
        <div className="aspect-[4/5] sm:aspect-[21/9]">{p.cover ? <img src={p.cover} alt="" className="h-full w-full object-cover" /> : <Art seed={p.seed} discipline={p.category} />}</div>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 via-ink/30 to-transparent p-5 pt-24 text-canvas sm:p-8">
          <div className="mb-3 flex flex-wrap gap-2"><StatusBadge status={p.status} />{p.visibility === 'privado' && <span className="inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-1 text-xs font-medium text-ink"><Lock size={12} /> Privado</span>}{p.demo && <DemoTag />}</div>
          <h1 className="max-w-[18ch] text-[36px] font-bold sm:text-[56px]">{p.title}</h1>
          <p className="mt-2 max-w-[52ch] text-lg opacity-90">{p.tagline}</p>
        </div>
      </section>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {isOwner ? (
          <>
            <Link href={`/proyecto/espacio/?id=${p.id}`} className="btn btn-primary"><LayoutDashboard size={18} /> Espacio de trabajo</Link>
            <Link href={`/explorar/?for=${p.id}`} className="btn btn-brand"><Sparkles size={18} /> Buscar equipo</Link>
          </>
        ) : isMember ? (
          <Link href={`/proyecto/espacio/?id=${p.id}`} className="btn btn-primary"><LayoutDashboard size={18} /> Abrir espacio de trabajo</Link>
        ) : myReq ? (
          <><span className="btn btn-soft cursor-default">Solicitud pendiente · {p.roles.find((r) => r.id === myReq.roleId)?.title}</span>
            <button className="btn btn-ghost" onClick={() => { a().withdrawRequest(myReq.id); toast('Solicitud retirada'); }}><Undo2 size={18} /> Retirar</button></>
        ) : (
          <button className="btn btn-primary h-12 px-6" disabled={!p.callOpen || !p.roles.some((r) => r.open) || blocked} onClick={() => setApplyOpen(true)}>{p.callOpen ? 'Quiero colaborar' : 'Convocatoria cerrada'}</button>
        )}
        <SaveButton kind="project" id={p.id} label="Guardar proyecto" />
        <ShareButton title={p.title} path={`/proyecto/?id=${p.id}`} label="Compartir" />
        {!isOwner && <button className="btn btn-ghost size-11 rounded-full p-0" aria-label="Denunciar proyecto" onClick={() => setReportOpen(true)}><Flag size={18} /></button>}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div>
          {isOwner && (
            <section className="mb-8 rounded-[26px] border-2 border-dashed border-line p-5">
              <h2 className="text-2xl font-bold">Gestión del proyecto</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div><label className="label" htmlFor="st">Estado</label><select id="st" className="field" value={p.status} onChange={(e) => { a().updateProject(p.id, { status: e.target.value as ProjectStatus, callOpen: e.target.value === 'finalizado' ? false : p.callOpen }); toast('Estado actualizado'); }}>{(Object.keys(STATUS) as ProjectStatus[]).map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}</select></div>
                <div className="flex items-end gap-2">
                  <button className="btn btn-soft flex-1" onClick={() => { a().updateProject(p.id, { callOpen: !p.callOpen }); toast(p.callOpen ? 'Convocatoria cerrada' : 'Convocatoria abierta'); }}>{p.callOpen ? 'Cerrar convocatoria' : 'Reabrir convocatoria'}</button>
                  <button className="btn btn-ghost size-11 rounded-full p-0 text-danger" aria-label="Eliminar proyecto" onClick={() => setConfirmDel(true)}><Trash2 size={18} /></button>
                </div>
              </div>
              <h3 className="mt-6 font-display text-xl font-bold">Solicitudes {pending.length > 0 && <span className="ml-1 rounded-full bg-pink px-2 text-base text-ink">{pending.length}</span>}</h3>
              {requests.length === 0 ? <p className="mt-2 text-muted">Aún no hay solicitudes. Comparte el proyecto o usa «Buscar equipo».</p> : (
                <ul className="mt-3 grid gap-3">
                  {[...requests].sort((x, y) => Number(y.status === 'pendiente') - Number(x.status === 'pendiente')).map((r) => { const who = prof(r.profileId); if (!who) return null; return (
                    <li key={r.id} className="surface rounded-2xl p-4">
                      <ProfileRow p={who} right={<span className={`rounded-full px-2.5 py-1 text-xs font-medium ${r.status === 'pendiente' ? 'bg-butter text-ink' : r.status === 'aceptada' ? 'bg-turquoise text-ink' : 'surface-2'}`}>{REQ_LABEL[r.status]}</span>} />
                      <p className="text-sm"><b>{p.roles.find((x) => x.id === r.roleId)?.title}</b> · {timeAgo(r.createdAt)}</p>
                      <p className="mt-1 text-[15px]">«{r.message}»</p>
                      {r.status === 'pendiente' && <div className="mt-3 flex gap-2">
                        <button className="btn btn-primary flex-1" onClick={() => { const res = a().answerRequest(r.id, true); toast(res.ok ? `${who.name} se ha unido al equipo` : res.error, res.ok ? 'ok' : 'error'); }}><Check size={18} /> Aceptar</button>
                        <button className="btn btn-soft flex-1" onClick={() => { a().answerRequest(r.id, false); toast('Solicitud rechazada'); }}><X size={18} /> Rechazar</button>
                      </div>}
                    </li>); })}
                </ul>
              )}
              <div className="mt-6 flex items-center justify-between"><h3 className="font-display text-xl font-bold">Roles</h3><button className="btn btn-soft min-h-10 text-sm" onClick={() => setRoleOpen(true)}><Plus size={16} /> Añadir rol</button></div>
              <ul className="mt-2 divide-y divide-[var(--line)]">{p.roles.map((r) => <li key={r.id} className="flex items-center justify-between gap-3 py-3"><span><b>{r.title}</b><span className="caption block">{disciplineName(r.discipline)} · {r.slots} {r.slots === 1 ? 'plaza' : 'plazas'}</span></span><button className="btn btn-ghost min-h-10 text-sm" onClick={() => a().toggleRole(p.id, r.id)}>{r.open ? 'Cerrar rol' : 'Reabrir'}</button></li>)}</ul>
            </section>
          )}

          <h2 className="text-2xl font-bold">El proyecto</h2>
          <p className="mt-3 whitespace-pre-line text-[17px] leading-relaxed">{p.description}</p>
          {p.objective && <p className="surface-2 mt-5 flex gap-3 rounded-2xl p-4"><Target size={20} className="mt-0.5 shrink-0" aria-hidden /><span><b>Objetivo: </b>{p.objective}</span></p>}
          {p.finalResult && <p className="mt-4 rounded-2xl bg-pink/40 p-4"><b>Resultado final: </b>{p.finalResult}</p>}

          <SectionHead title="Roles disponibles" />
          {p.roles.filter((r) => r.open).length === 0 ? <p className="text-muted">No hay roles abiertos ahora mismo.</p> : (
            <ul className="grid gap-3 sm:grid-cols-2">{p.roles.filter((r) => r.open).map((r) => (
              <li key={r.id} className="surface rounded-[22px] p-4">
                <b className="font-display text-lg">{r.title}</b>
                <p className="caption">{disciplineName(r.discipline)} · {r.slots} {r.slots === 1 ? 'plaza' : 'plazas'} · {r.paid ? 'Remunerado' : 'Colaboración'}</p>
                {r.skills.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{r.skills.map((s) => <span key={s} className="surface-2 rounded-full px-2.5 py-0.5 text-sm">{s}</span>)}</div>}
              </li>))}</ul>
          )}

          <SectionHead title="Galería" />
          <div className="grid grid-cols-3 gap-2">{p.gallery.map((g, i) => <figure key={i} className="aspect-square overflow-hidden rounded-2xl">{g.image ? <img src={g.image} alt={g.caption || `Referencia ${i + 1}`} className="h-full w-full object-cover" /> : <Art seed={g.seed} discipline={p.category} label={g.caption} />}</figure>)}</div>
          {p.attachments.length > 0 && <ul className="mt-4 grid gap-2">{p.attachments.map((d, i) => <li key={i} className="surface-2 flex items-center gap-2 rounded-xl px-3 py-2 text-sm"><FileText size={16} aria-hidden />{d.name}</li>)}</ul>}

          <SectionHead title="Actividad" />
          <ol className="relative ml-2 border-l-2 border-line">{activity.map((x, i) => <li key={i} className="mb-4 ml-5"><span className="absolute -left-[7px] mt-1.5 size-3 rounded-full bg-turquoise" /><p>{x.text}</p><p className="caption">{fmtDate(x.at)}</p></li>)}</ol>
        </div>

        <aside className="grid content-start gap-5">
          <div className="surface rounded-[22px] p-5">
            <p className="caption mb-2">Creado por</p>
            <Link href={`/perfil/?id=${owner.id}`} className="flex items-center gap-3"><Avatar profile={owner} size={52} /><span><b className="font-display text-lg">{owner.name}</b><span className="caption block">{owner.disciplines.map(disciplineName).join(' · ')}</span></span></Link>
          </div>
          <dl className="surface grid gap-3 rounded-[22px] p-5 text-[15px]">
            <Info icon={MapPin} k="Ciudad" v={p.city} />
            <Info icon={Wifi} k="Modalidad" v={{ presencial: 'Presencial', online: 'Online', ambas: 'Presencial y online' }[p.modality]} />
            <Info icon={Calendar} k="Fecha estimada" v={fmtDate(p.date)} />
            {p.budget && <Info icon={Euro} k="Presupuesto orientativo" v={p.budget} />}
            <Info icon={Users} k="Colaboración" v={`${{ remunerada: 'Remunerada', voluntaria: 'Voluntaria', ambas: 'Mixta' }[p.compensation]}${p.compensationNote ? ` · ${p.compensationNote}` : ''}`} />
          </dl>
          <div className="surface rounded-[22px] p-5">
            <h2 className="font-display text-xl font-bold">Equipo actual</h2>
            <ul className="mt-2 divide-y divide-[var(--line)]">{members.map((m) => { const who = prof(m.profileId); return who && <li key={m.profileId}><ProfileRow p={who} right={<span className="caption text-right">{m.roleTitle}</span>} /></li>; })}</ul>
          </div>
        </aside>
      </div>

      <ApplySheet open={applyOpen} onClose={() => setApplyOpen(false)} projectId={p.id} />
      <ReportSheet open={reportOpen} onClose={() => setReportOpen(false)} target={{ kind: 'project', id: p.id }} ownerId={p.ownerId} />
      <RoleSheet open={roleOpen} onClose={() => setRoleOpen(false)} projectId={p.id} />
      <Sheet open={confirmDel} onClose={() => setConfirmDel(false)} title="Eliminar proyecto">
        <p className="text-muted">Se borrarán el proyecto, sus solicitudes y sus tareas. No se puede deshacer.</p>
        <div className="mt-5 flex gap-2"><button className="btn btn-soft flex-1" onClick={() => setConfirmDel(false)}>Cancelar</button><button className="btn flex-1 bg-danger text-white" onClick={() => { a().deleteProject(p.id); toast('Proyecto eliminado'); router.replace('/perfil/'); }}>Eliminar</button></div>
      </Sheet>
    </div>
  );
}

function Info({ icon: Icon, k, v }: { icon: typeof MapPin; k: string; v: string }) {
  return <div className="flex gap-3"><Icon size={18} className="mt-0.5 shrink-0 text-muted" aria-hidden /><div><dt className="caption">{k}</dt><dd>{v}</dd></div></div>;
}

function ApplySheet({ open, onClose, projectId }: { open: boolean; onClose: () => void; projectId: string }) {
  const p = useStore((s) => s.projects.find((x) => x.id === projectId))!;
  const request = useStore((s) => s.requestCollab); const toast = useStore((s) => s.toast);
  const roles = p.roles.filter((r) => r.open);
  const [role, setRole] = useState(roles[0]?.id ?? ''); const [msg, setMsg] = useState(''); const [error, setError] = useState<string | null>(null);
  return (
    <Sheet open={open} onClose={onClose} title="Quiero colaborar">
      <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); const r = request(projectId, role, msg); if (!r.ok) return setError(r.error); toast('Solicitud enviada. Te avisaremos cuando respondan.'); setMsg(''); onClose(); }}>
        <fieldset><legend className="label">¿En qué rol?</legend><div className="grid gap-2">{roles.map((r) => (
          <label key={r.id} className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3 ${role === r.id ? 'border-[var(--fg)]' : 'border-line'}`}><input type="radio" name="role" className="size-4 accent-ink" checked={role === r.id} onChange={() => setRole(r.id)} /><span><b>{r.title}</b><span className="caption block">{disciplineName(r.discipline)}{r.paid ? ' · Remunerado' : ''}</span></span></label>
        ))}</div></fieldset>
        <div><label className="label" htmlFor="m">Preséntate</label><textarea id="m" className="field min-h-28" maxLength={800} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="¿Qué te gustaría aportar? ¿Tienes trabajos parecidos?" /><p className="mt-1 text-right text-xs text-muted">{msg.length}/800</p></div>
        <FormError error={error} />
        <button className="btn btn-primary h-13" style={{ height: 52 }}>Enviar solicitud</button>
      </form>
    </Sheet>
  );
}

function RoleSheet({ open, onClose, projectId }: { open: boolean; onClose: () => void; projectId: string }) {
  const addRole = useStore((s) => s.addRole); const toast = useStore((s) => s.toast);
  const [f, setF] = useState({ title: '', discipline: 'musica', skills: '', slots: 1, paid: false }); const [error, setError] = useState<string | null>(null);
  return (
    <Sheet open={open} onClose={onClose} title="Añadir rol">
      <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); if (f.title.trim().length < 3) return setError('Nombra el rol.'); addRole(projectId, { title: f.title.trim(), discipline: f.discipline, skills: f.skills.split(',').map((s) => s.trim()).filter(Boolean), slots: f.slots, paid: f.paid }); toast('Rol añadido'); setF({ ...f, title: '', skills: '' }); onClose(); }}>
        <div><label className="label" htmlFor="rt">Rol</label><input id="rt" className="field" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
        <div><label className="label" htmlFor="rd">Disciplina</label><select id="rd" className="field" value={f.discipline} onChange={(e) => setF({ ...f, discipline: e.target.value })}>{DISCIPLINES.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
        <div><label className="label" htmlFor="rs">Habilidades</label><input id="rs" className="field" value={f.skills} onChange={(e) => setF({ ...f, skills: e.target.value })} placeholder="Separadas por comas" /></div>
        <div className="flex items-end gap-4"><div><label className="label" htmlFor="rn">Plazas</label><input id="rn" type="number" min={1} max={20} className="field w-24" value={f.slots} onChange={(e) => setF({ ...f, slots: Math.max(1, +e.target.value || 1) })} /></div><label className="flex min-h-[52px] items-center gap-2"><input type="checkbox" className="size-5 accent-ink" checked={f.paid} onChange={(e) => setF({ ...f, paid: e.target.checked })} />Remunerado</label></div>
        <FormError error={error} />
        <button className="btn btn-primary">Añadir</button>
      </form>
    </Sheet>
  );
}
