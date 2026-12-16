'use client';
import Link from 'next/link';
import { Lightbulb, Image as ImageIcon, Megaphone, ArrowRight, Lock } from 'lucide-react';
import { useMe } from '@/lib/store';
import { Art } from '@/components/Art';
import { PageTitle } from '@/components/ui';

export default function CreateHub() {
  const me = useMe()!;
  const canOpp = me.role !== 'user';
  const items = [
    { href: '/crear/proyecto/', title: 'Un proyecto', text: 'Cuenta tu idea, di qué roles necesitas y recibe solicitudes de colaboración.', icon: Lightbulb, seed: 12, kind: 'strokes' as const, main: true },
    { href: '/crear/obra/', title: 'Una obra en tu portfolio', text: 'Foto, vídeo, audio, texto o enlace. Tus obras siguen siendo tuyas.', icon: ImageIcon, seed: 44, kind: 'frames' as const },
    { href: '/crear/oportunidad/', title: 'Una oportunidad', text: canOpp ? 'Casting, convocatoria, empleo creativo, taller…' : 'Disponible para organizadores verificados.', icon: canOpp ? Megaphone : Lock, seed: 71, kind: 'arcs' as const, disabled: !canOpp },
  ];
  return (
    <div className="animate-rise">
      <PageTitle title="¿Qué quieres crear?" sub="Las ideas crecen en compañía." />
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((it) => {
          const body = (
            <>
              <div className={`overflow-hidden ${it.main ? 'aspect-[16/9] sm:aspect-auto sm:h-full' : 'aspect-[16/7]'}`}><Art seed={it.seed} kind={it.kind} /></div>
              <div className="flex items-start gap-3 p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-ink text-canvas dark:bg-canvas dark:text-ink"><it.icon size={21} /></span>
                <span className="flex-1"><b className="font-display text-2xl">{it.title}</b><span className="mt-1 block text-muted">{it.text}</span></span>
                {!it.disabled && <ArrowRight className="mt-2" size={20} aria-hidden />}
              </div>
            </>
          );
          return it.disabled
            ? <div key={it.href} className="surface grid overflow-hidden rounded-[26px] opacity-60" aria-disabled="true">{body}</div>
            : <Link key={it.href} href={it.href} className={`surface grid overflow-hidden rounded-[26px] transition hover:-translate-y-0.5 ${it.main ? 'sm:row-span-2 sm:grid-rows-[1fr_auto]' : ''}`}>{body}</Link>;
        })}
      </div>
    </div>
  );
}
