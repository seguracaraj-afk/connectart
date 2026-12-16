'use client';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, LayoutGrid, List, Map as MapIcon, X, Sparkles } from 'lucide-react';
import { useStore, useMe, useList, visibleProfiles, visibleProjects } from '@/lib/store';
import { matchForProject, sentence } from '@/lib/match';
import { DISCIPLINES, CITIES, INTERESTS, disciplineName } from '@/lib/disciplines';
import { ProfileCard, ProfileRow, ProjectCard, OpportunityCard, EventCard, Availability, OPP_LABEL } from '@/components/cards';
import { PageTitle, Sheet, Empty, Loading } from '@/components/ui';
import { OpportunitySheet } from '@/components/OpportunitySheet';
import type { Availability as Av, Compensation, Experience, Modality, Opportunity, ProjectStatus } from '@/lib/types';

const TalentMap = dynamic(() => import('@/components/TalentMap'), { ssr: false, loading: () => <div className="skeleton h-[460px]" /> });

const TABS = [['talento', 'Talento'], ['proyectos', 'Proyectos'], ['oportunidades', 'Oportunidades'], ['eventos', 'Eventos']] as const;
type Tab = (typeof TABS)[number][0];

interface Filters { disciplines: string[]; specialty: string; city: string; distance: number; experience: Experience | ''; availability: Av | ''; modality: Modality | ''; compensation: Compensation | ''; interests: string[] }
const EMPTY: Filters = { disciplines: [], specialty: '', city: '', distance: 0, experience: '', availability: '', modality: '', compensation: '', interests: [] };

