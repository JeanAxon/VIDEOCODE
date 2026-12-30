// La cocina de Carmen completa: casa, personas, fuego y utilería en una sola llamada. Cómo se usa: FICHA_ESCENAS.md.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearActuacion } from '@libreria/actuacion3d/index.js';
import { crearCasa } from '@libreria/casa3d/index.js';
import { MUROS } from '@libreria/casa3d/planta.js';
import { Obra, matriz, tono } from '@libreria/casa3d/obra.js';
import { crearCelular } from './_reuso/lavar_el_pollo/utileria/celular.js';
import { crearFuegoAceite } from './fuego_aceite.js';
import { crearJarraAgua } from './jarra_agua.js';
import { crearManopla } from './manopla.js';
import { crearMochila, crearPanConQueso, crearPlato, crearSalero, crearVaso } from './objetos_mesa.js';
import { carasDelVideo, crearRejillas, delantalQueCae, mangasSinDesgarro, nacimientoSuave } from './ajustes.js';
import { SARTEN, crearPerilla, crearSartenCarmen, crearTapa } from './sarten_carmen.js';

globalThis.MITAD ??= 0; // actuacion3d lo usa sin declararlo (libreria/actuacion3d/index.js:176): quitar esta línea cuando se corrija allí

export const CARMEN = { nombre: 'carmen', base: 'mayor', piel: '#c98f68', pelo: '#b9b4ad', peinado: 'mono', forma: 'redonda', ropa: 'vestido', colores: { ropa: '#7d4f86' }, mandil: '#e8dcc0', lentes: true, aretes: true, canas: 1 };
export const NIETO = { nombre: 'beto', base: 'nino', estatura: 1.26, piel: '#c98f68', pelo: '#2b1a12', peinado: 'nino', forma: 'peque', ropa: 'sudadera', colores: { ropa: '#e0a02f', pantalon: '#3f5673', zapatos: '#f2efe6' } };

/** Planta en coordenadas de la casa (m): x al este, z al sur, suelo en 0. Con `C.W(x, y, z)` o `C.W(PLANTA.sarten)` pasan al mundo. */
export const PLANTA = {
  sarten: [-4.67, 0.934, -4.33], mango: 1.72, perilla: [-4.510, 0.79, -3.99], tapa: [-4.72, 0.905, -3.42], gancho: [-4.455, 0.80, -3.08], tapaCerrada: [-4.67, 0.9911, -4.33],
  jarraFregadero: [-2.74, 0.905, -5.50], jarraLlave: [-3.2, 0.8725, -5.605], jarraMesa: [-2.86, 0.742, -2.28], salero: [-2.98, 0.742, -1.96], telefono: [-1.86, 0.743, -1.86], plato: [-2.36, 0.742, -2.40], vasos: [[-2.72, 0.742, -2.42], [-1.98, 0.742, -2.42]],
  carmenEstufa: { en: [-4.10, -4.22], giro: -Math.PI / 2 }, carmenPerilla: { en: [-4.10, -3.72], giro: -1.72, inclina: 0.34, baja: 0.10 }, carmenTapa: { en: [-4.14, -3.80], giro: -2.15, inclina: 0.16, baja: 0 }, carmenMesa: { en: [-3.36, -2.36], giro: 1.35 }, carmenFregadero: { en: [-3.02, -5.03], giro: Math.PI },
  nieto: 'silla2', carmenSilla: 'silla4', puerta: { en: [0, -1.0], adentro: [-0.55, -1.0], afuera: [0.62, -1.0] },
  salida: { de: [-1.98, -0.92], por: [[-0.95, -0.98]], a: [0.62, -1.0] }, porAgua: { de: [-0.75, -1.05], por: [[-0.85, -3.2], [-1.9, -4.3]], a: [-3.02, -4.98] },
};
/** Hora de la historia: tarde (2 a 11), azul (12 y principio del 13), noche (13 y 14). */
const HORAS = {
  tarde: { luz: { modo: 'atardecer', fuerza: 0.62 }, casa: 'atardecer', lampara: 0.62, cielo: ['#6b7fae', '#e2a37c', '#ffcf8a'], relleno: 1 }, azul: { luz: { modo: 'noche', fuerza: 0.62 }, casa: 'noche', lampara: 0.72, cielo: ['#1b2c52', '#3e5f93', '#8a93ad'], relleno: 1.05 }, noche: { luz: { modo: 'noche', fuerza: 0.5 }, casa: 'noche', lampara: 0.66, cielo: ['#060b18', '#0f1a33', '#1c2a47'], relleno: 1.05 },
};
const cielo = (c) => { const l = document.createElement('canvas'); l.width = 8; l.height = 512; const g = l.getContext('2d'), d = g.createLinearGradient(0, 0, 0, 512); c.forEach((x, i) => d.addColorStop(i / (c.length - 1), x)); g.fillStyle = d; g.fillRect(0, 0, 8, 512); const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; return t; };

