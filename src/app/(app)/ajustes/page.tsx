'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sun, Moon, Monitor, Download, Trash2, LogOut, RotateCcw, Shield, Undo2 } from 'lucide-react';
import { useStore, useMe, useList } from '@/lib/store';
import { PageTitle, Toggle, Sheet, REQ_LABEL } from '@/components/ui';
import { ProfileRow } from '@/components/cards';
import { Logo, ProvisionalNote } from '@/components/Brand';
import type { NotificationType } from '@/lib/types';

const NOTIF: [NotificationType, string, string][] = [
  ['solicitud', 'Solicitudes de colaboración', 'Esenciales para gestionar tus proyectos'], ['mensaje', 'Mensajes', ''], ['conexion', 'Nuevas conexiones', ''],
  ['invitacion', 'Invitaciones', ''], ['proyecto', 'Cambios en proyectos', ''], ['oportunidad', 'Oportunidades relevantes', 'No esencial'], ['evento', 'Eventos próximos', 'No esencial'],
];

export default function Settings() {
  const me = useMe()!; const router = useRouter();
  const prefs = useStore((s) => s.prefs); const session = useStore((s) => s.session);
  const blocks = useList((s) => s.blocks.filter((b) => b.blocker === me.id)); const profiles = useList((s) => s.profiles);
  const myRequests = useList((s) => s.requests.filter((r) => r.profileId === me.id)); const projects = useList((s) => s.projects);
  const a = useStore.getState;
  const [confirm, setConfirm] = useState<null | 'delete' | 'reset'>(null);

  const download = () => {
    const blob = new Blob([a().exportData()], { type: 'application/json' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `connectart-mis-datos-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link); link.click(); setTimeout(() => { URL.revokeObjectURL(link.href); link.remove(); }, 1000);
    a().toast('Datos exportados');
  };

  return (
    <div className="animate-rise max-w-3xl">
      <PageTitle title="Ajustes" sub={`${me.name}${session.mode === 'demo' ? ' · cuenta de demostración' : session.email ? ` · ${session.email}` : ''}`} />

      <Section title="Apariencia">
        <div className="surface-2 flex rounded-full p-1" role="radiogroup" aria-label="Tema">
          {([['sistema', 'Sistema', Monitor], ['claro', 'Claro', Sun], ['oscuro', 'Oscuro', Moon]] as const).map(([v, l, I]) => (
            <button key={v} role="radio" aria-checked={prefs.theme === v} className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-full font-medium ${prefs.theme === v ? 'surface shadow-sm' : 'text-muted'}`} onClick={() => a().setPrefs({ theme: v })}><I size={17} />{l}</button>
          ))}
        </div>
        <Toggle checked={prefs.reducedMotion} onChange={(v) => a().setPrefs({ reducedMotion: v })} label="Reducir animaciones" hint="También se respeta la preferencia de tu sistema." />
        <div className="flex items-center justify-between py-3"><span><b className="block font-medium">Idioma</b><span className="text-sm text-muted">Inglés y otros idiomas: próximamente</span></span><span className="surface-2 rounded-full px-3 py-1.5 text-sm">Español (España)</span></div>
      </Section>

      <Section title="Notificaciones" id="notificaciones">
        {NOTIF.map(([k, l, h]) => <Toggle key={k} checked={prefs.notifications[k]} onChange={(v) => a().setPrefs({ notifications: { ...prefs.notifications, [k]: v } })} label={l} hint={h} />)}
      </Section>

      <Section title="Privacidad">
        <div className="py-3"><label className="label" htmlFor="cp">¿Quién puede escribirte?</label><select id="cp" className="field" value={me.contactPolicy} onChange={(e) => a().updateProfile({ contactPolicy: e.target.value as typeof me.contactPolicy })}><option value="todos">Cualquier persona</option><option value="conexiones">Solo mis conexiones</option><option value="nadie">Nadie</option></select></div>
        <Toggle checked={me.showOnMap} onChange={(v) => a().updateProfile({ showOnMap: v })} label="Aparecer en el mapa creativo" hint="Zona aproximada, nunca tu dirección." />
        <Toggle checked={prefs.consentAnalytics} onChange={(v) => a().setPrefs({ consentAnalytics: v })} label="Estadísticas de uso anónimas" hint="Opcional. El prototipo no envía ningún dato a ningún servidor." />
        <h3 className="mt-3 font-medium">Personas bloqueadas</h3>
        {blocks.length === 0 ? <p className="py-2 text-sm text-muted">No has bloqueado a nadie.</p> : <ul>{blocks.map((b) => { const p = profiles.find((x) => x.id === b.blocked); return p && <li key={b.blocked}><ProfileRow p={p} right={<button className="btn btn-soft min-h-10 text-sm" onClick={() => a().unblock(p.id)}>Desbloquear</button>} /></li>; })}</ul>}
      </Section>

      <Section title="Mis solicitudes de colaboración">
        {myRequests.length === 0 ? <p className="py-2 text-sm text-muted">Todavía no has pedido unirte a ningún proyecto.</p> : <ul className="divide-y divide-[var(--line)]">{myRequests.map((r) => { const pr = projects.find((x) => x.id === r.projectId); return pr && (
          <li key={r.id} className="flex items-center justify-between gap-3 py-3"><Link href={`/proyecto/?id=${pr.id}`}><b>{pr.title}</b><span className="caption block">{pr.roles.find((x) => x.id === r.roleId)?.title} · {REQ_LABEL[r.status]}</span></Link>
            {r.status === 'pendiente' && <button className="btn btn-ghost min-h-10 text-sm" onClick={() => { a().withdrawRequest(r.id); a().toast('Solicitud retirada'); }}><Undo2 size={16} /> Retirar</button>}</li>); })}</ul>}
      </Section>

      <Section title="Tus datos">
        <div className="grid gap-2 py-3">
          <button className="btn btn-soft justify-start" onClick={download}><Download size={18} /> Exportar mis datos (JSON)</button>
          {session.mode === 'demo' && <button className="btn btn-soft justify-start" onClick={() => setConfirm('reset')}><RotateCcw size={18} /> Restablecer la demostración</button>}
          {me.role !== 'admin' && <button className="btn btn-soft justify-start" onClick={() => { a().adminBecome(); a().toast('Modo administración activado (demo)'); router.push('/admin/'); }}><Shield size={18} /> Activar panel de administración (solo demo)</button>}
          {me.role === 'admin' && <Link href="/admin/" className="btn btn-soft justify-start"><Shield size={18} /> Ir al panel de administración</Link>}
          <button className="btn btn-ghost justify-start" onClick={() => { a().logout(); router.replace('/bienvenida/'); }}><LogOut size={18} /> Cerrar sesión</button>
          <button className="btn btn-ghost justify-start text-danger" onClick={() => setConfirm('delete')}><Trash2 size={18} /> Eliminar mi cuenta</button>
        </div>
      </Section>

      <section className="mt-10 grid gap-2 border-t border-line pt-6 text-sm text-muted">
        <Logo size={30} />
        <p>Prototipo conceptual de ConnectArt · versión 0.1. Datos guardados solo en este navegador (IndexedDB).</p>
        <ProvisionalNote />
        <p>Iconos Lucide (ISC) · Tipografías Poppins y Bebas Neue (OFL) · Mapas © OpenStreetMap.</p>
      </section>

      <Sheet open={!!confirm} onClose={() => setConfirm(null)} title={confirm === 'delete' ? 'Eliminar cuenta' : 'Restablecer demo'}>
        <p className="text-muted">{confirm === 'delete' ? 'Se borrarán tu perfil, portfolio, proyectos, mensajes y solicitudes de este dispositivo. Exporta antes tus datos si quieres conservarlos. No se puede deshacer.' : 'Se recuperarán los datos de ejemplo originales y se perderán los cambios hechos en la demo.'}</p>
        <div className="mt-5 flex gap-2"><button className="btn btn-soft flex-1" onClick={() => setConfirm(null)}>Cancelar</button>
          <button className="btn flex-1 bg-danger text-white" onClick={() => { if (confirm === 'delete') { a().deleteAccount(); router.replace('/bienvenida/'); } else { a().resetAll(); a().startDemo(); a().toast('Demo restablecida'); } setConfirm(null); }}>{confirm === 'delete' ? 'Eliminar definitivamente' : 'Restablecer'}</button></div>
      </Sheet>
    </div>
  );
}

function Section({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return <section id={id} className="surface mb-4 rounded-[24px] px-5 py-4"><h2 className="mb-1 text-xl font-bold">{title}</h2><div className="divide-y divide-[var(--line)]">{children}</div></section>;
}
