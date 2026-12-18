// Estudio v2.1 â€” sistema compartido de "neo-brutalismo en papel recortado" (concepto TURNO).
// Todo es determinista (sin Date.now / performance.now / Math.random).
// Coordenadas: motor 720x1280, cÃ¡mara 2.5D casi ortogrÃ¡fica; el protagonista ocupa 60-80 % del ancho.
import * as THREE from 'three';
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { crearTexturaLienzo, rectRedondeado, FUENTE, PALETA_TXT } from './texturas.js';

// --- Paleta v2.1 (decisiÃ³n del autor; ver direccion_arte_v2.md) ---------------
export const V2 = {
  // Fondos pastel vivos por acto (literal; si se oscurece, se oscurece UN paso, ver OSCURECER).
  durazno: '#FFC9A8',
  lila: '#CDBEFF',
  menta: '#A8EBCB',
  cielo: '#A9D8FF',
  rosaChicle: '#FFB3C7',
  // Acentos con significado fijo (mÃ¡ximo 2 por plano + la tarjeta).
  verde: '#19D46B', // DINERO
  violeta: '#5B2EFF', // ESTADO
  rojo: '#FF3B30', // PELIGRO (<= 8 % del cuadro)
  naranja: '#FF9F1C', // FAMILIA
  tinta: '#14121F', // contornos 5px, sombras duras, texto
  blanco: '#FFFFFF', // documentos y chips de bancos
  // Uso EXCLUSIVO de la tarjeta de cuenta de Banco Pichincha:
  pichinchaAmarillo: '#FFDD00',
  pichinchaAzul: '#0F265C',
};

// Hex numÃ©rico para fondoHex del motor.
export function hexNum(hex) {
  return parseInt(String(hex).replace('#', ''), 16);
}

// Factor de oscurecido "un paso" si la mediciÃ³n lo exige (sin romper el matiz).
export const OSCURECER = 0.9;

// Fondo por acto segÃºn nÃºmero de beat (1-based, 27 beats).
export function fondoActo(nBeat) {
  const n = Number(nBeat);
  if (n >= 1 && n <= 7) return V2.durazno; // 1-7
  if (n >= 8 && n <= 11) return V2.lila; // 8-11
  if (n >= 12 && n <= 16) return V2.menta; // 12-16
  if (n >= 17 && n <= 21) return V2.cielo; // 17-21
  if (n >= 22 && n <= 25) return V2.rosaChicle; // 22-25
  if (n >= 26 && n <= 27) return V2.durazno; // 26-27
  return V2.durazno;
}

export function oscurecer(hex, factor = OSCURECER) {
  const n = hexNum(hex);
  const r = Math.round(((n >> 16) & 255) * factor);
  const g = Math.round(((n >> 8) & 255) * factor);
  const b = Math.round((n & 255) * factor);
  return (r << 16) | (g << 8) | b;
}

// --- Layout seguro (nada solapado; titular tercio superior; veto tercio inferior / borde derecho) ---
export const ZONA = {
  anchoMundo: 4.725, // frustum 8.4 * 9/16
  // Protagonista centrado, 60-80 % del ancho Ãºtil.
  protagonistaAncho: 3.2,
  // Centro vertical del protagonista (mundo); evita tercio superior y tercio inferior.
  protagonistaY: 1.55,
  // Nada a la derecha del borde seguro.
  derechaMax: 2.0,
};

// Rejilla estricta para etiquetas: franjas sin solapar. Devuelve rectÃ¡ngulos disjuntos.
export function rejilla(filas, cols, margen = 16) {
  const celdas = [];
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < cols; c++) celdas.push({ f, c });
  }
  return celdas;
}

// --- Constructores de stickers (plano con contorno de tinta + sombra dura desplazada) -----------
export function planoSticker(textura, ancho, alto, { x = 0, y = 0, z = 0, rotZ = 0, rotY = 0, sombra = true } = {}) {
  const grupo = new THREE.Group();
  const malla = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, alto),
    new THREE.MeshBasicMaterial({ map: textura, transparent: true, depthWrite: false })
  );
  malla.userData.sinContorno = true;
  grupo.add(malla);
  if (sombra) {
    const som = new THREE.Mesh(
      new THREE.PlaneGeometry(ancho, alto),
      new THREE.MeshBasicMaterial({ color: hexNum(V2.tinta), transparent: true, opacity: 0.22, depthWrite: false })
    );
    som.position.set(0.07, -0.07, -0.01);
    som.userData.sinContorno = true;
    grupo.add(som);
  }
  grupo.position.set(x, y, z);
  grupo.rotation.z = rotZ;
  grupo.rotation.y = rotY;
  grupo.name = 'sticker_v2';
  return grupo;
}

