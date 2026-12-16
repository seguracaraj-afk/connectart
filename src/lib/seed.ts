// Comunidad ficticia de DEMOSTRACIÓN. Ningún perfil, proyecto, organización o evento es real.
// Todo lleva `demo: true` y la interfaz lo señala.
import type {
  Profile, PortfolioItem, Project, ProjectMember, CollabRequest, Task, Connection, Conversation, Message,
  Opportunity, Application, ArtEvent, Place, AppNotification, Report, ProjectRole,
} from './types';
import { CITIES } from './disciplines';

export const DEMO_USER_ID = 'p-alba';

const DAY = 86400000;
export const daysFrom = (n: number, base = Date.now()) => new Date(base + n * DAY).toISOString();
export const dateFrom = (n: number) => daysFrom(n).slice(0, 10);

// Desplazamiento determinista de 0,5–2 km para no mostrar ubicaciones exactas
export function approx(city: string, seed: number): [number, number] {
  const [lat, lng] = CITIES[city] ?? CITIES['Almería'];
  const a = (seed * 9301 + 49297) % 233280 / 233280 * Math.PI * 2;
  const r = 0.006 + ((seed * 7) % 10) / 1000;
  return [+(lat + Math.sin(a) * r).toFixed(4), +(lng + Math.cos(a) * r).toFixed(4)];
}

type P = Partial<Profile> & Pick<Profile, 'id' | 'name' | 'disciplines' | 'city' | 'bio' | 'skills'>;
const profile = (p: P, i: number): Profile => ({
  handle: p.name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]+/g, '.'),
  kind: 'artista', role: 'user', approx: approx(p.city, i + 3), showOnMap: true,
  experience: 'intermedio', availability: 'disponible', modality: 'ambas', compensation: 'ambas',
  interests: [], seeking: ['colaboradores'], links: [], seed: 100 + i * 17, contactPolicy: 'todos',
  demo: true, createdAt: daysFrom(-200 + i * 7), ...p,
});

