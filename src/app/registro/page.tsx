'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Info } from 'lucide-react';
import { useStore } from '@/lib/store';
import { FormError } from '@/components/ui';
import { Logo } from '@/components/Brand';

export default function Register() {
  const register = useStore((s) => s.register); const router = useRouter();
  const [f, setF] = useState({ name: '', email: '', password: '', adult: false, accept: false });
  const [error, setError] = useState<string | null>(null);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.password.length < 8) return setError('La contraseña necesita al menos 8 caracteres.');
    const r = register(f);
    if (!r.ok) return setError(r.error);
    router.push('/onboarding/');
  };
  return (
    <div className="mx-auto max-w-md px-5 py-8">
      <Link href="/bienvenida/" className="btn btn-ghost -ml-3 px-3"><ArrowLeft size={20} /> Volver</Link>
      <div className="mt-6"><Logo /></div>
      <h1 className="mt-8 text-4xl font-bold">Crea tu cuenta</h1>
      <p className="mt-2 text-muted">Tu talento merece ser descubierto.</p>
      <form onSubmit={submit} className="mt-8 grid gap-4" noValidate>
        <div><label className="label" htmlFor="name">Nombre artístico</label><input id="name" className="field" autoComplete="nickname" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label className="label" htmlFor="email">Correo electrónico</label><input id="email" type="email" className="field" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><label className="label" htmlFor="pw">Contraseña</label><input id="pw" type="password" className="field" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /><p className="mt-1 text-sm text-muted">Mínimo 8 caracteres.</p></div>
        <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 size-5 accent-ink" checked={f.adult} onChange={(e) => setF({ ...f, adult: e.target.checked })} /><span>Confirmo que tengo 18 años o más.</span></label>
        <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 size-5 accent-ink" checked={f.accept} onChange={(e) => setF({ ...f, accept: e.target.checked })} /><span>Acepto las condiciones de uso y la política de privacidad. Mis obras siguen siendo mías: ConnectArt no pide la cesión de derechos.</span></label>
        <FormError error={error} />
        <button className="btn btn-primary h-14 text-base">Crear cuenta</button>
        <p className="flex gap-2 rounded-2xl surface-2 p-3 text-sm text-muted"><Info size={18} className="mt-0.5 shrink-0" aria-hidden />Registro simulado: en este prototipo la cuenta se guarda solo en este dispositivo y la contraseña no se almacena. La versión con backend usará Supabase Auth con verificación de correo.</p>
      </form>
    </div>
  );
}