const km = (a: [number, number], b: [number, number]) => {
  const R = 6371, dLat = ((b[0] - a[0]) * Math.PI) / 180, dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export default function ExplorePage() { return <Suspense fallback={<Loading />}><Explore /></Suspense>; }

function Explore() {
  const params = useSearchParams(); const router = useRouter();
  const me = useMe()!;
  const profiles = useList(visibleProfiles); const projects = useList(visibleProjects);
  const opportunities = useList((s) => s.opportunities); const events = useList((s) => [...s.events].sort((a, b) => a.date.localeCompare(b.date)));
  const weights = useStore((s) => s.weights); const members = useList((s) => s.members);
  const [tab, setTab] = useState<Tab>((params.get('tab') as Tab) || 'talento');
  const [q, setQ] = useState(params.get('q') ?? '');
  const [f, setF] = useState<Filters>({ ...EMPTY, disciplines: params.get('d') ? [params.get('d')!] : [] });
  const [view, setView] = useState<'cards' | 'list' | 'map'>('cards');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [status, setStatus] = useState<ProjectStatus | ''>('');
  const [oppCat, setOppCat] = useState<Opportunity['category'] | ''>('');
  const [opp, setOpp] = useState<string | null>(params.get('op'));
  const myProjects = projects.filter((p) => p.ownerId === me.id && p.callOpen);
  const [forProject, setForProject] = useState<string>(params.get('for') ?? '');
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (params.get('focus')) searchRef.current?.focus(); }, [params]);

  const changeTab = (t: Tab) => { setTab(t); router.replace(`/explorar/?tab=${t}`, { scroll: false }); };
  const active = Object.entries(f).filter(([, v]) => (Array.isArray(v) ? v.length : v)).length;

  const talent = useMemo(() => {
    const nq = norm(q);
    return profiles.filter((p) => p.id !== me.id).filter((p) =>
      (!nq || norm(`${p.name} ${p.bio} ${p.skills.join(' ')} ${p.disciplines.map(disciplineName).join(' ')} ${p.city}`).includes(nq)) &&
      (!f.disciplines.length || p.disciplines.some((d) => f.disciplines.includes(d))) &&
      (!f.specialty || p.skills.some((s) => norm(s).includes(norm(f.specialty)))) &&
      (!f.city || p.city === f.city) &&
      (!f.distance || km(me.approx, p.approx) <= f.distance) &&
      (!f.experience || p.experience === f.experience) &&
      (!f.availability || p.availability === f.availability) &&
      (!f.modality || p.modality === f.modality || p.modality === 'ambas') &&
      (!f.compensation || p.compensation === f.compensation || p.compensation === 'ambas') &&
      (!f.interests.length || p.interests.some((i) => f.interests.includes(i))));
  }, [profiles, q, f, me]);

  const matches = useMemo(() => {
    const p = projects.find((x) => x.id === forProject); if (!p) return [];
    const excluded = members.filter((m) => m.projectId === p.id).map((m) => m.profileId);
    return matchForProject(p, me, talent, weights, excluded).slice(0, 6);
  }, [forProject, projects, me, talent, weights, members]);

  const projectList = useMemo(() => { const nq = norm(q); return projects.filter((p) => (!status || p.status === status) && (!f.disciplines.length || f.disciplines.includes(p.category) || p.roles.some((r) => f.disciplines.includes(r.discipline))) && (!nq || norm(`${p.title} ${p.tagline} ${p.description} ${p.city} ${p.roles.map((r) => r.title).join(' ')}`).includes(nq))); }, [projects, q, status, f.disciplines]);
  const oppList = useMemo(() => { const nq = norm(q); return opportunities.filter((o) => (!oppCat || o.category === oppCat) && (!nq || norm(`${o.title} ${o.description} ${o.city}`).includes(nq))).sort((a, b) => Number(!!b.promoted) - Number(!!a.promoted) || a.deadline.localeCompare(b.deadline)); }, [opportunities, q, oppCat]);
  const eventList = useMemo(() => { const nq = norm(q); return events.filter((e) => !nq || norm(`${e.title} ${e.city} ${e.place}`).includes(nq)); }, [events, q]);

  return (
    <div className="animate-rise">
      <PageTitle title="Explorar" sub="Diferentes talentos. Infinitas posibilidades." />
      <div className="flex gap-2">
        <label className="surface flex h-13 flex-1 items-center gap-3 rounded-full border border-line px-5" style={{ height: 52 }}>
          <Search size={20} className="text-muted" aria-hidden />
          <input ref={searchRef} type="search" className="h-full flex-1 bg-transparent outline-none" placeholder={tab === 'talento' ? 'Nombre, disciplina o habilidad' : 'Buscar'} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" />
          {q && <button onClick={() => setQ('')} aria-label="Borrar búsqueda"><X size={18} /></button>}
        </label>
        {(tab === 'talento' || tab === 'proyectos') && (
          <button className="btn btn-soft relative size-[52px] rounded-full p-0" onClick={() => setFiltersOpen(true)} aria-label={`Filtros${active ? `, ${active} activos` : ''}`}>
            <SlidersHorizontal size={20} />{active > 0 && <span className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-pink text-[11px] font-bold text-ink">{active}</span>}
          </button>
        )}
      </div>
      <div role="tablist" className="scroll-x -mx-5 mt-4 px-5 lg:mx-0 lg:px-0">
        {TABS.map(([v, l]) => <button key={v} role="tab" aria-selected={tab === v} className={`chip h-11 ${tab === v ? 'on' : ''}`} onClick={() => changeTab(v)}>{l}</button>)}
      </div>

      {tab === 'talento' && (
        <section className="mt-4">
          {myProjects.length > 0 && (
            <div className="mb-5 rounded-[22px] bg-gradient-to-br from-pink/50 via-lavender/40 to-turquoise/40 p-4 text-ink">
              <label className="flex flex-wrap items-center gap-3 font-medium"><Sparkles size={20} aria-hidden /> Buscar equipo para
                <select className="field w-auto flex-1 border-ink/20 bg-canvas/80 py-2 text-ink" value={forProject} onChange={(e) => setForProject(e.target.value)}>
                  <option value="">— elige uno de tus proyectos —</option>{myProjects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
              </label>
              {forProject && <p className="mt-2 text-sm">Afinidad calculada con un algoritmo explicable: disciplinas complementarias {weights.disciplines} %, intereses {weights.interests} %, disponibilidad {weights.availability} %, ubicación y modalidad {weights.location} %, preferencias {weights.preferences} %.</p>}
            </div>
          )}
          {forProject ? (
            matches.length ? <div className="grid gap-4 sm:grid-cols-2">{matches.map((m) => <ProfileCard key={m.profile.id} p={m.profile} score={m.score} reason={`Para el rol «${m.role?.title}». ${sentence(m.reasons)}`} />)}</div>
              : <Empty title="Sin coincidencias" text="Prueba a quitar filtros o a abrir más roles en tu proyecto." />
          ) : (
            <>
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-muted">{talent.length} {talent.length === 1 ? 'perfil' : 'perfiles'}</p>
                <div className="surface-2 flex rounded-full p-1" role="group" aria-label="Vista">
                  {([['cards', LayoutGrid, 'Tarjetas'], ['list', List, 'Lista'], ['map', MapIcon, 'Mapa']] as const).map(([v, Icon, l]) => (
                    <button key={v} className={`grid size-10 place-items-center rounded-full ${view === v ? 'surface shadow-sm' : 'text-muted'}`} aria-pressed={view === v} aria-label={l} onClick={() => setView(v)}><Icon size={18} /></button>
                  ))}
                </div>
              </div>
              {!talent.length ? <Empty title="Nadie con esos filtros" text="Amplía la búsqueda: el talento no entiende de etiquetas." action={<button className="btn btn-soft" onClick={() => { setF(EMPTY); setQ(''); }}>Quitar filtros</button>} />
                : view === 'cards' ? <div className="grid gap-4 sm:grid-cols-2">{talent.map((p) => <ProfileCard key={p.id} p={p} />)}</div>
                : view === 'list' ? <div className="surface divide-y divide-[var(--line)] rounded-[22px] px-4">{talent.map((p) => <ProfileRow key={p.id} p={p} right={<Availability value={p.availability} />} />)}</div>
                : <><TalentMap points={talent.filter((p) => p.showOnMap).map((p) => ({ id: p.id, lat: p.approx[0], lng: p.approx[1], title: p.name, sub: `${p.disciplines.map(disciplineName).join(', ')} · ${p.city}`, href: `/perfil/?id=${p.id}`, color: '#F4B5F5', approximate: true }))} center={CITIES[me.city] ?? CITIES['Almería']} zoom={me.city === 'Almería' ? 12 : 7} />
                    <p className="mt-2 text-sm text-muted">Zonas aproximadas (±1 km) y solo de quien ha activado «aparecer en el mapa». Nunca mostramos domicilios.</p></>}
            </>
          )}
        </section>
      )}

      {tab === 'proyectos' && (
        <section className="mt-4">
          <div className="scroll-x mb-4">{([['', 'Todos'], ['idea', 'Idea inicial'], ['buscando', 'Buscando colaboradores'], ['desarrollo', 'En desarrollo'], ['finalizado', 'Finalizados']] as const).map(([v, l]) => <button key={v} className="chip" aria-pressed={status === v} onClick={() => setStatus(v)}>{l}</button>)}</div>
          {projectList.length ? <div className="grid gap-5 sm:grid-cols-2">{projectList.map((p, i) => <div key={p.id} className={i % 5 === 0 ? 'sm:col-span-2' : ''}><ProjectCard p={p} size={i % 5 === 0 ? 'lg' : 'md'} /></div>)}</div>
            : <Empty title="Sin proyectos" text="No hay proyectos con estos criterios. ¿Y si publicas el tuyo?" />}
        </section>
      )}

      {tab === 'oportunidades' && (
        <section className="mt-4">
          <div className="scroll-x mb-4"><button className="chip" aria-pressed={oppCat === ''} onClick={() => setOppCat('')}>Todas</button>{(Object.keys(OPP_LABEL) as Opportunity['category'][]).map((c) => <button key={c} className="chip" aria-pressed={oppCat === c} onClick={() => setOppCat(c)}>{OPP_LABEL[c]}</button>)}</div>
          {oppList.length ? <div className="grid gap-3 lg:grid-cols-2">{oppList.map((o) => <OpportunityCard key={o.id} o={o} onOpen={() => setOpp(o.id)} />)}</div> : <Empty title="Sin oportunidades" text="Vuelve pronto: los organizadores publican convocatorias nuevas cada semana." />}
          {me.role !== 'user' && <Link href="/crear/oportunidad/" className="btn btn-primary mt-5">Publicar una oportunidad</Link>}
        </section>
      )}

      {tab === 'eventos' && <section className="mt-4 grid gap-3 lg:grid-cols-2">{eventList.map((e) => <EventCard key={e.id} e={e} />)}</section>}

      <OpportunitySheet id={opp} onClose={() => setOpp(null)} />
      <FiltersSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} f={f} setF={setF} count={tab === 'talento' ? talent.length : projectList.length} />
    </div>
  );
}

