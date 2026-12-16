'use client';
import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useMe, useList, visibleProfiles, visibleProjects } from '@/lib/store';
import { CITIES, disciplineName } from '@/lib/disciplines';
import { PageTitle } from '@/components/ui';
import type { MapPoint } from '@/components/TalentMap';

const TalentMap = dynamic(() => import('@/components/TalentMap'), { ssr: false, loading: () => <div className="skeleton h-[520px]" /> });
const LAYERS = [
  ['artistas', 'Artistas', '#F4B5F5'], ['proyectos', 'Proyectos', '#40EEF2'], ['eventos', 'Eventos y exposiciones', '#F5F5AF'], ['espacios', 'Galerías, estudios y espacios', '#D4B5F5'],
] as const;
type Layer = (typeof LAYERS)[number][0];

export default function MapPage() {
  const me = useMe()!;
  const profiles = useList(visibleProfiles); const projects = useList(visibleProjects);
  const events = useList((s) => s.events); const places = useList((s) => s.places);
  const [on, setOn] = useState<Layer[]>(['artistas', 'proyectos', 'eventos', 'espacios']);
  const [city, setCity] = useState(me.city in CITIES ? me.city : 'Almería');
  const color = (l: Layer) => LAYERS.find((x) => x[0] === l)![2];
  const points = useMemo<MapPoint[]>(() => [
    ...(on.includes('artistas') ? profiles.filter((p) => p.showOnMap && p.id !== me.id).map((p) => ({ id: p.id, lat: p.approx[0], lng: p.approx[1], title: p.name, sub: p.disciplines.map(disciplineName).join(', '), href: `/perfil/?id=${p.id}`, color: color('artistas'), approximate: true })) : []),
    ...(on.includes('proyectos') ? projects.filter((p) => p.modality !== 'online').map((p) => ({ id: p.id, lat: p.approx[0], lng: p.approx[1], title: p.title, sub: `Proyecto · ${p.city}`, href: `/proyecto/?id=${p.id}`, color: color('proyectos') })) : []),
    ...(on.includes('eventos') ? events.map((e) => ({ id: e.id, lat: e.approx[0], lng: e.approx[1], title: e.title, sub: `${e.place} · ${e.date.split('-').reverse().join('/')}`, href: '/explorar/?tab=eventos', color: color('eventos') })) : []),
    ...(on.includes('espacios') ? places.map((p) => ({ id: p.id, lat: p.approx[0], lng: p.approx[1], title: p.name, sub: { galeria: 'Galería', estudio: 'Estudio', espacio: 'Espacio creativo' }[p.kind], href: '/mapa/', color: color('espacios') })) : []),
  ], [on, profiles, projects, events, places, me.id]);
  return (
    <div className="animate-rise">
      <PageTitle title="Mapa creativo" sub="Descubre quién crea cerca de ti." />
      <div className="mb-3 flex flex-wrap gap-2">{LAYERS.map(([v, l, c]) => <button key={v} className="chip" aria-pressed={on.includes(v)} onClick={() => setOn(on.includes(v) ? on.filter((x) => x !== v) : [...on, v])}><span className="size-3 rounded-full border border-ink/30" style={{ background: c }} />{l}</button>)}</div>
      <label className="mb-3 flex items-center gap-2 text-sm"><span className="text-muted">Centrar en</span><select className="field w-auto py-2" value={city} onChange={(e) => setCity(e.target.value)}>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select></label>
      <TalentMap key={city} points={points} center={CITIES[city]} zoom={city === 'Almería' ? 12 : 11} height={520} />
      <p className="caption mt-3">Las personas aparecen en una zona aproximada solo si lo han activado. Espacios y eventos son de demostración. Teselas © OpenStreetMap (requiere conexión).</p>
    </div>
  );
}
