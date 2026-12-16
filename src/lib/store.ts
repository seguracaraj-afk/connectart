'use client';
// Estado de la aplicación (prototipo). Persiste en IndexedDB del navegador.
// En la fase 3, cada acción se sustituye por llamadas a Supabase con las mismas reglas
// que aquí se validan en cliente y que en el servidor imponen las políticas RLS.
import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';
import type {
  Profile, PortfolioItem, Project, ProjectMember, CollabRequest, Task, Connection, Conversation, Message, Opportunity,
  Application, ArtEvent, Place, SavedItem, AppNotification, Report, Block, AuditLog, MatchWeights, Preferences, Session,
  NotificationType, ProjectRole, ID,
} from './types';
import * as seed from './seed';
import { DEFAULT_WEIGHTS } from './match';
import { CITIES } from './disciplines';

export const uid = (p = 'id') => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const now = () => new Date().toISOString();

// ---------- Almacenamiento IndexedDB (con respaldo en memoria) ----------
// La versión de pruebas (/pruebas/) usa otro nombre de base de datos para no mezclar sus datos con los de producción.
const STORAGE_SUFFIX = process.env.NEXT_PUBLIC_STORAGE_SUFFIX || '';
const memory = new Map<string, string>();
function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(`connectart${STORAGE_SUFFIX}`, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
const idbStorage: StateStorage = {
  async getItem(name) {
    try { const db = await idb(); return await new Promise((res) => { const q = db.transaction('kv').objectStore('kv').get(name); q.onsuccess = () => res((q.result as string) ?? null); q.onerror = () => res(null); }); }
    catch { return memory.get(name) ?? null; }
  },
  async setItem(name, value) {
    try { const db = await idb(); await new Promise<void>((res, rej) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(value, name); t.oncomplete = () => res(); t.onerror = () => rej(t.error); }); }
    catch { memory.set(name, value); }
  },
  async removeItem(name) {
    try { const db = await idb(); db.transaction('kv', 'readwrite').objectStore('kv').delete(name); } catch { memory.delete(name); }
  },
};

// ---------- Estado ----------
interface Data {
  session: Session;
  profiles: Profile[]; portfolio: PortfolioItem[]; projects: Project[]; members: ProjectMember[]; requests: CollabRequest[];
  tasks: Task[]; connections: Connection[]; conversations: Conversation[]; messages: Message[]; opportunities: Opportunity[];
  applications: Application[]; events: ArtEvent[]; registrations: ID[]; places: Place[]; saved: SavedItem[];
  notifications: AppNotification[]; reports: Report[]; blocks: Block[]; audit: AuditLog[]; weights: MatchWeights;
  prefs: Preferences; customDisciplines: { id: string; name: string }[];
}
export interface Toast { id: string; text: string; tone?: 'ok' | 'error' | 'info'; action?: { label: string; run: () => void } }

const ALL_NOTIF: Record<NotificationType, boolean> = { conexion: true, solicitud: true, mensaje: true, invitacion: true, proyecto: true, oportunidad: true, evento: true };

export function initialData(): Data {
  return {
    session: { userId: null, mode: null, onboarded: false },
    profiles: seed.PROFILES, portfolio: seed.PORTFOLIO, projects: seed.PROJECTS, members: seed.MEMBERS, requests: seed.REQUESTS,
    tasks: seed.TASKS, connections: seed.CONNECTIONS, conversations: seed.CONVERSATIONS, messages: seed.MESSAGES,
    opportunities: seed.OPPORTUNITIES, applications: seed.APPLICATIONS, events: seed.EVENTS, registrations: ['ev-2'], places: seed.PLACES,
    saved: [{ kind: 'project', id: 'pr-corto', at: now() }], notifications: seed.NOTIFICATIONS, reports: seed.REPORTS, blocks: [], audit: [],
    weights: DEFAULT_WEIGHTS, prefs: { theme: 'sistema', notifications: ALL_NOTIF, reducedMotion: false, consentAnalytics: false }, customDisciplines: [],
  };
}

