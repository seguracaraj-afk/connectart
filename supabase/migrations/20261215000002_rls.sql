-- =====================================================================
-- ConnectArt · Row Level Security
-- Principio: denegar por defecto. Cada tabla activa RLS y abre solo lo necesario.
-- =====================================================================
alter table profiles enable row level security;
alter table disciplines enable row level security;
alter table profile_disciplines enable row level security;
alter table skills enable row level security;
alter table profile_skills enable row level security;
alter table portfolios enable row level security;
alter table portfolio_items enable row level security;
alter table projects enable row level security;
alter table project_roles enable row level security;
alter table project_members enable row level security;
alter table collaboration_requests enable row level security;
alter table project_tasks enable row level security;
alter table connections enable row level security;
alter table conversations enable row level security;
alter table conversation_members enable row level security;
alter table messages enable row level security;
alter table opportunities enable row level security;
alter table opportunity_applications enable row level security;
alter table events enable row level security;
alter table event_registrations enable row level security;
alter table saved_items enable row level security;
alter table notifications enable row level security;
alter table reports enable row level security;
alter table user_blocks enable row level security;
alter table user_preferences enable row level security;
alter table admin_audit_logs enable row level security;
alter table match_settings enable row level security;

-- ---------- Perfiles ----------
create policy "perfiles visibles para usuarios autenticados" on profiles for select to authenticated
  using ((suspended_at is null and not is_blocked(auth.uid(), id)) or id = auth.uid() or is_admin());
create policy "crear mi perfil" on profiles for insert to authenticated with check (id = auth.uid() and role = 'user');
create policy "editar mi perfil" on profiles for update to authenticated using (id = auth.uid() or is_admin()) with check (id = auth.uid() or is_admin());
create policy "borrar mi perfil" on profiles for delete to authenticated using (id = auth.uid());

-- ---------- Catálogos ----------
create policy "leer disciplinas" on disciplines for select to authenticated, anon using (active or is_admin());
create policy "gestionar disciplinas" on disciplines for all to authenticated using (is_admin()) with check (is_admin());
create policy "leer habilidades" on skills for select to authenticated using (true);
create policy "crear habilidades" on skills for insert to authenticated with check (true);
create policy "leer match_settings" on match_settings for select to authenticated using (true);
create policy "editar match_settings" on match_settings for update to authenticated using (is_admin()) with check (is_admin());

create policy "leer disciplinas de perfiles" on profile_disciplines for select to authenticated using (true);
create policy "gestionar mis disciplinas" on profile_disciplines for all to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "leer habilidades de perfiles" on profile_skills for select to authenticated using (true);
create policy "gestionar mis habilidades" on profile_skills for all to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- ---------- Portfolio ----------
create policy "leer portfolios" on portfolios for select to authenticated using (true);
create policy "gestionar mi portfolio" on portfolios for all to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "leer obras" on portfolio_items for select to authenticated using (true);
create policy "gestionar mis obras" on portfolio_items for all to authenticated
  using (exists (select 1 from portfolios p where p.id = portfolio_id and p.profile_id = auth.uid()))
  with check (exists (select 1 from portfolios p where p.id = portfolio_id and p.profile_id = auth.uid()));

-- ---------- Proyectos ----------
create policy "ver proyectos públicos o propios" on projects for select to authenticated using (
  (visibility = 'publico' and hidden_at is null and not is_blocked(auth.uid(), owner_id)) or owner_id = auth.uid() or is_project_member(id) or is_admin());
create policy "crear proyectos propios" on projects for insert to authenticated with check (owner_id = auth.uid() and featured = false and hidden_at is null);
create policy "editar proyectos propios" on projects for update to authenticated using (owner_id = auth.uid() or is_admin()) with check (owner_id = auth.uid() or is_admin());
create policy "borrar proyectos propios" on projects for delete to authenticated using (owner_id = auth.uid() or is_admin());

create policy "ver roles de proyectos visibles" on project_roles for select to authenticated using (exists (select 1 from projects p where p.id = project_id));
create policy "gestionar roles propios" on project_roles for all to authenticated using (is_project_owner(project_id)) with check (is_project_owner(project_id));

create policy "ver miembros de proyectos visibles" on project_members for select to authenticated using (exists (select 1 from projects p where p.id = project_id));
create policy "el creador se añade como miembro" on project_members for insert to authenticated with check (is_project_owner(project_id) and profile_id = auth.uid());
create policy "el creador gestiona miembros / salir" on project_members for delete to authenticated using (is_project_owner(project_id) or profile_id = auth.uid());
create policy "el creador edita roles de miembros" on project_members for update to authenticated using (is_project_owner(project_id)) with check (is_project_owner(project_id));
-- Los nuevos miembros entran SOLO mediante accept_collaboration_request()

create policy "ver mis solicitudes o las de mis proyectos" on collaboration_requests for select to authenticated using (profile_id = auth.uid() or is_project_owner(project_id));
create policy "solicitar colaborar" on collaboration_requests for insert to authenticated with check (
  profile_id = auth.uid() and status = 'pendiente' and not is_project_owner(project_id) and not is_project_member(project_id)
  and exists (select 1 from projects p where p.id = project_id and p.call_open and p.visibility = 'publico' and not is_blocked(auth.uid(), p.owner_id))
  and exists (select 1 from project_roles r where r.id = role_id and r.project_id = collaboration_requests.project_id and r.open));
create policy "retirar mi solicitud o rechazar" on collaboration_requests for update to authenticated
  using (profile_id = auth.uid() or is_project_owner(project_id))
  with check ((profile_id = auth.uid() and status = 'retirada') or (is_project_owner(project_id) and status = 'rechazada'));

