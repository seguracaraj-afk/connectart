'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Plus, Trash2 } from 'lucide-react';
import { useStore, useMe } from '@/lib/store';
import { DISCIPLINES, CITIES, INTERESTS } from '@/lib/disciplines';
import { readImage } from '@/lib/files';
import { Art, Avatar } from '@/components/Art';
import { PageTitle, FormError, Toggle } from '@/components/ui';
import type { Availability, Compensation, ContactPolicy, Experience, Modality } from '@/lib/types';

export default function EditProfile() {
  const me = useMe()!; const update = useStore((s) => s.updateProfile); const toast = useStore((s) => s.toast); const router = useRouter();
  const [f, setF] = useState({ ...me, skillsText: me.skills.join(', ') });
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const tog = (k: 'disciplines' | 'interests', v: string) => set(k, f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v]);
  const img = async (file: File | undefined, k: 'avatar' | 'cover') => { if (!file) return; try { set(k, await readImage(file, k === 'avatar' ? 400 : 1400)); } catch (e) { setError((e as Error).message); } };
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.disciplines.length) return setError('Elige al menos una disciplina.');
    const { skillsText, ...rest } = f;
    const r = update({ ...rest, skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 12), links: f.links.filter((l) => l.url.trim()) });
    if (!r.ok) return setError(r.error);
    toast('Perfil actualizado'); router.push('/perfil/');
  };
  return (
    <div className="animate-rise">
      <PageTitle title="Editar perfil" sub="Tu tarjeta de presentación profesional." />
      <form onSubmit={save} className="grid max-w-3xl gap-6" noValidate>
        <div className="relative">
          <div className="h-36 overflow-hidden rounded-[24px]">{f.cover ? <img src={f.cover} alt="Portada" className="h-full w-full object-cover" /> : <Art seed={f.seed + 1} kind="fluid" />}</div>
          <label className="btn absolute right-3 top-3 cursor-pointer bg-canvas/85 text-ink"><Upload size={16} /> Portada<input type="file" accept="image/*" className="sr-only" onChange={(e) => img(e.target.files?.[0], 'cover')} /></label>
          <div className="-mt-10 ml-4 flex items-end gap-3"><span className="rounded-full border-4 border-[var(--bg)]"><Avatar profile={f} size={88} /></span>
            <label className="btn btn-soft cursor-pointer"><Upload size={16} /> Foto<input type="file" accept="image/*" className="sr-only" onChange={(e) => img(e.target.files?.[0], 'avatar')} /></label>
            {f.avatar && <button type="button" className="btn btn-ghost" onClick={() => set('avatar', undefined)}>Quitar foto</button>}</div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="n">Nombre artístico</label><input id="n" className="field" maxLength={50} value={f.name} onChange={(e) => set('name', e.target.value)} /></div>
          <div><label className="label" htmlFor="c">Ciudad</label><select id="c" className="field" value={f.city} onChange={(e) => set('city', e.target.value)}>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select></div>
        </div>
        <div><label className="label" htmlFor="b">Biografía</label><textarea id="b" className="field min-h-28" maxLength={600} value={f.bio} onChange={(e) => set('bio', e.target.value)} /><p className="mt-1 text-right text-xs text-muted">{f.bio.length}/600</p></div>
        <fieldset><legend className="label">Disciplinas</legend><div className="flex flex-wrap gap-2">{DISCIPLINES.map((d) => <button key={d.id} type="button" className="chip" aria-pressed={f.disciplines.includes(d.id)} onClick={() => tog('disciplines', d.id)}>{d.name}</button>)}</div></fieldset>
        <div><label className="label" htmlFor="s">Habilidades (separadas por comas)</label><input id="s" className="field" value={f.skillsText} onChange={(e) => set('skillsText', e.target.value)} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="ex">Experiencia</label><select id="ex" className="field" value={f.experience} onChange={(e) => set('experience', e.target.value as Experience)}><option value="emergente">Emergente</option><option value="intermedio">Con recorrido</option><option value="profesional">Profesional</option></select></div>
          <div><label className="label" htmlFor="av">Disponibilidad</label><select id="av" className="field" value={f.availability} onChange={(e) => set('availability', e.target.value as Availability)}><option value="disponible">Disponible</option><option value="abierto">Abierto/a a propuestas</option><option value="ocupado">Ahora ocupado/a</option></select></div>
          <div><label className="label" htmlFor="mo">Modalidad</label><select id="mo" className="field" value={f.modality} onChange={(e) => set('modality', e.target.value as Modality)}><option value="presencial">Presencial</option><option value="online">Online</option><option value="ambas">Ambas</option></select></div>
          <div><label className="label" htmlFor="co">Colaboración</label><select id="co" className="field" value={f.compensation} onChange={(e) => set('compensation', e.target.value as Compensation)}><option value="remunerada">Remunerada</option><option value="voluntaria">Voluntaria</option><option value="ambas">Ambas</option></select></div>
        </div>
        <fieldset><legend className="label">Intereses</legend><div className="flex flex-wrap gap-2">{INTERESTS.map((i) => <button key={i} type="button" className="chip" aria-pressed={f.interests.includes(i)} onClick={() => tog('interests', i)}>{i}</button>)}</div></fieldset>
        <fieldset className="grid gap-2"><legend className="label">Enlaces profesionales</legend>
          {f.links.map((l, i) => <div key={i} className="flex gap-2"><input className="field w-40" placeholder="Nombre" aria-label="Nombre del enlace" value={l.label} onChange={(e) => set('links', f.links.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} /><input className="field flex-1" placeholder="https://" aria-label="URL" value={l.url} onChange={(e) => set('links', f.links.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} /><button type="button" className="btn btn-ghost size-11 rounded-full p-0" aria-label="Quitar enlace" onClick={() => set('links', f.links.filter((_, j) => j !== i))}><Trash2 size={17} /></button></div>)}
          {f.links.length < 5 && <button type="button" className="btn btn-soft justify-self-start" onClick={() => set('links', [...f.links, { label: '', url: '' }])}><Plus size={16} /> Añadir enlace</button>}
        </fieldset>
        <div className="surface rounded-[22px] px-4">
          <Toggle checked={f.showOnMap} onChange={(v) => set('showOnMap', v)} label="Aparecer en el mapa creativo" hint="Solo se muestra una zona aproximada de tu ciudad." />
          <div className="border-t border-line py-3"><label className="label" htmlFor="cp">¿Quién puede escribirte?</label><select id="cp" className="field" value={f.contactPolicy} onChange={(e) => set('contactPolicy', e.target.value as ContactPolicy)}><option value="todos">Cualquier persona</option><option value="conexiones">Solo mis conexiones</option><option value="nadie">Nadie (pausar mensajes nuevos)</option></select></div>
        </div>
        <FormError error={error} />
        <div className="flex gap-2"><button className="btn btn-primary h-14 px-8">Guardar cambios</button><button type="button" className="btn btn-soft h-14" onClick={() => router.back()}>Cancelar</button></div>
      </form>
    </div>
  );
}
