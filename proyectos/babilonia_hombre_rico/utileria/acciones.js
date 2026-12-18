// utileria/acciones.js
// Acciones semánticas y legibles: el personaje HACE lo que el narrador dice.
// Cada función llama a personaje.actualizar(...) con una animación base de la
// librería y después corrige el rig (partes) para clavar la pose exacta.
// Todo determinista: solo depende de t y progreso.

import { lim, mezcla, curvas } from '@libreria/estudio3d/index.js';

function preparar(personaje, { animacion = 'respirar', t = 0, progreso = 0, expresion = 'neutral', habla = 0, mirada = null } = {}) {
  const opciones = { animacion, t, progreso, expresion, habla };
  if (mirada) opciones.mirada = mirada;
  personaje.actualizar(opciones);
  return personaje.partes;
}

/** Escriba sentado en el banco, inclinado sobre la tablilla, mano derecha escribiendo. */
export function escribirSentado(personaje, opciones = {}) {
  const t = Number(opciones.t) || 0;
  const p = preparar(personaje, { ...opciones, animacion: 'sentado', expresion: opciones.expresion || 'esfuerzo' });

  // Se sienta en el banco: cadera a la altura del asiento (0.48) y piernas colgando.
  p.cadera.position.set(0, 0.50, -0.10);
  p.musloIzq.rotation.x = -1.52;
  p.musloDer.rotation.x = -1.52;
  p.piernaIzq.rotation.x = 1.42;
  p.piernaDer.rotation.x = 1.42;

  // Espalda inclinada sobre la mesa y cabeza mirando la tablilla.
  p.torso.rotation.x = 0.30 + Math.sin(t * 1.7) * 0.015;
  p.cabeza.rotation.x = 0.30 + Math.sin(t * 1.3) * 0.02;

  // Brazo derecho: codo apoyado y muñeca trazando signos (arcos cortos).
  const trazo = Math.sin(t * 6.8) * 0.06;
  p.brazoDer.rotation.set(-1.02 + trazo * 0.5, 0.18, -0.30);
  p.antebrazoDer.rotation.set(-1.16 - trazo, 0.10, 0);

  // Brazo izquierdo: sostiene la tablilla quieta.
  p.brazoIzq.rotation.set(-0.98, -0.16, 0.26);
  p.antebrazoIzq.rotation.set(-1.05, -0.08, 0);

  return p;
}

/** De pie sosteniendo la tablilla con las dos manos (para mostrar la copia). */
export function sostenerTablilla(personaje, opciones = {}) {
  const t = Number(opciones.t) || 0;
  const p = preparar(personaje, { ...opciones, animacion: 'respirar', expresion: opciones.expresion || 'feliz' });
  p.torso.rotation.x = 0.06;
  p.cabeza.rotation.x = 0.16;
  p.brazoIzq.rotation.set(-0.92, -0.10, 0.30);
  p.brazoDer.rotation.set(-0.92, 0.10, -0.30);
  p.antebrazoIzq.rotation.set(-0.85 + Math.sin(t * 1.6) * 0.02, -0.12, 0);
  p.antebrazoDer.rotation.set(-0.85 + Math.sin(t * 1.6) * 0.02, 0.12, 0);
  return p;
}

/** En cuclillas contando monedas en el suelo (bolsa abierta). */
export function contarMonedas(personaje, opciones = {}) {
  const t = Number(opciones.t) || 0;
  const p = preparar(personaje, { ...opciones, animacion: 'respirar', expresion: opciones.expresion || 'triste' });
  p.cadera.position.y = 0.52;
  p.musloIzq.rotation.x = -1.35;
  p.musloDer.rotation.x = -1.35;
  p.piernaIzq.rotation.x = 1.25;
  p.piernaDer.rotation.x = 1.25;
  p.torso.rotation.x = 0.34;
  p.cabeza.rotation.x = 0.34;
  p.brazoIzq.rotation.set(-1.05, 0.05, 0.24);
  p.brazoDer.rotation.set(-1.05 + Math.sin(t * 3.4) * 0.10, -0.05, -0.24);
  p.antebrazoIzq.rotation.set(-1.05, 0, 0);
  p.antebrazoDer.rotation.set(-1.15 + Math.sin(t * 3.4) * 0.14, 0, 0);
  return p;
}

/** Entrega un objeto (bolsa, monedas): brazo derecho extendido al frente. */
export function entregarObjeto(personaje, opciones = {}) {
  const t = Number(opciones.t) || 0;
  const p = preparar(personaje, { ...opciones, animacion: 'respirar', expresion: opciones.expresion || 'feliz' });
  p.torso.rotation.x = 0.10;
  p.cabeza.rotation.x = -0.04;
  p.brazoDer.rotation.set(-1.45 + Math.sin(t * 2.2) * 0.04, -0.12, -0.22);
  p.antebrazoDer.rotation.set(-0.18, 0, 0);
  p.brazoIzq.rotation.set(-0.35, 0, 0.22);
  p.antebrazoIzq.rotation.set(-0.55, 0, 0);
  return p;
}

