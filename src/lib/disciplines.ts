import type { Discipline } from './types';

// Disciplinas de la plataforma. `icon` es el nombre de un icono de Lucide.
export const DISCIPLINES: Discipline[] = [
  { id: 'musica', name: 'Música', icon: 'Music', group: 'Sonido' },
  { id: 'canto', name: 'Canto', icon: 'Mic', group: 'Sonido' },
  { id: 'produccion-musical', name: 'Producción musical', icon: 'AudioLines', group: 'Sonido' },
  { id: 'fotografia', name: 'Fotografía', icon: 'Camera', group: 'Imagen' },
  { id: 'cine', name: 'Cine', icon: 'Clapperboard', group: 'Imagen' },
  { id: 'produccion-audiovisual', name: 'Producción audiovisual', icon: 'Video', group: 'Imagen' },
  { id: 'animacion', name: 'Animación', icon: 'Film', group: 'Imagen' },
  { id: 'arte-digital', name: 'Arte digital', icon: 'Sparkles', group: 'Imagen' },
  { id: 'actuacion', name: 'Actuación', icon: 'Drama', group: 'Escena' },
  { id: 'teatro', name: 'Teatro', icon: 'Theater', group: 'Escena' },
  { id: 'danza', name: 'Danza', icon: 'Footprints', group: 'Escena' },
  { id: 'pintura', name: 'Pintura', icon: 'Paintbrush', group: 'Plástica' },
  { id: 'escultura', name: 'Escultura', icon: 'Shapes', group: 'Plástica' },
  { id: 'ilustracion', name: 'Ilustración', icon: 'PenTool', group: 'Plástica' },
  { id: 'artesania', name: 'Artesanía', icon: 'Hand', group: 'Plástica' },
  { id: 'diseno-grafico', name: 'Diseño gráfico', icon: 'Palette', group: 'Diseño' },
  { id: 'diseno-moda', name: 'Diseño de moda', icon: 'Shirt', group: 'Diseño' },
  { id: 'arquitectura', name: 'Arquitectura', icon: 'Building2', group: 'Diseño' },
  { id: 'escritura', name: 'Escritura', icon: 'Feather', group: 'Palabra' },
  { id: 'poesia', name: 'Poesía', icon: 'BookOpen', group: 'Palabra' },
  { id: 'eventos', name: 'Organización de eventos', icon: 'CalendarHeart', group: 'Gestión' },
  { id: 'direccion-artistica', name: 'Dirección artística', icon: 'Eye', group: 'Gestión' },
  { id: 'otras', name: 'Otras disciplinas', icon: 'Plus', group: 'Gestión' },
];

export const disciplineName = (id: string) => DISCIPLINES.find((d) => d.id === id)?.name ?? id;

export const CITIES: Record<string, [number, number]> = {
  'Almería': [36.8381, -2.4597],
  'Níjar': [36.9667, -2.2056],
  'Granada': [37.1773, -3.5986],
  'Málaga': [36.7213, -4.4214],
  'Sevilla': [37.3891, -5.9845],
  'Madrid': [40.4168, -3.7038],
  'Barcelona': [41.3874, 2.1686],
};

export const INTERESTS = [
  'Videoclips', 'Cortometrajes', 'Exposiciones', 'Música en directo', 'Arte urbano', 'Moda sostenible',
  'Fotografía editorial', 'Teatro contemporáneo', 'Danza', 'Poesía', 'Arte y territorio', 'Cultura local',
  'Festivales', 'Instalaciones', 'Publicaciones', 'Experimentación',
];
