'use client';
import Link from 'next/link';
import { Bookmark, BookmarkCheck, MapPin, UserPlus, UserCheck, Clock, Calendar, Euro, HandHeart, Wifi } from 'lucide-react';
import { useStore, useList } from '@/lib/store';
import { disciplineName } from '@/lib/disciplines';
import type { ArtEvent, Opportunity, Profile, Project } from '@/lib/types';
import { Art, Avatar } from './Art';
import { DemoTag, StatusBadge, fmtShort } from './ui';

const AVAIL: Record<Profile['availability'], { label: string; color: string }> = {
  disponible: { label: 'Disponible', color: 'var(--color-ok)' },
  abierto: { label: 'Abierto/a a propuestas', color: '#C98A00' },
  ocupado: { label: 'Ahora ocupado/a', color: 'var(--color-stone)' },
};
export const Availability = ({ value }: { value: Profile['availability'] }) => (
  <span className="inline-flex items-center gap-1.5 text-sm"><span className="size-2 rounded-full" style={{ background: AVAIL[value].color }} />{AVAIL[value].label}</span>
);

export function SaveButton({ kind, id, label }: { kind: 'project' | 'profile' | 'opportunity' | 'event'; id: string; label?: string }) {
  const saved = useStore((s) => s.saved.some((x) => x.kind === kind && x.id === id)); const toggle = useStore((s) => s.toggleSave);
  return (
    <button className={`btn ${label ? 'btn-soft' : 'btn-ghost size-11 rounded-full p-0'}`} aria-pressed={saved} aria-label={saved ? 'Quitar de guardados' : 'Guardar'} onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(kind, id); }}>
      {saved ? <BookmarkCheck size={20} className="text-ok" /> : <Bookmark size={20} />}{label && <span>{saved ? 'Guardado' : label}</span>}
    </button>
  );
}