export const PROFILES: Profile[] = ([
  { id: DEMO_USER_ID, name: 'Alba Marín', disciplines: ['canto', 'musica'], city: 'Almería', skills: ['Voz', 'Composición', 'Letras', 'Directo'],
    bio: 'Canto desde los doce años entre flamenco y pop electrónico. Estoy preparando mi primer EP y busco gente con quien darle forma.',
    experience: 'emergente', interests: ['Videoclips', 'Música en directo', 'Cultura local'], seeking: ['colaboradores', 'visibilidad'],
    links: [{ label: 'Bandcamp (demo)', url: 'https://example.com' }] },
  { id: 'p-dani', name: 'Dani Ortega', disciplines: ['produccion-musical', 'musica'], city: 'Almería', skills: ['Producción', 'Mezcla', 'Sintetizadores', 'Ableton'],
    bio: 'Productor en un estudio pequeño junto al puerto. Me gusta llevar voces acústicas a terrenos electrónicos.', experience: 'profesional',
    interests: ['Videoclips', 'Música en directo', 'Experimentación'], compensation: 'remunerada' },
  { id: 'p-irene', name: 'Irene Salas', disciplines: ['fotografia'], city: 'Almería', skills: ['Retrato', 'Fotografía analógica', 'Luz natural', 'Editorial'],
    bio: 'Fotografío el paisaje del sureste y a la gente que lo habita. Trabajo en analógico siempre que puedo.',
    interests: ['Fotografía editorial', 'Arte y territorio', 'Publicaciones'] },
  { id: 'p-marco', name: 'Marco Ruiz', disciplines: ['cine', 'produccion-audiovisual'], city: 'Granada', skills: ['Edición de vídeo', 'Dirección', 'Color', 'DaVinci Resolve'],
    bio: 'Editor y director de cortos. Rodé mi último trabajo con un equipo de cinco personas y un presupuesto mínimo.', experience: 'profesional',
    interests: ['Cortometrajes', 'Videoclips', 'Arte y territorio'] },
  { id: 'p-sofia', name: 'Sofía Herrera', disciplines: ['danza'], city: 'Sevilla', skills: ['Danza contemporánea', 'Coreografía', 'Improvisación'],
    bio: 'Bailarina y coreógrafa. Investigo el cuerpo en espacios no escénicos: plazas, invernaderos, azoteas.', modality: 'presencial',
    interests: ['Danza', 'Instalaciones', 'Teatro contemporáneo'] },
  { id: 'p-javier', name: 'Javier Molina', disciplines: ['pintura'], city: 'Almería', skills: ['Óleo', 'Muralismo', 'Gran formato'],
    bio: 'Pinto con la luz de Almería metida en los ojos. Llevo diez años haciendo murales en barrios y pueblos.', experience: 'profesional',
    interests: ['Arte urbano', 'Exposiciones', 'Cultura local'] },
  { id: 'p-nerea', name: 'Nerea Campos', disciplines: ['ilustracion', 'diseno-grafico'], city: 'Málaga', skills: ['Ilustración editorial', 'Procreate', 'Risografía'],
    bio: 'Ilustradora. Me interesan los libros pequeños, los fanzines y la poesía que se puede tocar.', modality: 'online',
    interests: ['Publicaciones', 'Poesía', 'Experimentación'] },
  { id: 'p-hugo', name: 'Hugo Navarro', disciplines: ['actuacion', 'teatro'], city: 'Madrid', skills: ['Interpretación', 'Dramaturgia', 'Voz escénica'],
    bio: 'Actor de teatro y cine independiente. Ahora mismo escribiendo y dirigiendo mi primera obra.', availability: 'abierto',
    interests: ['Teatro contemporáneo', 'Cortometrajes'] },
  { id: 'p-carmen', name: 'Carmen Vidal', disciplines: ['poesia', 'escritura'], city: 'Granada', skills: ['Poesía', 'Guion', 'Edición de textos'],
    bio: 'Escribo poesía y guiones cortos. Me encanta trabajar con ilustradoras y músicos.', experience: 'intermedio',
    interests: ['Poesía', 'Publicaciones', 'Cortometrajes'] },
  { id: 'p-pablo', name: 'Pablo Requena', disciplines: ['arquitectura', 'direccion-artistica'], city: 'Barcelona', skills: ['Escenografía', 'Diseño de espacios', 'Maquetas'],
    bio: 'Arquitecto reconvertido a escenógrafo. Diseño espacios efímeros para exposiciones y festivales.', availability: 'ocupado', modality: 'online',
    interests: ['Instalaciones', 'Exposiciones', 'Festivales'] },
  { id: 'p-lola', name: 'Lola Gutiérrez', disciplines: ['diseno-moda'], city: 'Sevilla', skills: ['Patronaje', 'Fibras naturales', 'Estilismo'],
    bio: 'Diseño ropa con fibras naturales del sur: esparto, lino, lana. Pequeñas colecciones, mucho oficio.',
    interests: ['Moda sostenible', 'Fotografía editorial', 'Cultura local'] },
  { id: 'p-rafa', name: 'Rafa Cortés', disciplines: ['musica'], city: 'Almería', skills: ['Guitarra', 'Composición', 'Directo'],
    bio: 'Guitarrista. Toco en bares, bodas y donde haga falta mientras preparo mis propias canciones.', experience: 'emergente',
    interests: ['Videoclips', 'Música en directo'] },
  { id: 'p-elena', name: 'Elena Prieto', disciplines: ['animacion', 'arte-digital'], city: 'Barcelona', skills: ['Animación 2D', 'Motion graphics', 'Blender'],
    bio: 'Animadora. Mezclo dibujo a mano y 3D. Me encantan los videoclips con mucha textura.', modality: 'online',
    interests: ['Videoclips', 'Experimentación', 'Instalaciones'] },
  { id: 'p-tomas', name: 'Tomás Aguilera', disciplines: ['escultura', 'artesania'], city: 'Almería', skills: ['Cerámica', 'Talla en piedra', 'Esparto'],
    bio: 'Ceramista y escultor. Trabajo con barro de la zona y aprendí el esparto de mi abuela.', experience: 'profesional', modality: 'presencial',
    interests: ['Arte y territorio', 'Exposiciones', 'Moda sostenible'] },
  { id: 'p-paula', name: 'Paula Iglesias', disciplines: ['direccion-artistica', 'produccion-audiovisual'], city: 'Madrid', skills: ['Dirección de arte', 'Producción', 'Presupuestos'],
    bio: 'Dirección de arte y producción para videoclips y publicidad. Me gusta ayudar a proyectos que empiezan.', experience: 'profesional', compensation: 'remunerada',
    interests: ['Videoclips', 'Cortometrajes', 'Fotografía editorial'] },
  { id: 'p-andres', name: 'Andrés Lozano', disciplines: ['eventos'], city: 'Almería', skills: ['Producción de eventos', 'Programación cultural', 'Gestión'],
    kind: 'profesional', role: 'organizer', bio: 'Programador cultural. Organizo ciclos de música y artes en directo por la provincia.',
    experience: 'profesional', seeking: ['colaboradores', 'visibilidad'], interests: ['Festivales', 'Música en directo', 'Cultura local'] },
  { id: 'p-marta', name: 'Marta Benítez', disciplines: ['diseno-grafico'], city: 'Málaga', skills: ['Identidad visual', 'Tipografía', 'Cartelería'],
    bio: 'Diseñadora gráfica. Carteles, portadas de discos y todo lo que tenga letras grandes.', modality: 'online',
    interests: ['Publicaciones', 'Festivales', 'Música en directo'] },
  { id: 'p-colectivo', name: 'Colectivo Levante', disciplines: ['eventos', 'pintura', 'musica'], city: 'Almería', skills: ['Mediación cultural', 'Talleres', 'Producción'],
    kind: 'organizacion', role: 'organizer', bio: 'Asociación cultural ficticia de demostración. Impulsamos proyectos artísticos en barrios de Almería.',
    seeking: ['colaboradores'], interests: ['Arte urbano', 'Cultura local', 'Festivales'] },
] satisfies P[]).map(profile);

