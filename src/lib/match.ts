// Matching creativo EXPLICABLE.
// No mide el talento ni la calidad artística: solo encaja necesidades, intereses y disponibilidad.
// No usa atributos sensibles (edad, género, origen, etc.): el modelo de datos ni siquiera los guarda.
import type { MatchWeights, Profile, Project } from './types';
import { disciplineName } from './disciplines';

export const DEFAULT_WEIGHTS: MatchWeights = { disciplines: 35, interests: 25, availability: 15, location: 15, preferences: 10 };

export interface MatchResult { profile: Profile; score: number; parts: Record<keyof MatchWeights, number>; reasons: string[] }

const jaccard = (a: string[], b: string[]) => {
  if (!a.length || !b.length) return 0;
  const A = new Set(a.map((x) => x.toLowerCase())), B = new Set(b.map((x) => x.toLowerCase()));
  let inter = 0; A.forEach((x) => { if (B.has(x)) inter++; });
  return inter / new Set([...A, ...B]).size;
};

const availabilityScore = (p: Profile) => (p.availability === 'disponible' ? 1 : p.availability === 'abierto' ? 0.6 : 0.1);

function locationScore(me: Pick<Profile, 'city' | 'modality'>, p: Profile) {
  if (p.modality === 'online' || me.modality === 'online') return p.modality === 'presencial' || me.modality === 'presencial' ? 0.4 : 0.9;
  if (p.city === me.city) return 1;
  return p.modality === 'ambas' ? 0.6 : 0.2;
}

function normalize(w: MatchWeights) {
  const total = Object.values(w).reduce((s, v) => s + v, 0) || 1;
  return Object.fromEntries(Object.entries(w).map(([k, v]) => [k, v / total])) as unknown as MatchWeights;
}

/**
 * Perfiles compatibles con un usuario: disciplinas COMPLEMENTARIAS (distintas a las suyas,
 * pero relacionadas con lo que busca o con sus proyectos) puntúan alto.
 */
export function matchProfiles(me: Profile, candidates: Profile[], wanted: string[], weights: MatchWeights = DEFAULT_WEIGHTS): MatchResult[] {
  const w = normalize(weights);
  return candidates
    .filter((p) => p.id !== me.id && !p.suspended)
    .map((p) => {
      const complementary = p.disciplines.some((d) => wanted.includes(d)) ? 1 : p.disciplines.some((d) => !me.disciplines.includes(d)) ? 0.45 : 0.15;
      const parts = {
        disciplines: complementary,
        interests: Math.min(1, jaccard(me.interests, p.interests) * 2),
        availability: availabilityScore(p),
        location: locationScore(me, p),
        preferences: me.compensation === p.compensation || p.compensation === 'ambas' || me.compensation === 'ambas' ? 1 : 0.3,
      };
      const score = Math.round(100 * (parts.disciplines * w.disciplines + parts.interests * w.interests + parts.availability * w.availability + parts.location * w.location + parts.preferences * w.preferences));
      return { profile: p, score, parts, reasons: explain(me, p, parts, wanted) };
    })
    .sort((a, b) => b.score - a.score);
}

/** Perfiles para los roles abiertos de un proyecto. */
export function matchForProject(project: Project, owner: Profile, candidates: Profile[], weights: MatchWeights = DEFAULT_WEIGHTS, excluded: string[] = []) {
  const wanted = project.roles.filter((r) => r.open).map((r) => r.discipline);
  const roleSkills = project.roles.filter((r) => r.open).flatMap((r) => r.skills);
  const ctx: Profile = { ...owner, city: project.city, modality: project.modality, compensation: project.compensation };
  return matchProfiles(ctx, candidates.filter((c) => !excluded.includes(c.id)), wanted, weights)
    .map((m) => {
      const skillHit = jaccard(roleSkills, m.profile.skills) > 0;
      const role = project.roles.find((r) => r.open && (m.profile.disciplines.includes(r.discipline) || r.skills.some((s) => m.profile.skills.includes(s))));
      return { ...m, score: Math.min(100, m.score + (skillHit ? 6 : 0)), role };
    })
    .filter((m) => m.role)
    .sort((a, b) => b.score - a.score);
}

function explain(me: Profile, p: Profile, parts: Record<keyof MatchWeights, number>, wanted: string[]) {
  const r: string[] = [];
  const d = p.disciplines.find((x) => wanted.includes(x));
  if (d) r.push(`trabaja en ${disciplineName(d).toLowerCase()}`);
  else if (parts.disciplines > 0.4) r.push(`aporta una disciplina distinta a la tuya (${disciplineName(p.disciplines[0]).toLowerCase()})`);
  if (p.availability === 'disponible') r.push('está disponible para colaborar');
  else if (p.availability === 'abierto') r.push('está abierto/a a propuestas');
  const shared = p.interests.filter((i) => me.interests.includes(i));
  if (shared.length) r.push(`comparte tu interés por ${shared.slice(0, 2).map((s) => s.toLowerCase()).join(' y ')}`);
  if (p.city === me.city) r.push(`también está en ${p.city}`);
  else if (p.modality !== 'presencial') r.push('colabora online');
  return r;
}

export const sentence = (reasons: string[]) => {
  if (!reasons.length) return 'Puede encajar con lo que buscas.';
  const list = reasons.length > 1 ? `${reasons.slice(0, -1).join(', ')} y ${reasons[reasons.length - 1]}` : reasons[0];
  return `Te lo recomendamos porque ${list}.`;
};
