'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Shuffle } from 'lucide-react';
import { useStore, useMe } from '@/lib/store';
import { DISCIPLINES } from '@/lib/disciplines';
import { readImage } from '@/lib/files';
import { Art } from '@/components/Art';
import { PageTitle, FormError } from '@/components/ui';
import type { PortfolioType } from '@/lib/types';

const TYPES: [PortfolioType, string][] = [['imagen', 'Imagen'], ['video', 'Vídeo'], ['audio', 'Audio'], ['texto', 'Texto'], ['documento', 'Documento'], ['enlace', 'Enlace']];

export default function NewWork() {
  const me = useMe()!; const add = useStore((s) => s.addPortfolio); const toast = useStore((s) => s.toast); const router = useRouter();
  const [f, setF] = useState({ type: 'imagen' as PortfolioType, title: '', description: '', discipline: me.disciplines[0] ?? 'otras', year: new Date().getFullYear(), text: '', url: '', ratio: 'square' as 'square' | 'tall' | 'wide' });
  const [image, setImage] = useState<string>(); const [seed, setSeed] = useState(() => Math.floor(Math.random() * 9000));
  const [error, setError] = useState<string | null>(null);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((f.type === 'video' || f.type === 'audio') && f.url && !/^https?:\/\//.test(f.url)) return setError('El enlace debe empezar por https://');
    const r = add({ ...f, image, seed });
    if (!r.ok) return setError(r.error);
    toast('Obra añadida a tu portfolio'); router.push('/perfil/');
  };
  return (
    <div className="animate-rise">
      <PageTitle title="Añadir al portfolio" sub="Tus obras son tuyas: publicar aquí no implica ceder derechos." />
      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_320px]" noValidate>
        <div className="grid gap-5">
          <fieldset><legend className="label">Tipo</legend><div className="flex flex-wrap gap-2">{TYPES.map(([v, l]) => <button key={v} type="button" className="chip" aria-pressed={f.type === v} onClick={() => setF({ ...f, type: v })}>{l}</button>)}</div></fieldset>
          <div><label className="label" htmlFor="t">Título</label><input id="t" className="field" maxLength={80} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
          <div><label className="label" htmlFor="d">Descripción</label><textarea id="d" className="field min-h-24" maxLength={500} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
          {f.type === 'texto' && <div><label className="label" htmlFor="tx">Texto</label><textarea id="tx" className="field min-h-40 font-display" maxLength={3000} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></div>}
          {['enlace', 'video', 'audio', 'documento'].includes(f.type) && <div><label className="label" htmlFor="u">Enlace externo autorizado {f.type !== 'enlace' && '(opcional)'}</label><input id="u" type="url" className="field" placeholder="https://" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} /><p className="mt-1 text-sm text-muted">Solo enlaces a contenido tuyo o que tengas derecho a compartir.</p></div>}
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className="label" htmlFor="dis">Disciplina</label><select id="dis" className="field" value={f.discipline} onChange={(e) => setF({ ...f, discipline: e.target.value })}>{DISCIPLINES.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
            <div><label className="label" htmlFor="y">Año</label><input id="y" type="number" className="field" min={1950} max={2100} value={f.year} onChange={(e) => setF({ ...f, year: +e.target.value })} /></div>
            <div><label className="label" htmlFor="r">Formato</label><select id="r" className="field" value={f.ratio} onChange={(e) => setF({ ...f, ratio: e.target.value as typeof f.ratio })}><option value="square">Cuadrado</option><option value="tall">Vertical</option><option value="wide">Horizontal</option></select></div>
          </div>
        </div>
        <aside className="grid content-start gap-3">
          <div className={`overflow-hidden rounded-[22px] ${f.ratio === 'tall' ? 'aspect-[3/4]' : f.ratio === 'wide' ? 'aspect-[4/3]' : 'aspect-square'}`}>{image ? <img src={image} alt="Vista previa" className="h-full w-full object-cover" /> : <Art seed={seed} discipline={f.discipline} />}</div>
          <div className="flex gap-2"><label className="btn btn-soft flex-1 cursor-pointer"><Upload size={18} /> Subir imagen<input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; try { setImage(await readImage(file)); } catch (err) { setError((err as Error).message); } }} /></label>
            <button type="button" className="btn btn-soft" onClick={() => { setImage(undefined); setSeed(Math.floor(Math.random() * 9000)); }} aria-label="Otra imagen generativa"><Shuffle size={18} /></button></div>
          <FormError error={error} />
          <button className="btn btn-primary h-14">Publicar en mi portfolio</button>
        </aside>
      </form>
    </div>
  );
}