// ---------- Portfolio (30 piezas) ----------
const pf = (profileId: string, type: PortfolioItem['type'], title: string, discipline: string, description: string, extra: Partial<PortfolioItem> = {}, i = 0): PortfolioItem => ({
  id: `pf-${profileId}-${i}`, profileId, type, title, description, discipline, year: 2024 + (i % 3), seed: 500 + i * 37 + profileId.length * 11,
  ratio: (['square', 'tall', 'wide'] as const)[i % 3], demo: true, createdAt: daysFrom(-120 + i * 3), ...extra,
});
const PF_RAW: [string, PortfolioItem['type'], string, string, string, Partial<PortfolioItem>?][] = [
  ['p-alba', 'audio', 'Levante (maqueta)', 'canto', 'Primera maqueta del EP. Voz y guitarra grabadas en casa.'],
  ['p-alba', 'video', 'Directo en la terraza', 'canto', 'Fragmento de un concierto íntimo para amigos.'],
  ['p-alba', 'texto', 'Letra: Mar de plástico', 'canto', 'Letra del tema principal del EP.', { text: 'Bajo el plástico crece el verano,\nla luz se queda a vivir en las manos…' }],
  ['p-dani', 'audio', 'Remezcla «Arena»', 'produccion-musical', 'Producción electrónica sobre voz flamenca.'],
  ['p-dani', 'imagen', 'El estudio', 'produccion-musical', 'Mi espacio de trabajo junto al puerto.'],
  ['p-irene', 'imagen', 'Invernaderos al amanecer', 'fotografia', 'Serie analógica en formato medio.'],
  ['p-irene', 'imagen', 'Retratos de Pescadería', 'fotografia', 'Vecinas y vecinos del barrio.'],
  ['p-irene', 'imagen', 'Salinas', 'fotografia', 'Exploración de color en las salinas.'],
  ['p-marco', 'video', 'Corto «Siroco»', 'cine', 'Cortometraje de 12 minutos. Dirección y montaje.'],
  ['p-marco', 'video', 'Showreel de edición', 'produccion-audiovisual', 'Selección de trabajos de montaje y color.'],
  ['p-sofia', 'video', 'Tierra roja (ensayo)', 'danza', 'Ensayo abierto en un invernadero abandonado.'],
  ['p-sofia', 'imagen', 'Cuerpo y plaza', 'danza', 'Registro fotográfico de una intervención urbana.'],
  ['p-javier', 'imagen', 'Mural «Las vecinas»', 'pintura', 'Mural de 14 metros en un barrio de Almería.'],
  ['p-javier', 'imagen', 'Serie «Mediodía»', 'pintura', 'Óleos sobre la luz del mediodía almeriense.'],
  ['p-nerea', 'imagen', 'Fanzine «Pájaras»', 'ilustracion', 'Fanzine risografiado a dos tintas.'],
  ['p-nerea', 'imagen', 'Portada editorial', 'ilustracion', 'Ilustración para una antología de poesía.'],
  ['p-hugo', 'video', 'Monólogo «Las horas quietas»', 'actuacion', 'Fragmento del texto que estoy montando.'],
  ['p-carmen', 'texto', 'Poema «Desierto con mar»', 'poesia', 'Del poemario en curso.', { text: 'Aquí el desierto aprende a nadar,\nla sal escribe lo que el agua olvida.' }],
  ['p-carmen', 'documento', 'Guion «Siroco»', 'escritura', 'Guion del cortometraje (PDF de demostración).'],
  ['p-pablo', 'imagen', 'Escenografía efímera', 'arquitectura', 'Espacio para un festival de música.'],
  ['p-lola', 'imagen', 'Colección «Esparto»', 'diseno-moda', 'Piezas de lino y esparto.'],
  ['p-lola', 'imagen', 'Estudio de patrones', 'diseno-moda', 'Proceso de patronaje.'],
  ['p-rafa', 'audio', 'Instrumental «Mediodía»', 'musica', 'Guitarra para el videoclip que estoy preparando.'],
  ['p-elena', 'video', 'Loop animado «Ola»', 'animacion', 'Animación 2D en bucle con textura de papel.'],
  ['p-elena', 'imagen', 'Personajes 3D', 'arte-digital', 'Exploración de personajes para un videoclip.'],
  ['p-tomas', 'imagen', 'Vasijas de barro local', 'escultura', 'Serie de piezas con barro de la zona.'],
  ['p-tomas', 'imagen', 'Esparto trenzado', 'artesania', 'Técnica tradicional aplicada a piezas contemporáneas.'],
  ['p-paula', 'enlace', 'Dossier de dirección de arte', 'direccion-artistica', 'Selección de proyectos (enlace de demostración).', { url: 'https://example.com' }],
  ['p-marta', 'imagen', 'Cartel de festival', 'diseno-grafico', 'Identidad para un ciclo de música (ficticio).'],
  ['p-marta', 'imagen', 'Portadas de discos', 'diseno-grafico', 'Serie de portadas para músicos emergentes.'],
];
export const PORTFOLIO: PortfolioItem[] = PF_RAW.map(([pid, t, title, d, desc, extra], i) => pf(pid, t, title, d, desc, extra ?? {}, i));

