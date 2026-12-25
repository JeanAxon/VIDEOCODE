// Los dos lados de la llamada en un solo mundo: la casa (día o noche) y el lado gris. Cada plano enciende solo lo suyo.
import * as THREE from 'three';
import { V3, aV3, tubo, caja, madera, mate, malla, lienzo } from './malla.js';
import { entrada, luces, crearCelular, PUERTA } from './entrada.js';
import { retratar, pantallaLlamada, sostener, MOSTRAR } from './telefono.js';
import { crear, enPie, posarConTelefono, PECHO, CARAS, OREJA_CAPUCHA } from './elenco.js';
import { crearDesconocido } from './desconocido.js';
import { crearSueterTejido, crearHilo } from './sueter.js';
import { ladoGris, mesaGris, monitor, lucesGris, MESA } from './lado_gris.js';
import { telefonoFijo } from './telefono_fijo.js';
import { lucesNoche, rendija } from './noche.js';
import { videoFamiliar } from './video_familiar.js';
import { marcoCelular, copiarCuadro } from './marco_celular.js';
import { bolsaPan } from './bolsa_pan.js';
import { salaPrueba } from './sala_prueba.js';

const CONSOLA = { x: -1.35, y: 1.355, z: PUERTA.z + 0.42 };
function retrato(foto) { const g = new THREE.Group(); const t = new THREE.CanvasTexture(foto); t.colorSpace = THREE.SRGBColorSpace; g.add(caja(0.40, 0.46, 0.035, madera('#8a5a34'), 0, 0.23, 0, 0.012)); const f = malla(new THREE.PlaneGeometry(0.32, 0.38), mate('#ffffff', { map: t, roughness: 0.6 }), 0, 0.23, 0.0185); f.castShadow = false; g.add(f); g.rotation.x = -0.10; return g; }

