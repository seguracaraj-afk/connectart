'use client';
import { useEffect, useRef, useState } from 'react';
import { Send, Paperclip, X } from 'lucide-react';
import { useStore, useList } from '@/lib/store';
import { readImage } from '@/lib/files';
import { Avatar } from './Art';
import type { Message } from '@/lib/types';

const linkify = (text: string) => text.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
  /^https?:\/\//.test(part) ? <a key={i} href={part} target="_blank" rel="noopener noreferrer nofollow" className="underline underline-offset-2">{part}</a> : part);

const dayOf = (iso: string) => new Date(iso).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

export function ChatView({ conversationId, height = 'calc(100dvh - 260px)' }: { conversationId: string; height?: string }) {
  const meId = useStore((s) => s.session.userId)!;
  const messages = useList((s) => s.messages.filter((m) => m.conversationId === conversationId));
  const profiles = useList((s) => s.profiles);
  const send = useStore((s) => s.send); const markRead = useStore((s) => s.markRead); const toast = useStore((s) => s.toast);
  const [text, setText] = useState(''); const [att, setAtt] = useState<Message['attachment']>();
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { markRead(conversationId); end.current?.scrollIntoView({ block: 'end' }); }, [messages.length, conversationId, markRead]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = send(conversationId, text, att);
    if (!r.ok) return toast(r.error, 'error');
    setText(''); setAtt(undefined);
  };
  return (
    <div className="flex flex-col" style={{ height }}>
      <div className="flex-1 space-y-2 overflow-y-auto pb-3 pr-1" aria-live="polite">
        {messages.map((m, i) => {
          const day = dayOf(m.createdAt);
          const showDay = i === 0 || day !== dayOf(messages[i - 1].createdAt);
          const mine = m.senderId === meId && !m.system; const who = profiles.find((p) => p.id === m.senderId);
          return (
            <div key={m.id}>
              {showDay && <p className="caption my-4 text-center first-letter:uppercase">{day}</p>}
              {m.system ? <p className="mx-auto w-fit rounded-full surface-2 px-3 py-1 text-center text-sm text-muted">{m.text}</p> : (
                <div className={`flex items-end gap-2 ${mine ? 'justify-end' : ''}`}>
                  {!mine && who && <Avatar profile={who} size={30} />}
                  <div className={`max-w-[78%] rounded-[20px] px-4 py-2.5 ${mine ? 'rounded-br-md bg-ink text-canvas dark:bg-turquoise dark:text-ink' : 'surface rounded-bl-md border border-line'}`}>
                    {!mine && <b className="block text-xs opacity-70">{who?.name}</b>}
                    {m.attachment?.image && <img src={m.attachment.image} alt={m.attachment.name} className="mb-2 max-h-60 rounded-xl" />}
                    {m.attachment && !m.attachment.image && <p className="text-sm underline">{m.attachment.name}</p>}
                    {m.text && <p className="whitespace-pre-wrap break-words">{linkify(m.text)}</p>}
                    <p className="mt-0.5 text-right text-[11px] opacity-60">{m.auto && 'Respuesta automática de demostración · '}{new Date(m.createdAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        <div ref={end} />
      </div>
      {att && <div className="surface-2 mb-2 flex items-center gap-2 rounded-xl px-3 py-2 text-sm">{att.image && <img src={att.image} alt="" className="size-10 rounded-lg object-cover" />}<span className="flex-1 truncate">{att.name}</span><button onClick={() => setAtt(undefined)} aria-label="Quitar adjunto"><X size={16} /></button></div>}
      <form onSubmit={submit} className="surface flex items-end gap-2 rounded-[26px] border border-line p-2">
        <label className="btn btn-ghost size-11 shrink-0 cursor-pointer rounded-full p-0" aria-label="Adjuntar imagen"><Paperclip size={20} />
          <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { setAtt({ name: f.name, size: f.size, image: await readImage(f, 900) }); } catch (err) { toast((err as Error).message, 'error'); } e.target.value = ''; }} />
        </label>
        <textarea rows={1} className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 outline-none" placeholder="Escribe un mensaje" value={text} maxLength={2000}
          onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(e); } }} aria-label="Mensaje" />
        <button className="btn btn-primary size-11 shrink-0 rounded-full p-0" aria-label="Enviar" disabled={!text.trim() && !att}><Send size={19} /></button>
      </form>
    </div>
  );
}
