// Identidad de ConnectArt.
// Logotipo: el de su perfil de Instagram (@connectartoficial), con el monograma caligráfico y el remolino de mármol.
// Solo existe a 150 px: para máxima nitidez, sustituye public/brand/connectart-logo-512.png por el archivo original.
export const OFFICIAL_LOGO = '/brand/connectart-logo-512.png';
export const TAGLINE = 'Para todos los rincones del arte';
export const MOTTO = 'Nosotros somos tú';
export const INSTAGRAM = 'https://www.instagram.com/connectartoficial/';

const base = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** Monograma oficial sobre su círculo blanco con mármol (como su avatar de Instagram). */
export function BrandMark({ size = 36, animated = false }: { size?: number; animated?: boolean }) {
  return (
    <span className={`inline-block shrink-0 overflow-hidden rounded-full bg-paper ring-1 ring-black/5 ${animated ? 'animate-rise' : ''}`} style={{ width: size, height: size }}>
      <img src={base + OFFICIAL_LOGO} alt="ConnectArt" width={size} height={size} className="h-full w-full scale-[1.32] object-cover" />
    </span>
  );
}

/** Texto de marca: mayúsculas espaciadas, como en su logotipo. */
export function Wordmark({ size = 20 }: { size?: number }) {
  return <span className="font-display font-semibold uppercase" style={{ fontSize: size, letterSpacing: '0.2em' }}>ConnectArt</span>;
}

export function Logo({ size = 34 }: { size?: number }) {
  return <span className="inline-flex items-center gap-3"><BrandMark size={size} /><Wordmark size={size * 0.46} /></span>;
}

export function ProvisionalNote() {
  return <p className="text-xs text-muted">Logotipo y estilo tomados de los canales oficiales de ConnectArt. Prototipo no oficial.</p>;
}