// ---------- Proyectos (12) ----------
let roleN = 0;
const role = (title: string, discipline: string, skills: string[], paid = false, open = true, slots = 1): ProjectRole =>
  ({ id: `r-${++roleN}`, title, discipline, skills, slots, paid, open });

type PJ = Omit<Project, 'approx' | 'seed' | 'gallery' | 'attachments' | 'visibility' | 'callOpen' | 'demo' | 'createdAt'> & Partial<Project>;
const project = (p: PJ, i: number): Project => ({
  approx: approx(p.city, 40 + i), seed: 900 + i * 53, gallery: [1, 2, 3].map((k) => ({ seed: 900 + i * 53 + k * 7, caption: `Referencia ${k}` })),
  attachments: [], visibility: 'publico', callOpen: p.status !== 'finalizado', demo: true, createdAt: daysFrom(-60 + i * 4), ...p,
});

export const PROJECTS: Project[] = ([
  { id: 'pr-ep', ownerId: DEMO_USER_ID, title: 'EP «Mar de plástico»', tagline: 'Cinco canciones sobre crecer entre invernaderos',
    description: 'Mi primer EP: cinco temas que mezclan cante, guitarra y electrónica. Tengo las letras y las maquetas; me falta un equipo para producirlo, fotografiarlo y grabar un videoclip del single.',
    objective: 'Publicar el EP en plataformas y presentarlo en directo en Almería.', category: 'musica', status: 'buscando', city: 'Almería', modality: 'ambas',
    budget: '1.500 € aprox.', compensation: 'ambas', compensationNote: 'Producción remunerada; el resto, colaboración con reparto de ingresos del directo.', date: dateFrom(120),
    roles: [role('Producción musical', 'produccion-musical', ['Producción', 'Mezcla'], true), role('Fotografía de portada', 'fotografia', ['Retrato', 'Editorial']), role('Edición de vídeo', 'produccion-audiovisual', ['Edición de vídeo'])] },
  { id: 'pr-corto', ownerId: 'p-marco', title: 'Corto «Sal y viento» en el Cabo de Gata', tagline: 'Un cortometraje de ficción rodado en tres días',
    description: 'Historia de dos hermanas que vuelven al pueblo de su abuela. Rodaje ligero en exteriores del parque natural, con equipo reducido.',
    objective: 'Presentarlo a festivales de cortometrajes andaluces.', category: 'cine', status: 'buscando', city: 'Níjar', modality: 'presencial',
    budget: '3.000 €', compensation: 'ambas', compensationNote: 'Dietas y desplazamiento cubiertos; actuación y sonido remunerados.', date: dateFrom(75),
    roles: [role('Actriz protagonista', 'actuacion', ['Interpretación'], true), role('Sonido directo', 'produccion-audiovisual', ['Sonido'], true), role('Música original', 'musica', ['Composición'])] },
  { id: 'pr-expo', ownerId: 'p-javier', title: 'Exposición «Materia blanda»', tagline: 'Pintura, cerámica y textil en diálogo',
    description: 'Exposición colectiva que cruza pintura de gran formato con piezas de barro y esparto. Buscamos espacio y diseño expositivo.',
    objective: 'Inaugurar en primavera en un espacio de la ciudad.', category: 'pintura', status: 'desarrollo', city: 'Almería', modality: 'presencial',
    compensation: 'voluntaria', compensationNote: 'Proyecto autogestionado; los ingresos por venta van a cada artista.', date: dateFrom(110),
    roles: [role('Cerámica', 'escultura', ['Cerámica'], false, false), role('Diseño expositivo', 'arquitectura', ['Diseño de espacios']), role('Cartelería', 'diseno-grafico', ['Identidad visual'])] },
  { id: 'pr-videoclip', ownerId: 'p-rafa', title: 'Videoclip «Mediodía»', tagline: 'Un plano secuencia bajo el sol de agosto',
    description: 'Videoclip para mi primer single instrumental. Idea: un único plano secuencia por las calles blancas del casco antiguo.',
    objective: 'Estrenarlo en redes y usarlo para conseguir conciertos.', category: 'musica', status: 'buscando', city: 'Almería', modality: 'presencial',
    compensation: 'voluntaria', compensationNote: 'Colaboración sin remuneración; crédito destacado y material para portfolio.', date: dateFrom(45),
    roles: [role('Dirección de fotografía', 'cine', ['Dirección', 'Color']), role('Danza', 'danza', ['Improvisación']), role('Voz invitada', 'canto', ['Voz'])] },
  { id: 'pr-editorial', ownerId: 'p-irene', title: 'Editorial «Luz de invernadero»', tagline: 'Moda local fotografiada en el paisaje agrícola',
    description: 'Editorial de fotografía artística con ropa de diseñadoras andaluzas en invernaderos y caminos de tierra.',
    objective: 'Publicarlo en una revista independiente.', category: 'fotografia', status: 'idea', city: 'Almería', modality: 'presencial',
    compensation: 'voluntaria', compensationNote: 'Intercambio de material para portfolio.', date: dateFrom(90),
    roles: [role('Diseño de vestuario', 'diseno-moda', ['Estilismo']), role('Maquillaje y caracterización', 'otras', ['Maquillaje'])] },
  { id: 'pr-festival', ownerId: 'p-andres', title: 'Festival de Artistas Emergentes del Levante', tagline: 'Un fin de semana para escuchar a quien empieza',
    description: 'Festival de dos días con música, danza, poesía y exposición. Primera edición, con programación abierta a artistas emergentes.',
    objective: 'Programar 20 propuestas emergentes en la primera edición.', category: 'eventos', status: 'buscando', city: 'Almería', modality: 'presencial',
    budget: '12.000 € (con patrocinio)', compensation: 'remunerada', compensationNote: 'Caché para artistas programados y equipo técnico.', date: dateFrom(160),
    roles: [role('Diseño de identidad', 'diseno-grafico', ['Identidad visual', 'Cartelería'], true), role('Escenografía', 'arquitectura', ['Escenografía'], true), role('Artistas de música', 'musica', ['Directo'], true, true, 6)] },
  { id: 'pr-mural', ownerId: 'p-colectivo', title: 'Mural colectivo en Pescadería', tagline: 'Pintar el barrio con quienes lo habitan',
    description: 'Mural participativo de 30 metros diseñado en talleres abiertos con vecinas y vecinos del barrio.',
    objective: 'Terminar el mural y documentar el proceso.', category: 'pintura', status: 'desarrollo', city: 'Almería', modality: 'presencial',
    compensation: 'voluntaria', compensationNote: 'Proyecto comunitario. Materiales cubiertos por la asociación.', date: dateFrom(30),
    roles: [role('Pintura mural', 'pintura', ['Muralismo'], false, true, 4), role('Fotografía del proceso', 'fotografia', ['Retrato'])] },
  { id: 'pr-teatro', ownerId: 'p-hugo', title: 'Obra «Las horas quietas»', tagline: 'Teatro de texto para tres intérpretes',
    description: 'Obra breve sobre tres personas atrapadas en una estación de tren vacía. Buscamos elenco y espacio de ensayo.',
    objective: 'Estrenar en una sala alternativa.', category: 'teatro', status: 'buscando', city: 'Madrid', modality: 'presencial',
    compensation: 'ambas', compensationNote: 'Reparto de taquilla entre el equipo.', date: dateFrom(140),
    roles: [role('Intérprete', 'actuacion', ['Interpretación'], false, true, 2), role('Iluminación', 'direccion-artistica', ['Iluminación'])] },
  { id: 'pr-danza', ownerId: 'p-sofia', title: 'Pieza de danza «Tierra roja»', tagline: 'El cuerpo frente al paisaje agrícola',
    description: 'Pieza de danza contemporánea site-specific en espacios agrícolas en desuso.', objective: 'Grabar una videodanza y presentarla en directo.',
    category: 'danza', status: 'desarrollo', city: 'Sevilla', modality: 'presencial', compensation: 'ambas', compensationNote: 'Ayuda a la creación solicitada.', date: dateFrom(80),
    roles: [role('Música electrónica', 'produccion-musical', ['Producción']), role('Videodanza', 'cine', ['Dirección'])] },
  { id: 'pr-poemario', ownerId: 'p-carmen', title: 'Cuaderno ilustrado «Desierto con mar»', tagline: 'Poesía e ilustración a cuatro manos',
    description: 'Poemario ilustrado y autoeditado en risografía.', objective: 'Autoeditar 200 ejemplares.', category: 'poesia', status: 'finalizado',
    city: 'Granada', modality: 'online', compensation: 'voluntaria', compensationNote: 'Reparto de ventas al 50 %.', date: dateFrom(-20),
    roles: [role('Ilustración', 'ilustracion', ['Ilustración editorial'], false, false)], finalResult: 'Edición de 200 ejemplares presentada en una librería de Granada.' },
  { id: 'pr-esparto', ownerId: 'p-lola', title: 'Colección cápsula «Esparto»', tagline: 'Moda contemporánea con oficio tradicional',
    description: 'Colección de ocho piezas que combina lino con esparto trenzado a mano.', objective: 'Presentar la colección en un desfile local.',
    category: 'diseno-moda', status: 'buscando', city: 'Sevilla', modality: 'ambas', compensation: 'remunerada', compensationNote: 'Artesanía remunerada por pieza.', date: dateFrom(100),
    roles: [role('Artesanía del esparto', 'artesania', ['Esparto'], true), role('Fotografía de campaña', 'fotografia', ['Editorial'], true)] },
  { id: 'pr-ecos', ownerId: 'p-elena', title: 'Instalación sonora «Ecos»', tagline: 'Sonido y luz en un espacio patrimonial',
    description: 'Instalación inmersiva con animación proyectada y paisaje sonoro grabado en el entorno.', objective: 'Presentarla a una convocatoria de arte digital.',
    category: 'arte-digital', status: 'idea', city: 'Barcelona', modality: 'online', compensation: 'voluntaria', compensationNote: 'Se buscará financiación pública.', date: dateFrom(200),
    roles: [role('Diseño sonoro', 'produccion-musical', ['Mezcla']), role('Diseño del espacio', 'arquitectura', ['Diseño de espacios'])] },
] satisfies PJ[]).map(project);
PROJECTS[0].featured = true;
PROJECTS[5].featured = true;

