// Modelo de datos del prototipo. Refleja el esquema SQL de supabase/migrations
// (nombres en inglés en la base de datos, textos de interfaz en español).

export type ID = string;

export type Experience = 'emergente' | 'intermedio' | 'profesional';
export type Availability = 'disponible' | 'abierto' | 'ocupado';
export type Modality = 'presencial' | 'online' | 'ambas';
export type Compensation = 'remunerada' | 'voluntaria' | 'ambas';
export type Seeking = 'colaboradores' | 'empleo' | 'inspiracion' | 'visibilidad';
export type ProfileKind = 'artista' | 'profesional' | 'organizacion';
export type Role = 'user' | 'organizer' | 'admin';
export type ContactPolicy = 'todos' | 'conexiones' | 'nadie';

export interface Discipline { id: ID; name: string; icon: string; group: string }

export interface Profile {
  id: ID;
  name: string;            // nombre artístico
  handle: string;
  kind: ProfileKind;
  role: Role;
  disciplines: ID[];
  skills: string[];
  city: string;
  approx: [number, number]; // ubicación aproximada (centro de ciudad + desplazamiento), nunca exacta
  showOnMap: boolean;
  bio: string;
  experience: Experience;
  availability: Availability;
  modality: Modality;
  compensation: Compensation;
  interests: string[];
  seeking: Seeking[];
  links: { label: string; url: string }[];
  seed: number;             // semilla de arte generativo (avatar y portada)
  avatar?: string;          // dataURL si el usuario sube foto
  cover?: string;
  contactPolicy: ContactPolicy;
  suspended?: boolean;
  demo: boolean;
  createdAt: string;
}

export type PortfolioType = 'imagen' | 'video' | 'audio' | 'texto' | 'documento' | 'enlace';
export interface PortfolioItem {
  id: ID; profileId: ID; type: PortfolioType; title: string; description: string;
  discipline: ID; year: number; seed: number; image?: string; text?: string; url?: string;
  ratio: 'square' | 'tall' | 'wide'; demo: boolean; createdAt: string;
}

export type ProjectStatus = 'idea' | 'buscando' | 'desarrollo' | 'finalizado';
export interface ProjectRole { id: ID; title: string; discipline: ID; skills: string[]; slots: number; paid: boolean; open: boolean }
export interface Project {
  id: ID; ownerId: ID; title: string; tagline: string; description: string; objective: string;
  category: ID; status: ProjectStatus; city: string; approx: [number, number]; modality: Modality;
  budget?: string; compensation: Compensation; compensationNote: string; date: string;
  roles: ProjectRole[]; seed: number; cover?: string; gallery: { seed: number; image?: string; caption: string }[];
  attachments: { name: string; size: number }[]; visibility: 'publico' | 'privado'; callOpen: boolean;
  featured?: boolean; hidden?: boolean; demo: boolean; createdAt: string; finalResult?: string;
}

export interface ProjectMember { projectId: ID; profileId: ID; roleId?: ID; roleTitle: string; joinedAt: string }

export type RequestStatus = 'pendiente' | 'aceptada' | 'rechazada' | 'retirada';
export interface CollabRequest { id: ID; projectId: ID; profileId: ID; roleId: ID; message: string; status: RequestStatus; createdAt: string; updatedAt: string }

export interface Task { id: ID; projectId: ID; title: string; assigneeId?: ID; done: boolean; due?: string; createdAt: string }

export interface Connection { id: ID; from: ID; to: ID; status: 'pendiente' | 'aceptada'; createdAt: string }

export interface Conversation { id: ID; kind: 'directa' | 'proyecto'; members: ID[]; projectId?: ID; requestPending?: boolean; createdAt: string }
export interface Message { id: ID; conversationId: ID; senderId: ID; text: string; createdAt: string; readBy: ID[]; system?: boolean; auto?: boolean; attachment?: { name: string; size: number; image?: string } }

export type OpportunityCategory = 'casting' | 'exposicion' | 'convocatoria' | 'concurso' | 'festival' | 'empleo' | 'remunerado' | 'taller' | 'beca' | 'colaboracion';
export interface Opportunity {
  id: ID; title: string; category: OpportunityCategory; organizerId: ID; city: string; deadline: string;
  description: string; paid: boolean; disciplines: ID[]; seed: number; promoted?: boolean; demo: boolean; createdAt: string;
}
export interface Application { id: ID; opportunityId: ID; profileId: ID; message: string; status: 'enviada' | 'en revisión' | 'aceptada' | 'descartada'; reminder: boolean; createdAt: string }

export interface ArtEvent {
  id: ID; title: string; kind: 'exposicion' | 'concierto' | 'taller' | 'festival' | 'encuentro' | 'teatro';
  date: string; time: string; place: string; city: string; approx: [number, number]; description: string; seed: number; demo: boolean;
}

export interface Place { id: ID; name: string; kind: 'galeria' | 'estudio' | 'espacio'; city: string; approx: [number, number]; demo: boolean }

export interface SavedItem { kind: 'project' | 'profile' | 'opportunity' | 'event'; id: ID; at: string }

export type NotificationType = 'conexion' | 'solicitud' | 'mensaje' | 'invitacion' | 'proyecto' | 'oportunidad' | 'evento';
export interface AppNotification { id: ID; type: NotificationType; text: string; href: string; read: boolean; createdAt: string }

export interface Report { id: ID; reporterId: ID; target: { kind: 'profile' | 'project' | 'message' | 'portfolio'; id: ID }; reason: string; details: string; status: 'abierta' | 'resuelta' | 'descartada'; createdAt: string }
export interface Block { blocker: ID; blocked: ID; at: string }
export interface AuditLog { id: ID; adminId: ID; action: string; target: string; at: string }

export interface MatchWeights { disciplines: number; interests: number; availability: number; location: number; preferences: number }

export interface Preferences {
  theme: 'sistema' | 'claro' | 'oscuro';
  notifications: Record<NotificationType, boolean>;
  reducedMotion: boolean;
  consentAnalytics: boolean;
}

export interface Session { userId: ID | null; mode: 'demo' | 'local' | null; email?: string; onboarded: boolean; lastUserId?: ID }
