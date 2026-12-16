'use client';
import { useEffect, useRef, useState } from 'react';
import { Play, Pause, ExternalLink, Trash2, Flag, FileText } from 'lucide-react';
import { useStore } from '@/lib/store';
import { disciplineName } from '@/lib/disciplines';
import type { PortfolioItem } from '@/lib/types';
import { Art } from './Art';
import { DemoTag, Sheet } from './ui';
import { ReportSheet } from './ReportSheet';

/** Reproductor de demostración: sintetiza una melodía corta a partir de la semilla (no hay audio real). */
function AudioDemo({ seed }: { seed: number }) {
  const [playing, setPlaying] = useState(false); const ctx = useRef<AudioContext | null>(null);
  useEffect(() => () => { ctx.current?.close(); }, []);
  const play = async () => {
    if (playing) { await ctx.current?.close(); ctx.current = null; setPlaying(false); return; }
    const c = new AudioContext(); ctx.current = c; setPlaying(true);
    const scale = [0, 2, 3, 5, 7, 8, 10, 12]; let s = seed;
    const next = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 16; i++) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = i % 4 === 0 ? 'triangle' : 'sine';
      o.frequency.value = 220 * 2 ** (scale[Math.floor(next() * scale.length)] / 12);
      const t = c.currentTime + i * 0.32;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.32);
    }
    setTimeout(() => { if (ctx.current === c) { c.close(); ctx.current = null; setPlaying(false); } }, 16 * 320 + 200);
  };
  return (
    <div className="surface-2 flex items-center gap-4 rounded-2xl p-3">
      <button className="btn btn-primary size-12 rounded-full p-0" onClick={play} aria-label={playing ? 'Pausar' : 'Reproducir'}>{playing ? <Pause size={20} /> : <Play size={20} />}</button>
      <div className="flex h-10 flex-1 items-center gap-[3px]" aria-hidden>{Array.from({ length: 40 }, (_, i) => <span key={i} className={`w-full rounded-full ${playing ? 'bg-turquoise' : 'bg-[var(--line)]'} transition-colors`} style={{ height: `${20 + Math.abs(Math.sin(seed + i * 1.7)) * 80}%` }} />)}</div>
      <span className="caption w-24 text-right">Vista previa generada</span>
    </div>
  );
}

export function PortfolioItemSheet({ item, onClose, mine }: { item: PortfolioItem | null; onClose: () => void; mine: boolean }) {
  const del = useStore((s) => s.deletePortfolio); const toast = useStore((s) => s.toast);
  const [report, setReport] = useState(false);
  if (!item) return <Sheet open={false} onClose={onClose} title="">{null}</Sheet>;
  return (
    <>
      <Sheet open={!!item} onClose={onClose} title={item.title} wide>
        <div className={`relative overflow-hidden rounded-[22px] ${item.ratio === 'tall' ? 'aspect-[3/4] max-h-[60vh]' : item.ratio === 'wide' ? 'aspect-[4/3]' : 'aspect-square max-h-[60vh]'}`}>
          {item.image ? <img src={item.image} alt={item.title} className="h-full w-full object-cover" /> : <Art seed={item.seed} discipline={item.discipline} label={item.title} />}
          {item.type === 'video' && <span className="absolute inset-0 grid place-items-center"><span className="grid size-16 place-items-center rounded-full bg-canvas/85 text-ink"><Play size={28} /></span></span>}
        </div>
        <p className="caption mt-3">{disciplineName(item.discipline)} · {item.year} · {item.type} {item.demo && <DemoTag className="ml-1" />}</p>
        <p className="mt-2">{item.description}</p>
        {item.type === 'audio' && <div className="mt-4"><AudioDemo seed={item.seed} /></div>}
        {item.type === 'video' && <p className="caption mt-3">Vídeo de demostración: en producción se reproducirá desde Supabase Storage o un enlace autorizado.</p>}
        {item.text && <blockquote className="mt-4 whitespace-pre-line border-l-4 border-pink pl-4 font-display text-xl leading-snug">{item.text}</blockquote>}
        {item.type === 'documento' && <p className="surface-2 mt-4 flex items-center gap-2 rounded-xl p-3"><FileText size={18} aria-hidden />Documento de demostración</p>}
        {item.url && <a href={item.url} target="_blank" rel="noopener noreferrer nofollow" className="btn btn-soft mt-4"><ExternalLink size={18} /> Abrir enlace externo</a>}
        <p className="caption mt-5">© {item.year} de su autor/a. Publicar en ConnectArt no implica cesión de derechos.</p>
        <div className="mt-4 flex gap-2">
          {mine ? <button className="btn btn-ghost text-danger" onClick={() => { del(item.id); toast('Obra eliminada'); onClose(); }}><Trash2 size={18} /> Eliminar del portfolio</button>
            : <button className="btn btn-ghost" onClick={() => setReport(true)}><Flag size={18} /> Denunciar</button>}
        </div>
      </Sheet>
      <ReportSheet open={report} onClose={() => setReport(false)} target={{ kind: 'portfolio', id: item.id }} ownerId={item.profileId} />
    </>
  );
}
