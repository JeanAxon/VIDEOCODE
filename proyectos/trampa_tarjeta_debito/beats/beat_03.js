// Beat 03 — Dirección escénica en 3 actos internos:
// 1) 0.0–2.4s: Conexión directa Billetera -> Flecha roja AL INSTANTE -> Tarjeta de Débito
// 2) 2.4–4.6s: Drenaje animado con 6 billetes volando en arco y saldo bajando en vivo ($1.200 -> $90)
// 3) 4.6–7.8s: Salen 3 tickets grandes de gastos esenciales (ALQUILER, COMIDA, AHORROS) sincronizados exacto a cada palabra
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearTicket, crearBillete, volarEnArco, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearTarjetaDebito, crearBilletera, crearFlechaFlujo } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_03;
const SFX = sfxEn(ANCLAS, 3);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'DINERO',
    colorAcento: C.naranja,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'TU DINERO',
    fondo: C.naranja,
    color: C.tinta,
    y: 288,
    rotFinal: -3,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.naranja, fg: C.tinta } });

  const billetera = crearBilletera(medio, { etiqueta: 'TUS AHORROS' });
  const flecha = crearFlechaFlujo(medio, { color: C.rojo, texto: 'AL INSTANTE', ancho: 230 });
  const tarjeta = crearTarjetaDebito(heroe, { etiqueta: 'DÉBITO', saldo: '$1.200', color: C.naranja });
  const billetes = Array.from({ length: 6 }, () => crearBillete(frente, { color: C.verde }));

  const tk1 = crearTicket(heroe, { num: '1', label: 'ALQUILER', color: '#FFFFFF', texto: C.tinta, sub: 'GASTO' });
  const tk2 = crearTicket(heroe, { num: '2', label: 'COMIDA', color: C.amarillo, texto: C.tinta, sub: 'GASTO' });
  const tk3 = crearTicket(heroe, { num: '3', label: 'AHORROS', color: C.rojo, texto: '#FFFFFF', sub: 'RIESGO' });
  const chispas = crearParticulas(frente, 10, 'moneda');

  return { titular, bomba, subtitulos, billetera, flecha, tarjeta, billetes, tk1, tk2, tk3, chispas };
}

export const beat03 = {
  id: 'beat_03',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(3, C.durazno, construir, progreso);
    const api = esc.api;

    const tDinero = tiempoPalabra(ANCLAS, 3, 'dinero').t0;
    const tAlq = tiempoPalabra(ANCLAS, 3, 'alquiler').t0;
    const tCom = tiempoPalabra(ANCLAS, 3, 'comida').t0;
    const tAho = tiempoPalabra(ANCLAS, 3, 'ahorros').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tDinero;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const qEnt = tramo(tLocal, 0.05, 0.42, ease.back);
    const qFlecha = tramo(tLocal, 0.75, 1.15, ease.back);
    // Transición interna: al empezar "alquiler", la fila superior sube compacta para dar espacio a los 3 tickets
    const qSubir = tramo(tLocal, tAlq - 0.35, tAlq + 0.05, ease.inOut);

    const qDren = tramo(tLocal, tBomba - 0.2, tAho + 0.6, ease.out);
    const saldoNum = Math.max(80, Math.round(mezcla(1200, 80, qDren)));

    api.billetera.poner({
      x: mezcla(175, 185, qSubir),
      y: mezcla(595, 435, qSubir),
      s: mezcla(0.84, 0.62, qSubir) * qEnt,
      r: -5,
      op: qEnt,
    });

    api.flecha.poner({
      x: 345,
      y: mezcla(595, 435, qSubir),
      s: mezcla(0.85, 0.62, qSubir) * qFlecha,
      r: 0,
      op: qFlecha * (1 - qSubir * 0.15),
    });

    api.tarjeta.ponerSaldo(`$${saldoNum}`, saldoNum < 450 ? C.rojo : C.tinta);
    api.tarjeta.poner({
      x: mezcla(505, 515, qSubir),
      y: mezcla(595, 435, qSubir),
      s: mezcla(0.76, 0.58, qSubir) * qEnt,
      r: 3,
      op: qEnt,
    });

    // Billetes volando de billetera -> tarjeta -> afuera
    api.billetes.forEach((b, i) => {
      const qV = tramo(tLocal, 1.1 + i * 0.42, 1.1 + i * 0.42 + 0.85, ease.lineal);
      volarEnArco(b, qV, { x: 185, y: mezcla(580, 430, qSubir) }, { x: 640, y: 360 + (i % 3) * 65 }, { arco: 85, giro: 190, s0: 0.46, s1: 0.3, fase: i * 22 });
    });

    // 3 Tickets grandes entrando uno tras otro en sincronía exacta con "alquiler", "comida", "ahorros"
    const q1 = tramo(tLocal, tAlq - 0.08, tAlq + 0.24, ease.back);
    const q2 = tramo(tLocal, tCom - 0.08, tCom + 0.24, ease.back);
    const q3 = tramo(tLocal, tAho - 0.08, tAho + 0.24, ease.back);

    api.tk1.poner({ x: mezcla(-320, 355, q1), y: 580, s: 0.72, r: -1.8, op: q1 > 0.01 ? 1 : 0 });
    api.tk2.poner({ x: mezcla(1040, 365, q2), y: 688, s: 0.72, r: 1.4, op: q2 > 0.01 ? 1 : 0 });
    api.tk3.poner({ x: mezcla(-320, 358, q3), y: 796, s: 0.72, r: -1.2, op: q3 > 0.01 ? 1 : 0 });

    api.chispas.poner(tLocal, tAho, { origen: { x: 360, y: 785 }, vel: [160, 340], vida: 0.45, semilla: 33 });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.06],
      rot: [-0.6, 0.7],
      punch: [{ t: tBomba, amp: 0.06 }, { t: tAho, amp: 0.05 }],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X4', color: C.crema },
      sale: { tipo: 'X2', color: C.naranja },
    });
  },
};