export const MEMBERS: ProjectMember[] = [
  ...PROJECTS.map((p) => ({ projectId: p.id, profileId: p.ownerId, roleTitle: 'Creador/a', joinedAt: p.createdAt })),
  { projectId: 'pr-expo', profileId: 'p-tomas', roleId: PROJECTS[2].roles[0].id, roleTitle: 'Cerámica', joinedAt: daysFrom(-30) },
  { projectId: 'pr-poemario', profileId: 'p-nerea', roleId: PROJECTS[9].roles[0].id, roleTitle: 'Ilustración', joinedAt: daysFrom(-90) },
  { projectId: 'pr-mural', profileId: 'p-javier', roleId: PROJECTS[6].roles[0].id, roleTitle: 'Pintura mural', joinedAt: daysFrom(-25) },
  { projectId: 'pr-danza', profileId: 'p-dani', roleId: PROJECTS[8].roles[0].id, roleTitle: 'Música electrónica', joinedAt: daysFrom(-15) },
];

const req = (id: string, projectId: string, profileId: string, roleIdx: number, status: CollabRequest['status'], message: string, d: number): CollabRequest => {
  const p = PROJECTS.find((x) => x.id === projectId)!;
  return { id, projectId, profileId, roleId: p.roles[roleIdx].id, message, status, createdAt: daysFrom(d), updatedAt: daysFrom(d) };
};
export const REQUESTS: CollabRequest[] = [
  req('rq-1', 'pr-ep', 'p-dani', 0, 'pendiente', 'He escuchado «Levante» y me flipa. Tengo ideas para llevar la voz a algo más electrónico sin perder el cante. ¿Hablamos?', -2),
  req('rq-2', 'pr-ep', 'p-irene', 1, 'pendiente', 'Me encantaría hacer la portada en un invernadero al amanecer, en analógico.', -1),
  req('rq-3', 'pr-ep', 'p-elena', 2, 'retirada', 'Al final no llego por fechas, ¡lo siento!', -6),
  req('rq-4', 'pr-videoclip', DEMO_USER_ID, 2, 'pendiente', '¡Hola, Rafa! Puedo poner voz a una parte del tema si te encaja.', -3),
  req('rq-5', 'pr-expo', 'p-pablo', 1, 'pendiente', 'Puedo diseñar el recorrido de la exposición en remoto.', -4),
];

