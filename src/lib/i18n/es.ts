// Textos de interfaz en español de España (idioma por defecto).
export const es = {
  'nav.home': 'Inicio', 'nav.explore': 'Explorar', 'nav.create': 'Crear', 'nav.messages': 'Mensajes', 'nav.profile': 'Mi perfil',
  'home.greeting': 'Hola, {name}. ¿Qué vamos a crear hoy?',
  'cta.collaborate': 'Quiero colaborar', 'cta.save': 'Guardar proyecto', 'cta.share': 'Compartir',
  'brand.concept': 'Las ideas crecen en compañía.',
} as const;
export type Key = keyof typeof es;
