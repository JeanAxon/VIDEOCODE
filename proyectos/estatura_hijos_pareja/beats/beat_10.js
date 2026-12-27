// Beat 10 · «Entonces la hija señaló a su hermano…» · la primera risa.
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, apoyo, dePie, brillo, EMOCION, U, MESA } from '../utileria/familia.js';
import { GESTO, SUEGRA_QUIETA } from '../utileria/gestos.js';
import { conIndice, escalaDe } from '../utileria/agarres.js';
import { V3 } from '../utileria/malla.js';
import { crearFoto, telonJardin, camaraRetrato, rayaPunteada } from '../utileria/prop_b10.js';
import { actua, parpadea, sube, mez, golpe, manoEntre, camaraEntre } from '../utileria/movimiento.js';

let B = null; // piezas propias del beat
const guardar = () => { B.foto.visible = B.telon.visible = false; };
/* el índice izquierdo de la hija apunta a la cara de su hermano, por delante del pecho del novio */
const PUNTA = [-0.10, 1.60, -0.40];
const apunta = (e, hacia) => { const d = V3(...hacia).sub(V3(...PUNTA)).normalize(); const palma = [0.25, -0.9, 0.3]; return { en: conIndice(PUNTA, d, palma, { escala: escalaDe(e.hija), lado: -1 }).toArray(), dedos: d.toArray(), palma, pose: 'uno', codo: [-0.2, -1, 0.2], estira: 1.15 }; };
const DIVERTIDA = { ceja: 0.7, cejaI: 0.2, boca: 0.95, ladeo: 0.35, ancho: 0.082, abre: 0.78, abajo: 0.7, abreBoca: 0.040, dientes: 1, arriba: 0.3, mira: [0.30, 0.10] };

/* 1 · de ella hacia él: lo señala divertida y él se toca el pecho: «¿yo?» */
const PECHO = { en: [0.585, 1.50, -0.655], dedos: [0.90, 0.30, -0.22], palma: [0.15, -0.05, -1], pose: 'relajada', codo: [-0.7, -1, 0.2] }; const SALE = { en: [0.56, 1.24, -0.70], dedos: [0.45, 0.75, 0.35], palma: [0.5, -0.3, -0.7], pose: 'relajada', codo: [-0.7, -1, 0] };
function señala(e, camara, t) {
  guardar(); e.solo(...TODOS); e.suegra.grupo.visible = false; e.tenedor.visible = false;
  const hija = parpadea(t, actua(t, { giro: 0.20, inclina: 0.02, lado: 0, cabeza: [0.06, 0.20, 0.02], cara: { ...DIVERTIDA, boca: 0.6, abreBoca: 0, abre: 0.70 } }, [0.06, 0.42, { giro: 0.40, inclina: 0.06, cabeza: [-0.04, 0.42, 0.10], cara: DIVERTIDA }]), 0.08);
  const dedo = apunta(e, [0.70, 2.05, -0.75]); const lanza = 0.025 * golpe(t, 0.50, 0.45, 2.6) + 0.02 * golpe(t, 1.06, 0.4, 2.6); const manoI = manoEntre(apoyo(-0.80, 1), { ...dedo, en: dedo.en.map((v, i) => v + dedo.dedos[i] * lanza) }, sube(t, 0.06, 0.46), [0, 0.04, 0.10]);
  const C = { ...GESTO.calma.cara, ceja: 0.55, boca: 0.45 }; const novio = parpadea(t, actua(t, { giro: 0.0, inclina: -0.02, cabeza: [0.06, -0.10, 0], cara: { ...C, ceja: 0.2, mira: [-0.1, -0.1] } }, [0.30, 0.34, { giro: 0.10, inclina: -0.06, cabeza: [0.02, -0.35, 0.03], cara: { ...C, mira: [-0.3, 0] } }], [1.20, 0.42, { cabeza: [0.02, 0.45, 0.03], cara: { ...C, mira: [0.3, 0] } }]), 1.24);
  const yo = { ceja: 1.05, pena: 0.35, abre: 1.08, boca: 0.15, ancho: 0.046, abreBoca: 0.050, dientes: 0, mira: [-0.25, -0.02] };
  const hermano = parpadea(t, actua(t, { giro: -0.06, inclina: 0.03, cabeza: [0.16, -0.10, 0.0], cara: { ...yo, ceja: 0.2, pena: 0, abre: 0.80, abreBoca: 0, boca: 0.5, mira: [0, -0.3] } }, [0.44, 0.36, { giro: -0.10, inclina: -0.03, cabeza: [0.04, -0.30, 0.07], cara: yo }], [1.40, 0.30, { cabeza: [0.10, -0.24, 0.10] }], [1.62, 0.22, { cabeza: [0.04, -0.30, 0.07] }]), 0.46, 1.42);
  const manoD = t < 0.20 ? undefined : manoEntre({ ...SALE, en: [0.60, mez(0.94, 1.24, sube(t, 0.22, 0.26)), -0.70] }, PECHO, sube(t, 0.40, 0.38)); /* sube desde el regazo, tras el plato */ const toca = 0.014 * Math.max(0, golpe(t, 1.40, 0.5, 2)); if (manoD) manoD.en = [manoD.en[0], manoD.en[1], manoD.en[2] + toca];
  posarFamilia(e, t, { hija: { ...hija, manoI }, novio, hermano: manoD ? { ...hermano, manoD } : hermano, suegra: SUEGRA_QUIETA });
  camara(...camaraEntre(t, 0.98, 0.78, [[0.0, 2.10, 5.10], [-0.02, 1.56, -0.8], 34], [[0.42, 2.06, 2.75], [0.52, 1.80, -0.8], 34]));
}

