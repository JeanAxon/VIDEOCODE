import * as THREE from 'three';
import {
  crearEscenaBase,
  easing,
  progresoTramo,
  mezclar,
} from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearCesped } from '@libreria/cesped.js';
import { crearVigaMadera } from '@libreria/madera.js';

export const DURACION_SEGUNDOS = 5.0;
export const FPS_DEFECTO = 30;

const contenedor = document.getElementById('app');

// 1. Escena base cel-shaded 720x1280 con cámara ortográfica y contornos negros
const base = crearEscenaBase({
  contenedor,
  frustumAltura: 9.2,
  grosorContorno: 1.55,
});

const { escena, camara, rigCamara } = base;

// 2. Capa HUD (titulares superiores + etiquetas 3D proyectadas)
const hud = crearHUD({ contenedor });

// 3. Césped cel-shaded con briznas instanciadas deterministas
const cesped = crearCesped({
  tamano: 48,
  cantidadBriznas: 380,
  radioDispersion: 12,
  semilla: 2026,
});
escena.add(cesped);

// 4. Viga principal con perforación cilíndrica CSG limpia (pasante vertical + muesca visible)
const ALTO_VIGA = 0.56;
const vigaPrincipal = crearVigaMadera({
  largo: 4.4,
  alto: ALTO_VIGA,
  profundidad: 0.56,
  semilla: 101,
  sello: 'VIDEOCODE',
  nombre: 'viga_principal',
  perforaciones: [
    // Perforación cilíndrica pasante vertical en la zona derecha de la viga
    {
      tipo: 'cilindro',
      x: 1.05,
      y: 0,
      z: 0,
      radio: 0.17,
      longitud: 1.1,
      eje: 'y',
      segmentos: 28,
    },
    // Segunda perforación lateral pasante para mostrar volumen CSG en la rotación de 45°
    {
      tipo: 'cilindro',
      x: -1.15,
      y: 0,
      z: 0,
      radio: 0.14,
      longitud: 1.1,
      eje: 'z',
      segmentos: 28,
    },
  ],
});
escena.add(vigaPrincipal);

// 5. Segunda viga cruzada que entra formando ángulo en el tramo 3.2s - 5.0s
const vigaCruzada = crearVigaMadera({
  largo: 3.6,
  alto: ALTO_VIGA,
  profundidad: 0.56,
  semilla: 303,
  sello: null,
  nombre: 'viga_cruzada',
  perforaciones: [],
});
// Ángulo limpio cruzado sobre la viga principal
vigaCruzada.rotation.y = Math.PI / 3; // 60° formando cruce arquitectónico claro
escena.add(vigaCruzada);

// Parámetros orbitales de cámara ortográfica (0° -> +45° -> +55° suave)
const RADIO_ORBITA = 11.5;
const ALTURA_CAMARA_INICIAL = 8.4;
const ALTURA_CAMARA_ROTADA = 9.4;
const ANGULO_INICIAL = THREE.MathUtils.degToRad(24);
const ANGULO_ROTADO = ANGULO_INICIAL + THREE.MathUtils.degToRad(45);
const ANGULO_FINAL = ANGULO_ROTADO + THREE.MathUtils.degToRad(10);

const puntoAnclajeEtiqueta = new THREE.Vector3();

/**
 * Actualización 100% determinista en función del tiempo t (segundos).
 * Tramos:
 *  - 0.0s–1.5s: cae la viga principal con rebote elástico + titular negro "PRUEBA DE MOTOR".
 *  - 1.5s–3.2s: rotación suave de cámara de 45° revelando perforación CSG + etiqueta 3D "VIGA DE MADERA".
 *  - 3.2s–5.0s: entra segunda viga cruzada formando ángulo + titular cambia a rojo "CALIBRACIÓN LISTA".
 */
