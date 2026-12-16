'use client';
import { useState } from 'react';
import { useList } from '@/lib/store';
import { ProjectCard, ProfileCard, OpportunityCard, EventCard } from '@/components/cards';
import { OpportunitySheet } from '@/components/OpportunitySheet';
import { PageTitle, Empty } from '@/components/ui';

export default function Saved() {
  const saved = useList((s) => s.saved);
  const projects = useList((s) => s.projects); const profiles = useList((s) => s.profiles); const opps = useList((s) => s.opportunities); const events = useList((s) => s.events);
  const [opp, setOpp] = useState<string | null>(null);
  const pick = <T extends { id: string }>(kind: string, list: T[]) => saved.filter((x) => x.kind === kind).map((x) => list.find((y) => y.id === x.id)).filter(Boolean) as T[];
  const ps = pick('project', projects), pr = pick('profile', profiles), op = pick('opportunity', opps), ev = pick('event', events);
  return (
    <div className="animate-rise">
      <PageTitle title="Guardados" />
      {!saved.length && <Empty title="Nada guardado aún" text="Guarda proyectos, perfiles y oportunidades para volver a ellos." />}
      {ps.length > 0 && <><h2 className="mb-3 mt-2 text-2xl font-bold">Proyectos</h2><div className="grid gap-4 sm:grid-cols-2">{ps.map((p) => <ProjectCard key={p.id} p={p} />)}</div></>}
      {pr.length > 0 && <><h2 className="mb-3 mt-8 text-2xl font-bold">Perfiles</h2><div className="grid gap-4 sm:grid-cols-2">{pr.map((p) => <ProfileCard key={p.id} p={p} />)}</div></>}
      {op.length > 0 && <><h2 className="mb-3 mt-8 text-2xl font-bold">Oportunidades</h2><div className="grid gap-3">{op.map((o) => <OpportunityCard key={o.id} o={o} onOpen={() => setOpp(o.id)} />)}</div></>}
      {ev.length > 0 && <><h2 className="mb-3 mt-8 text-2xl font-bold">Eventos</h2><div className="grid gap-3">{ev.map((e) => <EventCard key={e.id} e={e} />)}</div></>}
      <OpportunitySheet id={opp} onClose={() => setOpp(null)} />
    </div>
  );
}