function FiltersSheet({ open, onClose, f, setF, count }: { open: boolean; onClose: () => void; f: Filters; setF: (f: Filters) => void; count: number }) {
  const tog = (k: 'disciplines' | 'interests', v: string) => setF({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] });
  const seg = <K extends 'experience' | 'availability' | 'modality' | 'compensation'>(k: K, opts: [Filters[K], string][]) => (
    <div className="flex flex-wrap gap-2">{opts.map(([v, l]) => <button key={String(v)} type="button" className="chip" aria-pressed={f[k] === v} onClick={() => setF({ ...f, [k]: f[k] === v ? '' : v })}>{l}</button>)}</div>
  );
  return (
    <Sheet open={open} onClose={onClose} title="Filtros" wide>
      <div className="grid gap-6">
        <fieldset><legend className="label">Disciplina</legend><div className="flex flex-wrap gap-2">{DISCIPLINES.map((d) => <button key={d.id} type="button" className="chip" aria-pressed={f.disciplines.includes(d.id)} onClick={() => tog('disciplines', d.id)}>{d.name}</button>)}</div></fieldset>
        <div><label className="label" htmlFor="spec">Especialidad o habilidad</label><input id="spec" className="field" placeholder="Ej.: mezcla, retrato, patronaje…" value={f.specialty} onChange={(e) => setF({ ...f, specialty: e.target.value })} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="city">Ubicación</label><select id="city" className="field" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })}><option value="">Cualquier ciudad</option>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className="label" htmlFor="dist">Distancia aproximada: {f.distance ? `${f.distance} km` : 'sin límite'}</label><input id="dist" type="range" min={0} max={600} step={10} className="w-full accent-ink" value={f.distance} onChange={(e) => setF({ ...f, distance: +e.target.value })} /></div>
        </div>
        <fieldset><legend className="label">Experiencia</legend>{seg('experience', [['emergente', 'Emergente'], ['intermedio', 'Intermedia'], ['profesional', 'Profesional']])}</fieldset>
        <fieldset><legend className="label">Disponibilidad</legend>{seg('availability', [['disponible', 'Disponible'], ['abierto', 'Abierto a propuestas'], ['ocupado', 'Ocupado']])}</fieldset>
        <fieldset><legend className="label">Modalidad</legend>{seg('modality', [['presencial', 'Presencial'], ['online', 'Online'], ['ambas', 'Ambas']])}</fieldset>
        <fieldset><legend className="label">Colaboración</legend>{seg('compensation', [['remunerada', 'Remunerada'], ['voluntaria', 'Voluntaria'], ['ambas', 'Ambas']])}</fieldset>
        <fieldset><legend className="label">Intereses creativos</legend><div className="flex flex-wrap gap-2">{INTERESTS.map((i) => <button key={i} type="button" className="chip" aria-pressed={f.interests.includes(i)} onClick={() => tog('interests', i)}>{i}</button>)}</div></fieldset>
        <div className="sticky bottom-0 flex gap-2 bg-[var(--surface)] pt-2"><button className="btn btn-soft" onClick={() => setF(EMPTY)}>Limpiar</button><button className="btn btn-primary flex-1" onClick={onClose}>Ver {count} resultados</button></div>
      </div>
    </Sheet>
  );
}
