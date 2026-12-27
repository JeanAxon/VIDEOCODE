// Beat 12 · «Una pubertad muy temprana o una hormona que falta…» · atención.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, MESA } from '../utileria/familia.js';
import { SUEGRA_QUIETA } from '../utileria/gestos.js';
import { crearMuneco } from '../utileria/papel.js';
import { lienzo } from '../utileria/malla.js';
import { crearTorre, FICHA } from '../utileria/prop_b11.js';
import { actua, parpadea, sube, mez, golpe, pulso, manoEntre, camaraEntre } from '../utileria/movimiento.js';

let B = null; const Z = 0.32; const XS = [-0.27, 0.05, 0.37]; const HUECO = 3; // piso cruzado: al quitar la ficha de la derecha se ve a través de la torre
/* pisos de cada torre: el temprano, el de la ficha que falta y el tardío. Cada una: [antes, después, segundo, ritmo] */
function torres(t, lista, { hueco = false, ladea = [0, 0, 0] } = {}) {
  lista.forEach(([n0, n1 = n0, a = 0, dt = 0.055], i) => { const T = B.torres[i]; T.visible = true; T.position.set(XS[i], MESA, Z); const h = n1 > n0 ? T.crece(t, n0, n1, a, dt, i === 1 && hueco ? HUECO : -1) : T.pisos(n0, i === 1 && hueco ? HUECO : -1); const k = B.ninos[i]; k.visible = true; k.colocar(XS[i], MESA + (n1 > n0 ? h : n0 * FICHA.h), Z, [0.12, 0, -0.12][i]); k.rotation.order = 'YXZ'; k.rotation.z = ladea[i]; });
  B.falta.visible = false; B.falta.position.set(XS[1] + FICHA.a / 2, MESA + (HUECO + 0.5) * FICHA.h, Z + FICHA.l / 2 + 0.004);
}
const base = (e) => { e.solo(...TODOS); for (const k of ['platos', 'vasos', 'servilletas', 'fuente', 'cubiertos', 'tenedor']) e[k].visible = false; };
const ATENTO = { ceja: 0.35, pena: 0.25, boca: -0.05, ancho: 0.050, abre: 0.92, mira: [0, -0.35] };
const mesaAtenta = (e, t, mas = {}) => posarFamilia(e, t, { novio: { giro: 0, inclina: 0.10, cabeza: [0.16, 0, 0], cara: ATENTO }, hija: { giro: 0.2, lado: 0, inclina: 0.06, cabeza: [0.14, 0.30, 0.03], cara: { ...ATENTO, pena: 0.45 } }, hermano: { giro: -0.2, inclina: 0.06, cabeza: [0.16, -0.25, 0], cara: ATENTO }, suegra: SUEGRA_QUIETA, ...mas });