export const TASKS: Task[] = [
  { id: 't-1', projectId: 'pr-expo', title: 'Cerrar listado de obras', assigneeId: 'p-javier', done: true, createdAt: daysFrom(-20) },
  { id: 't-2', projectId: 'pr-expo', title: 'Hornear piezas de la serie final', assigneeId: 'p-tomas', done: false, due: dateFrom(15), createdAt: daysFrom(-10) },
  { id: 't-3', projectId: 'pr-expo', title: 'Pedir presupuesto de montaje', done: false, due: dateFrom(20), createdAt: daysFrom(-5) },
  { id: 't-4', projectId: 'pr-ep', title: 'Terminar maqueta del tema 4', assigneeId: DEMO_USER_ID, done: false, due: dateFrom(10), createdAt: daysFrom(-3) },
];

export const CONNECTIONS: Connection[] = [
  { id: 'c-1', from: DEMO_USER_ID, to: 'p-rafa', status: 'aceptada', createdAt: daysFrom(-40) },
  { id: 'c-2', from: 'p-javier', to: DEMO_USER_ID, status: 'aceptada', createdAt: daysFrom(-35) },
  { id: 'c-3', from: 'p-marta', to: DEMO_USER_ID, status: 'pendiente', createdAt: daysFrom(-1) },
];

