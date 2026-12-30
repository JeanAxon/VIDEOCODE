// Vigila lo que se mueve en el mundo en metros, sin que nadie lo declare: lo que cae a otra velocidad, lo que queda en el aire
// y lo de fisica.js que se atraviesa. Solo lo usa `revisar`.
import * as T from 'three';

const G = 9.8;
/** Aceleración vertical que mejor explica unos [t, y]. */
export function aceleracion(muestras) {
  const t0 = muestras[0][0], S = [0, 0, 0, 0, 0], B = [0, 0, 0];
  for (const [t, y] of muestras) { let p = 1; for (let k = 0; k < 5; k++) { S[k] += p; if (k < 3) B[k] += p * y; p *= t - t0; } }
  const M = [[S[0], S[1], S[2], B[0]], [S[1], S[2], S[3], B[1]], [S[2], S[3], S[4], B[2]]];
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const k = M[j][i] / M[i][i]; for (let c = i; c < 4; c++) M[j][c] -= k * M[i][c]; }
  return 2 * M[2][3] / M[2][2];
}

/**
 * piezas(): raíces del mundo · persona(o): si es una persona · visto(o) · tocado(o): si una mano lo declara con toca() ·
 * M: el medidor de contacto · juntos(a, b) · anotar(t, qué, cm) · nombre(o)
 */
export function crearVigia({ M, piezas, persona, visto, tocado, juntos, nombre, anotar, lento = () => false }) {
  const nombres = new Map(), llamar = (o) => { if (!nombres.has(o)) nombres.set(o, nombre(raiz(o), o)); return nombres.get(o); };
  const pesos = new WeakMap(), ligera = (o) => { if (!pesos.has(o)) { let n = 0; o.traverse((m) => { const g = m.isMesh && m.geometry; if (g) n += (g.index?.count ?? g.attributes.position?.count ?? 0) / 3 * (m.count || 1); }); pesos.set(o, n < 40000); } return pesos.get(o); };
  const sostenido = new Map(); // lo ya mirado en el mismo sitio vale para los demás planos
  let plano = -1, estados = new Map();
  const caja = new T.Box3();
  const unidades = () => piezas().filter((r) => !persona(r) && !r.userData.lugar && !r.userData.efecto).flatMap((r) => r.userData.movidos || [r]);
  const libreDe = (o) => { for (let q = o; q; q = q.parent) if (q.userData.aposta) return true; return false; };
  const raiz = (o) => { let q = o; while (q.parent && !q.parent.isScene) q = q.parent; return q; };
  return {
    /** Un fotograma del plano n en el segundo t. */
    fotograma(t, n) {
      if (n !== plano) { plano = n; estados = new Map(); }
      const todas = piezas().filter(visto);
      for (const o of unidades()) {
        if (!visto(o) || libreDe(o)) { estados.delete(o); continue; }
        caja.setFromObject(o); if (caja.isEmpty() || caja.getSize(new T.Vector3()).length() < .04) continue;
        const c = caja.getCenter(new T.Vector3()), bajo = caja.min.y;
        const e = estados.get(o) || { c, quieto: 0, caida: [], medido: null, movido: false }; estados.set(o, e);
        const paso = e.c.distanceTo(c), dy = c.y - e.c.y; e.c = c; e.movido = paso > .006; e.quieto = e.movido ? 0 : e.quieto + 1;
        const quien = () => llamar(o);
        const suelto = () => !tocado(o) && !M.apoyado(o, todas.filter((r) => r !== o));
        // cae: solo se juzga lo movido a mano; lo de fisica.js ya sale de las fórmulas
        if (!o.userData.fisica && dy < -.004 && !lento()) { // en cámara lenta cae despacio a propósito
          if (bajo < .005) continue; // al llegar al suelo se frena en seco: esa muestra falsea la cuenta
          e.caida.push([t, c.y]);
          if (!e.juzgada && e.caida.length >= 3 && e.caida[0][1] - c.y > .08 && (e.juzgada = true) && suelto()) { const a = aceleracion(e.caida); if (a > -6.5 || a < -14) anotar(t, `${quien()} cae a otra velocidad (${Math.abs(a).toFixed(0)} m/s cada segundo en vez de ${G.toFixed(0)}): usa caer() de fisica.js`); }
        } else { e.caida = []; e.juzgada = false; }
        // en el aire: quieto, sin suelo ni nada que lo toque
        if (e.quieto === 6 && bajo > .04 && !o.userData.medio && (!e.medido || e.medido.distanceTo(c) > .02)) { e.medido = c.clone(); const k = `${o.id} ${c.toArray().map((v) => v.toFixed(2))} ${todas.length}`; if (!sostenido.has(k)) sostenido.set(k, !suelto()); if (!sostenido.get(k)) anotar(t, `${quien()} queda en el aire sin apoyo`, bajo * 100); }
      }
      // en cada muestra: dos cosas rápidas se cruzan en menos de una décima
      const lista = [...estados.keys()].filter((o) => visto(o));
      // solo piezas sueltas y ligeras: cruzar telas, personas o el lugar entero tardaba minutos (manos y ropa ya los mide contacto)
      const otros = unidades().filter((o) => visto(o) && ligera(o));
      const hechos = new Set();
      for (const a of lista) {
        const e = estados.get(a); if (!a.userData.fisica || e.quieto >= 3 || !ligera(a) || tocado(a)) continue; // a mano se montan cosas a propósito (un chorro en su ánfora): solo lo de fisica.js
        for (const b of otros) {
          if (a === b || hechos.has(`${b.id}-${a.id}`) || raiz(b) === a || raiz(a) === b || tocado(b) || juntos(a, b)) continue; hechos.add(`${a.id}-${b.id}`);
          const h = M.cruce(a, b) * 100; if (h >= 2) anotar(t, `${[llamar(a), llamar(b)].sort().join(' y ')} se cruzan`, h);
        }
      }
    },
  };
}