export function bloqueColor(ancho, alto, color, { x = 0, y = 0, z = 0, rotZ = 0, borde = 0.06 } = {}) {
  // Bloque de color a sangre con contorno de tinta (sombra dura aparte).
  const grupo = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, 0.04), new THREE.MeshBasicMaterial({ color: hexNum(color) }));
  cuerpo.userData.sinContorno = false;
  grupo.add(cuerpo);
  const som = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ color: hexNum(V2.tinta), transparent: true, opacity: 0.22, depthWrite: false }));
  som.position.set(0.08, -0.08, -0.03);
  som.userData.sinContorno = true;
  grupo.add(som);
  grupo.position.set(x, y, z);
  grupo.rotation.z = rotZ;
  return grupo;
}

// Texto en canvas con ajuste automÃ¡tico (nunca solapa): devuelve textura + medidas usadas.
export function texturaTexto(texto, {
  anchoPx = 1024,
  altoPx = 512,
  fondo = null,
  borde = V2.tinta,
  color = V2.tinta,
  tam = 120,
  peso = 900,
  padding = 48,
  altoLinea = 1.08,
  maxLineas = 3,
  alinear = 'center',
} = {}) {
  const textoStr = String(texto);
  const textura = crearTexturaLienzo(anchoPx, altoPx, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    if (fondo) {
      rectRedondeado(c, 8, 8, w - 16, h - 16, 28);
      c.fillStyle = fondo;
      c.fill();
      c.lineWidth = Math.max(8, Math.round(h * 0.03));
      c.strokeStyle = borde;
      c.stroke();
    }
    c.fillStyle = color;
    c.textBaseline = 'middle';
    c.textAlign = alinear;
    let t = tam;
    const anchoMax = w - padding * 2;
    // Ajusta tamaÃ±o hasta que quepan maxLineas sin desbordar.
    let lineas = [];
    while (t > 24) {
      c.font = `${peso} ${t}px ${FUENTE}`;
      lineas = envolver(c, textoStr, anchoMax);
      if (lineas.length <= maxLineas && lineas.every((l) => c.measureText(l).width <= anchoMax)) break;
      t -= 4;
    }
    const altoTotal = lineas.length * t * altoLinea;
    const inicio = h / 2 - altoTotal / 2 + (t * altoLinea) / 2;
    const x = alinear === 'left' ? padding : alinear === 'right' ? w - padding : w / 2;
    lineas.forEach((l, i) => c.fillText(l, x, inicio + i * t * altoLinea));
  });
  return textura;
}

export function envolver(c, texto, anchoMax) {
  const palabras = String(texto).split(/\s+/).filter(Boolean);
  const lineas = [];
  let actual = '';
  for (const p of palabras) {
    const prueba = actual ? `${actual} ${p}` : p;
    if (c.measureText(prueba).width > anchoMax && actual) {
      lineas.push(actual);
      actual = p;
    } else actual = prueba;
  }
  if (actual) lineas.push(actual);
  return lineas;
}

// --- "Palabra bomba": una por beat, bloque de acento, rebote 1.25 -> 1 (6-8 frames) -------------
export const ACENTO_BOMBA = {
  dinero: V2.verde,
  estado: V2.violeta,
  peligro: V2.rojo,
  familia: V2.naranja,
};

// progreso local del rebote dado progreso del beat y el instante de disparo (0..1).
export function escalaBomba(progreso, disparo = 0.45, ventana = 0.06, fps = 30, durBeat = 6) {
  const frames = Math.max(6, Math.min(8, Math.round(ventana * durBeat * fps)));
  const inicio = disparo;
  const fin = disparo + frames / (durBeat * fps);
  const p = progresoTramo(progreso, inicio, fin, easing.easeOutBack);
  // 1.25 -> 1
  return mezclar(1.25, 1, p);
}

// Construye una placa "palabra bomba" (frase corta en bloque de acento).
export function placaBomba(texto, colorBloque, { ancho = 2.4, alto = 0.62, colorTexto = null, anchoPx = 1024, altoPx = 320 } = {}) {
  const tintaTexto = colorTexto ?? (colorBloque === V2.amarillo || colorBloque === V2.naranja || colorBloque === V2.verde ? V2.tinta : V2.blanco);
  const tex = texturaTexto(String(texto).toUpperCase(), {
    anchoPx, altoPx, fondo: colorBloque, borde: V2.tinta, color: tintaTexto, tam: 150, padding: 40, maxLineas: 1,
  });
  return planoSticker(tex, ancho, alto, {});
}

// --- CÃ¡mara 2.5D: deriva constante + dolly/rotaciÃ³n Â±4Â° por beat + parallax por capas ----------
export function aplicarCamaraV2(ctx, progreso, { objetivo = [0, 1.55, 0], zoom = 1.0, giroGrados = 0, dolly = 0.35, parallax = true } = {}) {
  const rig = ctx.camaraRig;
  const f = easing.easeInOutCubic(Math.max(0, Math.min(1, progreso)));
  const t = ctx.tGlobal || 0;
  // Base casi ortogrÃ¡fica frontal.
  const z = 9.2;
  // Dolly suave + rotaciÃ³n Â±4Â° (en radianes ~ Â±0.07).
  const giro = (giroGrados * Math.PI / 180) * (mezclar(-1, 1, f));
  const dollyZ = z - dolly * f;
  rig.posicion.set(Math.sin(giro) * dollyZ, objetivo[1] + 0.15, Math.cos(giro) * dollyZ);
  rig.objetivo.set(objetivo[0], objetivo[1], objetivo[2]);
  rig.zoom = zoom;
  // deriva constante determinista + parallax sutil por capas (motor aplica).
  rig.derivaSutil(t, parallax ? 0.6 : 0.3);
}

