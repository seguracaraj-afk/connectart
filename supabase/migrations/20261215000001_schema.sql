-- =====================================================================
-- ConnectArt · Esquema inicial (Supabase / PostgreSQL 15+)
-- Fase 3 del plan: aún NO conectado al prototipo, que usa datos locales.
-- =====================================================================
create extension if not exists "pgcrypto";
create extension if not exists "citext";

-- ---------- Tipos ----------
create type profile_kind as enum ('artista', 'profesional', 'organizacion');
create type app_role as enum ('user', 'organizer', 'admin');
create type experience_level as enum ('emergente', 'intermedio', 'profesional');
create type availability as enum ('disponible', 'abierto', 'ocupado');
create type modality as enum ('presencial', 'online', 'ambas');
create type compensation as enum ('remunerada', 'voluntaria', 'ambas');
create type contact_policy as enum ('todos', 'conexiones', 'nadie');
create type project_status as enum ('idea', 'buscando', 'desarrollo', 'finalizado');
create type visibility as enum ('publico', 'privado');
create type request_status as enum ('pendiente', 'aceptada', 'rechazada', 'retirada');
create type connection_status as enum ('pendiente', 'aceptada');
create type conversation_kind as enum ('directa', 'proyecto');
create type portfolio_type as enum ('imagen', 'video', 'audio', 'texto', 'documento', 'enlace');
create type opportunity_category as enum ('casting', 'exposicion', 'convocatoria', 'concurso', 'festival', 'empleo', 'remunerado', 'taller', 'beca', 'colaboracion');
create type application_status as enum ('enviada', 'en_revision', 'aceptada', 'descartada');
create type notification_type as enum ('conexion', 'solicitud', 'mensaje', 'invitacion', 'proyecto', 'oportunidad', 'evento');
create type report_status as enum ('abierta', 'resuelta', 'descartada');
create type saved_kind as enum ('project', 'profile', 'opportunity', 'event');

-- ---------- Perfiles ----------
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  handle citext unique not null check (handle ~ '^[a-z0-9._]{3,30}$'),
  display_name text not null check (char_length(display_name) between 2 and 50),
  kind profile_kind not null default 'artista',
  role app_role not null default 'user',
  bio text check (char_length(bio) <= 600),
  city text,
  -- Ubicación SIEMPRE aproximada (redondeada a ~1 km en el servidor). Nunca domicilios.
  approx_lat numeric(7,4), approx_lng numeric(7,4),
  show_on_map boolean not null default false,
  experience experience_level not null default 'emergente',
  availability availability not null default 'disponible',
  modality modality not null default 'ambas',
  compensation compensation not null default 'ambas',
  contact_policy contact_policy not null default 'conexiones',
  avatar_path text, cover_path text,
  links jsonb not null default '[]'::jsonb check (jsonb_typeof(links) = 'array' and jsonb_array_length(links) <= 5),
  is_adult_confirmed boolean not null check (is_adult_confirmed), -- MVP: solo mayores de 18
  suspended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_city_idx on profiles (city) where suspended_at is null;

create table disciplines (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null unique,
  icon text not null default 'Sparkles',
  group_name text not null,
  active boolean not null default true
);
create table profile_disciplines (
  profile_id uuid references profiles (id) on delete cascade,
  discipline_id text references disciplines (id) on delete restrict,
  primary key (profile_id, discipline_id)
);
create index profile_disciplines_disc_idx on profile_disciplines (discipline_id);

create table skills (id bigint generated always as identity primary key, name citext unique not null check (char_length(name) between 2 and 40));
create table profile_skills (
  profile_id uuid references profiles (id) on delete cascade,
  skill_id bigint references skills (id) on delete cascade,
  primary key (profile_id, skill_id)
);

-- ---------- Portfolio (los artistas conservan sus derechos) ----------
create table portfolios (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references profiles (id) on delete cascade,
  title text not null default 'Portfolio',
  created_at timestamptz not null default now()
);
create table portfolio_items (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references portfolios (id) on delete cascade,
  type portfolio_type not null,
  title text not null check (char_length(title) between 2 and 80),
  description text check (char_length(description) <= 500),
  discipline_id text references disciplines (id),
  year smallint check (year between 1900 and 2100),
  media_path text, body text check (char_length(body) <= 3000),
  external_url text check (external_url is null or external_url ~ '^https?://'),
  ratio text not null default 'square' check (ratio in ('square', 'tall', 'wide')),
  created_at timestamptz not null default now()
);
create index portfolio_items_portfolio_idx on portfolio_items (portfolio_id, created_at desc);