/* 2 · se levanta y su cabeza sale del cuadro; la cámara sube a buscarla */
/* su brazo derecho baja pegado al cuerpo y el izquierdo del novio se recoge: las mangas no se cruzan */
const PEGADA = { loc: true, en: [-0.235, -0.02, -0.09], dedos: [0, -1, 0.12], palma: [1, 0, 0.1], codo: [-0.1, -0.3, -1] }; const RECOGIDA = { ...apoyo(-0.10, 1), codo: [0.05, -1, -0.1] };
function mide(e, camara, t) {
  guardar(); e.solo(...TODOS); e.tenedor.visible = false; const p = dePie(e.hermano, 0.76, -1.0); const k = sube(t, 2.04, 0.36); p.pos = [0.76, mez(0.80, p.pos[1], k) + 0.012 * golpe(t, 2.38, 0.35, 2.6), mez(-1.02, -1.0, k)];
  const busca = { ...DIVERTIDA, mira: [0.25, 0.35] }; const hija = actua(t, { giro: 0.38, lado: 0, cabeza: [-0.04, 0.45, 0.10], cara: DIVERTIDA }, [2.10, 0.30, { giro: 0.35, cabeza: [-0.34, 0.55, 0.06], cara: busca }]);
  const novio = actua(t, { giro: 0.12, inclina: -0.05, cabeza: [0.0, 0.45, 0.03], cara: { ceja: 0.55, abre: 0.9, boca: 0.4, ancho: 0.050, mira: [0.3, 0] } }, [2.10, 0.28, { giro: 0.20, cabeza: [-0.36, 0.50, 0.02], cara: { ceja: 1.0, abre: 1.05, boca: 0.2, ancho: 0.044, abreBoca: 0.03, mira: [0.25, 0.35] } }]);
  const pena = { ceja: 0.75, pena: 0.55, abre: 0.98, boca: 0.45, ladeo: 0.6, ancho: 0.062, mira: [-0.15, -0.20] }; const hermano = parpadea(t, actua(t, { giro: -0.12, inclina: 0.10 * (1 - k), cabeza: [0.04, -0.24, 0.02], cara: { ...pena, boca: 0.1, ladeo: 0, mira: [-0.28, -0.05] } }, [2.70, 0.28, { giro: -0.14, cabeza: [0.10, -0.16, 0.08], cara: pena }], [3.36, 0.34, { cabeza: [0.20, 0.06, 0.14], cara: { ...pena, ceja: 0.55, pena: 0.75, boca: 0.75, abre: 0.80, mira: [0.10, -0.30] } }]), 2.68, 3.40);
  posarFamilia(e, t, { hija, novio: { ...novio, manoI: RECOGIDA }, hermano: { ...p, pies: null, rodillas: null, ...hermano, manoI: null, manoD: PEGADA }, suegra: SUEGRA_QUIETA });
  camara(...camaraEntre(t, 2.46, 0.50, [[0.30, 1.66, 3.55], [0.30, 1.16, -0.9], 34], [[0.50, 2.36, 1.75], [0.74, 2.66, -0.9], 36]));
}

