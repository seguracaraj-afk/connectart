'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { useStore, useMe } from '@/lib/store';
import { DISCIPLINES, CITIES } from '@/lib/disciplines';
import { OPP_LABEL } from '@/components/cards';
import { PageTitle, FormError, Empty } from '@/components/ui';
import type { Opportunity } from '@/lib/types';

export default function NewOpportunity() {
  const me = useMe()!; const create = useStore((s) => s.createOpportunity); const toast = useStore((s) => s.toast); const router = useRouter();
  const [f, setF] = useState({ title: '', category: 'convocatoria' as Opportunity['category'], city: me.city, deadline: '', description: '', paid: false, disciplines: [] as string[], promoted: false });
  const [error, setError] = useState<string | null>(null);
  if (me.role === 'user') return <div className="pt-10"><Empty icon={Lock} title="Solo organizadores autorizados" text="Para publicar oportunidades, tu cuenta debe estar verificada como organizador por el equipo de ConnectArt." /></div>;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.deadline) return setError('Indica la fecha límite.');
    const r = create(f); if (!r.ok) return setError(r.error);
    toast('Oportunidad publicada'); router.push('/explorar/?tab=oportunidades');
  };
  return (
    <div className="animate-rise">
      <PageTitle title="Publicar una oportunidad" sub="Castings, convocatorias, empleo creativo, talleres…" />
      <form onSubmit={submit} className="grid max-w-2xl gap-5" noValidate>
        <div><label className="label" htmlFor="t">Título</label><input id="t" className="field" maxLength={90} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className="label" htmlFor="c">Categoría</label><select id="c" className="field" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as Opportunity['category'] })}>{Object.entries(OPP_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <div><label className="label" htmlFor="ci">Ciudad</label><select id="ci" className="field" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })}>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className="label" htmlFor="dl">Fecha límite</label><input id="dl" type="date" className="field" value={f.deadline} onChange={(e) => setF({ ...f, deadline: e.target.value })} /></div>
        </div>
        <div><label className="label" htmlFor="d">Descripción y requisitos</label><textarea id="d" className="field min-h-32" maxLength={1500} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
        <fieldset><legend className="label">Disciplinas</legend><div className="flex flex-wrap gap-2">{DISCIPLINES.map((d) => <button key={d.id} type="button" className="chip" aria-pressed={f.disciplines.includes(d.id)} onClick={() => setF({ ...f, disciplines: f.disciplines.includes(d.id) ? f.disciplines.filter((x) => x !== d.id) : [...f.disciplines, d.id] })}>{d.name}</button>)}</div></fieldset>
        <label className="flex items-center gap-3"><input type="checkbox" className="size-5 accent-ink" checked={f.paid} onChange={(e) => setF({ ...f, paid: e.target.checked })} />Es remunerada</label>
        <label className="flex items-center gap-3 text-muted"><input type="checkbox" className="size-5" disabled />Promocionar (futuro: ConnectArt Pro; sin cobros en el MVP)</label>
        <FormError error={error} />
        <button className="btn btn-primary h-14 justify-self-start px-8">Publicar</button>
      </form>
    </div>
  );
}