export function crearMundo(base) {
  const r = base.renderizador; const amb = base.escena.environment; const grupo = new THREE.Group(); const G = () => { const g = new THREE.Group(); grupo.add(g); return g; };
  const e = { base, grupo, casa: entrada(), madre: crear('madre', 'camisa'), hijo: crear('hijo', 'sueter'), otro: crearDesconocido(), gris: G(), dia: G(), noche: G() };
  // foto del contacto y video familiar, sacados de los mismos personajes
  e.hijo.posar({ cara: { boca: 0.8, ancho: 0.085, abre: 0.85, abajo: 0.3, ceja: 0.2 } }).brilloOjos({ luz: 1, reflejo: 0.9 }); e.foto = retratar(r, e.hijo, { ambiente: amb });
  e.hijo.posar({ giro: -0.5, cabeza: [0.02, 0.1, 0.05], cara: { boca: 0.8, ancho: 0.085, abre: 0.9, abajo: 0.3, ceja: 0.2 } }); e.fotoMarco = retratar(r, e.hijo, { ambiente: amb, fondo: '#a9d3e0' }); // en el portarretrato, de tres cuartos: de frente y a oscuras el copete parecía un moño
  const h = e.hijo; const m = e.madre; h.posar({ pos: [0.28, enPie(h), 0], giro: -0.05, cabeza: [0.02, 0.05, -0.05], cara: CARAS.alegre, manoD: { loc: true, en: [-0.50, 0.90, 0.24], dedos: [-0.10, 1, 0.05], palma: [0.1, 0, 1], pose: 'abierta', codo: [-0.5, -1, -0.1] } }).brilloOjos({ luz: 1, reflejo: 0.9 });
  m.posar({ pos: [1.38, enPie(m), -0.25], giro: -0.25, cabeza: [0, -0.15, 0.08], cara: { ...CARAS.alegre, abreBoca: 0.02 } }).brilloOjos({ luz: 1, reflejo: 0.9 });
  e.video = videoFamiliar(r, [h.grupo, m.grupo], { pos: [0.42, 2.05, 5.6], mira: [0.42, 1.86, 0], fov: 25, ambiente: amb, cuadros: 8, posar: (k) => { const o = Math.sin(k * Math.PI * 2); h.posar({ pos: [0.28, enPie(h), 0], giro: -0.05, cabeza: [0.02, 0.05, -0.05 + 0.03 * o], cara: CARAS.alegre, manoD: { loc: true, en: [-0.50 + 0.03 * o, 0.90, 0.24], dedos: [-0.10 + 0.30 * o, 1, 0.05], palma: [0.1, 0, 1], pose: 'abierta', codo: [-0.5, -1, -0.1] } }); } });
  e.pantalla = pantallaLlamada(e.foto); e.celular = crearCelular(e.pantalla); e.suyo = crearCelular(lienzo(64, 128, (c) => { c.fillStyle = '#9fc4e6'; c.fillRect(0, 0, 64, 128); }));
  e.sueter = crearSueterTejido(e.otro); e.hilo = crearHilo(); e.mesa = mesaGris(1.5); e.monitor = monitor(e.video); e.fijo = telefonoFijo(); e.retrato = retrato(e.fotoMarco); e.retrato.position.set(CONSOLA.x + 0.10, CONSOLA.y, CONSOLA.z - 0.06);
  e.lDia = luces(e.dia); e.lNoche = lucesNoche(e.noche); e.lGris = lucesGris(e.gris); e.rendija = rendija(); e.noche.add(e.rendija); e.gris.add(ladoGris(), e.mesa, e.monitor, e.hilo, e.suyo, e.otro.grupo);
  grupo.add(e.casa, m.grupo, h.grupo, e.celular, e.fijo, e.fijo.auricular, e.fijo.cordon, e.retrato); e.marcas = { rostros: [m, h, e.otro] };
  e.bolsa = bolsaPan(); grupo.add(e.bolsa); let sala = null; /** La sala del experimento se construye solo si un beat la pide. */ e.sala = () => { if (!sala) { sala = salaPrueba(); grupo.add(sala.grupo); e.marcas.rostros.push(sala.oyente); } return sala; };
  const sombraMadre = []; for (const g of [m.cabeza, m.torso]) g.traverse((q) => { if (q.isMesh && q.castShadow) sombraMadre.push(q); });
  /** Pieza propia de un beat: `e.extra(obj)` la cuelga del mundo y cada `lado` la apaga; el beat enciende la suya después. */
  const extras = e.extras = []; e.extra = (o, padre = grupo) => { padre.add(o); extras.push(o); o.visible = false; return o; };
  /** lado: 'dia' | 'noche' | 'gris'. quienes: qué más se ve. */
  e.lado = (lado, { madre = false, hijo = false, celular = false } = {}) => {
    for (const x of extras) x.visible = false;
    const casa = lado === 'dia' || lado === 'noche'; if (sala || lado === 'prueba') e.sala().grupo.visible = lado === 'prueba'; e.bolsa.visible = hijo; m.cabeza.visible = m.torso.visible = true; for (const q of sombraMadre) q.castShadow = true; for (const q of m.piernas) q.muslo.visible = q.pie.visible = true; e.casa.manija(0); e.monitor.cristal.material.color.setScalar(1); e.casa.visible = e.fijo.visible = e.fijo.auricular.visible = e.fijo.cordon.visible = e.retrato.visible = casa; e.dia.visible = lado === 'dia'; e.noche.visible = lado === 'noche'; e.gris.visible = lado === 'gris'; m.grupo.visible = madre; h.grupo.visible = hijo; e.celular.visible = celular; e.casa.abrir(0); e.casa.hoja.position.y = lado === 'noche' ? 0.055 : 0; e.lDia.contra.intensity = 0; e.lNoche.luna.intensity = 0.95; e.casa.calle.visible = lado === 'dia'; if (e.marco) e.marco.visible = false;
    e.fijo.position.set(CONSOLA.x + 0.50, CONSOLA.y, CONSOLA.z + 0.01); e.fijo.rotation.y = 0.12; if (casa) { e.fijo.colgar(); e.fijo.unir(0.02); }
  };
  // la casa vista desde el celular, para lo que queda fuera de su borde
  { const esc = new THREE.Scene(); esc.background = new THREE.Color('#b9d3dc'); esc.environment = amb; esc.environmentIntensity = 0.34; e.lado('dia'); const p = grupo.parent; esc.add(grupo); const c = new THREE.PerspectiveCamera(40, 9 / 16, 0.05, 60); c.position.set(0.7, 2.1, 1.4); c.lookAt(0.6, 2.0, -4.6); esc.updateMatrixWorld(true); e.marco = marcoCelular(copiarCuadro(r, esc, c)); if (p) p.add(grupo); else esc.remove(grupo); e.gris.add(e.marco); }
  return e;
}