/** Base del motor con el acabado de este video. */
export const crearBase = (contenedor, o = {}) => crearEscenaBase({ contenedor, colorFondo: 0x2a1c18, tipoCamara: 'perspectiva', fov: 44, grosorContorno: 0, desenfoqueOptico: { modoCine: true, activo: false, bloomIntensidad: 0.28, vinetaIntensidad: 0.55 }, ...o });

/** Todo lo común del video. extras: funciones (A, C) => piezas que se crean antes del primer plano (casa_tuya.js, nube…). */
export function crearCocina(base, { extras = [] } = {}) {
  const { escena, camara, renderizador } = base; renderizador.toneMapping = THREE.ACESFilmicToneMapping; renderizador.toneMappingExposure = base.exposicion ?? 0.85; renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
  escena.environment = new THREE.PMREMGenerator(renderizador).fromScene(new RoomEnvironment(), 0.03).texture;
  const A = crearActuacion({ escena, camara, renderizador, luces: true, ancho: 720, alto: 1280 });
  const centro = MUROS.find((m) => m.id === 'centro'), antes = centro.huecos; centro.huecos = [{ tipo: 'puerta', id: 'cocina', en: -1.0, ancho: 0.92, y0: 0, y1: 2.08, bisagra: 1, hacia: 1 }, ...antes]; // la puerta al pasillo no viene en la casa: se abre solo en esta
  const casa = crearCasa({ tema: 'calida', estudio: true, colores: { cocina: '#e9c792', pasillo: '#f0d9ae', laca: '#e6e0cc', acento: '#c2603c' } }); centro.huecos = antes; despejarEstufa(casa); acerarEstufa(casa); aclararTostador(casa); A.pieza(casa);
  const G = casa.grupo, M = casa.materiales, pon = (o, [x, y, z], giro = 0) => { o.position.set(x, y, z); o.rotation.y = giro; G.add(o); return o; };
  const altura = apoyos(casa); for (const k of ['tapa', 'jarraFregadero', 'jarraMesa', 'salero', 'telefono', 'plato', 'vasos']) for (const p of k === 'vasos' ? PLANTA[k] : [PLANTA[k]]) p[1] = altura(p[0], p[2]);
  const frutero = []; casa.muebles.mesa.traverse((o) => { if (o.isMesh && soloFrutero(o, casa.muebles.mesa)) frutero.push(o); }); if (!frutero.length) throw new Error('cocina: no se halló el frutero de la mesa');
  const cieloRaso = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 5.85).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f3ead8', roughness: 0.95, emissive: '#ffdcae', emissiveIntensity: 0.42 })); cieloRaso.position.set(-2.62, 2.592, -2.98); G.add(cieloRaso); // el techo de la casa refleja verde
  const decorado = vestirPared(M), ventana = vestirVentana(M); G.add(decorado, ventana);
  const sarten = crearSartenCarmen(M.llama); pon(sarten.grupo, PLANTA.sarten, PLANTA.mango); const perilla = crearPerilla(); pon(perilla.grupo, PLANTA.perilla);
  const gancho = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.022, 0.012, 0], [0.012, 0.010, 0], [0.020, -0.008, 0], [0.026, 0.006, 0]].map((p) => new THREE.Vector3(...p))), 24, 0.0032, 10), M.cromo.clone()); gancho.material.vertexColors = false; gancho.material.color.set('#cfd3d5'); pon(gancho, [PLANTA.gancho[0], PLANTA.gancho[1], PLANTA.gancho[2]]);
  const luzPasillo = new THREE.PointLight('#ffd9a0', 0, 5, 1.4), luzPared = new THREE.PointLight('#ffe2bd', 0, 6, 1.3); luzPasillo.position.set(0.72, 2.0, -0.9); luzPared.position.set(-1.55, 2.05, -2.9); G.add(luzPasillo, luzPared); const luzCara = new THREE.PointLight('#ffa060', 0, 2.6, 1.3); escena.add(luzCara); // el naranja del fuego cuando llega de rebote a una cara
  carasDelVideo(A); const carmen = A.persona(CARMEN), nieto = A.persona(NIETO); mangasSinDesgarro(carmen); delantalQueCae(carmen); nacimientoSuave(carmen); G.add(crearRejillas());
  const fuego = crearFuegoAceite({ radio: SARTEN.radioAceite, borde: SARTEN.borde - SARTEN.aceite, radioBorde: SARTEN.radioBorde }), tapa = crearTapa(), manopla = crearManopla(), jarra = crearJarraAgua(), salero = { grupo: crearSalero() }, telefono = crearCelular({ color: '#2f8f83', pantalla: 'apagada', brillo: 0.7 }), pan = crearPanConQueso(), mochila = crearMochila(), vasos = [crearVaso(), crearVaso()], platoNieto = { grupo: crearPlato(0.09) };
  telefono.grupo.scale.setScalar(0.5); const suelto = [fuego, tapa, manopla, jarra, salero, telefono, pan, mochila, ...vasos, platoNieto]; for (const p of suelto) A.pieza(p.grupo); A.pieza(jarra.suelto);
  const W = (x, y, z) => G.localToWorld(new THREE.Vector3(...(Array.isArray(x) ? x : [x, y, z]))).toArray(), piso = (p) => { const q = W(p[0], 0, p[1]); return [q[0], q[2]]; }, cielos = Object.fromEntries(Object.entries(HORAS).map(([k, h]) => [k, cielo(h.cielo)]));
  const mostrar = (o, si) => { o.grupo.visible = si; if (o === jarra) jarra.suelto.visible = si; };
  const C = { A, casa, carmen, nieto, sarten, perilla, fuego, tapa, manopla, jarra, salero, telefono, pan, mochila, vasos, platoNieto, decorado, W, piso, P: PLANTA, camara,
    /** Sitio de la planta en el mundo: { en: [x, z], giro }. */
    lugar: (n) => ({ ...PLANTA[n], en: piso(PLANTA[n].en) }),
    /** Coloca la casa bajo las luces. Llámala ANTES de `W`, `piso` o `lugar` si sus puntos van dentro de `preparar` (jarra, salero…), con el mismo centro. */
    situar(c = 'estufa') { casa.centrar({ estufa: 'estufa', mesa: 'silla3', puerta: 'cocina', fregadero: 'fregadero' }[c]); return C; },
    /** Punto del aceite en el mundo. */
    aceite: () => { const p = W(PLANTA.sarten); p[1] += SARTEN.aceite; return p; },
    /**
     * Primera llamada de cada plano. Todo lo que no se nombra queda en su sitio de la planta. centro: 'estufa' | 'mesa' | 'puerta' | 'fregadero' (dónde alumbran las luces: el mismo en todo el plano).
     * fuego: opciones de `fuego.poner` sin `en` ni `t` · sarten: { hervor, quema, papas } · estufa: 0..1 · puerta: 0..1 · tapa: { desliza: 0..1 (1 cerrada), rendija: 0..1 } | { en, giro, ladea } | null (en la encimera)
     * jarra: { en, giro, inclina, ola, cae, nivel } | 'mesa' | null (fregadero) | false · salero, telefono, pan, vasos, mochila: { en, giro } | true (en la mesa) | false. personas: ['carmen', 'nieto'].
     * frutero: false lo quita de la mesa en ese plano (primeros planos del nieto, donde salía cortado).
     * naranja: { en: [x, y, z] del mundo, fuerza } luz de rebote del fuego sobre una cara (0.5 se nota, 1.2 manda); `tono`: otro color, para luz normal sin fuego.
     */
    preparar({ hora = 'tarde', centro: c = 'estufa', t = 0, fuego: f = null, sarten: s = {}, estufa = 0, puerta = 1, tapa: q = null, jarra: j = null, salero: sa = true, telefono: te = true, pan: pa = false, vasos: va = false, mochila: mo = false, plato: pl = false, frutero: fr = true, llave = 0, sillas = {}, personas = ['carmen', 'nieto'], ver = [], brillo = 1, naranja = null } = {}) {
      const H = HORAS[hora], gente = personas.map((n) => ({ carmen, nieto })[n]); A.mundo({ luz: H.luz, fondo: cielos[hora], ver: [casa, ...gente, ...suelto, { grupo: jarra.suelto }, ...ver] });
      casa.centrar({ estufa: 'estufa', mesa: 'silla3', puerta: 'cocina', fregadero: 'fregadero' }[c]).poner({ hora: H.casa, t, puerta_cocina: puerta, llaveCocina: llave, lamparas: { cocina: H.lampara, pasillo: 0.9, sala: 0.5 }, ...sillas });
      luzPasillo.intensity = 2.0 * puerta; luzPared.intensity = 1.25 * H.relleno; luzCara.intensity = naranja?.fuerza ?? 0; if (naranja) { luzCara.position.set(...naranja.en); luzCara.color.set(naranja.tono || '#ffa060'); } for (const m of [carmen, nieto]) for (const b of m.brazos) if (b.mano.interior) b.mano.interior.visible = true;
      for (const m of frutero) m.visible = fr;
      perilla.poner(estufa); sarten.poner(t, { hervor: 0.5 + 0.5 * estufa, ...s, corona: estufa }); const en = C.aceite();
      const cerrada = W(PLANTA.tapaCerrada), rend = q?.rendija ?? 0; if (q?.en) tapa.poner(q); else if (q?.desliza !== undefined) { const k = q.desliza; tapa.poner({ en: [cerrada[0] + 0.018 * (1 - k), cerrada[1] + 0.003 * rend + 0.004 * Math.sin(Math.PI * k), cerrada[2] + 0.36 * (1 - k) + 0.026 * rend], giro: 0.4, ladea: [0, 0] }); tapa.grupo.rotation.set(0.012 * rend, 0, 0.020 * rend); tapa.grupo.updateMatrixWorld(true); } else tapa.poner({ en: [W(PLANTA.tapa)[0], W(PLANTA.tapa)[1] + 0.009, W(PLANTA.tapa)[2]], giro: 0.4 });
      const sobre = q?.desliza !== undefined ? tapa.sobre(en) : null; C.llama = fuego.poner({ intensidad: 0, ...f, en, t: t + 3, brillo: brillo * (f?.brillo ?? 1), ...(sobre && { tapa: sobre }), rendija: f?.rendija ?? (sobre ? rend * (f?.intensidad ?? 0) : 0) });
      if (!q?.puesta) manopla.colgar(W(PLANTA.gancho[0] + 0.020, PLANTA.gancho[1] - 0.004, PLANTA.gancho[2]), Math.PI / 2);
      if (j !== false) jarra.poner(j === 'mesa' ? { en: W(PLANTA.jarraMesa), giro: 2.4 } : j || { en: W(PLANTA.jarraFregadero), giro: 0.6, nivel: 0 }); mostrar(jarra, j !== false);
      const deja = (o, v, sitio, giro = 0, rx = 0) => { mostrar(o, v !== false); if (v === false) return; const p = v?.en || W(sitio); o.grupo.position.set(...p); o.grupo.rotation.set(v?.ladea?.[0] ?? rx, v?.giro ?? giro, v?.ladea?.[1] ?? 0, 'YXZ'); o.grupo.updateMatrixWorld(true); };
      deja(salero, sa, PLANTA.salero, 0.3); deja(telefono, te, [PLANTA.telefono[0], PLANTA.telefono[1] + 0.0065, PLANTA.telefono[2]], 0.25, -Math.PI / 2); deja(pan, pa, PLANTA.plato, 0.35); pan.poner({ parte: pa?.parte ?? 0 }); deja(mochila, mo, [-1.62, 0.16, -0.84], 0.4); deja(platoNieto, pl, [-1.98, 0.742, -1.78]); vasos.forEach((v, i) => { deja(v, va, PLANTA.vasos[i]); v.llenar(va?.agua?.[i] ?? 0); });
      return C.llama;
    },
    /** Después de posar a la persona: manopla en la mano. */
    enguantar: (p = carmen, lado = 'D') => manopla.vestir(p, lado),
    /** Mochila puesta, después de posar al nieto. */
    cargarMochila(p = nieto) { const e = p.grupo.scale.y; p.torso.updateWorldMatrix(true, false); const m = p.torso.matrixWorld, o = mochila.grupo, q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(); m.decompose(v, q, s); mostrar(mochila, true); o.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI)); if (!mochila.lista) { const D = 2 * (p.rTorso ? p.rTorso(p.ficha.cuello * 0.62) * (p.ficha.hondo || 0.8) : 0.2) * e * 0.70 + 0.030; mochila.ajustar([[0.064, 0.105, 0.095], [0.066, 0.149, 0.060], [0.069, 0.166, 0.015], [0.078, 0.184, -0.035], [0.082, 0.170, -D * 0.70], [0.088, 0.09, -D - 0.012], [0.098, -0.03, -D - 0.010], [0.122, -0.10, -D * 0.45], [0.108, -0.118, 0.012], [0.080, -0.112, 0.055]], 0.0095); mochila.lista = true; }
      const c = p.ficha.cuello, R = p.rTorso ? p.rTorso(c * 0.5) * (p.ficha.hondo || 0.8) : 0.2; o.position.set(0, c * 0.50, -R - 0.02).applyMatrix4(m); o.updateMatrixWorld(true); return e; },
    /** Cámara en coordenadas de la casa y, al final del plano, aparta lo que estorba. `mira`: a quién o qué se ve ([x, y, z] de la casa, persona u objeto). */
    camaraEn(de, a, fov = 46, mira = a) { camara.position.set(...W(de)); camara.up.set(0, 1, 0); camara.fov = fov; camara.lookAt(...W(a)); camara.updateProjectionMatrix(); camara.updateMatrixWorld(true); C.despejar(mira); },
    /** Cámara detrás de la estufa (x < -5): quita azulejos, campana y alacena con un corte inclinado. Se llama antes de camaraEn; cada fotograma empieza sin corte. */
    corte(si = true) { if (!si) { renderizador.clippingPlanes = []; return; } const n = new THREE.Vector3(0.773, -0.634, 0); renderizador.clippingPlanes = [new THREE.Plane().setFromNormalAndCoplanarPoint(n, new THREE.Vector3(...W(-4.92, 1.05, 0)))]; },
    despejar(mira, tomas = null) { casa.ver(tomas ? tomas.map((p) => W(p)) : camara, Array.isArray(mira) ? W(mira) : mira, { fijos: ['encimeraLado', 'encimera', 'mesa'] }); const f = casa.apartado(); decorado.visible = !f.includes('centro'); ventana.visible = !f.includes('atras'); cieloRaso.visible = !f.includes('techo'); },
  };
  C.extras = extras.map((x) => x(A, C)); return C;
}

