'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Shuffle, Upload, FileText, X, Lock, Globe } from 'lucide-react';
import { useStore } from '@/lib/store';
import { DISCIPLINES, CITIES, disciplineName } from '@/lib/disciplines';
import { readImage, checkDocument } from '@/lib/files';
import { Art } from '@/components/Art';
import { PageTitle, FormError, STATUS } from '@/components/ui';
import type { Compensation, Modality, ProjectRole, ProjectStatus } from '@/lib/types';

type DraftRole = Omit<ProjectRole, 'id' | 'open'> & { key: number };

export default function NewProject() {
  const create = useStore((s) => s.createProject); const toast = useStore((s) => s.toast); const router = useRouter();
  const [f, setF] = useState({ title: '', tagline: '', description: '', objective: '', category: 'musica', status: 'buscando' as ProjectStatus, city: 'Almería', modality: 'ambas' as Modality, budget: '', compensation: 'voluntaria' as Compensation, compensationNote: '', date: '', visibility: 'publico' as 'publico' | 'privado' });
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 9000));
  const [cover, setCover] = useState<string>();
  const [gallery, setGallery] = useState<{ image: string; caption: string }[]>([]);
  const [docs, setDocs] = useState<{ name: string; size: number }[]>([]);
  const [roles, setRoles] = useState<DraftRole[]>([{ key: 1, title: '', discipline: 'fotografia', skills: [], slots: 1, paid: false }]);
  const [error, setError] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  const onCover = async (file?: File) => { if (!file) return; try { setCover(await readImage(file)); } catch (e) { setError((e as Error).message); } };
  const onGallery = async (files: FileList | null) => {
    if (!files) return;
    try { const imgs = await Promise.all([...files].slice(0, 4 - gallery.length).map((x) => readImage(x, 900))); setGallery((g) => [...g, ...imgs.map((image) => ({ image, caption: '' }))]); }
    catch (e) { setError((e as Error).message); }
  };
  const onDocs = (files: FileList | null) => { if (!files) return; try { setDocs((d) => [...d, ...[...files].slice(0, 3).map(checkDocument)]); } catch (e) { setError((e as Error).message); } };

  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const clean = roles.filter((r) => r.title.trim()).map(({ key: _k, ...r }) => { void _k; return { ...r, id: `r-${Math.random().toString(36).slice(2, 8)}`, open: true, skills: r.skills.filter(Boolean) }; });
    if (f.date && f.date < new Date().toISOString().slice(0, 10) && f.status !== 'finalizado') { setBusy(false); return setError('La fecha estimada no puede estar en el pasado.'); }
    const r = create({ ...f, roles: clean, cover, gallery: gallery.length ? gallery.map((g, i) => ({ seed: seed + i, ...g })) : [1, 2, 3].map((k) => ({ seed: seed + k * 7, caption: `Referencia ${k}` })), attachments: docs, date: f.date || new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10) });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    toast('¡Proyecto publicado! Ya puedes recibir solicitudes.');
    router.push(`/proyecto/?id=${r.id}`);
  };

  return (
    <div className="animate-rise">
      <PageTitle title="Publica tu proyecto" sub="Encuentra personas que compartan tu pasión." />
      <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_340px]" noValidate>
        <div className="grid gap-5">
          <Field label="Nombre del proyecto" id="title"><input id="title" className="field text-lg" maxLength={80} value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="Ej.: Videoclip «Mediodía»" /></Field>
          <Field label="Frase corta" id="tag"><input id="tag" className="field" maxLength={110} value={f.tagline} onChange={(e) => set('tagline', e.target.value)} placeholder="En una línea, ¿qué es?" /></Field>
          <Field label="Descripción" id="desc"><textarea id="desc" className="field min-h-32" maxLength={2000} value={f.description} onChange={(e) => set('description', e.target.value)} placeholder="Cuenta la idea, el tono, en qué punto estás…" /></Field>
          <Field label="Objetivo" id="obj"><input id="obj" className="field" maxLength={160} value={f.objective} onChange={(e) => set('objective', e.target.value)} placeholder="¿Qué quieres conseguir?" /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Categoría artística" id="cat"><select id="cat" className="field" value={f.category} onChange={(e) => set('category', e.target.value)}>{DISCIPLINES.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field>
            <Field label="Estado" id="st"><select id="st" className="field" value={f.status} onChange={(e) => set('status', e.target.value as ProjectStatus)}>{(Object.keys(STATUS) as ProjectStatus[]).map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}</select></Field>
            <Field label="Ciudad" id="city"><select id="city" className="field" value={f.city} onChange={(e) => set('city', e.target.value)}>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Modalidad" id="mod"><select id="mod" className="field" value={f.modality} onChange={(e) => set('modality', e.target.value as Modality)}><option value="presencial">Presencial</option><option value="online">Online</option><option value="ambas">Presencial y online</option></select></Field>
            <Field label="Fecha estimada" id="date"><input id="date" type="date" className="field" value={f.date} onChange={(e) => set('date', e.target.value)} /></Field>
            <Field label="Presupuesto orientativo (opcional)" id="budget"><input id="budget" className="field" maxLength={40} value={f.budget} onChange={(e) => set('budget', e.target.value)} placeholder="Ej.: 800 €" /></Field>
            <Field label="Tipo de colaboración" id="comp"><select id="comp" className="field" value={f.compensation} onChange={(e) => set('compensation', e.target.value as Compensation)}><option value="remunerada">Remunerada</option><option value="voluntaria">Voluntaria</option><option value="ambas">Mixta</option></select></Field>
            <Field label="Detalle de la remuneración" id="cn"><input id="cn" className="field" maxLength={160} value={f.compensationNote} onChange={(e) => set('compensationNote', e.target.value)} placeholder="Ej.: dietas cubiertas, reparto de taquilla…" /></Field>
          </div>

          <fieldset className="grid gap-3">
            <legend className="mb-2 font-display text-2xl font-bold">Roles que necesitas</legend>
            {roles.map((r, i) => (
              <div key={r.key} className="surface grid gap-3 rounded-[22px] border border-line p-4 sm:grid-cols-2">
                <Field label="Rol" id={`rt${i}`}><input id={`rt${i}`} className="field" value={r.title} maxLength={50} onChange={(e) => setRoles(roles.map((x) => (x.key === r.key ? { ...x, title: e.target.value } : x)))} placeholder="Ej.: Fotografía de portada" /></Field>
                <Field label="Disciplina" id={`rd${i}`}><select id={`rd${i}`} className="field" value={r.discipline} onChange={(e) => setRoles(roles.map((x) => (x.key === r.key ? { ...x, discipline: e.target.value } : x)))}>{DISCIPLINES.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field>
                <Field label="Habilidades (separadas por comas)" id={`rs${i}`}><input id={`rs${i}`} className="field" defaultValue={r.skills.join(', ')} onBlur={(e) => setRoles(roles.map((x) => (x.key === r.key ? { ...x, skills: e.target.value.split(',').map((s) => s.trim()) } : x)))} placeholder="Retrato, luz natural" /></Field>
                <div className="flex items-end gap-3">
                  <Field label="Plazas" id={`rn${i}`}><input id={`rn${i}`} type="number" min={1} max={20} className="field w-24" value={r.slots} onChange={(e) => setRoles(roles.map((x) => (x.key === r.key ? { ...x, slots: Math.max(1, Math.min(20, +e.target.value || 1)) } : x)))} /></Field>
                  <label className="flex min-h-[52px] items-center gap-2"><input type="checkbox" className="size-5 accent-ink" checked={r.paid} onChange={(e) => setRoles(roles.map((x) => (x.key === r.key ? { ...x, paid: e.target.checked } : x)))} />Remunerado</label>
                  <button type="button" className="btn btn-ghost ml-auto size-11 rounded-full p-0 text-danger" aria-label="Quitar rol" onClick={() => setRoles(roles.filter((x) => x.key !== r.key))}><Trash2 size={18} /></button>
                </div>
              </div>
            ))}
            <button type="button" className="btn btn-soft justify-self-start" onClick={() => setRoles([...roles, { key: Date.now(), title: '', discipline: 'musica', skills: [], slots: 1, paid: false }])}><Plus size={18} /> Añadir rol</button>
          </fieldset>

          <fieldset>
            <legend className="mb-2 font-display text-2xl font-bold">Referencias y documentos</legend>
            <div className="flex flex-wrap gap-3">
              {gallery.map((g, i) => <div key={i} className="relative size-24 overflow-hidden rounded-2xl"><img src={g.image} alt={`Referencia ${i + 1}`} className="h-full w-full object-cover" /><button type="button" className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-ink/70 text-canvas" aria-label="Quitar" onClick={() => setGallery(gallery.filter((_, j) => j !== i))}><X size={14} /></button></div>)}
              {gallery.length < 4 && <label className="surface-2 grid size-24 cursor-pointer place-items-center rounded-2xl text-center text-xs text-muted"><Upload size={20} aria-hidden />Fotos<input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => onGallery(e.target.files)} /></label>}
            </div>
            <div className="mt-3 grid gap-2">
              {docs.map((d, i) => <p key={i} className="surface-2 flex items-center gap-2 rounded-xl px-3 py-2 text-sm"><FileText size={16} aria-hidden />{d.name} · {(d.size / 1024).toFixed(0)} KB<button type="button" className="ml-auto" aria-label="Quitar" onClick={() => setDocs(docs.filter((_, j) => j !== i))}><X size={16} /></button></p>)}
              <label className="btn btn-soft cursor-pointer justify-self-start"><FileText size={18} /> Adjuntar documento<input type="file" accept=".pdf,.docx,.txt" className="sr-only" onChange={(e) => onDocs(e.target.files)} /></label>
              <p className="text-sm text-muted">Imágenes hasta 8 MB (se comprimen) y documentos hasta 10 MB. En el prototipo de los documentos solo se guarda el nombre.</p>
            </div>
          </fieldset>
        </div>

        <aside className="grid content-start gap-4 lg:sticky lg:top-6">
          <div className="aspect-[4/3] overflow-hidden rounded-[26px]">{cover ? <img src={cover} alt="Portada" className="h-full w-full object-cover" /> : <Art seed={seed} discipline={f.category} />}</div>
          <div className="flex gap-2">
            <button type="button" className="btn btn-soft flex-1" onClick={() => { setCover(undefined); setSeed(Math.floor(Math.random() * 9000)); }}><Shuffle size={18} /> Otra portada</button>
            <label className="btn btn-soft flex-1 cursor-pointer"><Upload size={18} /> Subir<input type="file" accept="image/*" className="sr-only" onChange={(e) => onCover(e.target.files?.[0])} /></label>
          </div>
          <fieldset className="surface rounded-[22px] p-4"><legend className="sr-only">Visibilidad</legend>
            {([['publico', Globe, 'Público', 'Cualquiera puede verlo y solicitar unirse'], ['privado', Lock, 'Privado', 'Solo tú y tu equipo']] as const).map(([v, Icon, l, h]) => (
              <label key={v} className="flex cursor-pointer items-start gap-3 py-2"><input type="radio" name="vis" className="mt-1.5 size-4 accent-ink" checked={f.visibility === v} onChange={() => set('visibility', v)} /><span><span className="flex items-center gap-1.5 font-medium"><Icon size={16} aria-hidden />{l}</span><span className="text-sm text-muted">{h}</span></span></label>
            ))}
          </fieldset>
          <p className="text-sm text-muted">{disciplineName(f.category)} · {f.city} · {roles.filter((r) => r.title).length} roles</p>
          <FormError error={error} />
          <button className="btn btn-primary h-14 text-base" disabled={busy}>Publicar proyecto</button>
        </aside>
      </form>
    </div>
  );
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return <div><label className="label" htmlFor={id}>{label}</label>{children}</div>;
}