/** Los siete cuadros de la prueba. */
export function planos(e) {
  const { madre: M, otro: O } = e; const ojos = (p, o = {}) => p.brilloOjos({ luz: 1, ventana: [-0.5, 0.9, 0.9], reflejo: 1.1, ...o });
  const abajoI = { loc: true, en: [0.40, 0.02, 0.10], dedos: [0, -1, 0.15], palma: [-1, 0, 0.1], pose: 'relajada', codo: [0.4, -0.3, -1] };
  return {
    inicio(camara) { e.lado('dia', { madre: true, celular: true }); e.pantalla.reloj(7); posarConTelefono(M, 0, { pos: [0, 0], giro: 0.12, cabeza: [0.03, 0.05, 0.02], cara: { ...CARAS.susto, abreBoca: 0.03 }, manoI: PECHO }, { oreja: e.celular }); ojos(M); camara([0.35, 2.36, 4.3], [0.08, 2.05, 0], 34); },
    otroLado(camara) {
      e.lado('gris'); e.sueter.poner(); e.hilo.visible = e.mesa.visible = e.monitor.visible = false; e.lGris.pantalla.intensity = 0;
      posarConTelefono(O, 0, { pos: [0, 0], giro: Math.PI - 0.62, cabeza: [0.05, -0.20, 0.03], cara: { boca: 0.2, ancho: 0.05, abreBoca: 0.02 }, manoI: abajoI }, { oreja: e.suyo, ajuste: OREJA_CAPUCHA, fase: 0.6 });
      const c = camara([0, 2.0, 8.7], [0, 1.58, 0], 34); e.marco.visible = true; e.marco.ajustar(c);
    },
    seTeje(camara) {
      e.lado('gris'); e.hilo.visible = e.mesa.visible = e.monitor.visible = true; e.sueter.poner({ torso: 0.62, mangas: [0.42, 0.55] });
      posarConTelefono(O, 0, { pos: [-0.52, 0], giro: 0.30, cabeza: [0.02, 0.06, 0.02], cara: { boca: 0.7, ancho: 0.075, linea: 1 }, manoI: abajoI }, { oreja: e.suyo, ajuste: OREJA_CAPUCHA, fase: 0.6 });
      e.mesa.position.set(0.92, 0, 0.0); e.mesa.rotation.y = -0.35; e.monitor.position.set(0.80, MESA.alto, 0.0); e.monitor.rotation.y = -0.35; e.lGris.pantalla.position.set(0.7, 1.9, 1.3); e.lGris.pantalla.intensity = 1.2;
      const a = e.monitor.punto(0.42, 0.74); const b = e.sueter.punta(0.75); e.hilo.poner([a, a.clone().add(V3(-0.05, -0.02, 0.10)), a.clone().lerp(b, 0.5).add(V3(0, -0.22, 0.16)), b.clone().add(V3(0.05, -0.02, 0.04)), b]);
      camara([0.13, 2.15, 7.9], [0.13, 1.80, 0], 34);
    },
    delVideo(camara) {
      e.lado('gris'); e.hilo.visible = e.mesa.visible = e.monitor.visible = true; e.sueter.poner({ torso: 0.62, mangas: [0.42, 0.55] });
      posarConTelefono(O, 0, { pos: [-0.56, 0.15], giro: 2.30, cabeza: [0.02, 0.10, 0], cara: { boca: 0.6, ancho: 0.07, linea: 1 }, manoI: abajoI }, { oreja: e.suyo, ajuste: OREJA_CAPUCHA, fase: 0.6 });
      e.mesa.position.set(0.66, 0, -0.5); e.mesa.rotation.y = 0; e.monitor.position.set(0.62, MESA.alto, -0.5); e.monitor.rotation.y = 0; e.lGris.pantalla.position.set(0.2, 1.9, 0.6); e.lGris.pantalla.intensity = 1.4;
      const a = e.monitor.punto(0.42, 0.74); const b = e.sueter.punta(-0.9); e.hilo.poner([a, a.clone().add(V3(-0.02, -0.03, 0.14)), a.clone().lerp(b, 0.5).add(V3(0.1, -0.2, 0.1)), b.clone().add(V3(0.06, -0.02, 0)), b]);
      camara([0.06, 2.25, 6.9], [0.06, 1.76, 0], 34);
    },
    nocheSola(camara) {
      e.lado('noche', { madre: true, celular: true }); e.rendija.encender(0); e.pantalla.reloj(4); posarConTelefono(M, 0, { pos: [0.1, -1.6], giro: 0.10, cabeza: [0.05, 0.05, 0.05], cara: CARAS.terror, manoI: PECHO }, { oreja: e.celular }); ojos(M, { luz: 0.55, reflejo: 0.8 });
      e.lNoche.celular.position.copy(M.punto([-0.42, -0.05, 0.62])); e.lNoche.celular.intensity = 1.6; camara([0.35, 2.2, 5.6], [0.28, 1.72, -1.6], 34);
    },
    rendija(camara) { e.lado('noche'); e.rendija.encender(1); e.lNoche.celular.intensity = 0; e.lNoche.luna.intensity = 0.45; camara([PUERTA.x - 0.12, 0.95, PUERTA.z + 4.3], [PUERTA.x, 0.42, PUERTA.z], 34); },
    dosTelefonos(camara) {
      e.lado('noche', { madre: true, celular: true }); e.rendija.encender(0); e.pantalla.reloj(41); const z = CONSOLA.z + 0.75;
      posarConTelefono(M, 0, { pos: [-0.35, z], giro: -0.05, cabeza: [0.06, -0.12, 0.03], cara: CARAS.valor, manoI: PECHO }, { oreja: e.fijo.auricular, ajuste: { centro: [-0.50, -0.13, 0.07], pose: 'agarre' }, manos: () => { // el celular va contra el pecho con la llamada a la vista y la palma tapa el micrófono
        const c = M.torso.localToWorld(V3(0.10, 0.50, 0.42)); return { manoI: sostener(M, 1, e.celular, { centro: c, mira: [-0.10, 0.10, 1], arriba: [-0.10, 1, -0.10], angulo: 1.15, baja: 0.075, q: [0.010, -0.052, 0.098], pose: MOSTRAR, codo: [0.8, -1, 0] }) }; } });
      ojos(M, { luz: 0.6, reflejo: 0.8 }); e.fijo.unir(0.25, 0.34); e.lNoche.celular.position.copy(e.celular.position).add(V3(0.05, 0.12, 0.45)); e.lNoche.celular.intensity = 2.1; camara([-0.45, 2.25, z + 4.7], [-0.50, 1.90, z], 34);
    },
  };
}
void aV3; void tubo;