create policy "tareas solo para el equipo" on project_tasks for all to authenticated
  using (is_project_member(project_id)) with check (is_project_member(project_id) and created_by = auth.uid());

-- ---------- Conexiones ----------
create policy "ver mis conexiones" on connections for select to authenticated using (auth.uid() in (requester_id, addressee_id));
create policy "pedir conexión" on connections for insert to authenticated with check (
  requester_id = auth.uid() and status = 'pendiente' and not is_blocked(requester_id, addressee_id)
  and (select contact_policy from profiles where id = addressee_id) <> 'nadie');
create policy "aceptar conexión recibida" on connections for update to authenticated using (addressee_id = auth.uid()) with check (addressee_id = auth.uid() and status = 'aceptada');
create policy "eliminar conexión" on connections for delete to authenticated using (auth.uid() in (requester_id, addressee_id));

-- ---------- Mensajería (solo miembros; no hay cifrado de extremo a extremo) ----------
create policy "ver mis conversaciones" on conversations for select to authenticated using (is_conversation_member(id) or is_admin());
create policy "crear conversación" on conversations for insert to authenticated with check (kind = 'directa' or is_project_owner(project_id));
create policy "ver miembros de mis conversaciones" on conversation_members for select to authenticated using (is_conversation_member(conversation_id));
create policy "unirme a una conversación directa que creo" on conversation_members for insert to authenticated with check (
  (profile_id = auth.uid() or (exists (select 1 from conversations c where c.id = conversation_id and c.kind = 'directa')
    and not is_blocked(auth.uid(), profile_id)
    and ((select contact_policy from profiles where id = profile_id) = 'todos'
      or exists (select 1 from connections k where k.status = 'aceptada' and ((k.requester_id = auth.uid() and k.addressee_id = profile_id) or (k.addressee_id = auth.uid() and k.requester_id = profile_id)))))));
create policy "marcar como leído" on conversation_members for update to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "leer mensajes de mis conversaciones" on messages for select to authenticated using (is_conversation_member(conversation_id));
create policy "enviar mensajes en mis conversaciones" on messages for insert to authenticated with check (
  sender_id = auth.uid() and is_system = false and is_conversation_member(conversation_id)
  and not exists (select 1 from conversation_members m where m.conversation_id = messages.conversation_id and m.profile_id <> auth.uid() and is_blocked(auth.uid(), m.profile_id)));

-- ---------- Oportunidades y eventos ----------
create policy "ver oportunidades" on opportunities for select to authenticated using (hidden_at is null or organizer_id = auth.uid() or is_admin());
create policy "publicar oportunidades (organizadores)" on opportunities for insert to authenticated with check (
  organizer_id = auth.uid() and promoted = false and exists (select 1 from profiles where id = auth.uid() and role in ('organizer', 'admin') and suspended_at is null));
create policy "editar mis oportunidades" on opportunities for update to authenticated using (organizer_id = auth.uid() or is_admin()) with check (organizer_id = auth.uid() or is_admin());
create policy "borrar mis oportunidades" on opportunities for delete to authenticated using (organizer_id = auth.uid() or is_admin());
create policy "ver inscripciones propias o de mis convocatorias" on opportunity_applications for select to authenticated using (
  profile_id = auth.uid() or exists (select 1 from opportunities o where o.id = opportunity_id and o.organizer_id = auth.uid()));
create policy "inscribirme" on opportunity_applications for insert to authenticated with check (
  profile_id = auth.uid() and status = 'enviada' and exists (select 1 from opportunities o where o.id = opportunity_id and o.deadline >= current_date));
create policy "gestionar mi inscripción" on opportunity_applications for update to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "retirar mi inscripción" on opportunity_applications for delete to authenticated using (profile_id = auth.uid());
create policy "ver eventos" on events for select to authenticated, anon using (true);
create policy "gestionar eventos" on events for all to authenticated using (organizer_id = auth.uid() or is_admin()) with check (organizer_id = auth.uid() or is_admin());
create policy "mis inscripciones a eventos" on event_registrations for all to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- ---------- Personal ----------
create policy "mis guardados" on saved_items for all to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "mis notificaciones" on notifications for select to authenticated using (profile_id = auth.uid());
create policy "marcar notificaciones" on notifications for update to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "mis preferencias" on user_preferences for all to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "mis bloqueos" on user_blocks for all to authenticated using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

-- ---------- Moderación ----------
create policy "denunciar" on reports for insert to authenticated with check (reporter_id = auth.uid() and status = 'abierta');
create policy "ver mis denuncias o todas si admin" on reports for select to authenticated using (reporter_id = auth.uid() or is_admin());
create policy "resolver denuncias" on reports for update to authenticated using (is_admin()) with check (is_admin());
create policy "auditoría solo admin" on admin_audit_logs for select to authenticated using (is_admin());
create policy "registrar acción admin" on admin_audit_logs for insert to authenticated with check (is_admin() and admin_id = auth.uid());

-- ---------- Storage (crear buckets en el panel: avatars, covers, portfolio, attachments) ----------
-- Cada usuario solo escribe en la carpeta con su uid; límites de tamaño y tipos MIME en la config del bucket.
create policy "subir a mi carpeta" on storage.objects for insert to authenticated
  with check (bucket_id in ('avatars', 'covers', 'portfolio', 'attachments') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "borrar de mi carpeta" on storage.objects for delete to authenticated
  using (bucket_id in ('avatars', 'covers', 'portfolio', 'attachments') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "leer medios públicos" on storage.objects for select to authenticated using (bucket_id in ('avatars', 'covers', 'portfolio'));