export const CONVERSATIONS: Conversation[] = [
  { id: 'cv-rafa', kind: 'directa', members: [DEMO_USER_ID, 'p-rafa'], createdAt: daysFrom(-30) },
  { id: 'cv-dani', kind: 'directa', members: [DEMO_USER_ID, 'p-dani'], createdAt: daysFrom(-2) },
  { id: 'cv-expo', kind: 'proyecto', members: ['p-javier', 'p-tomas'], projectId: 'pr-expo', createdAt: daysFrom(-30) },
  { id: 'cv-ep', kind: 'proyecto', members: [DEMO_USER_ID], projectId: 'pr-ep', createdAt: daysFrom(-60) },
];
const msg = (id: string, c: string, s: string, text: string, minAgo: number, read = true): Message =>
  ({ id, conversationId: c, senderId: s, text, createdAt: new Date(Date.now() - minAgo * 60000).toISOString(), readBy: read ? [DEMO_USER_ID, s] : [s] });
export const MESSAGES: Message[] = [
  msg('m-1', 'cv-rafa', 'p-rafa', '¿Te vienes el jueves a la jam del bar del puerto?', 60 * 50),
  msg('m-2', 'cv-rafa', DEMO_USER_ID, '¡Claro! Llevo un par de temas nuevos.', 60 * 49),
  msg('m-3', 'cv-rafa', 'p-rafa', 'Por cierto, he subido el videoclip a ConnectArt, échale un ojo a los roles', 60 * 5, false),
  msg('m-4', 'cv-dani', 'p-dani', 'Te he mandado solicitud para el EP. Si quieres, te paso una demo de cómo sonaría «Levante».', 90, false),
  msg('m-5', 'cv-expo', 'p-javier', 'Tomás, ¿cómo vas con las piezas?', 60 * 24),
  msg('m-6', 'cv-expo', 'p-tomas', 'Dos en el horno, una secándose. Bien de tiempo.', 60 * 20),
  { id: 'm-7', conversationId: 'cv-ep', senderId: DEMO_USER_ID, text: 'Chat del proyecto creado. Aquí hablaremos todo el equipo.', createdAt: daysFrom(-60), readBy: [DEMO_USER_ID], system: true },
];

export const OPPORTUNITIES: Opportunity[] = ([
  ['Casting para cortometraje', 'casting', 'p-marco', 'Níjar', 20, 'Buscamos actriz de 20 a 35 años para papel protagonista. Rodaje de tres días.', true, ['actuacion']],
  ['Convocatoria de exposición colectiva', 'exposicion', 'p-colectivo', 'Almería', 35, 'Espacio para 8 artistas plásticos en una muestra sobre territorio.', false, ['pintura', 'escultura', 'fotografia']],
  ['Concurso de cartel del festival', 'concurso', 'p-andres', 'Almería', 28, 'Diseña el cartel de la primera edición. Premio de 400 €.', true, ['diseno-grafico', 'ilustracion']],
  ['Programación del festival emergente', 'festival', 'p-andres', 'Almería', 60, 'Abierta la convocatoria para música, danza y poesía en directo.', true, ['musica', 'danza', 'poesia']],
  ['Diseñador/a gráfico/a a media jornada', 'empleo', 'p-paula', 'Madrid', 25, 'Estudio de dirección de arte busca diseñador/a junior. Teletrabajo parcial.', true, ['diseno-grafico']],
  ['Música para videodanza', 'remunerado', 'p-sofia', 'Sevilla', 18, 'Encargo remunerado: 8 minutos de música original para pieza de danza.', true, ['produccion-musical', 'musica']],
  ['Taller de cerámica con barro local', 'taller', 'p-tomas', 'Almería', 12, 'Taller de fin de semana para 10 personas. Plazas limitadas.', false, ['escultura', 'artesania']],
  ['Beca de residencia artística (ficticia)', 'beca', 'p-colectivo', 'Almería', 45, 'Residencia de un mes con alojamiento y estudio. Convocatoria de demostración.', true, ['otras']],
] as const).map(([title, category, organizerId, city, d, description, paid, disciplines], i) => ({
  id: `op-${i + 1}`, title, category, organizerId, city, deadline: dateFrom(d), description, paid, disciplines: [...disciplines],
  seed: 1300 + i * 29, promoted: i === 3, demo: true, createdAt: daysFrom(-10 + i),
}));

