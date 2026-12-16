'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Shield, Search, Star, EyeOff, Eye, Check, X } from 'lucide-react';
import { useStore, useMe, useList } from '@/lib/store';
import { DISCIPLINES, disciplineName } from '@/lib/disciplines';
import { DEFAULT_WEIGHTS } from '@/lib/match';
import { ProfileRow } from '@/components/cards';
import { PageTitle, Empty, StatusBadge, timeAgo, FormError } from '@/components/ui';
import type { MatchWeights } from '@/lib/types';

const TABS = [['resumen', 'Resumen'], ['moderacion', 'Moderación'], ['usuarios', 'Usuarios'], ['proyectos', 'Proyectos'], ['disciplinas', 'Disciplinas'], ['config', 'Configuración'], ['registro', 'Registro']] as const;
const W_LABEL: Record<keyof MatchWeights, string> = { disciplines: 'Disciplinas y habilidades complementarias', interests: 'Intereses compartidos', availability: 'Disponibilidad', location: 'Ubicación y modalidad', preferences: 'Preferencias de colaboración' };

export default function Admin() {
  const me = useMe()!;
  const s = useList((st) => ({ profiles: st.profiles, projects: st.projects, requests: st.requests, members: st.members, reports: st.reports, audit: st.audit, weights: st.weights, custom: st.customDisciplines }));
  const a = useStore.getState;
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('resumen');
  const [now] = useState(() => Date.now());
  const [q, setQ] = useState(''); const [w, setW] = useState(s.weights); const [disc, setDisc] = useState(''); const [error, setError] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const month = now - 30 * 864e5;
    const collabs = s.members.filter((m) => m.roleTitle !== 'Creador/a').length;
    const byDisc = DISCIPLINES.map((d) => ({ d, n: s.projects.filter((p) => p.category === d.id || p.roles.some((r) => r.discipline === d.id)).length + s.profiles.filter((p) => p.disciplines.includes(d.id)).length })).sort((x, y) => y.n - x.n).slice(0, 6);
    const cards: [string, number, string][] = [
      ['Colaboraciones creativas', collabs, 'Métrica principal: personas que se han unido a proyectos de otros'],
      ['Perfiles', s.profiles.length, `${s.profiles.filter((p) => +new Date(p.createdAt) > month).length} nuevos en 30 días`],
      ['Proyectos publicados', s.projects.length, `${s.projects.filter((p) => p.status === 'finalizado').length} finalizados`],
      ['Solicitudes de colaboración', s.requests.length, `${s.requests.filter((r) => r.status === 'aceptada').length} aceptadas`],
      ['Denuncias abiertas', s.reports.filter((r) => r.status === 'abierta').length, 'Pendientes de revisar'],
    ];
    return { cards, byDisc };
  }, [s, now]);

  if (me.role !== 'admin') return <div className="pt-10"><Empty icon={Shield} title="Acceso restringido" text="Este panel es solo para el equipo de ConnectArt." /></div>;
  const max = Math.max(1, ...metrics.byDisc.map((x) => x.n));
  const users = s.profiles.filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase()));
  const targetName = (k: string, id: string) => k === 'project' ? s.projects.find((p) => p.id === id)?.title : k === 'profile' ? s.profiles.find((p) => p.id === id)?.name : `${k} ${id}`;
  const targetHref = (k: string, id: string) => k === 'project' ? `/proyecto/?id=${id}` : k === 'profile' ? `/perfil/?id=${id}` : '#';
  const total = Object.values(w).reduce((x, y) => x + y, 0);

  return (
    <div className="animate-rise">
      <PageTitle title="Administración" sub="Panel del equipo de ConnectArt · datos de demostración" />
      <div role="tablist" className="scroll-x -mx-5 px-5 lg:mx-0 lg:px-0">{TABS.map(([v, l]) => <button key={v} role="tab" aria-selected={tab === v} className={`chip h-11 ${tab === v ? 'on' : ''}`} onClick={() => setTab(v)}>{l}</button>)}</div>
      <div className="mt-6">
        {tab === 'resumen' && (
          <div className="grid gap-6">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{metrics.cards.map(([l, n, sub], i) => <div key={l} className={`rounded-[22px] p-5 ${i === 0 ? 'bg-turquoise text-ink sm:col-span-2 lg:col-span-1' : 'surface'}`}><p className="text-sm font-medium">{l}</p><p className="mt-1 font-display text-5xl font-bold">{n}</p><p className={`text-sm ${i === 0 ? '' : 'text-muted'}`}>{sub}</p></div>)}</div>
            <section className="surface rounded-[22px] p-5"><h2 className="text-xl font-bold">Disciplinas más activas</h2>
              <ul className="mt-4 grid gap-3">{metrics.byDisc.map(({ d, n }) => <li key={d.id} className="grid grid-cols-[140px_1fr_32px] items-center gap-3 text-sm"><span className="truncate">{d.name}</span><span className="surface-2 h-3 overflow-hidden rounded-full"><span className="block h-full rounded-full bg-pink" style={{ width: `${(n / max) * 100}%` }} /></span><b className="text-right">{n}</b></li>)}</ul></section>
            <p className="caption">Usuarios activos y retención requieren el backend (eventos de sesión en Supabase). No se muestran cifras inventadas.</p>
          </div>
        )}
        {tab === 'moderacion' && (s.reports.length === 0 ? <Empty title="Sin denuncias" text="Nada que revisar." /> : (
          <ul className="grid gap-3">{s.reports.map((r) => (
            <li key={r.id} className="surface rounded-[22px] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2"><b>{r.reason}</b><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${r.status === 'abierta' ? 'bg-butter text-ink' : 'surface-2'}`}>{r.status}</span></div>
              <p className="caption mt-1">Sobre <Link className="underline" href={targetHref(r.target.kind, r.target.id)}>{targetName(r.target.kind, r.target.id)}</Link> · por {s.profiles.find((p) => p.id === r.reporterId)?.name} · {timeAgo(r.createdAt)}</p>
              {r.details && <p className="mt-2">{r.details}</p>}
              {r.status === 'abierta' && <div className="mt-3 flex flex-wrap gap-2">
                <button className="btn btn-primary min-h-10 text-sm" onClick={() => a().adminResolveReport(r.id, 'resuelta')}><Check size={16} /> Resolver</button>
                <button className="btn btn-soft min-h-10 text-sm" onClick={() => a().adminResolveReport(r.id, 'descartada')}><X size={16} /> Descartar</button>
                {r.target.kind === 'project' && <button className="btn btn-soft min-h-10 text-sm" onClick={() => { a().adminHideProject(r.target.id, true); a().adminResolveReport(r.id, 'resuelta'); }}><EyeOff size={16} /> Ocultar proyecto</button>}
                {r.target.kind === 'profile' && <button className="btn btn-soft min-h-10 text-sm text-danger" onClick={() => { a().adminSuspend(r.target.id, true); a().adminResolveReport(r.id, 'resuelta'); }}>Suspender cuenta</button>}
              </div>}
            </li>))}</ul>
        ))}
        {tab === 'usuarios' && (
          <>
            <label className="surface mb-3 flex h-12 items-center gap-3 rounded-full border border-line px-4"><Search size={18} className="text-muted" aria-hidden /><input className="flex-1 bg-transparent outline-none" placeholder="Buscar usuario" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar usuario" /></label>
            <ul className="surface divide-y divide-[var(--line)] rounded-[22px] px-4">{users.map((p) => <li key={p.id}><ProfileRow p={p} right={p.id === me.id ? <span className="caption">Tú</span> : <button className={`btn min-h-10 text-sm ${p.suspended ? 'btn-primary' : 'btn-soft text-danger'}`} onClick={() => a().adminSuspend(p.id, !p.suspended)}>{p.suspended ? 'Reactivar' : 'Suspender'}</button>} /></li>)}</ul>
          </>
        )}
        {tab === 'proyectos' && (
          <ul className="surface divide-y divide-[var(--line)] rounded-[22px] px-4">{s.projects.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 py-3"><Link href={`/proyecto/?id=${p.id}`} className="min-w-0 flex-1"><b className="block truncate">{p.title}</b><span className="caption">{disciplineName(p.category)} · {p.city}{p.hidden ? ' · oculto' : ''}</span></Link><StatusBadge status={p.status} />
              <button className="btn btn-ghost size-10 rounded-full p-0" aria-label={p.featured ? 'Quitar destacado' : 'Destacar'} aria-pressed={!!p.featured} onClick={() => a().adminFeature(p.id, !p.featured)}><Star size={18} className={p.featured ? 'fill-butter' : ''} /></button>
              <button className="btn btn-ghost size-10 rounded-full p-0" aria-label={p.hidden ? 'Mostrar' : 'Ocultar'} onClick={() => a().adminHideProject(p.id, !p.hidden)}>{p.hidden ? <Eye size={18} /> : <EyeOff size={18} />}</button></li>))}</ul>
        )}
        {tab === 'disciplinas' && (
          <div className="grid gap-4">
            <div className="flex flex-wrap gap-2">{DISCIPLINES.map((d) => <span key={d.id} className="chip">{d.name}</span>)}{s.custom.map((d) => <span key={d.id} className="chip on">{d.name}</span>)}</div>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const r = a().adminAddDiscipline(disc); if (!r.ok) return setError(r.error); setDisc(''); setError(null); a().toast('Disciplina añadida'); }}><input className="field flex-1" placeholder="Nueva disciplina" aria-label="Nueva disciplina" value={disc} onChange={(e) => setDisc(e.target.value)} /><button className="btn btn-primary">Añadir</button></form>
            <FormError error={error} />
          </div>
        )}
        {tab === 'config' && (
          <section className="surface max-w-2xl rounded-[22px] p-5">
            <h2 className="text-xl font-bold">Pesos del matching creativo</h2>
            <p className="caption mt-1">Algoritmo explicable. Los pesos se normalizan al total ({total}). Nunca se usan atributos sensibles.</p>
            <div className="mt-4 grid gap-4">{(Object.keys(W_LABEL) as (keyof MatchWeights)[]).map((k) => (
              <label key={k} className="grid gap-1"><span className="flex justify-between text-sm"><span>{W_LABEL[k]}</span><b>{w[k]}</b></span><input type="range" min={0} max={60} value={w[k]} className="accent-ink" onChange={(e) => setW({ ...w, [k]: +e.target.value })} /></label>))}</div>
            <div className="mt-5 flex gap-2"><button className="btn btn-primary" onClick={() => { a().adminWeights(w); a().toast('Pesos guardados'); }}>Guardar</button><button className="btn btn-soft" onClick={() => setW(DEFAULT_WEIGHTS)}>Valores por defecto</button></div>
          </section>
        )}
        {tab === 'registro' && (s.audit.length === 0 ? <Empty title="Sin acciones" text="Aquí quedará registrada cada acción administrativa." /> : (
          <ul className="surface divide-y divide-[var(--line)] rounded-[22px] px-4 text-sm">{s.audit.map((l) => <li key={l.id} className="flex justify-between gap-3 py-3"><span><b>{l.action}</b> <span className="text-muted">· {l.target.slice(0, 60)}</span></span><span className="caption whitespace-nowrap">{timeAgo(l.at)}</span></li>)}</ul>
        ))}
      </div>
    </div>
  );
}
