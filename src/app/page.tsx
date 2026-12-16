'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { BrandMark, Wordmark, TAGLINE } from '@/components/Brand';

// Splash: animación breve del símbolo y redirección según la sesión.
export default function Splash() {
  const hydrated = useStore((s) => s.hydrated); const session = useStore((s) => s.session);
  const router = useRouter();
  useEffect(() => {
    if (!hydrated) return;
    const to = !session.userId ? '/bienvenida/' : !session.onboarded ? '/onboarding/' : '/inicio/';
    const id = setTimeout(() => router.replace(to), 1100);
    return () => clearTimeout(id);
  }, [hydrated, session, router]);
  return (
    <div className="grid min-h-dvh place-items-center">
      <div className="grid justify-items-center gap-4 animate-rise">
        <BrandMark size={128} animated />
        <Wordmark size={24} />
        <p className="text-muted">{TAGLINE}.</p>
      </div>
    </div>
  );
}
