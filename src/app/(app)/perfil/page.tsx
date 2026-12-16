'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { MapPin, Pencil, Plus, MessageCircle, UserPlus, UserCheck, Flag, Ban, Settings, Link2, Wifi, Check, X, Play, AudioLines, Type } from 'lucide-react';
import { useStore, useMe, useList } from '@/lib/store';
import { disciplineName } from '@/lib/disciplines';
import { Art, Avatar } from '@/components/Art';
import { Availability, ProjectCard, ProfileRow, SaveButton } from '@/components/cards';
import { PortfolioItemSheet } from '@/components/PortfolioItemSheet';
import { ReportSheet } from '@/components/ReportSheet';
import { DemoTag, Empty, Loading } from '@/components/ui';
import { TopActions } from '@/components/Shell';
import type { PortfolioItem } from '@/lib/types';

const EXP = { emergente: 'Artista emergente', intermedio: 'Con recorrido', profesional: 'Profesional' };
const TABS = [['portfolio', 'Portfolio'], ['proyectos', 'Proyectos'], ['colaboraciones', 'Colaboraciones'], ['contactos', 'Contactos']] as const;

export default function ProfilePage() { return <Suspense fallback={<Loading />}><Profile /></Suspense>; }

function Profile() {
  const params = useSearchParams(); const router = useRouter();
  const me = useMe()!;
  const id = params.get('id') ?? me.id;
  const p = useStore((s) => s.profiles.find((x) => x.id === id));
  const mine = id === me.id;
  const portfolio = useList((s) => s.portfolio.filter((x) => x.profileId === id));
  const owned = useList((s) => s.projects.filter((x) => x.ownerId === id && !x.hidden && (x.visibility === 'publico' || mine)));
  const memberships = useList((s) => s.members.filter((m) => m.profileId === id && m.roleTitle !== 'Creador/a'));
  const projects = useList((s) => s.projects);
  const profiles = useList((s) => s.profiles);
  const connections = useList((s) => s.connections.filter((c) => c.from === id || c.to === id));
  const blocked = useStore((s) => s.blocks.some((b) => b.blocker === me.id && b.blocked === id));
  const blockedMe = useStore((s) => s.blocks.some((b) => b.blocker === id && b.blocked === me.id));
  const a = useStore.getState;
  const [tab, setTab] = useState<(typeof TABS)[number][0]>((params.get('tab') as (typeof TABS)[number][0]) || 'portfolio');
  const [item, setItem] = useState<PortfolioItem | null>(null); const [report, setReport] = useState(false);

  if (!p || (p.suspended && !mine) || blockedMe) return <div className="pt-10"><Empty title="Perfil no disponible" text="Este perfil no existe o no está disponible." /></div>;
  const conn = connections.find((c) => (c.from === me.id && c.to === id) || (c.to === me.id && c.from === id));
  const accepted = connections.filter((c) => c.status === 'aceptada');
  const incoming = mine ? connections.filter((c) => c.status === 'pendiente' && c.to === me.id) : [];
  const active = owned.filter((x) => x.status !== 'finalizado'); const finished = owned.filter((x) => x.status === 'finalizado');

  const message = () => { const r = a().openDirect(p.id); if (!r.ok) return a().toast(r.error, 'error'); router.push(`/mensajes/chat/?id=${r.id}`); };

  return (
    <div className="animate-rise">
      <div className="flex items-center justify-between pt-4 lg:hidden"><span className="caption">{mine ? 'Mi perfil' : 'Perfil'}</span>{mine ? <Link href="/ajustes/" className="btn btn-ghost size-11 rounded-full p-0" aria-label="Ajustes"><Settings size={22} /></Link> : <TopActions />}</div>
      <section className="relative mt-3">
        <div className="h-40 overflow-hidden rounded-[28px] sm:h-56">{p.cover ? <img src={p.cover} alt="" className="h-full w-full object-cover" /> : <Art seed={p.seed + 1} kind="fluid" />}</div>
        {/* Solo la foto sube sobre la portada: los botones quedan siempre 20 px por debajo y, si no caben al lado, pasan bajo la foto. */}
        <div className="flex flex-wrap items-start gap-x-4 px-2 sm:px-6">
          <span className="-mt-12 rounded-full border-4 border-[var(--bg)] sm:-mt-16"><Avatar profile={p} size={104} /></span>
          <div className={`ml-auto mt-5 flex flex-wrap justify-end gap-1.5 max-sm:[&>.btn:not(.size-11)]:px-3 sm:gap-2 ${mine ? '' : 'max-[389px]:[&>.btn:not(.size-11)>svg]:hidden max-[339px]:[&>.btn:not(.size-11)]:px-2'}`}>
            {mine ? (<><Link href="/perfil/editar/" className="btn btn-primary"><Pencil size={18} /> Editar perfil</Link><Link href="/crear/obra/" className="btn btn-soft"><Plus size={18} /> Obra</Link></>) : (<>
              <button className="btn btn-primary" disabled={!!conn || blocked} onClick={() => { const r = a().connect(p.id); a().toast(r.ok ? 'Solicitud de conexión enviada' : r.error, r.ok ? 'ok' : 'error'); }}>{conn ? <><UserCheck size={18} />{conn.status === 'aceptada' ? 'Conectados' : 'Pendiente'}</> : <><UserPlus size={18} /> Conectar</>}</button>
              <button className="btn btn-soft" onClick={message} disabled={blocked}><MessageCircle size={18} /> Mensaje</button>
              <SaveButton kind="profile" id={p.id} />
            </>)}
          </div>
        </div>
      </section>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          <h1 className="text-[34px] font-bold sm:text-[44px]">{p.name} {p.demo && <DemoTag className="align-middle" />}</h1>
          <p className="mt-1 text-lg">{p.disciplines.map(disciplineName).join(' · ')}</p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[15px] text-muted">
            <span className="inline-flex items-center gap-1"><MapPin size={16} aria-hidden />{p.city}</span><Availability value={p.availability} />
            {p.modality !== 'presencial' && <span className="inline-flex items-center gap-1"><Wifi size={16} aria-hidden />Colabora online</span>}
            <span>{EXP[p.experience]}</span>
          </div>
          {p.bio && <p className="mt-5 max-w-[62ch] text-[17px] leading-relaxed">{p.bio}</p>}
          {p.skills.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{p.skills.map((s) => <span key={s} className="surface-2 rounded-full px-3 py-1 text-sm">{s}</span>)}</div>}
        </div>
        <aside className="grid content-start gap-3 text-[15px]">
          <div className="surface rounded-[22px] p-4"><p className="caption">Busca</p><p>{p.seeking.map((s) => ({ colaboradores: 'Colaboradores', empleo: 'Empleo', inspiracion: 'Inspiración', visibilidad: 'Visibilidad' }[s])).join(', ')}</p>
            <p className="caption mt-3">Colaboración</p><p>{{ remunerada: 'Remunerada', voluntaria: 'Voluntaria', ambas: 'Remunerada o voluntaria' }[p.compensation]}</p>
            {p.interests.length > 0 && <><p className="caption mt-3">Intereses</p><p>{p.interests.join(', ')}</p></>}</div>
          {p.links.length > 0 && <div className="surface grid gap-1 rounded-[22px] p-4">{p.links.map((l) => <a key={l.url + l.label} href={l.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-2 py-1 underline-offset-2 hover:underline"><Link2 size={16} aria-hidden />{l.label}</a>)}</div>}
          {!mine && <div className="flex gap-2"><button className="btn btn-ghost flex-1 text-sm" onClick={() => setReport(true)}><Flag size={16} /> Denunciar</button>
            <button className="btn btn-ghost flex-1 text-sm" onClick={() => { if (blocked) { a().unblock(p.id); a().toast('Desbloqueado'); } else { a().block(p.id); a().toast(`Has bloqueado a ${p.name}. No podrá contactarte.`); } }}><Ban size={16} /> {blocked ? 'Desbloquear' : 'Bloquear'}</button></div>}
        </aside>
      </div>

      <div role="tablist" className="scroll-x -mx-5 mt-8 px-5 lg:mx-0 lg:px-0">{TABS.map(([v, l]) => <button key={v} role="tab" aria-selected={tab === v} className={`chip h-11 ${tab === v ? 'on' : ''}`} onClick={() => setTab(v)}>{l}{v === 'contactos' && incoming.length > 0 && <span className="rounded-full bg-pink px-1.5 text-xs text-ink">{incoming.length}</span>}</button>)}</div>

      <div className="mt-6">
        {tab === 'portfolio' && (portfolio.length === 0 ? <Empty title="Portfolio vacío" text={mine ? 'Sube tu primera obra: imagen, vídeo, audio, texto o enlace.' : 'Todavía no ha publicado obras.'} action={mine && <Link href="/crear/obra/" className="btn btn-primary">Añadir obra</Link>} /> : (
          <div className="columns-2 gap-3 sm:columns-3 [&>*]:mb-3">{portfolio.map((it) => (
            <button key={it.id} onClick={() => setItem(it)} className="group block w-full break-inside-avoid text-left">
              <div className={`relative overflow-hidden rounded-[20px] transition group-hover:opacity-90 ${it.ratio === 'tall' ? 'aspect-[3/4]' : it.ratio === 'wide' ? 'aspect-[4/3]' : 'aspect-square'}`}>
                {it.image ? <img src={it.image} alt={it.title} className="h-full w-full object-cover" /> : <Art seed={it.seed} discipline={it.discipline} label={it.title} />}
                {it.type !== 'imagen' && <span className="absolute bottom-2 left-2 grid size-9 place-items-center rounded-full bg-canvas/85 text-ink">{it.type === 'video' ? <Play size={16} /> : it.type === 'audio' ? <AudioLines size={16} /> : it.type === 'texto' ? <Type size={16} /> : <Link2 size={16} />}</span>}
              </div>
              <p className="mt-2 text-sm"><b>{it.title}</b> <span className="text-muted">· {it.year}</span></p>
            </button>))}</div>
        ))}
        {tab === 'proyectos' && (
          <div className="grid gap-8">
            <div><h2 className="mb-3 text-xl font-bold">Activos</h2>{active.length ? <div className="grid gap-4 sm:grid-cols-2">{active.map((x) => <ProjectCard key={x.id} p={x} />)}</div> : <p className="text-muted">Ninguno ahora mismo.</p>}</div>
            <div><h2 className="mb-3 text-xl font-bold">Finalizados</h2>{finished.length ? <div className="grid gap-4 sm:grid-cols-2">{finished.map((x) => <ProjectCard key={x.id} p={x} />)}</div> : <p className="text-muted">Aún ninguno.</p>}</div>
          </div>
        )}
        {tab === 'colaboraciones' && (memberships.length ? <ul className="surface divide-y divide-[var(--line)] rounded-[22px] px-4">{memberships.map((m) => { const pr = projects.find((x) => x.id === m.projectId); return pr && <li key={m.projectId}><Link href={`/proyecto/?id=${pr.id}`} className="flex items-center justify-between gap-3 py-4"><span><b>{pr.title}</b><span className="caption block">{m.roleTitle}</span></span><span className="caption">{pr.city}</span></Link></li>; })}</ul>
          : <Empty title="Sin colaboraciones todavía" text="La colaboración está por encima de la competición. ¡La primera está a una solicitud!" />)}
        {tab === 'contactos' && (
          <div className="grid gap-6">
            {incoming.length > 0 && <div><h2 className="mb-2 text-xl font-bold">Solicitudes de conexión</h2><ul className="surface divide-y divide-[var(--line)] rounded-[22px] px-4">{incoming.map((c) => { const who = profiles.find((x) => x.id === c.from); return who && <li key={c.id}><ProfileRow p={who} right={<div className="flex gap-1"><button className="btn btn-primary size-10 rounded-full p-0" aria-label="Aceptar" onClick={() => { a().answerConnection(c.id, true); a().toast(`Ahora estás conectado/a con ${who.name}`); }}><Check size={18} /></button><button className="btn btn-soft size-10 rounded-full p-0" aria-label="Rechazar" onClick={() => a().answerConnection(c.id, false)}><X size={18} /></button></div>} /></li>; })}</ul></div>}
            <div><h2 className="mb-2 text-xl font-bold">Contactos profesionales</h2>{accepted.length ? <ul className="surface divide-y divide-[var(--line)] rounded-[22px] px-4">{accepted.map((c) => { const who = profiles.find((x) => x.id === (c.from === id ? c.to : c.from)); return who && <li key={c.id}><ProfileRow p={who} /></li>; })}</ul> : <p className="text-muted">Aún sin contactos.</p>}</div>
          </div>
        )}
      </div>
      <PortfolioItemSheet item={item} onClose={() => setItem(null)} mine={mine} />
      <ReportSheet open={report} onClose={() => setReport(false)} target={{ kind: 'profile', id: p.id }} ownerId={p.id} />
    </div>
  );
}
