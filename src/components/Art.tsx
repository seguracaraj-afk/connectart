'use client';
// Arte generativo propio: sustituye a fotografías de stock o imágenes de IA.
// Cada semilla produce siempre la misma composición, con la paleta de la marca.
import { useId, useMemo } from 'react';
import { DISCIPLINES } from '@/lib/disciplines';

export const BRAND = ['#F4B5F5', '#40EEF2', '#D4B5F5', '#F5F5AF'];
const INK = '#180D12';

function rng(seed: number) {
  let s = (seed * 2654435761) % 4294967296 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 10000) / 10000; };
}

export type ArtKind = 'fluid' | 'waves' | 'frames' | 'arcs' | 'strokes' | 'lines';
const BY_GROUP: Record<string, ArtKind> = { Sonido: 'waves', Imagen: 'frames', Escena: 'arcs', 'Plástica': 'strokes', 'Diseño': 'fluid', Palabra: 'lines', 'Gestión': 'fluid' };
export const kindFor = (discipline?: string): ArtKind => BY_GROUP[DISCIPLINES.find((d) => d.id === discipline)?.group ?? ''] ?? 'fluid';

interface Props { seed: number; kind?: ArtKind; discipline?: string; className?: string; label?: string; dark?: boolean; grain?: boolean }

