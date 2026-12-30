// 09 · «Entonces deja la jarra y apaga la estufa sin estirarse sobre las llamas.» Control: renuncia a la idea equivocada y corta el gas desde el lado seguro.
import { beat, toma, ABRAZO, CARAS, pasos, actua, acerca, enBrazos, desvio, suave, mez } from '../utileria/escena.js';
import { manosJarra, manoPerilla, manoEn } from '../utileria/agarres.js';

const APOYA = 1.03, GIRA = 1.43, PONE = 1.42, MUERE = 2.62; // APOYA y GIRA: el vidrio y el clic del guion · MUERE: la perilla llega al tope en «estufa» · PONE: segundo del plano C en que la manopla queda puesta
export default beat('beat_09', (C) => {
  const { A, carmen, W, P } = C, propias = CARAS(A), cara = (n) => propias[n] || A.cara(n);
  const base = (t, o) => ({ t, personas: ['carmen'], jarra: 'mesa', estufa: 1 - suave(GIRA - 0.02, MUERE, t), sarten: { quema: 0.95, hervor: 0.6 - 0.4 * suave(GIRA, 4, t) }, fuego: { intensidad: 0.95 - 0.20 * suave(GIRA, 4, t) + 0.04 * Math.sin(t * 4), humo: 0.4 }, ...o });
  return { caras: () => [carmen], planos: [
    [0, { tipo: 'PM' }, (t, u) => { // A: se aparta y deja la jarra en la mesa, lejos del fuego
      C.situar('mesa'); const q = pasos(carmen, u, [[-0.10, [-3.60, -3.10], 0.30], [0.24, [-3.48, -2.74], 0.80], [0.56, [-3.38, -2.42], 1.28], [9, [-3.38, -2.42], 1.28]]), k = suave(0.48, APOYA, u), suelta = suave(APOYA + 0.02, APOYA + 0.20, u), M = W(P.jarraMesa), b = enBrazos(q, { d: mez(ABRAZO.d, 0.30, suave(0, 0.4, u)), y: 1.00 });
      const en = mez(b.en, M, k); en[1] += 0.05 * Math.sin(Math.PI * k); const o = { en, giro: mez(q.giro + ABRAZO.gira * (1 - suave(0, 0.45, u)), 1.75, k), ola: 0.25 * Math.sin(u * 13) * Math.exp(-u * 1.6) + 0.12 * Math.sin((u - APOYA) * 15) * suave(APOYA - 0.02, APOYA, u) * Math.exp(-(u - APOYA) * 5) };
      C.preparar(base(t, { centro: 'mesa', jarra: o, naranja: { en: W(-3.95, 1.5, -2.9), fuerza: 0.6 * (0.86 + 0.14 * Math.sin(t * 25)) } }));
      const m = manosJarra(carmen, C.jarra, q.giro), cu = { ...q, manoI: { loc: true, en: [0.15, 0.27, 0.285], dedos: [-0.85, 0.30, 0.12], palma: [0, -0.05, -1], pose: 'apoyada', codo: [1, -0.5, -0.2] }, cara: cara('prisa'), ve: C.aceite(), inclina: 0.04 + 0.20 * k * (1 - 0.7 * suelta) }, mas = [{ t: 0.22, d: 0.25, cara: cara('concentrada'), ve: M }, { t: APOYA + 0.04, d: 0.24, cara: cara('sopla'), ve: null, cabeza: [-0.02, 0, 0] }], soltada = suave(0, 0.14, k);
      actua(carmen, u, cu, mas); const D = suelta > 0 ? acerca(carmen, 'D', m.manoD, 1 - suelta, 0.02) : m.manoD, I = soltada > 0 ? acerca(carmen, 'I', m.manoI, 1 - soltada, 0) : m.manoI; actua(carmen, u, { ...cu, manoD: D, manoI: I }, mas);
      if (k < 0.97) { const d = desvio(carmen, 'D', m.manoD), f = 1 - suave(0.7, 0.97, k); C.jarra.poner({ ...o, en: en.map((v, i) => v + d[i] * f) }); }
      const c = toma(u, [[0, [-2.08, 1.46, -1.28], [-3.42, 1.18, -2.74], 50], [0.6, [-2.12, 1.45, -1.30], [-3.32, 1.16, -2.56], 49], [1.3, [-2.18, 1.44, -1.36], [-3.32, 1.16, -2.54], 47]]); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [1.27, { tipo: 'PD' }, (t, u) => { // B: la mano entra baja, por fuera, y gira la perilla; muere la corona azul y arriba sigue ardiendo
      C.situar(); C.preparar(base(t)); const q = C.lugar('carmenPerilla'), k = 1 - suave(GIRA - 0.02, MUERE, t);
      actua(carmen, u + 2, { ...q, cara: cara('determinado'), ve: W(P.perilla), manoD: manoPerilla(carmen, C.perilla, k, { suelta: 0.9 * (1 - suave(0, 0.15, u)) }) });
      const c = toma(u, [[0, [-3.70, 1.34, -4.92], [-4.54, 0.78, -4.16], 44], [1.71, [-3.76, 1.33, -4.90], [-4.54, 0.79, -4.16], 43]]); C.camaraEn(c.de, c.a, c.fov);
    }],
    [2.98, { tipo: 'PM' }, (t, u) => { // C: desde el sur, aire libre entre el brazo y la llama. Retira la mano, se seca, suelta el aire y toma la manopla
      C.situar(); const K = P.carmenPerilla, q = pasos(carmen, u, [[0.24, K.en, K.giro], [0.56, [-4.04, -3.62], -0.95], [0.86, [-4.05, -3.50], -0.48], [1.30, [-4.05, -3.50], -0.48], [1.92, [-4.10, -3.42], -0.62]]), T = W(P.tapa), puesta = u >= PONE;
      C.preparar(base(t, { tapa: { en: [T[0], T[1] + 0.009, T[2]], giro: 0.4, puesta } })); const f = 1 - suave(0.18, 0.50, u), G = W(P.gancho[0] + 0.03, P.gancho[1] - 0.05, P.gancho[2]);
      const cu = { ...q, inclina: 0.03 + (K.inclina - 0.03) * f + 0.10 * suave(1.08, 1.36, u) * (1 - suave(1.48, 1.75, u)), baja: K.baja * f, cara: cara('determinado'), ve: W(P.perilla) };
      const mas = [{ t: 0.10, d: 0.22, cara: cara('determinado'), ve: C.aceite() }, { t: 0.50, d: 0.26, cara: cara('sopla'), ve: null, cabeza: [-0.04, 0, 0], hombros: 0.03 }, { t: 0.84, d: 0.26, cara: cara('concentrada'), ve: W(-4.35, 1.15, -2.5), cabeza: [0.03, 0, 0], hombros: -0.02 }, { t: 1.12, d: 0.2, cara: cara('determinado'), ve: G }, { t: 1.52, d: 0.2, cara: cara('determinado'), ve: C.aceite(), cabeza: [-0.06, 0, 0] }];
      const frota = suave(0.42, 0.62, u) * (1 - suave(0.98, 1.16, u)), libres = (o) => actua(carmen, u, { ...cu, ...o }, mas.map((x) => ({ ...x, ...o }))); let o = {}; libres(o);
      if (frota > 0) { const m = (l) => { const s = Math.sin(q.giro), c = Math.cos(q.giro), x = l * (0.10 + 0.018 * Math.sin(u * 18)), z = 0.215, H = [q.en[0] + c * x + s * z, 0.86 + 0.03 * Math.sin(u * 18 + l), q.en[1] - s * x + c * z], g = ([a, b, d]) => [a * c + d * s, b, d * c - a * s]; return { en: H, dedos: g([-l * 0.55, -0.70, 0.10]), palma: g([0, 0.05, -1]), pose: 'apoyada', codo: g([l, -0.4, -0.2]) }; }; o = { manoI: acerca(carmen, 'I', m(1), frota, 0), manoD: acerca(carmen, 'D', m(-1), frota, 0) }; }
      if (u < 0.42) o.manoD = acerca(carmen, 'D', manoPerilla(carmen, C.perilla, 0, { suelta: 1.2 * suave(0.14, 0.34, u) }), f, 0);
      if (u > 1.10) { const r = suave(1.10, PONE - 0.03, u) * (1 - suave(PONE + 0.02, PONE + 0.30, u)); if (u > PONE) { o.manoD = { loc: true, en: [-0.20, 0.36, 0.27], dedos: [0.12, 0.95, 0.30], palma: [0.45, -0.25, 0.85], pose: 'apoyada', codo: [-0.8, -0.8, 0] }; libres(o); } if (r > 0) o.manoD = acerca(carmen, 'D', manoEn(carmen, 'D', G, { dedos: [-0.35, -0.90, 0.25], palma: [-0.9, 0.35, 0.1], q: [0, -0.02, 0.06], pose: 'apoyada' }), r, 0.03); }
      libres(o); if (puesta) C.enguantar();
      const c = toma(u, [[0, [-4.20, 1.36, -1.52], [-4.30, 1.03, -3.80], 45], [0.8, [-4.20, 1.38, -1.60], [-4.26, 1.10, -3.70], 44], [1.9, [-4.20, 1.38, -1.62], [-4.27, 1.10, -3.60], 42]]); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
  ] };
});
