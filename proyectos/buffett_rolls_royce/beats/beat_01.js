// Beat 01 — «ESTÁS CIEGO» · Acto 1 (Gancho 1).
// Escena en una calle con edificios de tiendas a ambos lados: billetes y monedas salen de las
// tiendas y se acumulan en pilas sobre la acera; en el centro, la persona con venda en los ojos.
// En tBomba cae el sello CIEGO; luego la venda vuela y se revela Buffett con el coche clásico.
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo, objeto,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearSiluetaPersonaje, crearVenda, crearSelloTexto,
  crearBilleteSimple, crearMonedaSimple, crearCocheClasico,
} from '../utileria/revelado.js';

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: PALETA.sepia,
  titular: { texto: 'ESTÁS CIEGO', palabraAcento: 'CIEGO', colorAcento: PALETA.rojo, t0: 0.02 },
  bomba: { texto: 'CIEGO', fondo: PALETA.rojo, color: '#FFFFFF', fs: 68 },
  transicion: transicionBeatRevelado(1),
  camara: (t, { tBomba }) => ({
    zoom: [1.08, 1.02],
    rot: [-0.4, 0.4],
    punch: [
      { t: 0.08, amp: 0.06 },
      { t: tBomba, amp: 0.10 },
      { t: tBomba + 0.72, amp: 0.07 },
    ],
    sacudidas: [
      [0.06, 0.12, 6],
      [tBomba, 0.18, 11],
    ],
  }),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoRevelado(capas, { semilla: 11, etiquetaEscena: 'CUARTO OSCURO' });
    const medio = capas.medio;
    const heroe = capas.heroe;
    const frente = capas.frente;

    // Calle + acera + edificios de tiendas a ambos lados (genéricos, sin marcas)
    const calleYTiendas = objeto(medio, `
      <svg width="640" height="460" viewBox="0 0 640 460" style="overflow:visible">
        <!-- Acera y calzada -->
        <rect x="0" y="330" width="640" height="52" rx="6" fill="#E6D5B8" stroke="${PALETA.tinta}" stroke-width="4"/>
        <rect x="0" y="378" width="640" height="76" rx="8" fill="#5A6068" stroke="${PALETA.tinta}" stroke-width="4"/>
        <line x1="30" y1="416" x2="610" y2="416" stroke="${PALETA.amarillo}" stroke-width="6" stroke-dasharray="28 20" stroke-linecap="round"/>

        <!-- Edificio tienda izquierda -->
        <rect x="14" y="42" width="176" height="292" rx="10" fill="#F4C095" stroke="${PALETA.tinta}" stroke-width="5"/>
        <rect x="28" y="64" width="62" height="58" rx="6" fill="${PALETA.azulClaro}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <rect x="108" y="64" width="62" height="58" rx="6" fill="${PALETA.azulClaro}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <!-- Toldo rojo/crema izquierda -->
        <polygon points="8,144 196,144 204,178 0,178" fill="${PALETA.rojo}" stroke="${PALETA.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
        <rect x="34" y="194" width="136" height="140" rx="6" fill="${PALETA.amarillo}" fill-opacity="0.45" stroke="${PALETA.tinta}" stroke-width="4"/>
        <rect x="74" y="218" width="56" height="116" rx="4" fill="${PALETA.azulOscuro}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <rect x="36" y="114" width="132" height="28" rx="6" fill="${PALETA.tinta}"/>
        <text x="102" y="134" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="16" fill="${PALETA.amarillo}">TIENDA</text>

        <!-- Edificio tienda derecha -->
        <rect x="450" y="26" width="176" height="308" rx="10" fill="#BFD8B8" stroke="${PALETA.tinta}" stroke-width="5"/>
        <rect x="466" y="50" width="62" height="58" rx="6" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <rect x="546" y="50" width="62" height="58" rx="6" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <!-- Toldo azul/crema derecha -->
        <polygon points="444,136 632,136 640,170 436,170" fill="${PALETA.azulOscuro}" stroke="${PALETA.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
        <rect x="470" y="188" width="136" height="146" rx="6" fill="${PALETA.amarillo}" fill-opacity="0.45" stroke="${PALETA.tinta}" stroke-width="4"/>
        <rect x="510" y="216" width="56" height="118" rx="4" fill="${PALETA.marron}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <rect x="472" y="106" width="132" height="28" rx="6" fill="${PALETA.tinta}"/>
        <text x="538" y="126" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="16" fill="#FFFFFF">COMERCIO</text>
      </svg>
    `, 640, 460, { sombra: 5 });

    // Montones/pilas de dinero acumulándose en la acera (izquierda y derecha)
    const pilaIzq = objeto(frente, `
      <svg width="160" height="110" viewBox="0 0 160 110" style="overflow:visible">
        <rect x="14" y="68" width="84" height="26" rx="5" fill="${PALETA.verde}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
        <rect x="24" y="50" width="84" height="26" rx="5" fill="${PALETA.verde}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
        <rect x="42" y="34" width="84" height="26" rx="5" fill="${PALETA.verde}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
        <circle cx="118" cy="82" r="16" fill="${PALETA.amarillo}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
        <circle cx="136" cy="70" r="16" fill="${PALETA.amarillo}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
        <circle cx="100" cy="68" r="14" fill="${PALETA.oro}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
      </svg>
    `, 160, 110, { sombra: 4 });

    const pilaDer = objeto(frente, `
      <svg width="160" height="110" viewBox="0 0 160 110" style="overflow:visible">
        <rect x="58" y="68" width="84" height="26" rx="5" fill="${PALETA.verde}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
        <rect x="46" y="50" width="84" height="26" rx="5" fill="${PALETA.verde}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
        <rect x="34" y="34" width="84" height="26" rx="5" fill="${PALETA.verde}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
        <circle cx="38" cy="82" r="16" fill="${PALETA.amarillo}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
        <circle cx="24" cy="68" r="16" fill="${PALETA.amarillo}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
        <circle cx="62" cy="68" r="14" fill="${PALETA.oro}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
      </svg>
    `, 160, 110, { sombra: 4 });

    // Billetes y monedas saliendo continuamente de las puertas/ventanas de las tiendas hacia la calle
    const chorroIzq = [0, 1, 2].map((i) => ({
      el: i % 2 === 0 ? crearBilleteSimple(frente) : crearMonedaSimple(frente),
      fase: i * 0.33,
    }));
    const chorroDer = [0, 1, 2].map((i) => ({
      el: i % 2 === 0 ? crearBilleteSimple(frente) : crearMonedaSimple(frente),
      fase: i * 0.33 + 0.16,
    }));

    const espectador = crearSiluetaPersonaje(heroe, { tipo: 'espectador' });
    const venda = crearVenda(frente);
    const sello = crearSelloTexto(frente, { texto: 'CIEGO', color: PALETA.rojo, ancho: 230, alto: 74 });
    const anillo = crearAnillo(heroe, { color: PALETA.rojo, grosor: 8 });
    const anilloInicio = crearAnillo(heroe, { color: PALETA.oro, grosor: 6 });

    // Escena revelada en la misma calle: Buffett + coche clásico
    const coche = crearCocheClasico(medio);
    const buffett = crearSiluetaPersonaje(heroe, { tipo: 'buffett' });
    const etiquetaRevelado = objeto(frente, `
      <svg width="260" height="44" viewBox="0 0 260 44">
        <rect x="2" y="2" width="256" height="40" rx="10" fill="${PALETA.tinta}" stroke="${PALETA.oro}" stroke-width="3.5"/>
        <text x="130" y="29" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="20" fill="${PALETA.amarillo}">17 AÑOS · REVELADO</text>
      </svg>
    `, 260, 44, { sombra: 4 });

    const fx = crearFXPantalla(null, { ctx });

    return {
      fondoVivo, calleYTiendas, pilaIzq, pilaDer, chorroIzq, chorroDer,
      espectador, venda, sello, anillo, anilloInicio,
      coche, buffett, etiquetaRevelado, fx,
    };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    const tRevela = Math.min(duracion - 1.4, tBomba + 0.72);
    const qRevela = tramo(t, tRevela, tRevela + 0.42, ease.out);
    const qSnap = tramo(t, 0.0, 0.25, ease.back);

    o.calleYTiendas.poner({ x: 360, y: 615, s: 1.0, op: 1 });

    // Pilas de dinero creciendo conforme avanza el beat
    const qAcum = tramo(t, 0.05, duracion * 0.85, ease.out);
    const escalaPila = mezcla(0.65, 1.15, qAcum);
    o.pilaIzq.poner({ x: 165, y: 745, s: escalaPila, op: 0.96 });
    o.pilaDer.poner({ x: 555, y: 745, s: escalaPila, op: 0.96 });

    // Dinero saliendo en arco desde la puerta de la tienda izquierda (x:142, y:625) hacia la pila
    o.chorroIzq.forEach((it, i) => {
      const c = (t * 0.95 + it.fase) % 1;
      const x = mezcla(135, 225 - i * 18, c);
      const y = mezcla(615, 730, c) - Math.sin(c * Math.PI) * 95;
      it.el.poner({
        x,
        y,
        r: c * 140 - 20,
        s: 0.86 * qSnap,
        op: Math.sin(c * Math.PI) * 0.98,
      });
    });

    // Dinero saliendo en arco desde la puerta de la tienda derecha (x:578, y:625) hacia la pila
    o.chorroDer.forEach((it, i) => {
      const c = (t * 0.95 + it.fase) % 1;
      const x = mezcla(585, 495 + i * 18, c);
      const y = mezcla(615, 730, c) - Math.sin(c * Math.PI) * 95;
      it.el.poner({
        x,
        y,
        r: -c * 140 + 20,
        s: 0.86 * qSnap,
        op: Math.sin(c * Math.PI) * 0.98,
      });
    });

    // Destellos de atención y golpe CIEGO
    o.anilloInicio.poner(t, 0.04, { x: 360, y: 585, r0: 45, r1: 240, dur: 0.4, col: PALETA.oro });
    o.fx.flash(tramo(t, 0.02, 0.16), { intensidad: 0.36, color: PALETA.amarillo });
    if (t >= tBomba - 0.04 && t <= tBomba + 0.26) {
      o.fx.flash(tramo(t, tBomba - 0.02, tBomba + 0.16), { intensidad: 0.55, color: PALETA.amarillo });
      o.fx.lineasImpacto(tramo(t, tBomba - 0.02, tBomba + 0.24), { intensidad: 0.8 });
    }

    // Persona con venda en el centro de la calle
    const opEsp = 1 - qRevela;
    o.espectador.poner({
      x: 360 - qRevela * 140,
      y: 632 + Math.sin(t * 2.8) * 4,
      s: 1.08 * qSnap,
      r: Math.sin(t * 2.0) * 1.8,
      op: opEsp,
    });

    const qVenda = tramo(t, tRevela - 0.14, tRevela + 0.24, ease.in);
    o.venda.poner({
      x: 360 - qRevela * 140 + qVenda * 180,
      y: 580 - qVenda * 150,
      r: qVenda * 36,
      s: 1.06 * qSnap,
      op: 1 - qVenda,
    });

    // Sello CIEGO sobre la venda en tBomba
    const qSello = tramo(t, tBomba - 0.06, tBomba + 0.12, ease.back);
    o.sello.poner({
      x: 360,
      y: 580,
      s: mezcla(2.0, 1.0, qSello),
      r: -9,
      op: qSello * (1 - qRevela),
    });
    o.anillo.poner(t, tBomba, { x: 360, y: 580, r0: 45, r1: 245, dur: 0.38, col: PALETA.rojo });

    // Buffett + coche clásico revelados en la calle
    const respiro = Math.sin(t * 2.6) * 4;
    o.coche.poner({
      x: mezcla(490, 425, qRevela),
      y: 705,
      s: 0.78 * qRevela,
      op: qRevela,
    });
    o.buffett.poner({
      x: mezcla(220, 268, qRevela),
      y: 645 + respiro,
      s: 0.90 * qRevela,
      r: Math.sin(t * 1.8) * 1.5,
      op: qRevela,
    });
    o.etiquetaRevelado.poner({
      x: 360,
      y: 822,
      s: mezcla(0.65, 1.0, qRevela),
      op: qRevela,
    });
  },
});