type Result = { ok: true; id?: string } | { ok: false; error: string };
const fail = (error: string): Result => ({ ok: false, error });

interface Actions {
  toasts: Toast[]; hydrated: boolean;
  toast: (text: string, tone?: Toast['tone'], action?: Toast['action']) => void;
  dismiss: (id: string) => void;
  // sesión
  startDemo: () => void;
  register: (d: { name: string; email: string; adult: boolean; accept: boolean }) => Result;
  login: (email: string) => Result;
  logout: () => void;
  completeOnboarding: (p: Partial<Profile>) => void;
  resetAll: () => void;
  // perfil y portfolio
  updateProfile: (p: Partial<Profile>) => Result;
  addPortfolio: (i: Omit<PortfolioItem, 'id' | 'profileId' | 'demo' | 'createdAt' | 'seed'> & { seed?: number }) => Result;
  updatePortfolio: (id: ID, p: Partial<PortfolioItem>) => void;
  deletePortfolio: (id: ID) => void;
  // proyectos
  createProject: (p: Omit<Project, 'id' | 'ownerId' | 'approx' | 'seed' | 'demo' | 'createdAt' | 'callOpen'>) => Result;
  updateProject: (id: ID, p: Partial<Project>) => void;
  deleteProject: (id: ID) => void;
  addRole: (projectId: ID, r: Omit<ProjectRole, 'id' | 'open'>) => void;
  toggleRole: (projectId: ID, roleId: ID) => void;
  requestCollab: (projectId: ID, roleId: ID, message: string) => Result;
  withdrawRequest: (id: ID) => void;
  answerRequest: (id: ID, accept: boolean) => Result;
  removeMember: (projectId: ID, profileId: ID) => void;
  setMemberRole: (projectId: ID, profileId: ID, roleTitle: string) => void;
  addTask: (projectId: ID, title: string, assigneeId?: ID, due?: string) => Result;
  toggleTask: (id: ID) => void;
  deleteTask: (id: ID) => void;
  // red y mensajes
  connect: (profileId: ID) => Result;
  answerConnection: (id: ID, accept: boolean) => void;
  removeConnection: (profileId: ID) => void;
  openDirect: (profileId: ID) => Result;
  send: (conversationId: ID, text: string, attachment?: Message['attachment']) => Result;
  markRead: (conversationId: ID) => void;
  // guardados, oportunidades, eventos
  toggleSave: (kind: SavedItem['kind'], id: ID) => void;
  createOpportunity: (o: Omit<Opportunity, 'id' | 'organizerId' | 'seed' | 'demo' | 'createdAt'>) => Result;
  apply: (opportunityId: ID, message: string) => Result;
  withdrawApplication: (id: ID) => void;
  toggleReminder: (id: ID) => void;
  toggleRegistration: (eventId: ID) => void;
  // notificaciones
  notify: (type: NotificationType, text: string, href: string) => void;
  markNotification: (id: ID) => void;
  markAllNotifications: () => void;
  // seguridad
  report: (target: Report['target'], reason: string, details: string) => Result;
  block: (profileId: ID) => void;
  unblock: (profileId: ID) => void;
  // preferencias y datos
  setPrefs: (p: Partial<Preferences>) => void;
  exportData: () => string;
  deleteAccount: () => void;
  // administración
  adminSuspend: (profileId: ID, suspended: boolean) => void;
  adminResolveReport: (id: ID, status: Report['status']) => void;
  adminHideProject: (id: ID, hidden: boolean) => void;
  adminFeature: (id: ID, featured: boolean) => void;
  adminWeights: (w: MatchWeights) => void;
  adminAddDiscipline: (name: string) => Result;
  adminBecome: () => void;
}

export type Store = Data & Actions;