export const APPLICATIONS: Application[] = [
  { id: 'ap-1', opportunityId: 'op-4', profileId: DEMO_USER_ID, message: 'Me encantaría presentar el EP en directo.', status: 'en revisión', reminder: true, createdAt: daysFrom(-4) },
];

export const EVENTS: ArtEvent[] = ([
  ['Inauguración «Materia blanda»', 'exposicion', 21, '20:00', 'Sala de demostración del centro', 'Almería', 'Pintura, cerámica y textil.'],
  ['Jam de músicas en el puerto', 'concierto', 9, '21:30', 'Bar ficticio del puerto', 'Almería', 'Jam abierta. Trae tu instrumento.'],
  ['Taller de fanzines', 'taller', 14, '11:00', 'Biblioteca de demostración', 'Málaga', 'Risografía y autoedición para principiantes.'],
  ['Encuentro ConnectArt: ideas en compañía', 'encuentro', 30, '19:00', 'Espacio de coworking (demo)', 'Almería', 'Encuentro para presentar proyectos y buscar equipo.'],
  ['Festival de Artistas Emergentes', 'festival', 160, '17:00', 'Recinto ficticio junto al mar', 'Almería', 'Dos días de música, danza y poesía.'],
  ['Lectura «Las horas quietas»', 'teatro', 40, '20:30', 'Sala alternativa (demo)', 'Madrid', 'Lectura dramatizada abierta al público.'],
] as const).map(([title, kind, d, time, place, city, description], i) => ({
  id: `ev-${i + 1}`, title, kind, date: dateFrom(d), time, place, city, approx: approx(city, 70 + i), description, seed: 1500 + i * 41, demo: true,
}));

export const PLACES: Place[] = [
  { id: 'pl-1', name: 'Galería de demostración Rambla', kind: 'galeria', city: 'Almería', approx: approx('Almería', 81), demo: true },
  { id: 'pl-2', name: 'Estudio de grabación (demo)', kind: 'estudio', city: 'Almería', approx: approx('Almería', 82), demo: true },
  { id: 'pl-3', name: 'Espacio creativo compartido (demo)', kind: 'espacio', city: 'Almería', approx: approx('Almería', 83), demo: true },
  { id: 'pl-4', name: 'Taller de cerámica (demo)', kind: 'estudio', city: 'Níjar', approx: approx('Níjar', 84), demo: true },
];

export const NOTIFICATIONS: AppNotification[] = [
  { id: 'n-1', type: 'solicitud', text: 'Dani Ortega quiere colaborar en «Mar de plástico» como Producción musical.', href: '/proyecto/?id=pr-ep', read: false, createdAt: daysFrom(-2) },
  { id: 'n-2', type: 'solicitud', text: 'Irene Salas quiere colaborar en «Mar de plástico» como Fotografía de portada.', href: '/proyecto/?id=pr-ep', read: false, createdAt: daysFrom(-1) },
  { id: 'n-3', type: 'conexion', text: 'Marta Benítez quiere conectar contigo.', href: '/perfil/?id=p-marta', read: false, createdAt: daysFrom(-1) },
  { id: 'n-4', type: 'oportunidad', text: 'Nueva oportunidad para ti: Programación del festival emergente.', href: '/explorar/?tab=oportunidades', read: true, createdAt: daysFrom(-5) },
  { id: 'n-5', type: 'evento', text: 'La jam de músicas en el puerto es dentro de 9 días.', href: '/explorar/?tab=eventos', read: true, createdAt: daysFrom(-6) },
];

export const REPORTS: Report[] = [
  { id: 'rp-1', reporterId: 'p-irene', target: { kind: 'project', id: 'pr-ecos' }, reason: 'Información engañosa', details: 'Denuncia de ejemplo para el panel de moderación.', status: 'abierta', createdAt: daysFrom(-3) },
];
