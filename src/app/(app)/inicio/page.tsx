'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Search, ArrowRight, Inbox, Sparkles } from 'lucide-react';
import { useStore, useMe, useList, visibleProjects, visibleProfiles } from '@/lib/store';
import { matchProfiles, sentence } from '@/lib/match';
import { DISCIPLINES, disciplineName } from '@/lib/disciplines';
import { Art, Avatar } from '@/components/Art';
import { ProjectCard, ProfileCard, OpportunityCard, EventCard } from '@/components/cards';
import { SectionHead, DisciplineIcon, DemoTag, timeAgo } from '@/components/ui';
import { TopActions } from '@/components/Shell';
import { OpportunitySheet } from '@/components/OpportunitySheet';
import { FromInstagram } from '@/components/FromInstagram';
import { MOTTO } from '@/components/Brand';
import { t } from '@/lib/i18n';

export default function Home() {
  const me = useMe()!; const router = useRouter();
  const projects = useList(visibleProjects); const profiles = useList(visibleProfiles);
  const weights = useStore((s) => s.weights);
  const opportunities = useList((s) => s.opportunities.filter((o) => o.deadline >= new Date().toISOString().slice(0, 10)));
  const events = useList((s) => [...s.events].sort((a, b) => a.date.localeCompare(b.date)).filter((e) => e.date >= new Date().toISOString().slice(0, 10)).slice(0, 2));
  const portfolio = useList((s) => s.portfolio.filter((p) => p.profileId !== s.session.userId).slice(0, 7));
  const pending = useList((s) => s.requests.filter((r) => r.status === 'pendiente' && s.projects.some((p) => p.id === r.projectId && p.ownerId === s.session.userId)));
  const members = useList((s) => s.members);
  const [q, setQ] = useState(''); const [opp, setOpp] = useState<string | null>(null);

  const recommended = useMemo(() => projects
    .filter((p) => p.ownerId !== me.id && p.callOpen && p.status !== 'finalizado')
    .map((p) => ({ p, s: p.roles.filter((r) => r.open && me.disciplines.includes(r.discipline)).length * 3 + (me.interests.some((i) => p.tagline.toLowerCase().includes(i.toLowerCase().slice(0, 5))) ? 1 : 0) + (p.city === me.city ? 1 : 0) }))
    .sort((a, b) => b.s - a.s).map((x) => x.p).slice(0, 6), [projects, me]);
  const myWanted = useMemo(() => projects.filter((p) => p.ownerId === me.id).flatMap((p) => p.roles.filter((r) => r.open).map((r) => r.discipline)), [projects, me.id]);
  const compatible = useMemo(() => matchProfiles(me, profiles, myWanted, weights).slice(0, 4), [me, profiles, myWanted, weights]);
  const featured = projects.find((p) => p.featured && p.ownerId !== me.id) ?? projects[0];
  const activity = useMemo(() => {
    const joined = members.filter((m) => m.roleTitle !== 'Creador/a').map((m) => ({ at: m.joinedAt, who: m.profileId, text: `se unió a «${projects.find((p) => p.id === m.projectId)?.title ?? 'un proyecto'}» como ${m.roleTitle.toLowerCase()}`, href: `/proyecto/?id=${m.projectId}` }));
    const created = projects.map((p) => ({ at: p.createdAt, who: p.ownerId, text: p.status === 'finalizado' ? `terminó «${p.title}»` : `publicó «${p.title}»`, href: `/proyecto/?id=${p.id}` }));
    return [...joined, ...created].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);
  }, [members, projects]);
  const first = me.name.split(' ')[0];

  return (
    <div className="animate-rise">
      <header className="flex items-start justify-between gap-4 pt-6 lg:pt-10">
        <h1 className="max-w-[16ch] text-[34px] font-bold sm:text-[46px]">{t('home.greeting', { name: first })}</h1>
        <div className="lg:hidden"><TopActions /></div>
      </header>

      <form className="surface mt-6 flex h-14 items-center gap-3 rounded-full border border-line px-5" onSubmit={(e) => { e.preventDefault(); router.push(`/explorar/?q=${encodeURIComponent(q)}`); }} role="search">
        <Search size={20} className="text-muted" aria-hidden />
        <input className="h-full flex-1 bg-transparent outline-none" placeholder="Busca artistas, proyectos u oportunidades" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar en ConnectArt" />
      </form>

      {pending.length > 0 && (
        <Link href={`/proyecto/?id=${pending[0].projectId}`} className="mt-5 flex items-center gap-4 rounded-[22px] bg-butter p-4 text-ink">
          <Inbox size={24} aria-hidden />
          <span className="flex-1"><b>Tienes {pending.length} {pending.length === 1 ? 'solicitud' : 'solicitudes'} de colaboración</b><span className="block text-sm opacity-80">Revísalas y forma tu equipo.</span></span>
          <ArrowRight size={20} aria-hidden />
        </Link>
      )}

      {/* Banner creativo destacado */}
      {featured && (
        <section className="relative mt-6 overflow-hidden rounded-[30px] text-ink">
          <div className="absolute inset-0"><Art seed={featured.seed + 3} kind="fluid" /></div>
          <div className="relative grid gap-4 p-6 sm:p-9">
            <span className="text-sm font-medium">Proyecto destacado {featured.demo && <DemoTag className="ml-1" />}</span>
            <h2 className="max-w-[18ch] text-[32px] font-bold sm:text-[44px]">{featured.title}</h2>
            <p className="max-w-[44ch] text-[17px]">{featured.tagline}. Buscan {featured.roles.filter((r) => r.open).map((r) => r.title.toLowerCase()).slice(0, 2).join(' y ') || 'equipo'}.</p>
            <div className="flex flex-wrap gap-3">
              <Link href={`/proyecto/?id=${featured.id}`} className="btn bg-ink text-canvas">Ver proyecto <ArrowRight size={18} /></Link>
              <Link href="/crear/proyecto/" className="btn bg-canvas/80 text-ink">Publicar el mío</Link>
            </div>
          </div>
        </section>
      )}

      <SectionHead title="Proyectos para ti" action={<Link href="/explorar/?tab=proyectos" className="btn btn-ghost min-h-10 px-3 text-sm">Ver todos <ArrowRight size={16} /></Link>} />
      <div className="scroll-x -mx-5 px-5 lg:mx-0 lg:px-0">{recommended.map((p) => <ProjectCard key={p.id} p={p} size="sm" />)}</div>

      <SectionHead title="Artistas compatibles" action={<Link href="/explorar/" className="btn btn-ghost min-h-10 px-3 text-sm">Explorar <ArrowRight size={16} /></Link>} />
      <p className="-mt-1 mb-4 text-sm text-muted"><Sparkles size={14} className="mr-1 inline" aria-hidden />Sugerencias por disciplinas complementarias, intereses y disponibilidad. No valoran la calidad de nadie.</p>
      <div className="grid gap-4 sm:grid-cols-2">{compatible.map((m) => <ProfileCard key={m.profile.id} p={m.profile} reason={sentence(m.reasons)} />)}</div>

      <SectionHead title="Disciplinas" />
      <div className="scroll-x -mx-5 px-5 lg:mx-0 lg:flex-wrap lg:px-0">
        {DISCIPLINES.filter((d) => d.id !== 'otras').map((d) => <Link key={d.id} href={`/explorar/?d=${d.id}`} className="chip h-11"><DisciplineIcon id={d.id} size={17} />{d.name}</Link>)}
      </div>

      <div className="grid gap-x-8 lg:grid-cols-2">
        <section>
          <SectionHead title="Nuevas oportunidades" action={<Link href="/explorar/?tab=oportunidades" className="btn btn-ghost min-h-10 px-3 text-sm">Ver todas <ArrowRight size={16} /></Link>} />
          <div className="grid gap-3">{opportunities.slice(0, 3).map((o) => <OpportunityCard key={o.id} o={o} onOpen={() => setOpp(o.id)} />)}</div>
        </section>
        <section>
          <SectionHead title="Eventos próximos" action={<Link href="/explorar/?tab=eventos" className="btn btn-ghost min-h-10 px-3 text-sm">Agenda <ArrowRight size={16} /></Link>} />
          <div className="grid gap-3">{events.map((e) => <EventCard key={e.id} e={e} />)}</div>
        </section>
      </div>

      <FromInstagram />

      <SectionHead title="Obras recientes" />
      <div className="columns-2 gap-3 sm:columns-3 [&>*]:mb-3">
        {portfolio.map((it) => (
          <Link key={it.id} href={`/perfil/?id=${it.profileId}`} className="group block break-inside-avoid">
            <div className={`overflow-hidden rounded-[20px] ${it.ratio === 'tall' ? 'aspect-[3/4]' : it.ratio === 'wide' ? 'aspect-[4/3]' : 'aspect-square'}`}><Art seed={it.seed} discipline={it.discipline} label={it.title} /></div>
            <p className="mt-2 text-sm"><b>{it.title}</b><span className="text-muted"> — {profiles.find((p) => p.id === it.profileId)?.name}, {it.year}</span></p>
          </Link>
        ))}
      </div>

      <SectionHead title="Actividad de la comunidad" />
      <ul className="surface divide-y divide-[var(--line)] rounded-[22px] px-4">
        {activity.map((a, i) => { const who = profiles.find((p) => p.id === a.who); return who && (
          <li key={i}><Link href={a.href} className="flex items-center gap-3 py-3"><Avatar profile={who} size={36} /><span className="flex-1 text-[15px]"><b>{who.name}</b> {a.text}</span><span className="caption whitespace-nowrap">{timeAgo(a.at)}</span></Link></li>
        ); })}
      </ul>
      <p className="mt-10 text-center"><span className="series text-3xl">«Cree siempre en ti; y si alguna vez dudas, nosotros te lo recordaremos.»</span><span className="mt-2 block text-sm text-muted">{MOTTO} · {disciplineName(me.disciplines[0] ?? 'otras')} en {me.city}</span></p>
      <OpportunitySheet id={opp} onClose={() => setOpp(null)} />
    </div>
  );
}
