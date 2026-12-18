import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearVigaMadera } from '@libreria/madera.js';
import { crearPolvoImpacto } from '@libreria/fx.js';

export const ALTO_VIGA = 0.58;
export const X_ORIFICIO = 1.05;

export const beat01 = {
  id: 'beat_01',
  duracion: 3.0,

  preparar(ctx) {
    // Viga principal con perforación cilíndrica vertical CSG + sello bien proporcionado
    const viga = crearVigaMadera({
      largo: 4.4,
      alto: ALTO_VIGA,
      profundidad: 0.58,
      semilla: 202,
      sello: 'VIDEOCODE',
      nombre: 'viga_principal',
      perforaciones: [
        {
          tipo: 'cilindro',
          x: X_ORIFICIO,
          y: 0,
          z: 0,
          radio: 0.17,
          longitud: 1.2,
          eje: 'y',
          segmentos: 28,
        },
      ],
    });
    ctx.escena.add(viga);
    ctx.objetos.viga = viga;

    // Polvo radial brotando desde el perímetro inferior de la viga a ras de césped (sin tapar el sello)
    const polvoImpacto = crearPolvoImpacto(
      { x: 0, y: 0.05, z: 0 },
      0.55,
      {
        cantidad: 7,
        duracion: 0.6,
        radioDispersion: 0.95,
        alturaMaxima: 0.12,
        radioEsfera: 0.16,
        perimetro: { ancho: 4.4, profundidad: 0.6 },
        semilla: 711,
      }
    );
    ctx.escena.add(polvoImpacto.grupo);
    ctx.registrarFX(polvoImpacto);
  },

  actualizar(ctx, tLocal) {
    const { viga, tornilloHeroe } = ctx.objetos;

    // Estado determinista de objetos ajenos a este beat
    if (tornilloHeroe) tornilloHeroe.visible = false;

    // Cámara en plano general ortográfico centro-bajo (sujeto en 40%-72%, titular libre en 0%-22%)
    const pCam = progresoTramo(tLocal, 0.0, 3.0, easing.easeInOutCubic);
    const angulo = mezclar(THREE.MathUtils.degToRad(26), THREE.MathUtils.degToRad(36), pCam);
    const radio = 11.2;

    ctx.camaraRig.posicion.set(
      Math.sin(angulo) * radio,
      mezclar(8.8, 9.2, pCam),
      Math.cos(angulo) * radio
    );
    ctx.camaraRig.objetivo.set(0, 1.45, 0);
    ctx.camaraRig.zoom = mezclar(1.02, 1.08, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);

    // Caída rápida de la viga (arranca a y = 2.65 para nunca invadir el titular superior)
    const yReposo = ALTO_VIGA / 2;
    let yViga = yReposo;
    if (tLocal < 0.55) {
      // Caída acelerada hasta tocar el césped en t = 0.55s
      const pCaida = progresoTramo(tLocal, 0.04, 0.55, (x) => x * x);
      yViga = mezclar(2.65, yReposo, pCaida);
    } else if (tLocal < 1.08) {
      // Pequeño rebote elástico amortiguado tras el impacto
      const pReb = progresoTramo(tLocal, 0.55, 1.08, easing.lineal);
      yViga = yReposo + Math.abs(Math.sin(pReb * Math.PI * 1.5)) * 0.16 * (1 - pReb);
    }

    viga.visible = true;
    viga.position.set(0, yViga, 0);
    viga.rotation.set(0, 0, 0);

    // Titular negro golpe seco ("pop") al arrancar el beat
    ctx.hud.mostrarTitularPop('MOTOR DE BEATS', 'negro', tLocal - 0.06, 0.12);
  },
};