/** Recibe algo con las dos manos, ligeramente inclinado. */
export function recibirObjeto(personaje, opciones = {}) {
  const t = Number(opciones.t) || 0;
  const p = preparar(personaje, { ...opciones, animacion: 'respirar', expresion: opciones.expresion || 'sorpresa' });
  p.torso.rotation.x = 0.16;
  p.cabeza.rotation.x = 0.12;
  p.brazoIzq.rotation.set(-1.18, -0.14, 0.34);
  p.brazoDer.rotation.set(-1.18, 0.14, -0.34);
  p.antebrazoIzq.rotation.set(-0.55 + Math.sin(t * 2.0) * 0.03, 0, 0);
  p.antebrazoDer.rotation.set(-0.55 + Math.sin(t * 2.0) * 0.03, 0, 0);
  return p;
}

/** Derrotado de rodillas, con la cabeza baja (fracaso). */
export function derrotadoDeRodillas(personaje, opciones = {}) {
  const t = Number(opciones.t) || 0;
  const p = preparar(personaje, { ...opciones, animacion: 'respirar', expresion: opciones.expresion || 'decepcion' });
  p.cadera.position.set(0, 0.36, 0.02);
  p.musloIzq.rotation.x = -1.15;
  p.musloDer.rotation.x = -1.15;
  p.piernaIzq.rotation.x = 2.35;
  p.piernaDer.rotation.x = 2.35;
  p.torso.rotation.x = 0.40 + Math.sin(t * 1.4) * 0.02;
  p.cabeza.rotation.x = 0.44;
  p.brazoIzq.rotation.set(-0.30, 0, 0.18);
  p.brazoDer.rotation.set(-0.30, 0, -0.18);
  p.antebrazoIzq.rotation.set(-0.35, 0, 0);
  p.antebrazoDer.rotation.set(-0.35, 0, 0);
  return p;
}

/** Se yergue: pecho arriba y mentón alto (resiliencia). */
export function erguirse(personaje, opciones = {}) {
  const p = preparar(personaje, { ...opciones, animacion: 'respirar', expresion: opciones.expresion || 'determinado' });
  p.torso.rotation.x = -0.07;
  p.cabeza.rotation.x = -0.12;
  p.brazoIzq.rotation.set(-0.16, 0, 0.20);
  p.brazoDer.rotation.set(-0.16, 0, -0.20);
  p.antebrazoIzq.rotation.set(-0.30, 0, 0);
  p.antebrazoDer.rotation.set(-0.30, 0, 0);
  return p;
}

/** Señala con el brazo extendido un punto del escenario (objeto o persona). */
export function señalarHacia(personaje, opciones = {}) {
  const t = Number(opciones.t) || 0;
  const p = preparar(personaje, { ...opciones, animacion: 'senalar', expresion: opciones.expresion || 'determinado' });
  p.brazoDer.rotation.set(-1.62 + Math.sin(t * 2.6) * 0.05, 0.05, -0.18);
  p.antebrazoDer.rotation.set(-0.10, 0, 0);
  return p;
}

/** Festeja en el banquete: copa alzada y torso balanceándose. */
export function festejar(personaje, opciones = {}) {
  const t = Number(opciones.t) || 0;
  const p = preparar(personaje, { ...opciones, animacion: 'celebrar', expresion: opciones.expresion || 'risa' });
  p.brazoDer.rotation.set(-2.35 + Math.sin(t * 2.4) * 0.12, 0, -0.34);
  p.antebrazoDer.rotation.set(-0.25, 0, 0);
  return p;
}

/** Se encoge de hombros con las palmas abiertas (duda, resignación). */
export function encogerse(personaje, opciones = {}) {
  const p = preparar(personaje, { ...opciones, animacion: 'encoger_hombros', expresion: opciones.expresion || 'decepcion' });
  const k = lim(Number(opciones.progreso) || 0, 0, 1);
  p.cabeza.rotation.z = mezcla(0, 0.12, curvas.easeInOutCubic(k));
  return p;
}

/** En cuclillas dejando caer una moneda en la boca de la bolsa (ahorrar). */
export function depositarEnBolsa(personaje, opciones = {}) {
  const t = Number(opciones.t) || 0;
  const p = preparar(personaje, { ...opciones, animacion: 'respirar', expresion: opciones.expresion || 'determinado' });
  p.cadera.position.y = 0.54;
  p.musloIzq.rotation.x = -1.30;
  p.musloDer.rotation.x = -1.30;
  p.piernaIzq.rotation.x = 1.20;
  p.piernaDer.rotation.x = 1.20;
  p.torso.rotation.x = 0.28;
  p.cabeza.rotation.x = 0.30;
  // La mano derecha baja hasta la bolsa y suelta la moneda en un pulso corto.
  const suelta = Math.max(0, Math.sin(t * 2.2));
  p.brazoDer.rotation.set(-1.20 + suelta * 0.12, 0.05, -0.26);
  p.antebrazoDer.rotation.set(-0.85 - suelta * 0.18, 0, 0);
  p.brazoIzq.rotation.set(-0.62, -0.10, 0.30);
  p.antebrazoIzq.rotation.set(-0.70, 0, 0);
  return p;
}