/* 3 · la foto familiar: todos por debajo de 170 y a él el marco le corta la cabeza */
const Z = 0.2; const X = { suegra: -1.22, novio: -0.42, hija: 0.36, hermano: 1.17 }; const ANCHO = 3.36; const Y0 = -0.07; const CORTE = 167.5; const K = 1.0 / ANCHO; const ALTO = (CORTE * U - Y0) * K; const F = [-0.6, 2.36, 3.22];
const RISUEÑA = { ceja: 0.45, boca: 0.85, ancho: 0.080, abre: 0.80, abajo: 0.6, abreBoca: 0.022, dientes: 1, arriba: 0.4, mira: [0, 0] };
function retrato(e, t0 = 0) {
  B.foto.retratar(e, camaraRetrato({ y0: Y0, y1: CORTE * U, ancho: ANCHO, zPlano: Z }), () => {
    e.solo('novio', 'hija', 'hermano', 'suegra'); B.telon.visible = true; const cabezas = { suegra: [0.02, 0.10, 0.03], novio: [0, 0.04, -0.03], hija: [0.02, -0.04, 0.07], hermano: [0.02, -0.06, 0] };
    for (const q of Object.keys(X)) { e[q].tono(1).posar(dePie(e[q], X[q], Z, { giro: -0.08 * Math.sign(X[q]), cabeza: cabezas[q], cara: q === 'suegra' ? { ...RISUEÑA, boca: 0.55, abreBoca: 0 } : RISUEÑA })); brillo(e[q]); }
  });
}
function foto(e, camara, t) {
  guardar(); retrato(e); guardar(); e.solo('cuarto'); e.mesa.visible = false; e.reves.visible = true; B.foto.visible = true; e.luces.relleno.visible = true;
  const n = B.raya.children.length; B.raya.children.forEach((o, i) => { o.visible = i < n * sube(t, 4.80, 0.62); }); B.foto.rotation.z = 0.022 * golpe(t, 4.10, 0.7, 2.2);
  const x = F[0] - X.hermano * K; const y = F[1] + ALTO / 2; const A = [[F[0], F[1] - 0.10, F[2] - 3.62], [F[0], F[1] - 0.20, F[2]], 34 + 3.5 * (1 - sube(t, 4.04, 0.75))];
  /* sigue la raya hasta él y baja: el marco le corta la cabeza */
  const R = [[x + 0.10, y - 0.02, F[2] - 1.95], [x + 0.08, y - 0.06, F[2]], 34]; const Z2 = [[x + 0.05, y - 0.10, F[2] - 1.55], [x + 0.045, y - 0.25, F[2]], 34];
  camara(...(t < 6.36 ? camaraEntre(t, 5.86, 0.50, A, R) : camaraEntre(t, 6.36, 0.32, R, Z2)));
}

