'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Ban, Flag, Info } from 'lucide-react';
import { useStore, useMe } from '@/lib/store';
import { Avatar } from '@/components/Art';
import { ChatView } from '@/components/ChatView';
import { ReportSheet } from '@/components/ReportSheet';
import { Empty, Loading } from '@/components/ui';

export default function ChatPage() { return <Suspense fallback={<Loading />}><Chat /></Suspense>; }

function Chat() {
  const id = useSearchParams().get('id')!; const me = useMe()!;
  const c = useStore((s) => s.conversations.find((x) => x.id === id));
  const other = useStore((s) => s.profiles.find((p) => c?.kind === 'directa' && p.id === c.members.find((m) => m !== me.id)));
  const project = useStore((s) => s.projects.find((p) => p.id === c?.projectId));
  const blocked = useStore((s) => !!other && s.blocks.some((b) => (b.blocker === me.id && b.blocked === other.id) || (b.blocked === me.id && b.blocker === other.id)));
  const block = useStore((s) => s.block); const unblock = useStore((s) => s.unblock); const toast = useStore((s) => s.toast);
  const [report, setReport] = useState(false);
  if (!c || !c.members.includes(me.id)) return <div className="pt-10"><Empty title="Conversación no disponible" text="No existe o no formas parte de ella." /></div>;
  return (
    <div className="pt-3">
      <header className="flex items-center gap-2 border-b border-line pb-3">
        <Link href="/mensajes/" className="btn btn-ghost size-11 rounded-full p-0" aria-label="Volver a mensajes"><ArrowLeft size={22} /></Link>
        {other ? <Link href={`/perfil/?id=${other.id}`} className="flex flex-1 items-center gap-3"><Avatar profile={other} size={40} /><b>{other.name}</b></Link>
          : <Link href={`/proyecto/espacio/?id=${project?.id}`} className="flex-1"><b>{project?.title}</b><span className="caption block">Chat del proyecto · {c.members.length} personas</span></Link>}
        {other && <><button className="btn btn-ghost size-11 rounded-full p-0" aria-label="Denunciar conversación" onClick={() => setReport(true)}><Flag size={19} /></button>
          <button className="btn btn-ghost size-11 rounded-full p-0" aria-label={blocked ? 'Desbloquear' : 'Bloquear'} onClick={() => { if (blocked) { unblock(other.id); toast('Desbloqueado'); } else { block(other.id); toast(`${other.name} bloqueado/a`); } }}><Ban size={19} className={blocked ? 'text-danger' : ''} /></button></>}
      </header>
      {c.requestPending && <p className="surface-2 mt-3 flex gap-2 rounded-2xl p-3 text-sm"><Info size={18} className="shrink-0" aria-hidden />Solicitud de contacto: todavía no sois conexiones. Sé amable y concreto/a.</p>}
      {blocked ? <div className="mt-8"><Empty icon={Ban} title="Conversación bloqueada" text="No podéis enviaros mensajes mientras exista el bloqueo." /></div>
        : <div className="mt-3"><ChatView conversationId={c.id} height="calc(100dvh - 220px)" /></div>}
      {other && <ReportSheet open={report} onClose={() => setReport(false)} target={{ kind: 'message', id: c.id }} ownerId={other.id} />}
    </div>
  );
}
