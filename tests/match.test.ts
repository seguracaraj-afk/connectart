import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchProfiles, matchForProject, sentence, DEFAULT_WEIGHTS } from '../src/lib/match';
import { PROFILES, PROJECTS, PORTFOLIO, OPPORTUNITIES, EVENTS, DEMO_USER_ID, approx } from '../src/lib/seed';

const me = PROFILES.find((p) => p.id === DEMO_USER_ID)!;

test('los pesos por defecto suman 100', () => {
  assert.equal(Object.values(DEFAULT_WEIGHTS).reduce((a, b) => a + b, 0), 100);
});

test('prioriza disciplinas complementarias que se buscan', () => {
  const r = matchProfiles(me, PROFILES, ['produccion-musical']);
  assert.equal(r[0].profile.id, 'p-dani');
  assert.ok(r.every((m) => m.profile.id !== me.id), 'no se recomienda a sí misma');
  assert.ok(r.every((m) => m.score >= 0 && m.score <= 100));
});

test('cada recomendación se explica en lenguaje natural', () => {
  const [top] = matchProfiles(me, PROFILES, ['fotografia']);
  const s = sentence(top.reasons);
  assert.match(s, /^Te lo recomendamos porque/);
  assert.ok(!/talento|calidad|mejor artista/i.test(s), 'no evalúa el talento');
});

test('los pesos son configurables y cambian el orden', () => {
  const onlyAvail = matchProfiles(me, PROFILES, [], { disciplines: 0, interests: 0, availability: 100, location: 0, preferences: 0 });
  assert.notEqual(onlyAvail[0].profile.availability, 'ocupado');
});

test('matching por proyecto: solo perfiles que encajan en roles abiertos y sin miembros actuales', () => {
  const ep = PROJECTS.find((p) => p.id === 'pr-ep')!;
  const r = matchForProject(ep, me, PROFILES, DEFAULT_WEIGHTS, ['p-dani']);
  assert.ok(r.length > 0);
  assert.ok(r.every((m) => m.role && m.profile.id !== 'p-dani'));
});

test('excluye cuentas suspendidas', () => {
  const sus = PROFILES.map((p) => (p.id === 'p-dani' ? { ...p, suspended: true } : p));
  assert.ok(!matchProfiles(me, sus, ['produccion-musical']).some((m) => m.profile.id === 'p-dani'));
});

test('la ubicación aproximada nunca coincide con el centro exacto y queda a menos de ~2,5 km', () => {
  for (let i = 0; i < 50; i++) {
    const [lat, lng] = approx('Almería', i);
    const d = Math.hypot(lat - 36.8381, lng + 2.4597);
    assert.ok(d > 0.003 && d < 0.025, `desplazamiento ${d}`);
  }
});

test('datos de demostración completos y marcados', () => {
  assert.equal(PROFILES.length, 18);
  assert.equal(PROJECTS.length, 12);
  assert.equal(PORTFOLIO.length, 30); assert.equal(OPPORTUNITIES.length, 8); assert.equal(EVENTS.length, 6);
  assert.ok(PROFILES.every((p) => p.demo) && PROJECTS.every((p) => p.demo) && PORTFOLIO.every((p) => p.demo));
});