/* 1 · tres niños al mismo nivel; uno se dispara y se detiene pronto; a la torre del segundo le falta una ficha */
const SALE = { dedos: [0.1, 0.6, 0.5], palma: [0, -0.7, 0.6], pose: 'relajada', codo: [0.4, -1, -0.1] };
function causas(e, camara, t) {
  base(e); const papel = (a) => 0.05 * golpe(t, a, 0.5, 2.6);
  if (t < 1.0) torres(t, [[0, 3, 0.10, 0.07], [0, 3, 0.16, 0.07], [0, 3, 0.22, 0.07]], { ladea: [papel(0.34), papel(0.40), papel(0.46)] }); else torres(t, [[3, 8, 1.26, 0.055], [3, 6, 2.38, 0.055], [3]], { hueco: t > 2.2, ladea: [papel(1.56), papel(2.56), 0.7 * papel(1.44)] });
  if (t > 2.50) { B.falta.visible = true; const k = sube(t, 2.46, 0.12); B.falta.scale.setScalar(k * (1 + 0.16 * pulso(t, 2.62, 0.30) + 0.16 * pulso(t, 3.24, 0.30))); }
  const busca = { en: [0.340 - 0.010 * Math.max(0, golpe(t, 3.22, 0.5, 3)), MESA + 0.205 + 0.006 * golpe(t, 3.24, 0.5, 4), 0.470], dedos: [-0.90, -0.12, -0.12], palma: [0, -0.35, -0.95], pose: { d: [[0.30, 0.30, 0.16, 0.08], [0.46, 0.48, 0.26, 0.0], [0.74, 0.74, 0.40, -0.04], [0.92, 0.88, 0.45, -0.08]], p: [[0.52, -0.52, 0.68], [0.20, -0.30, 0.93]] }, codo: [1, -0.15, 0.75], estira: 2.2 }; // codo muy abierto: la manga pasa por fuera del tercer niño
  /* la mano sube del regazo, rodea al tercer niño por fuera y llega al hueco */
  const via = { en: [0.70, MESA + 0.27, 0.46], dedos: [-0.80, -0.10, 0.25], palma: [-0.1, -0.6, -0.8], pose: 'relajada', codo: [1, -0.2, 0.5], estira: 2.0 }; const llega = 1 - (1 - Math.min(1, Math.max(0, (t - 2.80) / 0.46))) ** 2.2; const alta = { ...SALE, en: [0.64, mez(0.96, 1.30, sube(t, 2.50, 0.16)), -0.66] }; const manoD = t < 2.50 ? undefined : t < 2.80 ? manoEntre(alta, via, sube(t, 2.58, 0.22)) : manoEntre(via, busca, llega);
  const h = actua(t, { giro: -0.2, inclina: 0.06, cabeza: [0.16, -0.25, 0], cara: ATENTO }, [1.30, 0.34, { cabeza: [0.08, -0.36, 0], cara: { ...ATENTO, ceja: 0.7, mira: [-0.2, -0.15] } }], [2.44, 0.28, { cabeza: [0.16, -0.25, 0], cara: ATENTO }], [2.56, 0.40, { giro: -0.45, inclina: 0.34, cabeza: [0.16, -0.10, 0], cara: { ...ATENTO, pena: 0.7 } }]);
  const novio = parpadea(t, actua(t, { giro: 0, inclina: 0.10, cabeza: [0.16, 0, 0], cara: ATENTO }, [1.28, 0.34, { cabeza: [0.08, -0.14, 0.02], cara: { ...ATENTO, ceja: 0.8, abre: 1.0, mira: [-0.16, -0.24] } }], [2.42, 0.30, { cabeza: [0.16, 0, 0], cara: ATENTO }], [3.10, 0.30, { cabeza: [0.20, 0.05, 0.03], cara: { ...ATENTO, pena: 0.55 } }]), 0.82, 2.44);
  mesaAtenta(e, t, { novio, hermano: manoD ? { ...h, manoD } : h });
  const T = [[[0.05, 1.46, 2.85], [0.05, 1.42, Z], 34], [[0.03, 1.62, 3.05], [0.03, 1.28, Z], 34], [[0.38, 1.66, 2.60], [0.09, 1.35, Z], 34], [[0.0, 1.58, 2.45], [0.13, 1.36, Z], 34]];
  camara(...(t < 2.2 ? camaraEntre(t, 1.16, 0.42, T[0], T[1]) : t < 2.78 ? camaraEntre(t, 2.24, 0.36, T[1], T[2]) : camaraEntre(t, 2.78, 0.40, T[2], T[3])));
}

/* 2 · la suegra deja de sonreír y el novio la nota. La cámara la mira por delante de las torres: ninguna entra en su cuadro */
function laNota(e, camara, t) {
  base(e); torres(t, [[8], [6], [3]], { hueco: true }); const seria = { ceja: 0.15, pena: 0.75, boca: -0.42, ancho: 0.052, abre: 0.80, mira: [0.10, -0.38] };
  const suegra = parpadea(t, actua(t, { ...SUEGRA_QUIETA, giro: 1.55, inclina: 0.06, cabeza: [0.06, 0.05, 0.06], cara: { ceja: 0.40, pena: 0.10, boca: 0.65, ancho: 0.058, abre: 0.84, abajo: 0.4, mira: [0.10, -0.24] } }, [3.68, 0.36, { inclina: 0.10, cabeza: [0.12, 0.05, 0.04], cara: seria }], [4.28, 0.32, { cabeza: [0.20, 0.0, -0.02], cara: { ...seria, abre: 0.62, pena: 0.95, mira: [0.04, -0.44] } }]), 3.70, 4.30);
  const serio = { ceja: 0.35, pena: 0.40, boca: -0.10, ancho: 0.050, abre: 0.92, mira: [-0.30, -0.02] }; const novio = parpadea(t, actua(t, { giro: -0.05, inclina: 0.10, cabeza: [0.16, 0.02, 0], cara: ATENTO }, [4.60, 0.32, { giro: -0.25, inclina: 0.06, cabeza: [0.06, -0.50, 0.04], cara: serio }], [5.16, 0.32, { cabeza: [0.10, -0.46, 0.10], cara: { ...serio, pena: 0.75, ceja: 0.45, boca: -0.22 } }]), 4.64, 5.20);
  mesaAtenta(e, t, { suegra, novio });
  if (t < 4.62) { e.reves.visible = e.luces.relleno.visible = true; camara([1.02, 1.82, 1.02], [-1.15, 1.76, 0.58], 38 - 1.6 * sube(t, 3.62, 0.9)); } else { for (const i of [0, 2]) B.ninos[i].visible = B.torres[i].visible = false; /* asomarían cortados en los bordes */ camara([0.16, 2.20, 2.05], [0.04, 1.88, -0.8], 34 - 1.0 * sube(t, 4.98, 0.6)); }
}

