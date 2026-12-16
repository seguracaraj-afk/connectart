// Estructura de internacionalización. Para añadir un idioma: crea xx.ts y regístralo en LOCALES.
import { es, type Key } from './es';
import { en } from './en';

const LOCALES = { es, en } as const;
export type Locale = keyof typeof LOCALES;
let current: Locale = 'es';
export const setLocale = (l: Locale) => { current = l; };

export function t(key: Key, vars: Record<string, string> = {}) {
  const dict = LOCALES[current] as Partial<Record<Key, string>>;
  const text = dict[key] ?? es[key];
  return text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}