// Titular del HUD desde guion.json (`titularSugerido`), sin tocar su texto.
export function titularSugerido(ctx, nBeat, fallback = '') {
  const lista = ctx.objetos?.titulares || [];
  return lista[nBeat - 1] || fallback;
}

// Reinicio de escena seguro (no rompe si no hay escenaBanco).
function descartarObjeto(obj) {
  if (!obj) return;
  obj.traverse((hijo) => {
    if (hijo.geometry && typeof hijo.geometry.dispose === 'function') hijo.geometry.dispose();
    const mat = hijo.material;
    if (mat) {
      const lista = Array.isArray(mat) ? mat : [mat];
      for (const m of lista) {
        if (m.map && typeof m.map.dispose === 'function') m.map.dispose();
        if (typeof m.dispose === 'function') m.dispose();
      }
    }
  });
}

export function limpiarEscena(ctx) {
  ctx.hud.limpiarEtiquetas3D();
  const escena = ctx.escena;
  if (escena) {
    const dinamicos = escena.children.filter((c) => c.userData && c.userData.dinamicaV2);
    for (const d of dinamicos) { escena.remove(d); descartarObjeto(d); }
  }
  if (ctx.objetos.tarjeta?.grupo) ctx.objetos.tarjeta.grupo.visible = false;
  if (ctx.objetos.etiquetas?.grupo) ctx.objetos.etiquetas.grupo.visible = false;
  ctx.hud.limpiarEtiquetas3D();
  // Oculta cualquier resto de la utilerÃ­a 3D antigua si existe.
  const sb = ctx.objetos.escenaBanco;
  if (sb?.grupos) for (const g of sb.grupos) if (g) g.visible = false;
}

// --- Montaje de beat v2.1 ---------------------------------------------------
export function montarBeatV2(ctx, nBeat, opts = {}) {
  const {
    titular = '',
    colorTitulo = 'negro',
    protagonista = null,
    protAncho = ZONA.protagonistaAncho,
    protX = 0,
    protY = ZONA.protagonistaY,
    protZ = 0,
    protRotZ = 0,
    escalaBase = 1,
    entrada = 0.3,
    bombaTexto = '',
    bombaColor = V2.verde,
    bombaTextoColor = null,
    bombaX = 0,
    bombaY = 1.4,
    bombaZ = 0.25,
    bombaAncho = 2.2,
    bombaDisparo = 0.45,
    camara = {},
    extras = [],
    fondo = null,
    progreso = 0,
    tLocal = 0,
  } = opts;

  limpiarEscena(ctx);
  ctx.configurarEntorno({ fondoHex: hexNum(fondo || fondoActo(nBeat)), mostrarCesped: false });

  const escena = ctx.escena;

  if (protagonista) {
    const pIn = progresoTramo(progreso, 0, entrada, easing.easeOutBack);
    const esc = mezclar(0.82, 1, pIn) * escalaBase;
    protagonista.scale.setScalar(esc);
    protagonista.position.set(protX, protY + mezclar(0.25, 0, pIn), protZ);
    protagonista.rotation.z = protRotZ;
    const deriva = Math.sin((ctx.tGlobal || 0) * 0.9) * 0.02;
    protagonista.scale.multiplyScalar(1 + deriva);
    if (protagonista !== ctx.objetos.tarjeta?.grupo && protagonista !== ctx.objetos.etiquetas?.grupo) {
      protagonista.userData.dinamicaV2 = true;
    }
    escena.add(protagonista);
  }

  for (const e of extras) if (e) { e.userData.dinamicaV2 = true; escena.add(e); }

  if (bombaTexto) {
    const bombaObj = placaBomba(bombaTexto, bombaColor, { ancho: bombaAncho, colorTexto: bombaTextoColor });
    bombaObj.position.set(bombaX, protY + bombaY, protZ + bombaZ);
    bombaObj.scale.setScalar(mezclar(1.25, 1, progresoTramo(progreso, bombaDisparo, bombaDisparo + 0.07, easing.easeOutBack)));
    bombaObj.userData.dinamicaV2 = true;
    escena.add(bombaObj);
  }

  aplicarCamaraV2(ctx, progreso, { objetivo: [0, ZONA.protagonistaY, 0], giroGrados: 3, ...camara });

  if (titular) ctx.hud.mostrarTitularPop(String(titular).toUpperCase(), colorTitulo, tLocal, 0.12);
}

export { easing, mezclar, progresoTramo, PALETA_TXT };



