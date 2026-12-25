// 16 · Alivio y complicidad: lo que prueba quién es va cosido por dentro. Al otro se le abre el cuello y no hay nada: cuelga y lo llama ella.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, pulso, mezclar, actuar } from '../utileria/animar.js';
import { posarConTelefono, enPie, CARAS, PECHO, aCuerpo } from '../utileria/elenco.js';
import { sostener, MOSTRAR } from '../utileria/telefono.js';
import { indiceEn } from '../utileria/agarres.js';
import { V3, mez, lim, lienzo } from '../utileria/malla.js';
import { planoCon, construirCon, puerta, brillo, COLORES, ELLA } from '../utileria/actores.js';
import { sostenerConPulgar, BOTON } from '../utileria/pulgar.js';
import { ventana } from '../utileria/ventana.js';
import { posarEl, PARTIDO } from '../utileria/llamada.js';
import { crearCelular } from '../utileria/entrada.js';
import { pantallaLlamando } from '../utileria/bolso.js';
import { terminada, deFrente, AGARRE_BOTON, LADO, CAM_PARTIDA, cuartoRojo } from '../utileria/agenda.js';
import { cuelloVuelto } from '../utileria/etiqueta_cuello.js';
import { posarEn, dice } from '../utileria/acciones_16_19.js';