export function Art({ seed, kind, discipline, className = '', label, dark = false, grain = true }: Props) {
  const uidRaw = useId();
  const id = uidRaw.replace(/[^a-zA-Z0-9]/g, '');
  const k = kind ?? kindFor(discipline);
  const shapes = useMemo(() => compose(seed, k), [seed, k]);
  const r = rng(seed + 7);
  if (k === 'fluid') return <Marble seed={seed} id={id} className={className} label={label} dark={dark} />;
  const bg = dark ? INK : ['#FAFAFA', '#F2EFF4', '#FBF7FB'][Math.floor(r() * 3)];
  return (
    <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className={`block h-full w-full ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <defs>
        <filter id={`b${id}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="38" /></filter>
        <filter id={`s${id}`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.2" /></filter>
        {grain && (
          <filter id={`g${id}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .22 0" />
          </filter>
        )}
      </defs>
      <rect width="400" height="400" fill={bg} />
      <g>{shapes(id, dark)}</g>
      {grain && <rect width="400" height="400" filter={`url(#g${id})`} opacity="0.55" />}
    </svg>
  );
}

function compose(seed: number, kind: ArtKind) {
  const r = rng(seed);
  const pick = () => BRAND[Math.floor(r() * BRAND.length)];
  const cols = [pick(), pick(), pick(), pick()];
  switch (kind) {
    case 'waves': {
      const n = 5 + Math.floor(r() * 4), amp = 20 + r() * 40, freq = 1 + r() * 2.5, base = 120 + r() * 160;
      return (_id: string, dark: boolean) => Array.from({ length: n }, (_, i) => {
        let d = `M -10 ${base + i * 14}`;
        for (let x = -10; x <= 410; x += 10) d += ` L ${x} ${(base + i * 14 + Math.sin((x / 400) * Math.PI * 2 * freq + i * 0.5) * amp * (1 - i / (n * 1.4))).toFixed(1)}`;
        return <path key={i} d={d} fill="none" stroke={i % 3 === 0 ? (dark ? '#FAFAFA' : INK) : cols[i % 4]} strokeWidth={i % 3 === 0 ? 2 : 9} strokeLinecap="round" opacity={0.9} />;
      }).concat(<circle key="sun" cx={60 + r() * 280} cy={60 + r() * 60} r={30 + r() * 40} fill={cols[1]} />);
    }
    case 'frames': {
      const n = 4 + Math.floor(r() * 3);
      return (id: string, dark: boolean) => Array.from({ length: n }, (_, i) => {
        const w = 120 + r() * 200, h = 90 + r() * 200, x = r() * (400 - w * 0.6), y = r() * (400 - h * 0.6);
        return <rect key={i} x={x} y={y} width={w} height={h} rx={i % 2 ? 0 : 4} fill={cols[i % 4]} opacity={0.85} style={{ mixBlendMode: dark ? 'screen' : 'multiply' }} filter={i === 0 ? `url(#s${id})` : undefined} />;
      }).concat(<circle key="lens" cx={200} cy={200} r={60 + r() * 50} fill="none" stroke={dark ? '#FAFAFA' : INK} strokeWidth={2} />);
    }
    case 'arcs': {
      const cx = 100 + r() * 200, cy = 220 + r() * 140, n = 6 + Math.floor(r() * 4);
      return (_id: string, dark: boolean) => Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={cx} cy={cy} r={40 + i * 28} fill="none" stroke={i % 4 === 3 ? (dark ? '#FAFAFA' : INK) : cols[i % 4]} strokeWidth={i % 4 === 3 ? 2 : 14}
          strokeDasharray={`${120 + r() * 300} ${40 + r() * 200}`} strokeLinecap="round" transform={`rotate(${r() * 360} ${cx} ${cy})`} />
      ));
    }
    case 'strokes': {
      const n = 4 + Math.floor(r() * 4);
      return (_id: string, dark: boolean) => Array.from({ length: n }, (_, i) => {
        const y = 40 + r() * 320, c1 = r() * 400, c2 = r() * 400;
        return <path key={i} d={`M ${-20 + r() * 60} ${y} C ${c1} ${y - 120 + r() * 240}, ${c2} ${y - 120 + r() * 240}, ${360 + r() * 60} ${y - 60 + r() * 120}`}
          fill="none" stroke={i === n - 1 ? (dark ? '#FAFAFA' : INK) : cols[i % 4]} strokeWidth={i === n - 1 ? 4 : 26 + r() * 30} strokeLinecap="round" opacity={0.92} />;
      });
    }
    case 'lines': {
      const n = 9 + Math.floor(r() * 6);
      return (_id: string, dark: boolean) => Array.from({ length: n }, (_, i) => {
        const y = 40 + i * (320 / n), w = 80 + r() * 260;
        return <rect key={i} x={30} y={y} width={w} height={i % 4 === 0 ? 14 : 5} rx={3} fill={i % 4 === 0 ? cols[i % 4] : dark ? '#FAFAFA' : INK} opacity={i % 4 === 0 ? 1 : 0.75} />;
      }).concat(<circle key="dot" cx={300 + r() * 60} cy={80 + r() * 240} r={34} fill={cols[2]} />);
    }
    default: {
      const n = 4 + Math.floor(r() * 3);
      return () => Array.from({ length: n }, (_, i) => (
        <ellipse key={i} cx={r() * 400} cy={r() * 400} rx={90 + r() * 120} ry={70 + r() * 120} fill={cols[i % 4]} transform={`rotate(${r() * 180} 200 200)`} />
      ));
    }
  }
}

/** Mármol líquido de la marca (como el fondo de su web y su Instagram). */
const MARBLE_SETS = [
  ['#F7E8FB', '#E7B8F3', '#FFFFFF', '#40EEF2', '#D4B5F5', '#F4B5F5', '#FFFFFF', '#C9A6F2', '#7FF3F5', '#EBD1F7'],
  ['#FFFFFF', '#D4B5F5', '#40EEF2', '#FFFFFF', '#F4B5F5', '#E7B8F3', '#7FF3F5', '#FFFFFF', '#C9A6F2', '#F7E8FB'],
  ['#EBD1F7', '#FFFFFF', '#F4B5F5', '#C9A6F2', '#40EEF2', '#FFFFFF', '#D4B5F5', '#F5F5AF', '#FFFFFF', '#E7B8F3'],
];
function Marble({ seed, id, className, label, dark }: { seed: number; id: string; className: string; label?: string; dark: boolean }) {
  const r = rng(seed);
  const set = MARBLE_SETS[seed % MARBLE_SETS.length];
  const angle = Math.floor(r() * 180);
  const fx = (0.004 + r() * 0.004).toFixed(4), fy = (0.008 + r() * 0.006).toFixed(4);
  return (
    <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className={`block h-full w-full ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <defs>
        <linearGradient id={`m${id}`} gradientTransform={`rotate(${angle} .5 .5)`}>
          {set.map((c, i) => <stop key={i} offset={i / (set.length - 1)} stopColor={c} />)}
        </linearGradient>
        <filter id={`d${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={`${fx} ${fy}`} numOctaves={3} seed={seed % 97} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={170 + Math.floor(r() * 90)} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <rect x="-60" y="-60" width="520" height="520" fill={`url(#m${id})`} filter={`url(#d${id})`} />
      {dark && <rect width="400" height="400" fill="#120A0E" opacity=".25" />}
    </svg>
  );
}

export function Avatar({ profile, size = 44, className = '' }: { profile: { name: string; seed: number; avatar?: string; disciplines?: string[] }; size?: number; className?: string }) {
  const initials = profile.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <span className={`relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full ${className}`} style={{ width: size, height: size }}>
      {profile.avatar
        ? <img src={profile.avatar} alt="" className="h-full w-full object-cover" />
        : <>
            <span className="absolute inset-0"><Art seed={profile.seed} kind="fluid" grain={false} /></span>
            <span className="relative font-display font-bold text-ink" style={{ fontSize: size * 0.36 }}>{initials}</span>
          </>}
    </span>
  );
}