/* 3 · el tercero sigue abajo; sube de golpe y alcanza a sus compañeros */
function estiron(e, camara, t) {
  base(e); const solo = 0.055 * Math.sin((t - 5.7) * 5) * sube(t, 5.66, 0.2) * (1 - sube(t, 6.02, 0.3)); const brinca = 0.05 * golpe(t, 7.06, 0.5, 2.6);
  torres(t, [[8], [6], [3, 8, 6.52, 0.045]], { hueco: true, ladea: [brinca, -brinca, solo + 0.05 * golpe(t, 6.78, 0.5, 2.6)] });
  const alegre = (o) => ({ ...ATENTO, pena: 0, ceja: 0.8, ...o }); const novio = parpadea(t, actua(t, { giro: 0, inclina: 0.10, cabeza: [0.16, 0, 0], cara: ATENTO }, [5.72, 0.30, { cabeza: [0.16, 0.16, 0], cara: { ...ATENTO, pena: 0.5, mira: [0.15, -0.35] } }], [6.50, 0.28, { giro: 0.05, inclina: 0.04, cabeza: [0.04, 0.22, 0.03], cara: alegre({ boca: 0.55, mira: [0.15, -0.15] }) }]), 6.12);
  const hermano = actua(t, { giro: -0.2, inclina: 0.06, cabeza: [0.16, -0.25, 0], cara: ATENTO }, [6.54, 0.26, { inclina: 0.0, cabeza: [0.08, -0.25, 0], cara: alegre({ boca: 0.6, mira: [-0.1, -0.2] }) }]); mesaAtenta(e, t, { novio, hermano });
  const T = [[[0.60, 1.64, 2.38], [0.24, 1.36, Z], 34], [[0.50, 1.60, 2.65], [0.22, 1.29, Z], 34], [[0.05, 1.68, 3.10], [0.05, 1.27, Z], 34]]; const c = t < 6.9 ? camaraEntre(t, 6.46, 0.32, T[0], T[1]) : camaraEntre(t, 6.94, 0.38, T[1], T[2]); camara(c[0], c[1], c[2] + 1.6 * (1 - sube(t, 5.58, 0.42)));
}

/* 4 · la hija suelta el aire */
function alivio(e, camara, t) {
  base(e); e.suegra.grupo.visible = false; torres(t, [[8], [6], [8]], { hueco: true }); const suelta = { ceja: 0.45, pena: 0.80, boca: 0.75, ancho: 0.058, abre: 0.82, abajo: 0.35, abreBoca: 0.018, dientes: 0, mira: [0.08, -0.25] };
  const hija = parpadea(t, actua(t, { giro: 0.10, lado: 0, inclina: -0.03, cabeza: [-0.02, 0.10, 0.0], cara: { ceja: 0.75, pena: 1.0, boca: -0.10, ancho: 0.046, abre: 1.0, mira: [0.10, -0.22] } }, [7.66, 0.32, { inclina: 0.03, cabeza: [0.06, 0.12, 0.10], cara: suelta }], [8.20, 0.34, { cabeza: [0.02, 0.34, 0.12], cara: { ...suelta, pena: 0.45, boca: 0.95, abreBoca: 0, abajo: 0.5, mira: [0.26, -0.02] } }]), 7.70, 8.22);
  mesaAtenta(e, t, { hija }); camara([-0.72, 1.98, 1.35], [-0.78, 1.80, -0.9], 34 - 1.0 * sube(t, 7.60, 0.4) - 0.8 * sube(t, 8.1, 0.6));
}

export const beat12 = armarBeat({
  id: 'beat_12', ambiente: 0.34,
  construir: (ctx, { grupo }) => {
    const c = cena(); const falta = new THREE.Mesh(new THREE.PlaneGeometry(FICHA.a * 1.04, FICHA.h * 1.06), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: lienzo(280, 180, (g, W, H) => { g.strokeStyle = '#ffd23f'; g.lineWidth = 28; g.setLineDash([44, 26]); g.strokeRect(12, 12, W - 24, H - 24); }) }));
    B = { torres: [crearTorre(8), crearTorre(6), crearTorre(8)], ninos: [0, 1, 2].map(() => crearMuneco('nino', { cm: 118 })), falta }; grupo.add(...B.torres, ...B.ninos, falta); return { grupo, ...c, suelto: grupo };
  },
  rotulos: [{ texto: 'MUY TEMPRANA', de: 1.24, a: 2.32, y: 122, px: 72 }],
  planos: [
    { tipo: 'PD', en: 'Una', cuadros: [['12a', 'tres_ninos', 0.7], ['12b', 'muy_temprana', 1.8], ['12c', 'se_detiene', 2.6], ['12d', 'ficha_que_falta', 3.2]], montar: montarEn(causas) },
    { tipo: 'PR', en: 'cambian', cuadros: [['12e', 'la_suegra_deja_de_sonreir', 4.1], ['12f', 'el_novio_la_nota', 4.95]], montar: montarEn(laNota) },
    { tipo: 'PD', en: 'quien', cuadros: [['12g', 'sigue_abajo', 6.0], ['12h', 'estiron', 6.8], ['12i', 'los_alcanza', 7.35]], montar: montarEn(estiron) },
    { tipo: 'PR', en: 'compañeros', cuadros: [['12j', 'suelta_el_aire', 8.0]], montar: montarEn(alivio) },
  ],
});
