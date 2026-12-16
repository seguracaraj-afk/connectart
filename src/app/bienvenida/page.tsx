'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { Users, Lightbulb, Handshake } from 'lucide-react';
import { useStore } from '@/lib/store';
import { Art } from '@/components/Art';
import { Logo, ProvisionalNote, MOTTO, TAGLINE } from '@/components/Brand';

const TILES = [
  { seed: 911, kind: 'fluid' as const, cls: 'row-span-2' },
  { seed: 312, kind: 'waves' as const, cls: '' },
  { seed: 77, kind: 'arcs' as const, cls: '' },
  { seed: 540, kind: 'frames' as const, cls: 'col-span-2' },
];

export default function Welcome() {
  const startDemo = useStore((s) => s.startDemo); const router = useRouter();
  return (
    <div className="mx-auto grid min-h-dvh max-w-6xl gap-10 px-5 py-6 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16 lg:py-10">
      <div className="flex flex-col">
        <Logo size={44} />
        <p className="mt-8 inline-flex w-fit rounded-full bg-lavender/50 px-4 py-1.5 text-sm font-semibold text-ink">{MOTTO} · {TAGLINE}</p>
        <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mt-6 text-[44px] font-extrabold leading-[1.02] sm:text-[60px]">
          Dale vida a esa idea que tienes <span className="relative whitespace-nowrap">guardada<svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden><path d="M3 9 C 50 2, 120 14, 197 5" fill="none" stroke="var(--color-turquoise)" strokeWidth="6" strokeLinecap="round" pathLength={1} strokeDasharray="1" className="animate-stroke" style={{ animationDelay: '.5s' }} /></svg></span>.
        </motion.h1>
        <p className="mt-6 max-w-[46ch] text-lg text-muted">ConnectArt une a artistas y profesionales de cualquier disciplina para que los proyectos salgan del cajón y se hagan en compañía.</p>
        <ul className="mt-8 grid gap-3">
          {[[Lightbulb, 'Publica tu proyecto y di qué perfiles necesitas'], [Users, 'Encuentra personas con talentos complementarios'], [Handshake, 'Trabajad juntos en un espacio de equipo']].map(([Icon, text], i) => {
            const I = Icon as typeof Users;
            return <li key={i} className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-2xl" style={{ background: ['var(--color-pink)', 'var(--color-turquoise)', 'var(--color-butter)'][i] }}><I size={20} className="text-ink" aria-hidden /></span><span className="font-medium">{text as string}</span></li>;
          })}
        </ul>
        <div className="mt-10 grid gap-3 sm:flex">
          <Link href="/registro/" className="btn btn-primary h-14 px-7 text-base">Crear mi cuenta</Link>
          <Link href="/entrar/" className="btn btn-soft h-14 px-7 text-base">Ya tengo cuenta</Link>
          <button className="btn btn-ghost h-14 px-5 text-base underline underline-offset-4" onClick={() => { startDemo(); router.push('/inicio/'); }}>Probar la demo sin registrarme</button>
        </div>
        <div className="mt-10 space-y-1 border-t border-line pt-4 text-xs text-muted">
          <p>Prototipo para el equipo de ConnectArt. Todo el contenido de ejemplo (perfiles, proyectos, eventos) es ficticio.</p>
          <ProvisionalNote />
        </div>
      </div>
      <div className="grid aspect-square grid-cols-2 grid-rows-3 gap-3 lg:aspect-[4/5]">
        {TILES.map((t, i) => (
          <motion.div key={i} className={`overflow-hidden rounded-[28px] ${t.cls}`} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 + i * 0.1, duration: 0.6 }}>
            <Art seed={t.seed} kind={t.kind} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