/** Altura real de lo que hay debajo de cada sitio: nada flota ni se hunde. */
function apoyos(casa) { casa.grupo.updateMatrixWorld(true); const r = new THREE.Raycaster(), o = casa.grupo.position; return (x, z) => { r.set(new THREE.Vector3(o.x + x, 1.25, o.z + z), new THREE.Vector3(0, -1, 0)); const h = r.intersectObjects([casa.muebles.mesa, casa.muebles.encimera, casa.muebles.encimeraLado], true)[0]; return h ? +(h.point.y - o.y + 0.0006).toFixed(4) : 0.9; }; }

/** El acero cepillado de la casa salía con vetas oscuras que parecían madera: aquí va liso y claro. */
function acerarEstufa(casa) {
  casa.grupo.traverse((o) => { for (const m of [o.material].flat()) if (o.isMesh && m?.isMeshStandardMaterial && Math.abs(m.metalness - 0.92) < 0.001) { m.map = m.roughnessMap = m.metalnessMap = m.normalMap = m.bumpMap = null; m.roughness = 0.34; m.metalness = 0.82; m.needsUpdate = true; } });
}

/** Malla de la mesa con todo por encima del tablero: el frutero (`preparar({ frutero: false })` lo quita en ese plano). */
function soloFrutero(o, mesa) { mesa.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(o, true); return b.min.y - mesa.getWorldPosition(new THREE.Vector3()).y > 0.70; }