-- ---------- Proyectos ----------
create table projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles (id) on delete cascade,
  title text not null check (char_length(title) between 3 and 80),
  tagline text check (char_length(tagline) <= 110),
  description text not null check (char_length(description) between 20 and 2000),
  objective text, category_id text not null references disciplines (id),
  status project_status not null default 'idea',
  city text, approx_lat numeric(7,4), approx_lng numeric(7,4),
  modality modality not null default 'ambas',
  budget text, compensation compensation not null default 'voluntaria', compensation_note text,
  estimated_date date, cover_path text,
  visibility visibility not null default 'publico',
  call_open boolean not null default true,
  featured boolean not null default false,
  hidden_at timestamptz, final_result text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index projects_feed_idx on projects (status, created_at desc) where visibility = 'publico' and hidden_at is null;
create index projects_owner_idx on projects (owner_id);

create table project_roles (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  title text not null check (char_length(title) between 3 and 50),
  discipline_id text not null references disciplines (id),
  skills text[] not null default '{}',
  slots smallint not null default 1 check (slots between 1 and 20),
  paid boolean not null default false,
  open boolean not null default true
);
create index project_roles_project_idx on project_roles (project_id);
create index project_roles_open_disc_idx on project_roles (discipline_id) where open;

create table project_members (
  project_id uuid references projects (id) on delete cascade,
  profile_id uuid references profiles (id) on delete cascade,
  role_id uuid references project_roles (id) on delete set null,
  role_title text not null,
  is_owner boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key (project_id, profile_id)
);
create index project_members_profile_idx on project_members (profile_id);

create table collaboration_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  profile_id uuid not null references profiles (id) on delete cascade,
  role_id uuid not null references project_roles (id) on delete cascade,
  message text not null check (char_length(message) between 10 and 800),
  status request_status not null default 'pendiente',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
-- Una sola solicitud pendiente por persona y proyecto
create unique index collaboration_requests_one_pending on collaboration_requests (project_id, profile_id) where status = 'pendiente';

create table project_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  title text not null check (char_length(title) between 2 and 120),
  assignee_id uuid references profiles (id) on delete set null,
  done boolean not null default false, due_date date,
  created_by uuid not null references profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index project_tasks_project_idx on project_tasks (project_id, done);

-- ---------- Red y mensajería ----------
create table connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references profiles (id) on delete cascade,
  addressee_id uuid not null references profiles (id) on delete cascade,
  status connection_status not null default 'pendiente',
  created_at timestamptz not null default now(),
  check (requester_id <> addressee_id)
);
create unique index connections_pair_uniq on connections (least(requester_id, addressee_id), greatest(requester_id, addressee_id));

create table conversations (
  id uuid primary key default gen_random_uuid(),
  kind conversation_kind not null,
  project_id uuid unique references projects (id) on delete cascade,
  is_request boolean not null default false,
  created_at timestamptz not null default now(),
  check ((kind = 'proyecto') = (project_id is not null))
);
create table conversation_members (
  conversation_id uuid references conversations (id) on delete cascade,
  profile_id uuid references profiles (id) on delete cascade,
  last_read_at timestamptz,
  primary key (conversation_id, profile_id)
);
create index conversation_members_profile_idx on conversation_members (profile_id);
create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations (id) on delete cascade,
  sender_id uuid references profiles (id) on delete set null,
  body text check (char_length(body) <= 2000),
  attachment_path text, is_system boolean not null default false,
  created_at timestamptz not null default now(),
  check (body is not null or attachment_path is not null)
);
create index messages_conversation_idx on messages (conversation_id, created_at);

-- ---------- Oportunidades y eventos ----------
create table opportunities (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid not null references profiles (id) on delete cascade,
  title text not null check (char_length(title) between 5 and 90),
  category opportunity_category not null,
  description text not null check (char_length(description) between 20 and 1500),
  city text, deadline date not null, paid boolean not null default false,
  discipline_ids text[] not null default '{}',
  promoted boolean not null default false, -- futura promoción identificada (sin cobros en el MVP)
  hidden_at timestamptz, created_at timestamptz not null default now()
);
create index opportunities_deadline_idx on opportunities (deadline) where hidden_at is null;
create table opportunity_applications (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references opportunities (id) on delete cascade,
  profile_id uuid not null references profiles (id) on delete cascade,
  message text not null check (char_length(message) between 10 and 800),
  status application_status not null default 'enviada',
  reminder boolean not null default true,
  created_at timestamptz not null default now(),
  unique (opportunity_id, profile_id)
);
create table events (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid references profiles (id) on delete set null,
  title text not null, kind text not null, starts_at timestamptz not null,
  place_name text not null, city text not null, lat numeric(8,5), lng numeric(8,5),
  description text, is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index events_starts_idx on events (starts_at);
create table event_registrations (
  event_id uuid references events (id) on delete cascade,
  profile_id uuid references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_id, profile_id)
);

