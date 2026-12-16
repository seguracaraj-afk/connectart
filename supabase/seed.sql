-- Datos iniciales. Las disciplinas son configuración real de la plataforma.
-- Los perfiles y proyectos de DEMOSTRACIÓN viven en src/lib/seed.ts; para cargarlos en Supabase hay que
-- crear antes usuarios de prueba en auth.users (no se incluyen credenciales reales en este repositorio).
insert into disciplines (id, name, icon, group_name) values
  ('musica', 'Música', 'Music', 'Sonido'),
  ('canto', 'Canto', 'Mic', 'Sonido'),
  ('produccion-musical', 'Producción musical', 'AudioLines', 'Sonido'),
  ('fotografia', 'Fotografía', 'Camera', 'Imagen'),
  ('cine', 'Cine', 'Clapperboard', 'Imagen'),
  ('produccion-audiovisual', 'Producción audiovisual', 'Video', 'Imagen'),
  ('animacion', 'Animación', 'Film', 'Imagen'),
  ('arte-digital', 'Arte digital', 'Sparkles', 'Imagen'),
  ('actuacion', 'Actuación', 'Drama', 'Escena'),
  ('teatro', 'Teatro', 'Theater', 'Escena'),
  ('danza', 'Danza', 'Footprints', 'Escena'),
  ('pintura', 'Pintura', 'Paintbrush', 'Plástica'),
  ('escultura', 'Escultura', 'Shapes', 'Plástica'),
  ('ilustracion', 'Ilustración', 'PenTool', 'Plástica'),
  ('artesania', 'Artesanía', 'Hand', 'Plástica'),
  ('diseno-grafico', 'Diseño gráfico', 'Palette', 'Diseño'),
  ('diseno-moda', 'Diseño de moda', 'Shirt', 'Diseño'),
  ('arquitectura', 'Arquitectura', 'Building2', 'Diseño'),
  ('escritura', 'Escritura', 'Feather', 'Palabra'),
  ('poesia', 'Poesía', 'BookOpen', 'Palabra'),
  ('eventos', 'Organización de eventos', 'CalendarHeart', 'Gestión'),
  ('direccion-artistica', 'Dirección artística', 'Eye', 'Gestión'),
  ('otras', 'Otras disciplinas', 'Plus', 'Gestión')
on conflict (id) do nothing;

insert into events (title, kind, starts_at, place_name, city, lat, lng, description, is_demo) values
  ('Encuentro ConnectArt: ideas en compañía (demo)', 'encuentro', now() + interval '30 days', 'Espacio de coworking (demo)', 'Almería', 36.8381, -2.4597, 'Evento ficticio de demostración.', true);
