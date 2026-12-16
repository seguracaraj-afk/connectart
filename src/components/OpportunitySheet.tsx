'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Bell, BellOff, Clock, Euro, MapPin } from 'lucide-react';
import { useStore } from '@/lib/store';
import { disciplineName } from '@/lib/disciplines';
import { Art } from './Art';
import { OPP_LABEL, SaveButton } from './cards';
import { DemoTag, FormError, Sheet, fmtDate } from './ui';
import { ShareButton } from './Share';

export function OpportunitySheet({ id, onClose }: { id: string | null; onClose: () => void }) {
  const o = useStore((s) => s.opportunities.find((x) => x.id === id));
  const org = useStore((s) => s.profiles.find((x) => x.id === o?.organizerId));
  const app = useStore((s) => s.applications.find((a) => a.opportunityId === id && a.profileId === s.session.userId));
  const apply = useStore((s) => s.apply); const withdraw = useStore((s) => s.withdrawApplication); const reminder = useStore((s) => s.toggleReminder); const toast = useStore((s) => s.toast);
  const [msg, setMsg] = useState(''); const [error, setError] = useState<string | null>(null);
  if (!o) return <Sheet open={false} onClose={onClose} title="">{null}</Sheet>;
  return (
    <Sheet open={!!id} onClose={() => { setError(null); onClose(); }} title={OPP_LABEL[o.category]} wide>
      <div className="aspect-[3/1] overflow-hidden rounded-[22px]"><Art seed={o.seed} discipline={o.disciplines[0]} /></div>
      <h3 className="mt-4 text-2xl font-bold">{o.title} {o.demo && <DemoTag className="align-middle" />}</h3>
      <p className="caption mt-1">Publicada por {org ? <Link className="underline" href={`/perfil/?id=${org.id}`}>{org.name}</Link> : 'organizador'}</p>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <span className="inline-flex items-center gap-1"><MapPin size={15} aria-hidden />{o.city}</span>
        <span className="inline-flex items-center gap-1"><Clock size={15} aria-hidden />Plazo: {fmtDate(o.deadline)}</span>
        <span className="inline-flex items-center gap-1"><Euro size={15} aria-hidden />{o.paid ? 'Remunerada' : 'No remunerada'}</span>
      </div>
      <p className="mt-4">{o.description}</p>
      <p className="mt-3 flex flex-wrap gap-1.5">{o.disciplines.map((d) => <span key={d} className="surface-2 rounded-full px-3 py-1 text-sm">{disciplineName(d)}</span>)}</p>
      {o.demo && <p className="mt-4 rounded-2xl bg-butter/60 p-3 text-sm text-ink">Oportunidad ficticia de demostración. No es una convocatoria real.</p>}
      <div className="mt-6 border-t border-line pt-5">
        {app ? (
          <div className="grid gap-3">
            <p><b>Inscripción {app.status}</b> · enviada el {fmtDate(app.createdAt)}</p>
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-soft" onClick={() => reminder(app.id)}>{app.reminder ? <><BellOff size={18} /> Quitar recordatorio</> : <><Bell size={18} /> Recordarme el plazo</>}</button>
              <button className="btn btn-ghost text-danger" onClick={() => { withdraw(app.id); toast('Inscripción retirada'); }}>Retirar inscripción</button>
            </div>
          </div>
        ) : (
          <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); const r = apply(o.id, msg); if (!r.ok) return setError(r.error); setMsg(''); setError(null); toast('¡Inscripción enviada! Te recordaremos el plazo.'); }}>
            <label className="label" htmlFor="app-msg">Mensaje para la organización</label>
            <textarea id="app-msg" className="field min-h-24" maxLength={800} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Cuéntales quién eres y por qué te interesa." />
            <FormError error={error} />
            <div className="flex flex-wrap gap-2"><button className="btn btn-primary flex-1">Solicitar participación</button><SaveButton kind="opportunity" id={o.id} /><ShareButton title={o.title} path={`/explorar/?tab=oportunidades&op=${o.id}`} /></div>
          </form>
        )}
      </div>
    </Sheet>
  );
}