function actualizarEscena(t) {
  // --- CÁMARA ---
  let angulo = ANGULO_INICIAL;
  let alturaCam = ALTURA_CAMARA_INICIAL;
  let zoomCam = 1.05;

  if (t < 1.5) {
    // Acercamiento muy sutil mientras cae la primera viga
    const p = progresoTramo(t, 0.0, 1.5, easing.easeOutCubic);
    angulo = mezclar(ANGULO_INICIAL - 0.06, ANGULO_INICIAL, p);
    alturaCam = mezclar(ALTURA_CAMARA_INICIAL + 0.3, ALTURA_CAMARA_INICIAL, p);
    zoomCam = mezclar(0.98, 1.06, p);
  } else if (t < 3.2) {
    // Rotación suave de 45° revelando las perforaciones CSG
    const p = progresoTramo(t, 1.5, 3.2, easing.easeInOutCubic);
    angulo = mezclar(ANGULO_INICIAL, ANGULO_ROTADO, p);
    alturaCam = mezclar(ALTURA_CAMARA_INICIAL, ALTURA_CAMARA_ROTADA, p);
    zoomCam = mezclar(1.06, 1.18, p);
  } else {
    // Giro leve continuo para mantener dinamismo tras la entrada de la segunda viga
    const p = progresoTramo(t, 3.2, 5.0, easing.easeOutCubic);
    angulo = mezclar(ANGULO_ROTADO, ANGULO_FINAL, p);
    alturaCam = mezclar(ALTURA_CAMARA_ROTADA, ALTURA_CAMARA_ROTADA + 0.5, p);
    zoomCam = mezclar(1.18, 1.04, p);
  }

  rigCamara.posicion.set(
    Math.sin(angulo) * RADIO_ORBITA,
    alturaCam,
    Math.cos(angulo) * RADIO_ORBITA
  );
  rigCamara.objetivo.set(0, 0.45, 0);
  rigCamara.zoom = zoomCam;
  rigCamara.aplicar();

  // --- VIGA PRINCIPAL (0.0s - 1.5s) ---
  const pCaida1 = progresoTramo(t, 0.05, 0.95, easing.easeOutBack);
  const yBase1 = ALTO_VIGA / 2;
  // Cae desde altura 5.5 con rebote elástico controlado y sin atravesar el suelo excesivamente
  const yViga1 = Math.max(yBase1 - 0.02, mezclar(5.2, yBase1, pCaida1));
  const escala1 = mezclar(0.86, 1.0, progresoTramo(t, 0.05, 0.75, easing.easeOutBack));
  vigaPrincipal.position.set(0, yViga1, 0);
  vigaPrincipal.scale.set(escala1, 1.0, escala1);
  vigaPrincipal.visible = true;

  // --- VIGA CRUZADA (3.2s - 5.0s) ---
  if (t < 3.2) {
    vigaCruzada.visible = false;
  } else {
    vigaCruzada.visible = true;
    const pEntrada2 = progresoTramo(t, 3.25, 4.35, easing.easeOutBack);
    const yFinal2 = ALTO_VIGA + ALTO_VIGA / 2; // Apoyada encima de la primera viga
    const yViga2 = mezclar(5.8, yFinal2, pEntrada2);
    const zDesfase = mezclar(-1.4, 0.0, progresoTramo(t, 3.25, 4.1, easing.easeOutCubic));
    vigaCruzada.position.set(-0.2, Math.max(yFinal2 - 0.02, yViga2), zDesfase);
  }

  // --- HUD: TITULAR SUPERIOR ---
  if (t < 3.2) {
    const pTit1 = progresoTramo(t, 0.15, 0.55, easing.easeOutCubic);
    const salidaTit1 = 1 - progresoTramo(t, 3.0, 3.2, easing.easeOutCubic);
    hud.fijarTitular(
      'PRUEBA DE MOTOR',
      'negro',
      pTit1 * salidaTit1,
      mezclar(14, 0, pTit1)
    );
  } else {
    const pTit2 = progresoTramo(t, 3.25, 3.65, easing.easeOutBack);
    hud.fijarTitular(
      'CALIBRACIÓN LISTA',
      'rojo',
      Math.min(1, pTit2),
      mezclar(16, 0, Math.min(1, pTit2))
    );
  }

  // --- HUD: ETIQUETA 3D (1.5s - 3.6s) ---
  hud.limpiarEtiquetas3D();
  if (t >= 1.65 && t <= 3.7) {
    const entradaEtiq = progresoTramo(t, 1.65, 2.05, easing.easeOutCubic);
    const salidaEtiq = 1 - progresoTramo(t, 3.35, 3.7, easing.easeOutCubic);
    const opacidadEtiq = entradaEtiq * salidaEtiq;

    // Anclada en el borde superior junto a la perforación CSG de la viga
    puntoAnclajeEtiqueta.set(1.05, ALTO_VIGA + 0.04, 0);
    hud.etiqueta3D(puntoAnclajeEtiqueta, 'VIGA DE MADERA', camara, {
      desfaseX: -120,
      desfaseY: 165,
      opacidad: opacidadEtiq,
    });
  }
}

base.registrarBucle(actualizarEscena);