/* 4 · desde la pared, como si fuera la foto: miran un instante y a los cuatro se les escapa la risa; la suegra, la última */
function rien(e, camara, t) {
  guardar(); e.solo(...TODOS); e.tenedor.visible = false; const R = EMOCION.risa; const ja = (a, fase = 0) => (t < a + 0.2 ? 0 : Math.abs(Math.sin((t - a) * Math.PI * 3.4 + fase))) * 0.030;
  const aguanta = { ceja: 0.5, boca: 0.55, linea: 1, ancho: 0.056, abre: 0.86, abajo: 0.4, mira: [0, 0.12] };
  const suegra = actua(t, { giro: 1.05, inclina: 0.08, cabeza: [0.0, -0.45, 0.02], cara: { ...aguanta, boca: 0.10 }, manoD: { en: [-0.98, 1.24, 0.86], dedos: [0.2, 0.6, -0.7], palma: [0, -0.7, -0.6], pose: 'relajada', codo: [-0.6, -1, 0.4] } }, [7.22, 0.27, { giro: 0.95, inclina: 0.04, ...R, cabeza: [-0.10, -0.55, 0.10], manoD: { en: [-1.10, 1.42, 1.02], dedos: [-0.25, 0.75, -0.5], palma: [-0.3, -0.35, -0.9], pose: 'relajada', codo: [-0.6, -1, 0.4] } }]);
  const hija = actua(t, { giro: 0.10, lado: 0, inclina: 0.02, cabeza: [-0.04, 0.05, 0.02], cara: aguanta }, [7.10, 0.28, { lado: -0.10, inclina: 0.10, cabeza: [-0.08, 0.16, -0.14], cara: { ...R.cara, abre: 0.42 } }]);
  const novio = actua(t, { giro: 0, inclina: 0.0, cabeza: [-0.04, 0.02, 0.0], cara: aguanta }, [7.14, 0.28, { inclina: 0.06, cabeza: [-0.06, 0.04, 0.10], cara: { ...R.cara, abre: 0.42, abajo: 1.8, abreBoca: 0.075 } }]);
  const hermano = actua(t, { giro: -0.12, inclina: 0.0, cabeza: [0.0, -0.06, 0.02], cara: { ...aguanta, pena: 0.5 } }, [7.16, 0.30, { inclina: 0.05, cabeza: [0.06, -0.10, 0.14], cara: { ceja: 0.5, pena: 0.55, boca: 0.95, ancho: 0.092, abre: 0.46, abajo: 1.7, abreBoca: 0.065, dientes: 1, mira: [0, 0] } }]);
  const rie = (p, a, fase) => { const j = ja(a, fase); return { ...p, inclina: p.inclina + j, cabeza: [p.cabeza[0] - 1.6 * j, p.cabeza[1], p.cabeza[2]] }; };
  posarFamilia(e, t, { suegra: rie(suegra, 7.30, 0), hija: rie(hija, 7.12, 0.5), novio: rie(novio, 7.18, 1.1), hermano: rie(hermano, 7.22, 1.9) });
  camara([-0.14, 2.60, 7.7], [-0.20, 1.60, -0.3], 34.5 - 1.2 * sube(t, 7.45, 0.68));
}

export const beat10 = armarBeat({
  id: 'beat_10', ambiente: 0.34,
  construir: (ctx, { grupo }) => { const c = cena(); B = { foto: crearFoto({ ancho: 1.0, alto: ALTO }), telon: telonJardin() }; B.foto.position.set(...F); B.foto.rotation.y = Math.PI; const raya = B.raya = rayaPunteada(1.09); raya.position.set(0, ALTO / 2 + (170 - CORTE) * U * K, 0.006); B.foto.add(raya); grupo.add(B.foto, B.telon); guardar(); return { grupo, ...c, suelto: grupo }; },
  rotulos: [{ texto: '179', de: 2.84, a: 4.02, y: 150, px: 128 }, { texto: '170', de: 4.70, a: 6.28, y: 160, px: 104, color: '#ff8a70' }],
  planos: [
    { tipo: 'PM', en: 'Entonces', cuadros: [['10a', 'la_hija_senala', 0.9], ['10b', 'y_yo_que', 1.85]], montar: montarEn(señala) },
    { tipo: 'PG', en: 'mide', cuadros: [['10c', 'se_levanta', 2.4], ['10d', '179', 3.0]], montar: montarEn(mide) },
    { tipo: 'PD', en: 'Ahí', cuadros: [['10e', 'foto_familiar', 5.6], ['10f', 'el_marco_le_corta_la_cabeza', 6.7]], montar: montarEn(foto) },
    { tipo: 'PG', en: 'prestado', cuadros: [['10g', 'la_primera_risa', 7.5]], montar: montarEn(rien) },
  ],
});