/** La estufa trae olla y tetera: se hunden dentro del mueble y queda libre para el sartén. */
function despejarEstufa(casa) {
  casa.grupo.updateMatrixWorld(true); const v = new THREE.Vector3(), inv = casa.grupo.matrixWorld.clone().invert(), dentro = [[-4.67, -4.05, 0.14, 0.178], [-4.93, -4.33, 0.12, 0.13]];
  casa.grupo.traverse((o) => { if (!o.isMesh || !o.geometry?.attributes.position || o.isInstancedMesh) return; const a = o.geometry.attributes.position, m = inv.clone().multiply(o.matrixWorld), n = m.clone().invert(); let tocado = false;
    for (let i = 0; i < a.count; i += 1) { v.fromBufferAttribute(a, i).applyMatrix4(m); if (v.y < 0.9345 || v.y > 1.22) continue; const c = dentro.find(([x, z, dx, dz]) => Math.abs(v.x - x) < dx && Math.abs(v.z - z) < dz); if (c) { v.set(c[0], 0.6, c[1]).applyMatrix4(n); a.setXYZ(i, v.x, v.y, v.z); tocado = true; } } if (tocado) a.needsUpdate = true; });
}

/** El tostador de la casa es del color de la llama: aquí va en verde agua claro para que nada compita con el fuego. */
function aclararTostador(casa) {
  casa.grupo.updateMatrixWorld(true); const v = new THREE.Vector3(), inv = casa.grupo.matrixWorld.clone().invert(), c = new THREE.Color('#b9d3c6');
  casa.grupo.traverse((o) => { const a = o.geometry?.attributes.position, k = o.geometry?.attributes.color; if (!o.isMesh || !a || !k) return; const m = inv.clone().multiply(o.matrixWorld); let tocado = false;
    for (let i = 0; i < a.count; i += 1) { v.fromBufferAttribute(a, i).applyMatrix4(m); if (v.y < 0.90 || v.y > 1.12 || Math.abs(v.x + 4.78) > 0.24 || Math.abs(v.z + 5.75) > 0.22) continue; if (k.getX(i) > 1.8 * k.getZ(i)) { k.setXYZ(i, c.r, c.g, c.b); tocado = true; } } if (tocado) k.needsUpdate = true; });
}

