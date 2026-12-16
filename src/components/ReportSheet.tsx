'use client';
import { useState } from 'react';
import { Ban } from 'lucide-react';
import { useStore } from '@/lib/store';
import type { Report } from '@/lib/types';
import { FormError, Sheet } from './ui';

const REASONS = ['Spam o publicidad engañosa', 'Acoso o lenguaje ofensivo', 'Suplantación de identidad', 'Contenido que no es suyo (derechos de autor)', 'Información engañosa', 'Otro motivo'];

/** Denunciar contenido y, opcionalmente, bloquear a su autor. */
export function ReportSheet({ open, onClose, target, ownerId }: { open: boolean; onClose: () => void; target: Report['target']; ownerId?: string }) {
  const report = useStore((s) => s.report); const block = useStore((s) => s.block); const toast = useStore((s) => s.toast);
  const me = useStore((s) => s.session.userId);
  const [reason, setReason] = useState(''); const [details, setDetails] = useState(''); const [alsoBlock, setAlsoBlock] = useState(false); const [error, setError] = useState<string | null>(null);
  return (
    <Sheet open={open} onClose={onClose} title="Denunciar">
      <form className="grid gap-4" onSubmit={(e) => {
        e.preventDefault(); const r = report(target, reason, details); if (!r.ok) return setError(r.error);
        if (alsoBlock && ownerId && ownerId !== me) block(ownerId);
        toast('Gracias. El equipo de moderación lo revisará.'); setReason(''); setDetails(''); setError(null); onClose();
      }}>
        <fieldset className="grid gap-2"><legend className="label">Motivo</legend>{REASONS.map((x) => <label key={x} className="flex cursor-pointer items-center gap-3 py-1"><input type="radio" name="reason" className="size-4 accent-ink" checked={reason === x} onChange={() => setReason(x)} />{x}</label>)}</fieldset>
        <div><label className="label" htmlFor="det">Detalles (opcional)</label><textarea id="det" className="field min-h-20" maxLength={1000} value={details} onChange={(e) => setDetails(e.target.value)} /></div>
        {ownerId && ownerId !== me && <label className="flex items-center gap-3"><input type="checkbox" className="size-5 accent-ink" checked={alsoBlock} onChange={(e) => setAlsoBlock(e.target.checked)} /><Ban size={18} aria-hidden />Bloquear también a esta persona</label>}
        <FormError error={error} />
        <button className="btn btn-primary">Enviar denuncia</button>
      </form>
    </Sheet>
  );
}
