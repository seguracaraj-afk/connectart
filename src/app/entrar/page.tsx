'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '@/lib/store';
import { FormError, Sheet } from '@/components/ui';
import { Logo } from '@/components/Brand';

export default function Login() {
  const login = useStore((s) => s.login); const startDemo = useStore((s) => s.startDemo); const router = useRouter();
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [error, setError] = useState<string | null>(null);
  const [recover, setRecover] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pw) return setError('Escribe tu contraseña.');
    const r = login(email);
    if (!r.ok) return setError(r.error);
    router.push('/inicio/');
  };
  return (
    <div className="mx-auto max-w-md px-5 py-8">
      <Link href="/bienvenida/" className="btn btn-ghost -ml-3 px-3"><ArrowLeft size={20} /> Volver</Link>
      <div className="mt-6"><Logo /></div>
      <h1 className="mt-8 text-4xl font-bold">Hola de nuevo</h1>
      <form onSubmit={submit} className="mt-8 grid gap-4" noValidate>
        <div><label className="label" htmlFor="email">Correo electrónico</label><input id="email" type="email" autoComplete="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label className="label" htmlFor="pw">Contraseña</label><input id="pw" type="password" autoComplete="current-password" className="field" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
        <FormError error={error} />
        <button className="btn btn-primary h-14 text-base">Entrar</button>
        <button type="button" className="btn btn-ghost" onClick={() => setRecover(true)}>¿Has olvidado la contraseña?</button>
        <button type="button" className="btn btn-soft" onClick={() => { startDemo(); router.push('/inicio/'); }}>Entrar con la cuenta de demostración</button>
      </form>
      <Sheet open={recover} onClose={() => setRecover(false)} title="Recuperar contraseña">
        <p className="text-muted">En la versión con backend te enviaremos un enlace seguro de un solo uso a tu correo (Supabase Auth). En este prototipo no hay servidor de correo, así que no se envía nada.</p>
        <button className="btn btn-primary mt-5 w-full" onClick={() => setRecover(false)}>Entendido</button>
      </Sheet>
    </div>
  );
}
