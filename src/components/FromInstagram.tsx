'use client';
// Sección inspirada en las series del Instagram de ConnectArt.
// No reproduce sus publicaciones: describe cada serie y enlaza a su perfil.
import { ExternalLink } from 'lucide-react';
import { Art } from './Art';
import { BrandMark, INSTAGRAM } from './Brand';

const SERIES = [
  { title: 'Martes curioso', text: 'Historias y secretos del mundo del arte.', seed: 31 },
  { title: 'Jueves internacional', text: 'Lo que pasa en la escena cultural fuera de España.', seed: 57 },
  { title: 'Domingo de noticias', text: 'Las noticias de la semana en arte, música y escena.', seed: 83 },
  { title: 'Verano con ConnectArt', text: 'Entrevistas a artistas de la comunidad.', seed: 112 },
];

export function FromInstagram() {
  return (
    <section className="mt-9">
      <div className="mb-3 flex items-end justify-between gap-3">
        <h2 className="text-2xl font-bold">Desde @connectartoficial</h2>
        <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="btn btn-ghost min-h-10 px-3 text-sm">Instagram <ExternalLink size={15} /></a>
      </div>
      <div className="scroll-x -mx-5 px-5 lg:mx-0 lg:grid lg:grid-cols-4 lg:px-0">
        {SERIES.map((s) => (
          <a key={s.title} href={INSTAGRAM} target="_blank" rel="noopener noreferrer"
            className="relative flex w-[230px] flex-col overflow-hidden rounded-[22px] bg-paper text-ink shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 lg:w-auto">
            <div className="absolute inset-y-0 right-0 w-1/4"><Art seed={s.seed} kind="fluid" /></div>
            <div className="relative flex min-h-[200px] flex-col gap-2 p-5 pr-[30%]">
              <b className="series text-[34px]">{s.title}</b>
              <p className="text-sm text-stone">{s.text}</p>
              <span className="mt-auto"><BrandMark size={30} /></span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
