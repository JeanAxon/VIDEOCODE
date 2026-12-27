// 05 · Maicena, el pollo adentro y quince minutos de frío mientras se prepara la capa.
import { crearPlanos, definirBeat } from '../utileria/beat.js';
import { crearMesa, crearTabla, poner } from '../utileria/cocina.js';
import { crearReloj, crearRotulo, enfocar } from '../utileria/estudio.js';
import { crearEstado, crearTrozo } from '../utileria/pollo.js';
import { caer, llegar, mezclar, paso } from '../utileria/ruido3d.js';
import { TONOS, crearCuchara, crearCuenco, crearCuencoCapa, crearLiquido, crearPolvo, crearTacita } from '../utileria/utensilios.js';

export default definirBeat('beat_05', ['tres', 'maicena', 'quince', 'truena'], ({ g, capa }, cuando) => {
  const { p, ver } = crearPlanos(g, 1), tres = cuando('tres'), M = cuando('mete') - 0.1, F = cuando('Déjalo'), Q = cuando('quince'), V = cuando('preparas'), Z = cuando('truena'), X2 = 7.4;
  const liq = crearLiquido(), cu = crearCuchara('#fffaf0', { polvo: true }), polvos = [0, 1, 2].map(() => crearPolvo(420)), tacita = crearTacita(), capaSeca = crearCuencoCapa(), e = crearEstado('crudo'), golpes = [tres + 0.05, tres + 0.5, tres + 0.95];
  const trozos = [[0.05, 0.15, 3], [-0.95, 0.35, 4], [0.95, 0.45, 5], [-0.4, -0.85, 6], [0.65, -0.75, 4], [0.1, 0.95, 6]].map(([x, z, s], i) => { const c = crearTrozo({ semilla: s, control: e }); c.g.scale.setScalar(0.5); c.x = x; c.z = z; c.i = i; p[0].add(c.g); return c; });
  tacita.g.position.set(X2 - 1.95, 0, 2.05); tacita.g.rotation.y = -2.4; tacita.llenar(0.84); capaSeca.position.x = X2; const tabla2 = crearTabla(7.8, 5.8); tabla2.position.x = X2 - 0.4; p[0].add(crearTabla(6.6, 5.6), tabla2, poner(crearMesa(), 0, -0.29, 0), crearCuenco(), liq.g, cu.g, ...polvos.map((x) => x.m), tacita.g, capaSeca);
  const r1 = crearRotulo(capa, { grande: '3 CDA', chico: 'de maicena', y: 92, tam: 92 }), r2 = crearRotulo(capa, { grande: '15 MIN', chico: 'en el refrigerador', y: 92, tam: 92 }), aro = crearReloj(capa, { y: 556, r: 290, tono: '#dff1ff' });
  return (t) => {
    ver(t, []); r1.poner(t < M ? llegar(tres, tres + 0.22, t) : 0); r2.poner(t >= Q && t < V + 0.1 ? llegar(Q, Q + 0.22, t) : 0); aro.poner(paso(F + 0.05, Q, t), 0.25 * paso(Q, V, t), t > F ? 1 - paso(V, V + 0.2, t) : 0);
    const espesa = paso(golpes[0] + 0.3, M, t), nivel = 0.72 + 0.1 * espesa + 0.22 * paso(M + 0.1, M + 0.9, t); liq.poner(nivel); liq.mover(t); liq.tenir(TONOS.marinada, TONOS.espesa, espesa); liq.veta('#fff6e6', 0.75 * paso(golpes[0] + 0.25, golpes[1], t) * (1 - paso(golpes[2] + 0.2, M + 0.2, t)));
    let v = 0, ll = 1; golpes.forEach((a, i) => { v += paso(a - 0.06, a + 0.06, t) - paso(a + 0.2, a + 0.3, t); ll -= paso(a, a + 0.15, t); if (i < 2) ll += paso(a + 0.28, a + 0.4, t); polvos[i].poner(t - a, 2.2, nivel); polvos[i].m.position.set(0.2, 0, 0.55); }); const d = 1 - paso(0.25, 0.7, t) + paso(golpes[2] + 0.3, golpes[2] + 0.6, t); cu.g.visible = d < 0.99; cu.g.position.set(0.2 + d * 6, 2.4 + d, 0.2); cu.g.rotation.x = v * 1.25; cu.llenar(Math.max(0, Math.min(1, ll)));
    e.poner('crudo', 'marinado', paso(M + 0.35, M + 0.9, t)); trozos.forEach((c) => { const a = M + c.i * 0.09, k = caer(a, a + 0.3, t), q = t - a - 0.3, h = q > 0 ? -Math.exp(-q * 5) * Math.cos(q * 14) * 0.22 : 0; c.g.visible = t > a; c.g.position.set(c.x, mezclar(4.4, nivel - 0.06, k) + h, c.z); c.g.rotation.set((1 - k) * 2, c.i * 1.3, (1 - k) * 1.5); });
    const frio = paso(F, F + 0.18, t) * (1 - paso(V + 0.05, V + 0.55, t)), cer = paso(M - 0.1, M + 0.35, t) * (1 - paso(F, F + 0.4, t)), pan = paso(V - 0.08, V + 0.75, t), vib = t > Z ? Math.exp(-(t - Z) * 5) * Math.sin((t - Z) * 85) : 0; capaSeca.position.set(X2 + vib * 0.07, Math.abs(vib) * 0.05, 0); capaSeca.rotation.z = vib * 0.03; const x = mezclar(0, X2 - 0.05, pan);
    enfocar([x + (0.5 - t * 0.05) * (1 - pan) + 0.35 * pan, mezclar(mezclar(5.9, 7.0, cer), 9.6, pan), mezclar(mezclar(12.4, 9.0, cer), 15.6, pan)], [x + 0.05, mezclar(1.15, 0.9, cer) - pan * 0.25, 0.05], { frio, luzEn: [x, 0, 0], nitida: 4 + pan * 2, fuerza: 1 - 0.25 * frio });
  };
});
