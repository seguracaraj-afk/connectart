'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Check } from 'lucide-react';
import { useStore, useMe } from '@/lib/store';
import { DISCIPLINES, CITIES, INTERESTS } from '@/lib/disciplines';
import { DisciplineIcon, FormError, Loading } from '@/components/ui';
import type { Experience, Modality, ProfileKind, Seeking } from '@/lib/types';

type Opt<T> = [T, string, string?];
const KINDS: Opt<ProfileKind>[] = [['artista', 'Artista', 'Creo obra propia'], ['profesional', 'Profesional creativo', 'Ofrezco mis servicios a proyectos'], ['organizacion', 'Organización', 'Asociación, academia, promotora…']];
const EXP: Opt<Experience>[] = [['emergente', 'Estoy empezando', 'Mis primeros proyectos'], ['intermedio', 'Con algo de recorrido', 'Varios proyectos hechos'], ['profesional', 'Profesional', 'Vivo o quiero vivir de esto']];
const SEEK: Opt<Seeking>[] = [['colaboradores', 'Colaboradores'], ['empleo', 'Empleo'], ['inspiracion', 'Inspiración'], ['visibilidad', 'Visibilidad']];
const MOD: Opt<Modality>[] = [['presencial', 'Presencial'], ['online', 'Online'], ['ambas', 'Las dos']];

export default function Onboarding() {
  const me = useMe(); const hydrated = useStore((s) => s.hydrated); const session = useStore((s) => s.session);
  const complete = useStore((s) => s.completeOnboarding); const toast = useStore((s) => s.toast);
  const router = useRouter();
  const [step, setStep] = useState(0); const [error, setError] = useState<string | null>(null);
  const [d, setD] = useState({ kind: 'artista' as ProfileKind, disciplines: [] as string[], city: 'Almería', experience: 'emergente' as Experience, interests: [] as string[], seeking: ['colaboradores'] as Seeking[], modality: 'ambas' as Modality });
  useEffect(() => { if (hydrated && !session.userId) router.replace('/bienvenida/'); }, [hydrated, session.userId, router]);
  if (!hydrated || !me) return <Loading />;

  const toggle = <K extends 'disciplines' | 'interests' | 'seeking'>(k: K, v: string) =>
    setD((x) => ({ ...x, [k]: (x[k] as string[]).includes(v) ? (x[k] as string[]).filter((y) => y !== v) : [...(x[k] as string[]), v] }));

  const steps = [
    { q: '¿Qué tipo de artista o profesional eres?', body: <Choices opts={KINDS} value={d.kind} onPick={(v) => setD({ ...d, kind: v })} /> },
    { q: '¿Cuáles son tus disciplinas?', hint: 'Elige todas las que quieras.', ok: d.disciplines.length > 0, err: 'Elige al menos una disciplina.',
      body: <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{DISCIPLINES.map((x) => (
        <button key={x.id} type="button" aria-pressed={d.disciplines.includes(x.id)} onClick={() => toggle('disciplines', x.id)}
          className={`flex min-h-14 items-center gap-2.5 rounded-2xl border px-3 text-left text-[15px] font-medium transition ${d.disciplines.includes(x.id) ? 'border-transparent bg-ink text-canvas dark:bg-canvas dark:text-ink' : 'border-line surface'}`}>
          <DisciplineIcon id={x.id} /> {x.name}</button>))}</div> },
    { q: '¿Dónde desarrollas tu actividad?', hint: 'Solo mostraremos una zona aproximada, nunca tu dirección.',
      body: <div className="flex flex-wrap gap-2">{Object.keys(CITIES).map((c) => <button key={c} type="button" className="chip" aria-pressed={d.city === c} onClick={() => setD({ ...d, city: c })}>{c}</button>)}</div> },
    { q: '¿Qué nivel de experiencia tienes?', body: <Choices opts={EXP} value={d.experience} onPick={(v) => setD({ ...d, experience: v })} /> },
    { q: '¿Qué tipo de proyectos te interesan?', ok: d.interests.length > 0, err: 'Elige al menos un interés.',
      body: <div className="flex flex-wrap gap-2">{INTERESTS.map((i) => <button key={i} type="button" className="chip" aria-pressed={d.interests.includes(i)} onClick={() => toggle('interests', i)}>{i}</button>)}</div> },
    { q: '¿Qué buscas en ConnectArt?', ok: d.seeking.length > 0, err: 'Elige al menos una opción.',
      body: <div className="grid grid-cols-2 gap-2">{SEEK.map(([v, l]) => <button key={v} type="button" aria-pressed={d.seeking.includes(v)} onClick={() => toggle('seeking', v)} className="chip h-14 justify-center text-base">{l}</button>)}</div> },
    { q: '¿Cómo te gusta colaborar?', body: <Choices opts={MOD} value={d.modality} onPick={(v) => setD({ ...d, modality: v })} /> },
  ];
  const s = steps[step];
  const next = () => {
    if (s.ok === false) return setError(s.err ?? 'Completa este paso.');
    setError(null);
    if (step < steps.length - 1) return setStep(step + 1);
    complete({ ...d, role: d.kind === 'organizacion' ? 'organizer' : 'user' });
    toast(`¡Bienvenida/o, ${me.name}! Hemos preparado tu inicio con lo que te interesa.`);
    router.replace('/inicio/');
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-5 py-6">
      <div className="flex items-center gap-3">
        <button className="btn btn-ghost size-11 rounded-full p-0" disabled={step === 0} onClick={() => setStep(step - 1)} aria-label="Paso anterior"><ArrowLeft size={22} /></button>
        <div className="flex flex-1 gap-1.5" aria-label={`Paso ${step + 1} de ${steps.length}`}>
          {steps.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full transition ${i <= step ? 'bg-ink dark:bg-turquoise' : 'surface-2'}`} />)}
        </div>
        <span className="w-12 text-right text-sm text-muted">{step + 1}/{steps.length}</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }} className="mt-10 flex-1">
          <h1 className="text-[34px] font-bold sm:text-[42px]">{s.q}</h1>
          {s.hint && <p className="mt-2 text-muted">{s.hint}</p>}
          <div className="mt-8">{s.body}</div>
        </motion.div>
      </AnimatePresence>
      <div className="sticky bottom-0 mt-8 grid gap-3 bg-[var(--bg)] pb-4 pt-3">
        <FormError error={error} />
        <button className="btn btn-primary h-14 text-base" onClick={next}>{step === steps.length - 1 ? <><Check size={20} /> Empezar</> : 'Continuar'}</button>
      </div>
    </div>
  );
}

function Choices<T extends string>({ opts, value, onPick }: { opts: Opt<T>[]; value: T; onPick: (v: T) => void }) {
  return (
    <div className="grid gap-2.5" role="radiogroup">
      {opts.map(([v, l, h]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onPick(v)}
          className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition ${value === v ? 'border-ink bg-mist dark:border-turquoise dark:bg-night-3' : 'border-line surface'}`}>
          <span><b className="block text-lg">{l}</b>{h && <span className="text-muted">{h}</span>}</span>
          <span className={`grid size-7 shrink-0 place-items-center rounded-full border-2 ${value === v ? 'border-ink bg-ink text-canvas dark:border-turquoise dark:bg-turquoise dark:text-ink' : 'border-line'}`}>{value === v && <Check size={16} />}</span>
        </button>
      ))}
    </div>
  );
}