/** Retrato: la abuela y su nieto, pintados. */
function retrato(n) {
  const l = document.createElement('canvas'); l.width = 360; l.height = 460; const g = l.getContext('2d'), o = (c, x, y, a, b = a, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); }; const f = g.createLinearGradient(0, 0, 0, 460); f.addColorStop(0, n ? '#bcd6dc' : '#f0d9a8'); f.addColorStop(1, n ? '#86a86a' : '#cf9b62'); g.fillStyle = f; g.fillRect(0, 0, 360, 460);
  const cara = (x, y, r, pelo, ropa, mono) => { o(ropa, x, y + r * 2.3, r * 1.5, r * 1.35); if (mono) o(pelo, x, y - r * 1.18, r * 0.42); o(pelo, x, y - r * 0.12, r * 1.08, r * 1.12); o('#cf9870', x, y + r * 0.14, r * 0.9, r * 0.92); for (const s of [-1, 1]) { o('#3a241a', x + s * r * 0.34, y + r * 0.08, r * 0.085, r * 0.11); o('#dd8a6a', x + s * r * 0.52, y + r * 0.40, r * 0.17, r * 0.12); if (mono) { g.strokeStyle = '#4a2c22'; g.lineWidth = r * 0.06; g.beginPath(); g.arc(x + s * r * 0.34, y + r * 0.08, r * 0.27, 0, 7); g.stroke(); } } g.strokeStyle = '#8a3b2c'; g.lineWidth = r * 0.09; g.lineCap = 'round'; g.beginPath(); g.arc(x, y + r * 0.34, r * 0.32, 0.35, 2.79); g.stroke(); };
  if (n) cara(180, 200, 92, '#2b1a12', '#d2553c', false); else { cara(140, 180, 72, '#b9b4ad', '#7d4f86', true); cara(248, 290, 56, '#2b1a12', '#e0a02f', false); } const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Pared este (la del comedor): zócalo de madera, aparador, repisa con frascos y fotos de familia. */