export const useStore = create<Store>()(persist((set, get) => {
  const me = () => get().profiles.find((p) => p.id === get().session.userId);
  const log = (action: string, target: string) => set((s) => ({ audit: [{ id: uid('log'), adminId: s.session.userId ?? '', action, target, at: now() }, ...s.audit] }));
  const isBlocked = (a: ID, b: ID) => get().blocks.some((x) => (x.blocker === a && x.blocked === b) || (x.blocker === b && x.blocked === a));
  const projectConv = (projectId: ID) => get().conversations.find((c) => c.projectId === projectId);
  const sysMsg = (conversationId: ID, text: string) => set((s) => ({ messages: [...s.messages, { id: uid('m'), conversationId, senderId: s.session.userId ?? '', text, createdAt: now(), readBy: [], system: true }] }));

  return {
    ...initialData(), toasts: [], hydrated: false,

    toast(text, tone = 'ok', action) {
      const id = uid('t');
      set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, tone, action }] }));
      setTimeout(() => get().dismiss(id), action ? 6000 : 3200);
    },
    dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

    // ---------- Sesión ----------
    startDemo: () => set({ session: { userId: seed.DEMO_USER_ID, mode: 'demo', onboarded: true } }),
    register({ name, email, adult, accept }) {
      if (name.trim().length < 2) return fail('Escribe tu nombre artístico.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('El correo no parece válido.');
      if (!adult) return fail('Por ahora ConnectArt está disponible solo para mayores de 18 años.');
      if (!accept) return fail('Necesitas aceptar las condiciones y la política de privacidad.');
      const id = uid('p');
      const p: Profile = {
        id, name: name.trim(), handle: name.trim().toLowerCase().replace(/\s+/g, '.'), kind: 'artista', role: 'user', disciplines: [], skills: [], city: 'Almería',
        approx: seed.approx('Almería', Date.now() % 97), showOnMap: false, bio: '', experience: 'emergente', availability: 'disponible', modality: 'ambas',
        compensation: 'ambas', interests: [], seeking: ['colaboradores'], links: [], seed: Date.now() % 1000, contactPolicy: 'conexiones', demo: false, createdAt: now(),
      };
      set((s) => ({ profiles: [...s.profiles, p], session: { userId: id, mode: 'local', email, onboarded: false } }));
      return { ok: true, id };
    },
    login(email) {
      const s = get().session;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('El correo no parece válido.');
      const id = s.userId ?? s.lastUserId;
      if (s.email && s.email.toLowerCase() === email.toLowerCase() && id && get().profiles.some((p) => p.id === id)) {
        set({ session: { ...s, userId: id, mode: 'local' } }); return { ok: true };
      }
      return fail('En este prototipo solo puedes entrar con la cuenta creada en este dispositivo o con el acceso de demostración.');
    },
    logout: () => set((s) => ({ session: { userId: null, mode: null, onboarded: s.session.onboarded, email: s.session.email, lastUserId: s.session.mode === 'local' ? s.session.userId ?? undefined : s.session.lastUserId } })),
    completeOnboarding(p) {
      const id = get().session.userId; if (!id) return;
      const city = p.city ?? 'Almería';
      set((s) => ({
        profiles: s.profiles.map((x) => (x.id === id ? { ...x, ...p, approx: seed.approx(city, x.seed), showOnMap: true } : x)),
        session: { ...s.session, onboarded: true },
      }));
    },
    resetAll: () => { set({ ...initialData() }); },

    // ---------- Perfil ----------
    updateProfile(p) {
      const m = me(); if (!m) return fail('Sesión no válida.');
      if (p.name !== undefined && p.name.trim().length < 2) return fail('El nombre artístico es demasiado corto.');
      if (p.bio && p.bio.length > 600) return fail('La biografía admite 600 caracteres como máximo.');
      if (p.links?.some((l) => l.url && !/^https?:\/\//.test(l.url))) return fail('Los enlaces deben empezar por http:// o https://');
      const city = p.city ?? m.city;
      set((s) => ({ profiles: s.profiles.map((x) => (x.id === m.id ? { ...x, ...p, approx: city !== m.city && CITIES[city] ? seed.approx(city, x.seed) : x.approx } : x)) }));
      return { ok: true };
    },
    addPortfolio(i) {
      const m = me(); if (!m) return fail('Sesión no válida.');
      if (i.title.trim().length < 2) return fail('Ponle un título a la obra.');
      if (i.type === 'enlace' && !/^https?:\/\//.test(i.url ?? '')) return fail('El enlace debe empezar por http:// o https://');
      const id = uid('pf');
      set((s) => ({ portfolio: [{ ...i, seed: i.seed ?? Math.floor(Math.random() * 5000), id, profileId: m.id, demo: false, createdAt: now() }, ...s.portfolio] }));
      return { ok: true, id };
    },
    updatePortfolio: (id, p) => set((s) => ({ portfolio: s.portfolio.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
    deletePortfolio: (id) => set((s) => ({ portfolio: s.portfolio.filter((x) => x.id !== id) })),

    // ---------- Proyectos ----------
    createProject(p) {
      const m = me(); if (!m) return fail('Inicia sesión para publicar.');
      if (p.title.trim().length < 3) return fail('El nombre del proyecto es demasiado corto.');
      if (p.description.trim().length < 20) return fail('Cuenta un poco más sobre el proyecto (mínimo 20 caracteres).');
      if (!p.roles.length && p.status !== 'finalizado') return fail('Añade al menos un rol que necesites.');
      const id = uid('pr');
      const project: Project = { ...p, id, ownerId: m.id, approx: seed.approx(p.city, Date.now() % 89), seed: Math.floor(Math.random() * 9000), demo: false, createdAt: now(), callOpen: p.status !== 'finalizado' };
      const conv: Conversation = { id: uid('cv'), kind: 'proyecto', members: [m.id], projectId: id, createdAt: now() };
      set((s) => ({ projects: [project, ...s.projects], members: [...s.members, { projectId: id, profileId: m.id, roleTitle: 'Creador/a', joinedAt: now() }], conversations: [...s.conversations, conv] }));
      sysMsg(conv.id, `Se ha creado el chat de «${project.title}».`);
      return { ok: true, id };
    },
    updateProject: (id, p) => set((s) => ({ projects: s.projects.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
    deleteProject: (id) => set((s) => ({
      projects: s.projects.filter((x) => x.id !== id), members: s.members.filter((x) => x.projectId !== id),
      requests: s.requests.filter((x) => x.projectId !== id), tasks: s.tasks.filter((x) => x.projectId !== id),
    })),
    addRole: (projectId, r) => set((s) => ({ projects: s.projects.map((x) => (x.id === projectId ? { ...x, roles: [...x.roles, { ...r, id: uid('r'), open: true }] } : x)) })),
    toggleRole: (projectId, roleId) => set((s) => ({ projects: s.projects.map((x) => (x.id === projectId ? { ...x, roles: x.roles.map((r) => (r.id === roleId ? { ...r, open: !r.open } : r)) } : x)) })),

    requestCollab(projectId, roleId, message) {
      const m = me(); const p = get().projects.find((x) => x.id === projectId);
      if (!m || !p) return fail('No se encontró el proyecto.');
      if (p.ownerId === m.id) return fail('Es tu proyecto.');
      if (!p.callOpen) return fail('La convocatoria de este proyecto está cerrada.');
      if (!p.roles.find((r) => r.id === roleId)?.open) return fail('Ese rol ya no está abierto.');
      if (get().members.some((x) => x.projectId === projectId && x.profileId === m.id)) return fail('Ya formas parte del equipo.');
      if (get().requests.some((x) => x.projectId === projectId && x.profileId === m.id && x.status === 'pendiente')) return fail('Ya tienes una solicitud pendiente en este proyecto.');
      if (isBlocked(m.id, p.ownerId)) return fail('No puedes contactar con esta persona.');
      if (message.trim().length < 10) return fail('Escribe un mensaje de presentación (mínimo 10 caracteres).');
      if (message.length > 800) return fail('El mensaje es demasiado largo (máximo 800 caracteres).');
      const id = uid('rq');
      set((s) => ({ requests: [...s.requests, { id, projectId, profileId: m.id, roleId, message: message.trim(), status: 'pendiente', createdAt: now(), updatedAt: now() }] }));
      return { ok: true, id };
    },
    withdrawRequest: (id) => set((s) => ({ requests: s.requests.map((r) => (r.id === id ? { ...r, status: 'retirada', updatedAt: now() } : r)) })),
    answerRequest(id, accept) {
      const r = get().requests.find((x) => x.id === id); const m = me();
      if (!r || !m) return fail('Solicitud no encontrada.');
      const p = get().projects.find((x) => x.id === r.projectId)!;
      if (p.ownerId !== m.id) return fail('Solo quien creó el proyecto puede responder.');
      if (r.status !== 'pendiente') return fail('Esta solicitud ya no está pendiente.');
      const who = get().profiles.find((x) => x.id === r.profileId)!;
      const role = p.roles.find((x) => x.id === r.roleId);
      set((s) => ({ requests: s.requests.map((x) => (x.id === id ? { ...x, status: accept ? 'aceptada' : 'rechazada', updatedAt: now() } : x)) }));
      if (accept) {
        const filled = get().members.filter((x) => x.projectId === p.id && x.roleId === r.roleId).length + 1;
        set((s) => ({
          members: [...s.members, { projectId: p.id, profileId: r.profileId, roleId: r.roleId, roleTitle: role?.title ?? 'Colaborador/a', joinedAt: now() }],
          projects: s.projects.map((x) => (x.id === p.id ? { ...x, status: x.status === 'idea' ? 'buscando' : x.status,
            roles: x.roles.map((rr) => (rr.id === r.roleId && filled >= rr.slots ? { ...rr, open: false } : rr)) } : x)),
          conversations: s.conversations.map((c) => (c.projectId === p.id && !c.members.includes(r.profileId) ? { ...c, members: [...c.members, r.profileId] } : c)),
        }));
        const conv = projectConv(p.id);
        if (conv) sysMsg(conv.id, `${who.name} se ha unido al equipo como ${role?.title ?? 'colaborador/a'}.`);
      }
      return { ok: true };
    },
    removeMember(projectId, profileId) {
      set((s) => ({
        members: s.members.filter((x) => !(x.projectId === projectId && x.profileId === profileId)),
        conversations: s.conversations.map((c) => (c.projectId === projectId ? { ...c, members: c.members.filter((x) => x !== profileId) } : c)),
      }));
    },
    setMemberRole: (projectId, profileId, roleTitle) => set((s) => ({ members: s.members.map((x) => (x.projectId === projectId && x.profileId === profileId ? { ...x, roleTitle } : x)) })),
    addTask(projectId, title, assigneeId, due) {
      if (title.trim().length < 2) return fail('Escribe la tarea.');
      set((s) => ({ tasks: [...s.tasks, { id: uid('t'), projectId, title: title.trim(), assigneeId, due, done: false, createdAt: now() }] }));
      return { ok: true };
    },
    toggleTask: (id) => set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) })),
    deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

    // ---------- Conexiones y mensajes ----------
    connect(profileId) {
      const m = me(); const p = get().profiles.find((x) => x.id === profileId);
      if (!m || !p) return fail('Perfil no encontrado.');
      if (isBlocked(m.id, p.id)) return fail('No puedes conectar con esta persona.');
      if (get().connections.some((c) => (c.from === m.id && c.to === p.id) || (c.from === p.id && c.to === m.id))) return fail('Ya existe una conexión o una solicitud.');
      if (p.contactPolicy === 'nadie') return fail('Esta persona no acepta solicitudes de conexión ahora mismo.');
      set((s) => ({ connections: [...s.connections, { id: uid('c'), from: m.id, to: p.id, status: 'pendiente', createdAt: now() }] }));
      return { ok: true };
    },
    answerConnection: (id, accept) => set((s) => ({ connections: accept ? s.connections.map((c) => (c.id === id ? { ...c, status: 'aceptada' } : c)) : s.connections.filter((c) => c.id !== id) })),
    removeConnection: (profileId) => set((s) => ({ connections: s.connections.filter((c) => !((c.from === s.session.userId && c.to === profileId) || (c.to === s.session.userId && c.from === profileId))) })),
    openDirect(profileId) {
      const m = me(); const p = get().profiles.find((x) => x.id === profileId);
      if (!m || !p) return fail('Perfil no encontrado.');
      if (isBlocked(m.id, p.id)) return fail('No puedes enviar mensajes a esta persona.');
      const existing = get().conversations.find((c) => c.kind === 'directa' && c.members.includes(m.id) && c.members.includes(p.id));
      if (existing) return { ok: true, id: existing.id };
      const connected = get().connections.some((c) => c.status === 'aceptada' && ((c.from === m.id && c.to === p.id) || (c.to === m.id && c.from === p.id)));
      if (p.contactPolicy === 'nadie') return fail('Esta persona no recibe mensajes nuevos.');
      if (p.contactPolicy === 'conexiones' && !connected) return fail('Esta persona solo recibe mensajes de sus conexiones. Envíale antes una solicitud de conexión.');
      const id = uid('cv');
      set((s) => ({ conversations: [...s.conversations, { id, kind: 'directa', members: [m.id, p.id], createdAt: now(), requestPending: !connected }] }));
      return { ok: true, id };
    },
    send(conversationId, text, attachment) {
      const m = me(); const c = get().conversations.find((x) => x.id === conversationId);
      if (!m || !c) return fail('Conversación no encontrada.');
      if (!c.members.includes(m.id)) return fail('No formas parte de esta conversación.');
      const t = text.trim();
      if (!t && !attachment) return fail('El mensaje está vacío.');
      if (t.length > 2000) return fail('El mensaje es demasiado largo.');
      // Límite básico de frecuencia (en producción: rate limiting en el servidor)
      const recent = get().messages.filter((x) => x.senderId === m.id && Date.now() - +new Date(x.createdAt) < 10000).length;
      if (recent >= 8) return fail('Vas muy rápido. Espera unos segundos.');
      set((s) => ({ messages: [...s.messages, { id: uid('m'), conversationId, senderId: m.id, text: t, createdAt: now(), readBy: [m.id], attachment }] }));
      // Respuesta automática SOLO en modo demostración, claramente marcada
      const other = c.kind === 'directa' ? c.members.find((x) => x !== m.id) : undefined;
      const op = get().profiles.find((x) => x.id === other);
      if (get().session.mode === 'demo' && op?.demo && !isBlocked(m.id, op.id)) {
        setTimeout(() => {
          set((s) => ({ messages: [...s.messages, { id: uid('m'), conversationId, senderId: op.id, text: '¡Gracias por escribir! Lo leo con calma y te contesto pronto.', createdAt: now(), readBy: [op.id], auto: true }] }));
          get().notify('mensaje', `Nuevo mensaje de ${op.name}.`, `/mensajes/chat/?id=${conversationId}`);
        }, 1800);
      }
      return { ok: true };
    },
    markRead: (conversationId) => set((s) => ({ messages: s.messages.map((x) => (x.conversationId === conversationId && s.session.userId && !x.readBy.includes(s.session.userId) ? { ...x, readBy: [...x.readBy, s.session.userId] } : x)) })),

    // ---------- Guardados, oportunidades y eventos ----------
    toggleSave(kind, id) {
      const has = get().saved.some((x) => x.kind === kind && x.id === id);
      set((s) => ({ saved: has ? s.saved.filter((x) => !(x.kind === kind && x.id === id)) : [{ kind, id, at: now() }, ...s.saved] }));
      get().toast(has ? 'Quitado de guardados' : 'Guardado', 'ok');
    },
    createOpportunity(o) {
      const m = me(); if (!m) return fail('Inicia sesión.');
      if (m.role === 'user') return fail('Solo las cuentas de organizadores verificados pueden publicar oportunidades.');
      if (o.title.trim().length < 5) return fail('El título es demasiado corto.');
      if (o.description.trim().length < 20) return fail('Describe la oportunidad (mínimo 20 caracteres).');
      if (o.deadline < new Date().toISOString().slice(0, 10)) return fail('La fecha límite ya ha pasado.');
      const id = uid('op');
      set((s) => ({ opportunities: [{ ...o, id, organizerId: m.id, seed: Math.floor(Math.random() * 9000), demo: false, createdAt: now() }, ...s.opportunities] }));
      return { ok: true, id };
    },
    apply(opportunityId, message) {
      const m = me(); if (!m) return fail('Inicia sesión.');
      const o = get().opportunities.find((x) => x.id === opportunityId);
      if (!o) return fail('Oportunidad no encontrada.');
      if (o.deadline < new Date().toISOString().slice(0, 10)) return fail('El plazo ha terminado.');
      if (get().applications.some((a) => a.opportunityId === opportunityId && a.profileId === m.id)) return fail('Ya te has inscrito.');
      if (message.trim().length < 10) return fail('Cuéntale algo al organizador (mínimo 10 caracteres).');
      set((s) => ({ applications: [...s.applications, { id: uid('ap'), opportunityId, profileId: m.id, message: message.trim(), status: 'enviada', reminder: true, createdAt: now() }] }));
      return { ok: true };
    },
    withdrawApplication: (id) => set((s) => ({ applications: s.applications.filter((a) => a.id !== id) })),
    toggleReminder: (id) => set((s) => ({ applications: s.applications.map((a) => (a.id === id ? { ...a, reminder: !a.reminder } : a)) })),
    toggleRegistration: (eventId) => {
      const has = get().registrations.includes(eventId);
      set((s) => ({ registrations: has ? s.registrations.filter((x) => x !== eventId) : [...s.registrations, eventId] }));
      get().toast(has ? 'Inscripción cancelada' : 'Te has apuntado. Te avisaremos el día antes.', 'ok');
    },

    // ---------- Notificaciones ----------
    notify(type, text, href) {
      if (!get().prefs.notifications[type]) return;
      set((s) => ({ notifications: [{ id: uid('n'), type, text, href, read: false, createdAt: now() }, ...s.notifications].slice(0, 100) }));
    },
    markNotification: (id) => set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
    markAllNotifications: () => set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),

    // ---------- Seguridad ----------
    report(target, reason, details) {
      const m = me(); if (!m) return fail('Inicia sesión.');
      if (!reason) return fail('Elige un motivo.');
      if (get().reports.some((r) => r.reporterId === m.id && r.target.id === target.id && r.status === 'abierta')) return fail('Ya lo has denunciado. El equipo lo está revisando.');
      set((s) => ({ reports: [{ id: uid('rp'), reporterId: m.id, target, reason, details: details.slice(0, 1000), status: 'abierta', createdAt: now() }, ...s.reports] }));
      return { ok: true };
    },
    block(profileId) {
      const m = me(); if (!m || m.id === profileId) return;
      set((s) => ({
        blocks: [...s.blocks.filter((b) => !(b.blocker === m.id && b.blocked === profileId)), { blocker: m.id, blocked: profileId, at: now() }],
        connections: s.connections.filter((c) => !((c.from === m.id && c.to === profileId) || (c.to === m.id && c.from === profileId))),
      }));
    },
    unblock: (profileId) => set((s) => ({ blocks: s.blocks.filter((b) => !(b.blocker === s.session.userId && b.blocked === profileId)) })),

    // ---------- Preferencias y datos ----------
    setPrefs: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),
    exportData() {
      const s = get(); const id = s.session.userId;
      const mine = {
        exportedAt: now(), note: 'Exportación de datos personales (prototipo ConnectArt).',
        profile: s.profiles.find((p) => p.id === id), portfolio: s.portfolio.filter((x) => x.profileId === id),
        projects: s.projects.filter((x) => x.ownerId === id), memberships: s.members.filter((x) => x.profileId === id),
        requests: s.requests.filter((x) => x.profileId === id), connections: s.connections.filter((c) => c.from === id || c.to === id),
        messages: s.messages.filter((x) => x.senderId === id), applications: s.applications.filter((a) => a.profileId === id),
        saved: s.saved, preferences: s.prefs, blocks: s.blocks.filter((b) => b.blocker === id),
      };
      return JSON.stringify(mine, null, 2);
    },
    deleteAccount() {
      const id = get().session.userId; if (!id) return;
      if (get().session.mode === 'demo') { set({ ...initialData() }); return; }
      set((s) => ({
        profiles: s.profiles.filter((p) => p.id !== id), portfolio: s.portfolio.filter((x) => x.profileId !== id),
        projects: s.projects.filter((x) => x.ownerId !== id), members: s.members.filter((x) => x.profileId !== id),
        requests: s.requests.filter((x) => x.profileId !== id), connections: s.connections.filter((c) => c.from !== id && c.to !== id),
        messages: s.messages.filter((x) => x.senderId !== id), applications: s.applications.filter((a) => a.profileId !== id),
        session: { userId: null, mode: null, onboarded: false },
      }));
    },

    // ---------- Administración ----------
    adminSuspend(profileId, suspended) { set((s) => ({ profiles: s.profiles.map((p) => (p.id === profileId ? { ...p, suspended } : p)) })); log(suspended ? 'Suspender cuenta' : 'Reactivar cuenta', profileId); },
    adminResolveReport(id, status) { set((s) => ({ reports: s.reports.map((r) => (r.id === id ? { ...r, status } : r)) })); log(`Denuncia ${status}`, id); },
    adminHideProject(id, hidden) { set((s) => ({ projects: s.projects.map((p) => (p.id === id ? { ...p, hidden } : p)) })); log(hidden ? 'Ocultar proyecto' : 'Mostrar proyecto', id); },
    adminFeature(id, featured) { set((s) => ({ projects: s.projects.map((p) => (p.id === id ? { ...p, featured } : p)) })); log(featured ? 'Destacar proyecto' : 'Quitar destacado', id); },
    adminWeights(w) { set({ weights: w }); log('Ajustar pesos del matching', JSON.stringify(w)); },
    adminAddDiscipline(name) {
      const n = name.trim(); if (n.length < 3) return fail('Nombre demasiado corto.');
      const id = n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]+/g, '-');
      if (get().customDisciplines.some((d) => d.id === id)) return fail('Ya existe.');
      set((s) => ({ customDisciplines: [...s.customDisciplines, { id, name: n }] })); log('Añadir disciplina', n);
      return { ok: true };
    },
    adminBecome() { const id = get().session.userId; set((s) => ({ profiles: s.profiles.map((p) => (p.id === id ? { ...p, role: 'admin' } : p)) })); },
  };
}, {
  name: 'connectart-v1',
  storage: createJSONStorage(() => idbStorage),
  partialize: ({ toasts: _t, hydrated: _h, ...rest }) => { void _t; void _h; return rest as unknown as Store; },
  onRehydrateStorage: () => () => { useStore.setState({ hydrated: true }); },
}));

// ---------- Selectores de uso frecuente ----------
export const useMe = () => useStore((s) => s.profiles.find((p) => p.id === s.session.userId));
export const useProfile = (id?: string | null) => useStore((s) => s.profiles.find((p) => p.id === id));
export const blockedIds = (s: Store) => { const id = s.session.userId; return new Set(s.blocks.filter((b) => b.blocker === id).map((b) => b.blocked).concat(s.blocks.filter((b) => b.blocked === id).map((b) => b.blocker))); };
export const visibleProjects = (s: Store) => { const b = blockedIds(s); return s.projects.filter((p) => !p.hidden && !b.has(p.ownerId) && (p.visibility === 'publico' || p.ownerId === s.session.userId || s.members.some((m) => m.projectId === p.id && m.profileId === s.session.userId))); };
export const visibleProfiles = (s: Store) => { const b = blockedIds(s); return s.profiles.filter((p) => !p.suspended && !b.has(p.id)); };

/** Selector para listas/objetos derivados (evita renders infinitos con arrays nuevos). */
export const useList = <T,>(sel: (s: Store) => T) => useStore(useShallow(sel));