const w = palabras('beat_16'); const APRIETA = w('cuelgas') + 0.16; const TIMBRA = w('llamas') + 0.12;
const cuello = (e) => e.cuelloHijo || (e.cuelloHijo = e.extra(cuelloVuelto(e.hijo, { gira: 0.10 }), e.hijo.torso));
const cuelloOtro = (e) => e.cuelloOtro || (e.cuelloOtro = e.extra(cuelloVuelto(e.otro, { etiqueta: false, r: 0.232, y: -0.120, alto: 0.165, gira: 0.05 }), e.otro.torso));
/** Lo que marca ella y lo que suena en el bolsillo del hijo. */
function telefonos(e) {
  if (e.dosLlamadas) return e.dosLlamadas; const pant = pantallaLlamando(e.foto); const marca = e.extra(crearCelular(pant)); const t = lienzo(512, 1040, (c, W, H) => { const f = c.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#2f9a6c'); f.addColorStop(1, '#0f4a3a'); c.fillStyle = f; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '800 138px SoraVideo, sans-serif'; c.fillText('MAMÁ', W / 2, 330); c.fillStyle = '#d9464a'; c.beginPath(); c.moveTo(W / 2, 600); c.bezierCurveTo(W / 2 - 170, 490, W / 2 - 90, 390, W / 2, 470); c.bezierCurveTo(W / 2 + 90, 390, W / 2 + 170, 490, W / 2, 600); c.fill(); for (const [x, k] of [[140, '#e2483a'], [372, '#4fd08a']]) { c.fillStyle = k; c.beginPath(); c.arc(x, 850, 74, 0, 7); c.fill(); } });
  e.dosLlamadas = { pant, marca, suena: e.extra(crearCelular(t)) }; return e.dosLlamadas;
}
export function crear(e) {
  const plano = planoCon(e); const M = e.madre; const H = e.hijo; const O = e.otro;
  return armarBeat({
    id: 'beat_16', construir: construirCon(e), ambiente: 0.34,
    rotulos: [{ texto: 'LA PALABRA CLAVE', de: w('palabra') - 0.02, a: 3.60, y: 132, px: 56, ...COLORES.amarillo }],
    planos: [
      plano({ tipo: 'PG', en: 'Todo' }, (camara, t) => {
        e.lado('dia', { madre: true, hijo: true }); e.bolsa.visible = false; puerta(e, 1); const C = cuello(e); const llega = sube(t, -0.20, 0.62); const va = sube(t, w('una') - 0.22, 0.40); const abre = gesto(t, w('palabra') + 0.02, 0.44, 0.6); const sale = sube(t, w('en') - 0.08, 0.5); const guarda = sube(t, 3.22, 0.36); const k = lim(abre) * (1 - guarda);
        const S = [mez(0.66, 0.43, llega), -1.72]; const P = [mez(-0.44, -0.24, llega) - 0.10 * va, -1.50]; const rie = sube(t, w('familia') - 0.10, 0.40); const aprieta = pulso(t, 0.30, 0.8);
        actuar(H, t, [{ pos: [S[0], enPie(H), S[1]], giro: mez(-0.62, -0.32, va), inclina: 0.05 * llega * (1 - va), lado: 0.05 * llega * (1 - va), cabeza: [mez(0.10, -0.10, va) + 0.12 * sale, mez(0.04, 0.05, va) - 0.34 * sale, mez(0.10, 0.0, va)], cara: mezclar(mezclar({ ...CARAS.alegre, abre: 0.25, abajo: 0.5 }, { boca: 0.45, ancho: 0.066, linea: 1, abre: 0.98, ceja: 0.35, mira: [-0.30, -0.35] }, va), { ...CARAS.alegre, abre: 0.85, mira: [-0.42, -0.12] }, rie) }], { fase: 0.7, parpadea: [2.95], luego: (r) => { H.posar(r); const hombro = V3(P[0] - 0.20, 1.70, P[1] - 0.13); const suelta = V3(S[0] - 0.42, 1.05, S[1] + 0.10); const q = hombro.lerp(suelta, va); return { ...r, manoD: aCuerpo(H, r, { en: q.toArray(), dedos: [mez(-0.60, 0, va), mez(-0.10, -1, va), mez(0.79, 0.15, va)], palma: [mez(0.80, 1, va), 0, mez(0.60, 0.1, va)], pose: va > 0.5 ? 'relajada' : 'copa', codo: [-0.5, -0.3, -0.9] }) }; } }); brillo(H);
        C.visible = true; C.abrir(k); C.updateWorldMatrix(true, true);
        posarEn(M, t, { pos: [P[0], enPie(M), P[1]], giro: mez(0.92, 0.98, va), inclina: 0.06 * llega - 0.02 * va + 0.03 * aprieta, lado: -0.05 * llega * (1 - va), cabeza: [mez(-0.02, 0.02, va), mez(-0.28, -0.02, va) - 0.22 * sale, mez(-0.18, 0.03, va)], cara: mezclar(mezclar({ ...CARAS.alegre, abre: 0.05, abajo: 0.5, pena: 0.45, ceja: 0.5, abreBoca: 0.012 }, { boca: 0.45, ancho: 0.066, linea: 1, abre: 0.95, ceja: 0.45, mira: [0.20, 0.10] }, va), { ...CARAS.alegre, mira: [0.25, 0.15] }, rie) }, { fase: 0.2, manos: () => {
          const pecho = { en: H.torso.localToWorld(V3(-0.10, 0.44, 0.285)).toArray(), dedos: [0.55, 0.72, 0.40], palma: [0.58, 0, -0.81], pose: 'apoyada', codo: [-0.5, -0.9, 0.3] }; const pinza = indiceEn(M, C.sitio(0.27, mez(0.95, 0.66, lim(abre)), 0.022), { dedos: [0.93, 0.26, -0.20], palma: [0.0, -0.55, -0.83], codo: [-0.6, -1, 0.3] }); /* el índice acostado sobre lo bordado: lo tapa entero */ const D = mezclar(mezclar(pecho, pinza, va), pecho, guarda);
          return { manoD: D, manoI: { en: H.torso.localToWorld(V3(-0.33, 0.30, -0.06)).toArray(), dedos: [0.8, 0.1, -0.6], palma: [0.6, 0, 0.7], pose: 'copa', codo: [0.3, -0.9, -0.5] } }; } }); brillo(M);
        const n = C.sitio(0.0, 0.62); const cerca = [[n.x - 0.02, n.y + 0.34, n.z + 1.08], [n.x - 0.02, n.y - 0.02, n.z], 34];
        camara(...viaje(t, [[0, [0.30, 2.30, 3.10], [0.08, 1.95, -1.6], 34], [w('con'), [0.26, 2.32, 2.45], [0.06, 2.02, -1.6], 34], [w('clave') - 0.05, ...cerca], [w('en') - 0.10, ...cerca], [w('familia') + 0.18, [0.10, 2.36, 2.55], [0.08, 2.19, -1.6], 34], [w('El'), [0.10, 2.36, 2.35], [0.08, 2.19, -1.6], 34]]));
      }),
      plano({ tipo: 'PG', en: 'El' }, (camara, t) => {
        const V = ventana(e); const pide = gesto(t, w('dinero') - 0.24, 0.42, 0.6); const abre = gesto(t, w('dice') - 0.10, 0.36, 0.7); const nota = sube(t, w('dice') + 0.10, 0.3); const C = cuelloOtro(e);
        V.pintar((cam2) => { cuartoRojo(e); C.visible = true; C.abrir(lim(abre)); const p = lim(pide) * (1 - 0.9 * lim(abre));
          posarEl(e, t, { pos: [0, 0], giro: -0.06, inclina: 0.05 * p, cabeza: [0.02 - 0.12 * lim(abre), 0.02, 0.03 + 0.05 * p], cara: { boca: mez(0.35, -0.35, lim(abre)), abreBoca: dice(t, w('pida'), w('dice') + 0.05, 0.034), linea: t > w('dice') ? 1 : 0, dientes: 0.7 } }, { respira: 0.4, manos: () => { const bajo = { en: O.torso.localToWorld(V3(0.40, 0.02, 0.10)).toArray(), dedos: [0, -1, 0.15], palma: [-1, 0, 0.1], pose: 'relajada', codo: [0.4, -0.3, -1] }; const da = { en: O.torso.localToWorld(V3(0.26, 0.34, 0.56)).toArray(), dedos: [-0.15, 0.10, 1], palma: [0, 1, 0.12], pose: 'abierta', codo: [0.8, -0.9, -0.1] }; return { manoI: mezclar(bajo, da, p) }; } });
          C.updateWorldMatrix(true, true); cam2(...viaje(t, [[w('El'), [0.05, 1.98, 4.9], [0.05, 1.80, 0], 34], [w('dinero') + 0.1, [0.05, 2.02, 4.5], [0.05, 1.86, 0], 34], [w('dice') + 0.25, [0.06, 2.42, 2.35], [0.03, 2.12, 0.10], 34]]));
        }, 0.20);
        e.lado('dia', { madre: true, celular: true }); e.pantalla.reloj(12 + t); posarConTelefono(M, t, { pos: LADO, giro: 0.24, inclina: 0.03 * nota, cabeza: [0.08 - 0.06 * nota, 0.10 + 0.14 * nota, 0.05 + 0.07 * nota], cara: mezclar({ ...CARAS.duda, abreBoca: 0, linea: 1, mira: [0.30, 0.0] }, { ceja: 0.30, cejaI: 0.45, cejaD: -0.25, enojo: 0.55, boca: -0.15, ladeo: 0.4, ancho: 0.052, linea: 1, abre: 0.84, mira: [0.48, 0.0] }, nota), manoI: PECHO }, { oreja: e.celular, parpadea: [4.35] }); brillo(M);
        const c = camara(...CAM_PARTIDA); V.poner(c, { ...PARTIDO, giro: -0.10 });
      }),
      plano({ tipo: 'PD', en: 'cuelgas' }, (camara, t) => {
        e.lado('dia', { madre: true, celular: true }); const corta = t > APRIETA + 0.05; const cel = corta ? terminada(e) : e.celular; if (corta) { e.celular.visible = false; cel.visible = true; } e.pantalla.reloj(13 + t); const baja = sube(t, APRIETA - 0.24, 0.24); const suelta = sube(t, APRIETA + 0.16, 0.26);
        posarConTelefono(M, t, { pos: ELLA, giro: -0.16, inclina: 0.0, cabeza: [0.08, -0.14, 0.02], cara: { ceja: 0.12, enojo: 0.35, boca: 0.22, ancho: 0.060, linea: 1, abre: 0.94, mira: [-0.28, -0.32], luz: 0.3 }, manoI: PECHO }, { respira: 0.6, manos: () => ({ manoD: sostenerConPulgar(M, -1, cel, { centro: V3(ELLA[0] - 0.34, 1.94, -0.66), mira: [0.22, 0.08, 1], arriba: [0.06, 1, -0.08], codo: [-0.7, -1, 0.1], ...AGARRE_BOTON }, BOTON, 0.030 * (1 - baja) + 0.024 * suelta - 0.001 * pulso(t, APRIETA - 0.04, 0.2)) }) }); brillo(M, { reflejo: 1.3 });
        camara(...viaje(t, [[w('cuelgas') - 0.06, ...deFrente(cel, { v: BOTON[1], d: 0.98, y: 742 })], [w('y') + 0.2, ...deFrente(cel, { v: BOTON[1], d: 0.88, y: 742 })]]));
      }),
      plano({ tipo: 'PM', en: 'y' }, (camara, t) => {
        e.lado('dia', { madre: true, hijo: true }); e.bolsa.visible = false; const T = telefonos(e); T.pant.ondas(t); const suena = t > TIMBRA; const s = suena ? 0.005 * Math.sin(t * 90) : 0; const sube1 = gesto(t, TIMBRA - 0.02, 0.36, 0.6); const v = lim(sube1); const rie = sube(t, TIMBRA + 0.10, 0.30); const p = [-0.36, -1.50]; const q = [0.38, -1.78];
        posarConTelefono(M, t, { pos: p, giro: 0.14, cabeza: [0.10 - 0.08 * rie, -0.06 + 0.40 * rie, 0.03], cara: mezclar({ ceja: 0.15, enojo: 0.2, boca: 0.25, ancho: 0.060, linea: 1, abre: 0.95, mira: [-0.15, -0.35] }, { ...CARAS.alegre, mira: [0.35, 0.02] }, rie) }, { manos: () => ({ manoD: sostener(M, -1, T.marca, { centro: V3(p[0] - 0.05, 1.70, p[1] + 0.54), mira: [0.16, 0.08, 1], arriba: [0.03, 1, -0.08], angulo: 1.15, baja: 0.075, q: [0.010, -0.052, 0.098], pose: MOSTRAR, codo: [-0.6, -1, 0.1] }) }) }); brillo(M);
        posarConTelefono(H, t, { pos: q, giro: -0.20, cabeza: [0.12 * v - 0.08 * rie, -0.05 + 0.10 * v - 0.34 * rie, 0.04], cara: mezclar({ boca: 0.35, ancho: 0.066, linea: 1, abre: 0.95, ceja: 0.3, mira: [-0.40, -0.10] }, { ...CARAS.alegre, ceja: 0.6, mira: [mez(0.10, -0.38, rie), -0.15] }, v) }, { fase: 0.7, manos: () => ({ manoI: sostener(H, 1, T.suena, { centro: V3(q[0] + 0.04 + s, mez(1.10, 1.84, v), q[1] + mez(0.34, 0.60, v)), mira: [-0.12, 0.08, 1], arriba: [0.02 + s * 4, 1, -0.08], angulo: 1.15, baja: 0.075, q: [0.010, -0.052, 0.098], pose: MOSTRAR, codo: [0.6, -1, 0.1] }) }) }); brillo(H);
        camara(...viaje(t, [[w('y') - 0.06, [0.02, 2.24, 2.95], [0.0, 2.04, -1.6], 34], [w.fin, [0.02, 2.24, 2.60], [0.0, 2.05, -1.6], 34]]));
      }, { antes: -0.10 }),
    ],
  });
}