function vestirPared(M) {
  const O = new Obra(M), g = new THREE.Group(), X = -0.06, z0 = -5.12, z1 = -1.56, lam = '#7f9a84', filo = '#93ab96', L = z1 - z0; g.name = 'pared_comedor';
  O.caja('laca', [0.012, 0.92, L], [X - 0.006, 0.085, (z0 + z1) / 2], lam, { r: 0 }).caja('laca', [0.040, 0.035, L], [X - 0.020, 1.0, (z0 + z1) / 2], filo, { r: 0.006 }).caja('laca', [0.022, 0.10, L], [X - 0.014, 0, (z0 + z1) / 2], filo, { r: 0.004 }); for (let z = z0 + 0.06; z < z1; z += 0.12) O.caja('laca', [0.006, 0.90, 0.008], [X - 0.0145, 0.10, z], tono(lam, 0.82), { r: 0.002 });
  O.en(X - 0.225, 0, -3.35, -Math.PI / 2, () => { // aparador
    const w = 1.35, d = 0.38, c = '#a9713f', k = '#8a5a30'; O.caja('madera', [w, 0.70, d - 0.03], [0, 0.12, -0.01], c).caja('madera', [w + 0.06, 0.03, d + 0.02], [0, 0.82, 0], k, { r: 0.008 }); for (const s of [-1, 1]) for (const q of [-1, 1]) O.cilindro('madera', 0.016, 0.024, 0.12, [s * (w / 2 - 0.06), 0, q * (d / 2 - 0.06)], k);
    for (const i of [-1, 0, 1]) { O.caja('madera', [w / 3 - 0.03, 0.17, 0.016], [i * w / 3, 0.625, d / 2 - 0.018], '#b98150', { r: 0.004 }).caja('madera', [w / 3 - 0.03, 0.45, 0.016], [i * w / 3, 0.15, d / 2 - 0.018], '#b98150', { r: 0.004 }).caja('madera', [w / 3 - 0.13, 0.34, 0.008], [i * w / 3, 0.205, d / 2 - 0.008], k, { r: 0.003 }).bola('cromo', 0.012, [i * w / 3, 0.71, d / 2 + 0.002], '#c9a45a').bola('cromo', 0.012, [i * w / 3 + 0.14, 0.40, d / 2 + 0.002], '#c9a45a'); }
    O.torno('loza', [[0, 0], [0.05, 0], [0.085, 0.05], [0.09, 0.12], [0.06, 0.20], [0.045, 0.215], [0.055, 0.235], [0.048, 0.235], [0.038, 0.215], [0, 0.20]], [-0.46, 0.85, 0], '#4f7f7a'); for (let i = 0; i < 9; i += 1) { const a = i * 2.4, r = 0.03 + 0.05 * ((i * 0.37) % 1), y = 1.21 + 0.09 * ((i * 0.61) % 1); O.tubo('mate', [[-0.46, 1.03, 0], [-0.46 + Math.cos(a) * r * 0.5, 1.13, Math.sin(a) * r * 0.5], [-0.46 + Math.cos(a) * r, y, Math.sin(a) * r]], 0.0025, '#5f7d43', { lados: 6, seg: 10 }); for (let p = 0; p < 6; p += 1) O.geo('mate', new THREE.SphereGeometry(0.02, 12, 8).scale(1, 0.32, 0.55).translate(0.02, 0, 0), matriz(-0.46 + Math.cos(a) * r, y, Math.sin(a) * r, 0.5 * Math.sin(p), p * 1.047, 0.35), ['#e0623f', '#f0b23f', '#f3e6d2'][i % 3]); O.bola('mate', 0.009, [-0.46 + Math.cos(a) * r, y + 0.004, Math.sin(a) * r], '#7a4a1e'); }
    O.caja('madera', [0.30, 0.18, 0.13], [0.08, 0.85, -0.02], '#7a4527', { r: 0.03 }).caja('tela', [0.13, 0.12, 0.006], [0.01, 0.88, 0.045], '#d9c08c', { r: 0.002 }).cilindro('cromo', 0.018, 0.016, 0.012, [0.165, 0.965, 0.046], '#c9a45a', { rx: Math.PI / 2 }).cilindro('cromo', 0.012, 0.011, 0.012, [0.165, 0.91, 0.046], '#c9a45a', { rx: Math.PI / 2 }); // radio
    for (let i = 0; i < 4; i += 1) O.torno('loza', [[0, 0], [0.05, 0], [0.115, 0.016], [0.114, 0.020], [0, 0.006]], [0.46, 0.85 + i * 0.012, 0], i % 2 ? '#d9e4e2' : '#f4efe2');
  });
  const e = 1.53; O.caja('madera', [0.20, 0.028, 1.45], [X - 0.10, e, -3.35], '#a9713f', { r: 0.006 }); for (const z of [-3.9, -2.8]) O.caja('madera', [0.15, 0.13, 0.022], [X - 0.075, e - 0.13, z], '#8a5a30', { r: 0.006 });
  const llenos = ['#c98a3c', '#7d2f22', '#e9dcc0', '#6f7c3a', '#d9a441', '#5b3a24']; llenos.forEach((k, i) => { const z = -3.98 + i * 0.135, h = 0.12 + 0.03 * ((i * 7) % 3) / 2; O.cilindro('mate', 0.040, 0.040, h * 0.74, [X - 0.10, e + 0.031, z], k, { lados: 32 }).cilindro('vidrio', 0.045, 0.045, h, [X - 0.10, e + 0.028, z], '#ffffff', { lados: 32 }).cilindro(i % 2 ? 'madera' : 'cromo', 0.047, 0.046, 0.022, [X - 0.10, e + 0.028 + h, z], i % 2 ? '#a9773f' : '#d5d8da', { lados: 32 }); });
  O.torno('loza', [[0, 0], [0.04, 0], [0.062, 0.05], [0.055, 0.10], [0.035, 0.12], [0, 0.12]], [X - 0.10, e + 0.028, -2.78], '#c2603c'); const cuadros = [[-2.12, 1.52, 0.30, 0.38, 0], [-1.79, 1.70, 0.20, 0.26, 1]]; for (const [z, y, w, h] of cuadros) O.caja('madera', [0.024, h, w], [X - 0.012, y - h / 2, z], '#7a4527', { r: 0.005 }).caja('mate', [0.004, h - 0.045, w - 0.045], [X - 0.0255, y - h / 2 + 0.0225, z], '#fbf6ea', { r: 0 });
  g.add(O.cerrar('pared_comedor')); for (const [z, y, w, h, n] of cuadros) { const f = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.085, h - 0.085).rotateY(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: retrato(n), roughness: 0.55 })); f.position.set(X - 0.0285, y, z); g.add(f); } return g;
}
/** Cortinilla y macetas de la ventana del fregadero. */
function vestirVentana(M) {
  const g = new THREE.Group(), O = new Obra(M), z = -5.86; g.name = 'cortinilla'; O.tubo('hierro', [[-3.95, 2.24, z], [-2.45, 2.24, z]], 0.009, '#3a332c', { curva: false }); g.add(O.cerrar('barra')); const tela = new THREE.MeshPhysicalMaterial({ color: '#f3e3c3', roughness: 0.95, side: THREE.DoubleSide, sheen: 0.3, emissive: '#e9a765', emissiveIntensity: 0.07 }), orla = new THREE.MeshPhysicalMaterial({ color: '#c2603c', roughness: 0.95, side: THREE.DoubleSide });
  const paño = (w, h, x, m, y, sale = 0) => { const p = new THREE.PlaneGeometry(w, h, 160, 6), a = p.attributes.position; for (let i = 0; i < a.count; i += 1) { const u = a.getX(i), v = 0.5 - a.getY(i) / h; a.setZ(i, sale + (0.010 + 0.014 * v) * Math.sin((u + x) * 62 + 0.8 * Math.sin((u + x) * 9))); a.setY(i, a.getY(i) + 0.012 * Math.sin((u + x) * 12) * v); } p.computeVertexNormals(); const o = new THREE.Mesh(p, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); };
  paño(1.44, 0.30, -3.2, tela, 2.09); paño(1.44, 0.032, -3.2, orla, 1.926, 0.004); return g;
}