-- ---------- Utilidades, seguridad y preferencias ----------
create table saved_items (
  profile_id uuid references profiles (id) on delete cascade,
  kind saved_kind not null, item_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (profile_id, kind, item_id)
);
create table notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  type notification_type not null, body text not null, href text,
  read_at timestamptz, created_at timestamptz not null default now()
);
create index notifications_unread_idx on notifications (profile_id, created_at desc) where read_at is null;
create table reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles (id) on delete cascade,
  target_kind text not null check (target_kind in ('profile', 'project', 'message', 'portfolio', 'opportunity')),
  target_id uuid not null, reason text not null, details text check (char_length(details) <= 1000),
  status report_status not null default 'abierta',
  resolved_by uuid references profiles (id), resolved_at timestamptz,
  created_at timestamptz not null default now()
);
create index reports_open_idx on reports (created_at) where status = 'abierta';
create table user_blocks (
  blocker_id uuid references profiles (id) on delete cascade,
  blocked_id uuid references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create table user_preferences (
  profile_id uuid primary key references profiles (id) on delete cascade,
  theme text not null default 'sistema' check (theme in ('sistema', 'claro', 'oscuro')),
  locale text not null default 'es-ES',
  notifications jsonb not null default '{"conexion":true,"solicitud":true,"mensaje":true,"invitacion":true,"proyecto":true,"oportunidad":true,"evento":true}',
  reduced_motion boolean not null default false,
  consent_analytics boolean not null default false,
  consent_updated_at timestamptz
);
create table admin_audit_logs (
  id bigint generated always as identity primary key,
  admin_id uuid not null references profiles (id),
  action text not null, target text, details jsonb,
  created_at timestamptz not null default now()
);
create table match_settings (
  id boolean primary key default true check (id), -- fila única
  weights jsonb not null default '{"disciplines":35,"interests":25,"availability":15,"location":15,"preferences":10}'
);
insert into match_settings default values;

-- ---------- Funciones auxiliares (SECURITY DEFINER, search_path fijo) ----------
create or replace function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'admin' and suspended_at is null) $$;

create or replace function is_project_member(p uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from project_members where project_id = p and profile_id = auth.uid()) $$;

create or replace function is_project_owner(p uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from projects where id = p and owner_id = auth.uid()) $$;

create or replace function is_conversation_member(c uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from conversation_members where conversation_id = c and profile_id = auth.uid()) $$;

create or replace function is_blocked(a uuid, b uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from user_blocks where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a)) $$;

-- Aceptar una solicitud: transacción atómica (miembro + chat + cierre de rol si se llenan plazas)
create or replace function accept_collaboration_request(req uuid) returns void language plpgsql security definer set search_path = public as $$
declare r collaboration_requests; filled int; total int;
begin
  select * into r from collaboration_requests where id = req for update;
  if r.id is null or not is_project_owner(r.project_id) then raise exception 'No autorizado'; end if;
  if r.status <> 'pendiente' then raise exception 'La solicitud ya no está pendiente'; end if;
  update collaboration_requests set status = 'aceptada', updated_at = now() where id = req;
  insert into project_members (project_id, profile_id, role_id, role_title)
    select r.project_id, r.profile_id, r.role_id, title from project_roles where id = r.role_id
    on conflict do nothing;
  insert into conversation_members (conversation_id, profile_id)
    select id, r.profile_id from conversations where project_id = r.project_id on conflict do nothing;
  select count(*) into filled from project_members where role_id = r.role_id;
  select slots into total from project_roles where id = r.role_id;
  if filled >= total then update project_roles set open = false where id = r.role_id; end if;
  insert into notifications (profile_id, type, body, href)
    values (r.profile_id, 'solicitud', 'Han aceptado tu solicitud de colaboración', '/proyecto/?id=' || r.project_id);
end $$;

-- updated_at automático
create or replace function touch_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
create trigger profiles_touch before update on profiles for each row execute function touch_updated_at();
create trigger projects_touch before update on projects for each row execute function touch_updated_at();
create trigger requests_touch before update on collaboration_requests for each row execute function touch_updated_at();

-- Impide que un usuario se ascienda a sí mismo o se quite una suspensión
create or replace function protect_profile_privileges() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() and (new.role is distinct from old.role or new.suspended_at is distinct from old.suspended_at) then
    raise exception 'Cambio no permitido';
  end if;
  -- Redondeo de la ubicación aproximada (~1 km)
  new.approx_lat := round(new.approx_lat, 2); new.approx_lng := round(new.approx_lng, 2);
  return new;
end $$;
create trigger profiles_protect before update on profiles for each row execute function protect_profile_privileges();