/** Tarjeta editorial de proyecto. `size` cambia la composición para evitar cuadrículas repetitivas. */
export function ProjectCard({ p, size = 'md' }: { p: Project; size?: 'lg' | 'md' | 'sm' }) {
  const owner = useStore((s) => s.profiles.find((x) => x.id === p.ownerId));
  const open = p.roles.filter((r) => r.open);
  if (size === 'sm') {
    return (
      <Link href={`/proyecto/?id=${p.id}`} className="group flex w-[260px] flex-col gap-3">
        <div className="aspect-[4/5] overflow-hidden rounded-[22px] transition group-hover:scale-[.98]">{p.cover ? <img src={p.cover} alt="" className="h-full w-full object-cover" /> : <Art seed={p.seed} discipline={p.category} />}</div>
        <div><b className="font-display text-lg leading-tight">{p.title}</b><p className="caption mt-1">{owner?.name} · {p.city}</p></div>
      </Link>
    );
  }
  return (
    <Link href={`/proyecto/?id=${p.id}`} className={`group grid overflow-hidden rounded-[26px] surface transition hover:-translate-y-0.5 ${size === 'lg' ? 'sm:grid-cols-[1.1fr_1fr]' : ''}`}>
      <div className={`relative overflow-hidden ${size === 'lg' ? 'aspect-[4/3] sm:aspect-auto sm:min-h-[340px]' : 'aspect-[16/10]'}`}>
        {p.cover ? <img src={p.cover} alt="" className="h-full w-full object-cover" /> : <Art seed={p.seed} discipline={p.category} />}
        <div className="absolute left-3 top-3 flex gap-2"><StatusBadge status={p.status} />{p.demo && <DemoTag />}</div>
      </div>
      <div className="flex flex-col gap-3 p-5">
        <p className="caption">{disciplineName(p.category)} · {p.city}</p>
        <h3 className={`font-bold ${size === 'lg' ? 'text-3xl' : 'text-xl'}`}>{p.title}</h3>
        <p className="text-muted">{p.tagline}</p>
        {open.length > 0 && (
          <div className="mt-1"><p className="mb-2 text-sm font-medium">Buscan</p>
            <div className="flex flex-wrap gap-1.5">{open.slice(0, 3).map((r) => <span key={r.id} className="rounded-full border border-line px-3 py-1 text-sm">{r.title}</span>)}{open.length > 3 && <span className="px-2 py-1 text-sm text-muted">+{open.length - 3}</span>}</div>
          </div>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          {owner && <span className="flex items-center gap-2 text-sm"><Avatar profile={owner} size={28} />{owner.name}</span>}
          <SaveButton kind="project" id={p.id} />
        </div>
      </div>
    </Link>
  );
}

export function ProfileCard({ p, reason, score }: { p: Profile; reason?: string; score?: number }) {
  const meId = useStore((s) => s.session.userId);
  const portfolio = useList((s) => s.portfolio.filter((x) => x.profileId === p.id).slice(0, 3));
  const conn = useStore((s) => s.connections.find((c) => (c.from === meId && c.to === p.id) || (c.to === meId && c.from === p.id)));
  const connect = useStore((s) => s.connect); const toast = useStore((s) => s.toast);
  return (
    <article className="flex flex-col gap-4 rounded-[26px] surface p-5">
      <Link href={`/perfil/?id=${p.id}`} className="flex items-center gap-3">
        <Avatar profile={p} size={56} />
        <div className="min-w-0">
          <h3 className="truncate text-xl font-bold">{p.name} {p.demo && <DemoTag className="ml-1 align-middle" />}</h3>
          <p className="caption truncate">{p.disciplines.map(disciplineName).join(' · ')}</p>
        </div>
      </Link>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="inline-flex items-center gap-1"><MapPin size={15} aria-hidden />{p.city}</span>
        <Availability value={p.availability} />
        {p.modality !== 'presencial' && <span className="inline-flex items-center gap-1"><Wifi size={15} aria-hidden />Online</span>}
      </div>
      <div className="flex flex-wrap gap-1.5">{p.skills.slice(0, 4).map((s) => <span key={s} className="surface-2 rounded-full px-3 py-1 text-sm">{s}</span>)}</div>
      {portfolio.length > 0 && (
        <div className="grid grid-cols-3 gap-1.5">{portfolio.map((it) => <div key={it.id} className="aspect-square overflow-hidden rounded-xl">{it.image ? <img src={it.image} alt="" className="h-full w-full object-cover" /> : <Art seed={it.seed} discipline={it.discipline} grain={false} label={it.title} />}</div>)}</div>
      )}
      {reason && <p className="rounded-2xl bg-turquoise/15 p-3 text-sm"><b>{score != null ? `Afinidad ${score} %. ` : ''}</b>{reason}</p>}
      <div className="mt-auto flex gap-2">
        {p.id !== meId && (
          <button className="btn btn-primary flex-1" disabled={!!conn} onClick={() => { const r = connect(p.id); toast(r.ok ? `Solicitud enviada a ${p.name}` : r.error, r.ok ? 'ok' : 'error'); }}>
            {conn ? <><UserCheck size={18} /> {conn.status === 'aceptada' ? 'Conectados' : 'Solicitud enviada'}</> : <><UserPlus size={18} /> Conectar</>}
          </button>
        )}
        <SaveButton kind="profile" id={p.id} />
      </div>
    </article>
  );
}

export function ProfileRow({ p, right }: { p: Profile; right?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <Link href={`/perfil/?id=${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar profile={p} size={46} />
        <span className="min-w-0"><b className="block truncate">{p.name}</b><span className="caption block truncate">{p.disciplines.map(disciplineName).join(' · ')} · {p.city}</span></span>
      </Link>
      {right}
    </div>
  );
}

export const OPP_LABEL: Record<Opportunity['category'], string> = { casting: 'Casting', exposicion: 'Exposición', convocatoria: 'Convocatoria', concurso: 'Concurso', festival: 'Festival', empleo: 'Empleo creativo', remunerado: 'Proyecto remunerado', taller: 'Taller', beca: 'Beca', colaboracion: 'Colaboración' };

export function OpportunityCard({ o, onOpen }: { o: Opportunity; onOpen: () => void }) {
  const org = useStore((s) => s.profiles.find((x) => x.id === o.organizerId));
  const applied = useStore((s) => s.applications.some((a) => a.opportunityId === o.id && a.profileId === s.session.userId));
  return (
    <button onClick={onOpen} className="flex w-full gap-4 rounded-[22px] surface p-3 text-left transition hover:-translate-y-0.5">
      <div className="size-24 shrink-0 overflow-hidden rounded-2xl"><Art seed={o.seed} discipline={o.disciplines[0]} grain={false} /></div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 py-1">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium"><span className="rounded-full bg-lavender px-2 py-0.5 text-ink">{OPP_LABEL[o.category]}</span>{o.promoted && <span className="rounded-full border border-line px-2 py-0.5">Promocionada</span>}{o.demo && <DemoTag />}</div>
        <b className="font-display text-lg leading-tight">{o.title}</b>
        <span className="caption truncate">{org?.name} · {o.city}</span>
        <span className="mt-auto flex flex-wrap gap-x-3 text-sm"><span className="inline-flex items-center gap-1"><Clock size={14} aria-hidden />Hasta el {fmtShort(o.deadline)}</span>
          <span className="inline-flex items-center gap-1">{o.paid ? <><Euro size={14} aria-hidden />Remunerada</> : <><HandHeart size={14} aria-hidden />No remunerada</>}</span>
          {applied && <b className="text-ok">Inscrito/a</b>}</span>
      </div>
    </button>
  );
}

export function EventCard({ e }: { e: ArtEvent }) {
  const reg = useStore((s) => s.registrations.includes(e.id)); const toggle = useStore((s) => s.toggleRegistration);
  const d = new Date(e.date + 'T12:00:00');
  return (
    <article className="flex gap-4 rounded-[22px] surface p-3">
      <div className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-2xl">
        <span className="absolute inset-0"><Art seed={e.seed} kind="arcs" grain={false} /></span>
        <span className="relative grid rounded-xl bg-canvas/90 px-3 py-1 text-center text-ink"><b className="font-display text-2xl leading-none">{d.getDate()}</b><span className="text-xs uppercase">{d.toLocaleDateString('es-ES', { month: 'short' })}</span></span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 py-1">
        <b className="font-display text-lg leading-tight">{e.title} {e.demo && <DemoTag className="align-middle" />}</b>
        <span className="caption"><Calendar size={13} className="mr-1 inline" aria-hidden />{e.time} · {e.place}, {e.city}</span>
        <button className={`btn mt-auto self-start ${reg ? 'btn-soft' : 'btn-primary'} min-h-10 px-4 text-sm`} onClick={() => toggle(e.id)} aria-pressed={reg}>{reg ? 'Apuntado/a ✓' : 'Apuntarme'}</button>
      </div>
    </article>
  );
}
