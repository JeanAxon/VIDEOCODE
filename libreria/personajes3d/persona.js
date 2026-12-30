// LA BASE ÚNICA DE PERSONAJES 3D. Un solo cuerpo con huesos; todo lo demás se cambia por ficha: medidas, piel, cara, peinado, ropa, colores y accesorios.
//   crearPersona('hija')                                             uno del elenco (fichas.js)
//   crearPersona({ base: 'mujer', piel: '#a8704a', ropa: 'traje', … })   uno nuevo, sin dibujar nada
// Orden: huesos → ropa por capas → cabeza de cine (libreria/piezas3d/cabeza_cine.js). Frente = +Z, izquierda del personaje = +X.
import * as THREE from 'three';
import { crearMano } from './mano.js';
import { faldaQueCae, faldonDe } from './falda_viva.js';
import { tela, arrugar, arrugasTorso, puñoCamisa, puñoTejido, cuelloTejido, bajo, cuelloCamisa, tapeta, boton, pliegueManga, caidaPantalon, crearZapato } from './ropa.js';
import { V3, aV3, mez, lim, suave, gauss, mate, tejido, malla, crearTubo, tubo, lienzo } from './malla.js';
import { paño, medirTelas, orillar } from './tejidos.js';
import { plegar, alisar, uvFalda, pintarPliegues, mapaTorso, mapaManga, mapaMangaCorta, mapaPierna, mapaPiernaCorta, mapaFalda } from './pliegues.js';
import { telaFlores, ponerMandil, ponerBata, ponerOverol, ponerSaco, ponerCapucha } from './prendas.js';
import { unirHombros } from './hombros.js';
import { crearMolde } from './molde.js';
import { cuerpoAlAire, pielDeBano, vestirBano } from './bano.js';
import { FICHAS, resolverFicha } from './fichas.js';
import { ponerCabezaCine } from '../piezas3d/cabeza_cine.js';
import { cederPelo } from './pelo_vivo.js';
import { crearEspalda } from './espalda.js';

/** Altura en unidades propias, de los pies a la coronilla. */
export const alturaNatural = (quien) => { const F = resolverFicha(quien); return F.pierna[0] + F.pierna[1] + F.tobillo + F.cabezaY + F.R * F.cara.alto * (F.esc || 1); };

/**
 * ropa: camisa sueter sudadera vestido vestido_noche casa bata medico laboratorio traje overol bano bano_dos_piezas. colores: { ropa, pantalon, zapatos, camisa, corbata }.
 * pliegues: dobleces pintados en toda la ropa (pliegues.js); 1 lo normal, 0 ninguno.
 * rasgos: lo que se le cambia a la cabeza (forma, peinado, barba, bigote, lentes, gorro, cubrebocas…). cabeza: 'cine' o 'comic'. cambios: ajustes a la ficha.
 */
export function crearPersona(quien, { ropa = null, cabeza: estilo = 'cine', rasgos = {}, cambios = null, colores = {}, pliegues = 1 } = {}) {
  const F = resolverFicha(quien, cambios); ropa = ropa || F.ropa || 'camisa'; const tipo = F.nombre; const { R } = F; const nino = !!F.infantil; const c = { ...F.colores, ...colores };
  if (/^(baño|traje_de_bano|traje_de_baño)$/.test(ropa)) ropa = 'bano'; const lycra = /^bano/.test(ropa) && nino; /* los niños, siempre con camiseta de agua y bermuda */ const bano = !lycra && /^bano/.test(ropa) && (ropa === 'bano_dos_piezas' && F.sexo === 'mujer' ? 'dos' : F.sexo === 'mujer' ? 'entero' : 'bermuda'); if (lycra) ropa = 'casa'; if (bano) { ropa = 'bano'; cuerpoAlAire(F); }
  const noche = ropa === 'vestido_noche' && !nino; if (ropa === 'vestido_noche') ropa = 'vestido'; /* seda hasta el tobillo, manga larga, faja y ribetes de `adorno` */ const oro = noche && mate(c.adorno || '#d8a93f', { roughness: 0.28, metalness: 0.65 });
  const lab = ropa === 'laboratorio'; const sudadera = ropa === 'sudadera'; const saco = ropa === 'traje' && { color: c.ropa || '#34405e', camisa: c.camisa || '#f7f6f2', corbata: c.corbata || '#a8323a' }; if (ropa === 'overol') F.overol = c.pantalon || '#3d5a80'; if (saco) c.ropa = saco.color; if (lab) c.ropa = c.ropa || '#f3f5f4';
  if (lab || ropa === 'traje' || ropa === 'overol') ropa = 'camisa'; if (sudadera) ropa = 'sueter';
  const arriba = c.ropa || (ropa === 'sueter' ? '#a83f5c' : noche ? '#0f5a4a' : ropa === 'vestido' ? '#b3173f' : '#ece2d2'); const abajo = c.pantalon || (saco ? saco.color : F.overol || null); const calzado = c.zapatos || null;
  const anchoFalda = Math.max(1, Math.max(...F.torso.filter(([, y]) => y > -0.02 && y < 0.14).map(([x]) => x)) / 0.256); /* la falda empieza por fuera de la cadera */
  const raiz = new THREE.Group(); const torso = new THREE.Group(); const cabeza = new THREE.Group(); raiz.add(torso); const pecho = new THREE.Group(); torso.add(pecho); pecho.add(cabeza); /* con la espalda recta, el pecho coincide con el torso (espalda.js) */ cabeza.rotation.order = 'YXZ'; const esc = F.esc || 1; cabeza.scale.setScalar(esc);
  const brillo = { roughness: 0.55, sheenColor: new THREE.Color('#ff7a55'), sheen: 0.22 }; const piel = mate(F.piel, brillo); const pielMano = mate(F.piel, { ...brillo, vertexColors: true });
  /* ---------------------------------------------------------------- cuerpo */
  let mTorso; let mManga; let mPierna = piel; let mMuslo; let mPie; let largoManga = 0; let puños = null; let mPelvis = null; let faldaTela = null; let bajoDe = null; let tapetaDe = null;
  if (ropa === 'bata') {
    const tx = lienzo(256, 256, (g) => { g.fillStyle = '#9fd3da'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#2f8496'; for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) { g.beginPath(); g.arc(32 + i * 64 + (j % 2) * 32 - (j % 2 && i === 3 ? 256 : 0), 32 + j * 64, 7, 0, 7); g.fill(); } }); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(5, 3);
    mTorso = paño('#ffffff', { map: tx }); mManga = paño('#9fd3da'); mMuslo = paño('#9fd3da'); mPie = calzado || '#e8542f';
  } else if (bano) { mTorso = pielDeBano(piel, F, bano, c); mManga = piel; mMuslo = piel; mPie = calzado || '#7a5a44';
  } else if (lycra) { const rosa = F.sexo === 'mujer'; mTorso = tela(c.ropa || (rosa ? '#e2688a' : '#2a9fb0')); mManga = tela(c.pantalon || (rosa ? '#6a4fa0' : '#27406e')); mMuslo = tela(c.pantalon || (rosa ? '#6a4fa0' : '#27406e')); mPie = calzado || '#e8542f'; mPelvis = mMuslo;
  } else if (ropa === 'casa') {
    const tx = lienzo(64, 512, (g) => { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, 64, 512); g.fillStyle = '#2f9aa6'; for (let i = 0; i < 7; i += 1) g.fillRect(0, 16 + i * 73, 64, 34); });
    mTorso = paño('#ffffff', { map: tx }); mManga = paño('#2f9aa6'); mMuslo = paño('#33456b'); mPie = calzado || '#e8542f'; mPelvis = mMuslo;
  } else if (ropa === 'vestido') { const tipo = noche ? 'seda' : 'algodon'; const fin = noche ? -1.17 : -0.53; mTorso = F.flores ? telaFlores(arriba, 4, 2) : tela(arriba, { tipo }); mManga = F.flores ? telaFlores(arriba, 1.2, 1) : tela(arriba, { tipo, side: THREE.DoubleSide }); mMuslo = piel; mPie = calzado || (noche ? '#b98a35' : null); if (noche) largoManga = 0.9;
    const fa = malla(new THREE.LatheGeometry(noche ? [...new THREE.SplineCurve([[0.10, 0.12], [0.235, 0.10], [0.262, 0.0], [0.280, -0.25], [0.312, -0.60], [0.352, -0.92], [0.385, -1.17]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(66), ...[1, 2, 3, 4].map((i) => new THREE.Vector2(0.381, -1.17 + i * 0.004))] : new THREE.SplineCurve([[0.10, 0.12], [0.235, 0.10], [0.262, 0.0], [0.285, -0.22], [0.315, -0.52], [0.305, -0.53], [0.24, -0.4]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(50), 144), tela(arriba, { tipo, side: THREE.DoubleSide, orilla: 'x' })); uvFalda(fa.geometry, 0.10, fin); plegar(fa.material, mapaFalda(.5, { nace: .2 })); orillar(fa, (i, x, y) => [Math.max(0, y - fin - 0.005)]); arrugar(fa.geometry, (y, a) => (noche ? 0.022 : 0.017) * lim(noche ? (-0.06 - y) / 0.9 : (0.02 - y) / 0.5) * (Math.sin(a * 9 + 0.8 * Math.sin(a * 2)) + 0.35 * Math.sin(a * 16 + 1)) + (noche ? 0 : 0.003) * gauss(y + 0.02, 0.06) * Math.sin(a * 24), 144); fa.geometry.scale(1, 1, 0.8); raiz.add(fa); faldaTela = fa; if (noche) for (const m of [mTorso, mManga, fa.material]) m.roughness = 0.58; /* seda mate: más brillo parecía plástico */ fa.geometry.scale(anchoFalda, 1, anchoFalda);
  } else if (ropa === 'camisa') { mTorso = tela(arriba, { rx: 15, ry: 9 }); mManga = tela(arriba, { rx: 7, ry: 5 }); mMuslo = tela(abajo || '#2f3648', { rx: 11, ry: 6, blanco: 0.004 }); mPierna = mMuslo; mPie = calzado || '#6b3f26'; largoManga = 0.80; mPelvis = mMuslo; puños = mTorso;
  } else if (ropa === 'sueter') { mTorso = sudadera ? tela(arriba, { rx: 17, ry: 10 }) : tejido(arriba, { rx: 13, ry: 7 }); mManga = sudadera ? tela(arriba, { rx: 8, ry: 6 }) : tejido(arriba, { rx: 5.5, ry: 4, giro: true }); mMuslo = tela(abajo || (sudadera ? '#3b3e45' : '#4d4853'), { rx: 11, ry: 6, blanco: 0.004 }); mPierna = mMuslo; mPie = calzado || '#3a2c26'; largoManga = 0.9; mPelvis = mMuslo; puños = paño(arriba, { rx: 3, ry: 12 });
  } else { mTorso = paño('#f1f3f2', { rx: 14, ry: 14 }); mManga = paño('#f1f3f2'); mMuslo = paño(abajo || '#3f9aa0'); mPierna = mMuslo; mPie = calzado || '#eceff1'; largoManga = 0.93; mPelvis = mMuslo; puños = mTorso; }
  if (!bano) { // dobleces pintados: cada prenda con los suyos; el punto grueso y el traje, más suaves
    const suaves = ropa === 'sueter' && !sudadera ? 0.75 : saco ? 0.8 : 1; const ys = F.torso.map(([, y]) => y);
    plegar(mTorso, mapaTorso(ys, F.cuello), suaves); plegar(mManga, largoManga ? mapaManga() : mapaMangaCorta(), suaves); if (mMuslo !== piel) plegar(mMuslo, mPelvis ? mapaPierna() : mapaPiernaCorta(), saco ? 0.8 : 1);
  }
  const molde = crearMolde(F);
  const lat = malla(new THREE.LatheGeometry(new THREE.SplineCurve(F.torso.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(72), 144), mTorso); lat.scale.z = F.hondo; torso.add(lat); if (ropa === 'camisa' || ropa === 'vestido') arrugar(lat.geometry, arrugasTorso(F.cuello, ropa === 'camisa' ? 1.5 : 0.9), 144);
  const pTorso = new THREE.SplineCurve(F.torso.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(60).slice(6); const rTorso = (y) => { const i = Math.max(1, pTorso.findIndex((q) => q.y >= y)); const { x: x0, y: y0 } = pTorso[i - 1]; const { x: x1, y: y1 } = pTorso[i]; return mez(x0, x1, (y - y0) / (y1 - y0)); };
  if (ropa === 'camisa' || ropa === 'sueter') { const b = bajoDe = bajo(ropa === 'sueter', arriba, rTorso, F.cuello); b.scale.z = F.hondo; torso.add(b); }
  if (mPelvis) raiz.add(alisar(tubo([V3(-F.cadera, 0.004, 0), V3(0, 0.0, 0), V3(F.cadera, 0.004, 0)], [F.rMuslo[0] * 0.84, F.rMuslo[0] * 0.94, F.rMuslo[0] * 0.84], mPelvis, 20, 26))); // une los dos muslos; más fino en los extremos: al andar, la cadera asomaba por el costado de la camisa
  if (F.mandil) ponerMandil(torso, F, F.mandil, rTorso);
  const mCuello = crearTubo(piel, { seg: 14 }); pecho.add(mCuello);
  if (ropa === 'camisa' || ropa === 'medico') {
    const zT = (y) => rTorso(y) * F.hondo;
    // cuello abierto, tapeta y botones
    if (lab) { const cu = cuelloTejido('#2f8f8a', F.rCuello * 1.12 + 0.020); cu.position.set(0, F.cuello + 0.004, 0); cu.scale.z = 0.92; torso.add(cu); } else torso.add(cuelloCamisa(F.cuelloCorto ? { ...F, torso: [[0.30, 0.42], ...F.torso.filter(([, y]) => y > 0.5)] } : F, saco ? tela(saco.camisa) : mTorso, saco ? saco.camisa : arriba)); /* sin recortar el torso, las puntas del cuello bajaban hasta la cintura */ if (lab) ponerBata(raiz, torso, F, arriba, rTorso, anchoFalda);
    const ys = [0.08, 0.2, 0.32, 0.44, 0.56, 0.68].map((y) => y * Math.min(1, F.cuello / 0.86)); if (!saco) torso.add(tapetaDe = tapeta(arriba, (x, y) => { const r = y > 0.06 ? zT(y) / F.hondo : rTorso(0.06) * (1 + 0.040 * ((0.06 - y) / 0.13)); return F.hondo * Math.sqrt(Math.max(0, r * r - x * x)); }, -0.066, F.cuello - 0.03)); if (ropa === 'camisa' && !saco) for (const y of ys.slice(1)) { const b = boton(0.0135); b.position.set(0, y, zT(y) + 0.0075); b.rotation.x = -Math.atan2(zT(y - 0.03) - zT(y + 0.03), 0.06); torso.add(b); }
  } else if (sudadera || bano) { /* el cuello es la propia capucha, o va al aire */ } else if (ropa === 'sueter') { const rc = Math.min(0.112, F.rCuello * 1.12 + 0.012); const cu = cuelloTejido(arriba, Math.max(rc, F.rCuello * 1.12 + 0.012) + 0.008); cu.position.set(0, F.cuello + 0.016, 0); cu.scale.z = 0.92; cu.rotation.x = 0.10; torso.add(cu);
  } else { const rc = Math.min(0.112, F.rCuello * 1.12 + 0.012); torso.add(alisar(tubo(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + (noche ? Math.PI : 0); return V3(Math.sin(a) * rc, F.cuello - 0.008 + 0.012 * -Math.cos(a), Math.cos(a) * rc * 0.9); }), noche ? [0.011, 0.011] : [0.017, 0.017], oro || (ropa === 'casa' || ropa === 'vestido' ? mManga : paño('#7fc0c9')), 48, 12)));
    if (noche) { const y = F.cuello * 0.31; const faja = malla(new THREE.LatheGeometry([-0.034, -0.030, 0, 0.030, 0.034].map((d, i) => new THREE.Vector2(rTorso(y + d) + (i % 4 ? 0.011 : 0.002), y + d)), 96), oro); faja.scale.z = F.hondo; torso.add(faja); } }

  const guantes = F.guantes ? mate(F.guantes === true ? '#4f9fe0' : F.guantes, { roughness: 0.36, clearcoat: 0.35, clearcoatRoughness: 0.4 }) : null;
  const brazos = [-1, 1].map((s) => {
    const m = { s, carne: crearTubo(piel, { seg: 40 }), manga: crearTubo(mManga, { seg: 64, lados: 48, tapa: bano ? 1 : puños ? [1, 0.1] : [1, -0.3], alLargo: true }), mano: crearMano(guantes || pielMano, { muneca: F.rBrazo[3], lado: s < 0 ? 1 : -1, escala: F.mano, uñas: !guantes, puño: guantes }), puño: noche ? new THREE.Group().add(malla(new THREE.TorusGeometry(F.rBrazo[3] * 1.5, 0.008, 14, 48).rotateX(Math.PI / 2), oro)) : ropa === 'sueter' ? puñoTejido(arriba, F.rBrazo[3]) : puños ? puñoCamisa(arriba, F.rBrazo[3]) : null };
    raiz.add(m.carne, m.manga, m.mano); if (m.puño) raiz.add(m.puño); return m;
  });
  const piernas = [-1, 1].map((s) => { const m = { s, muslo: crearTubo(mMuslo, { seg: 84, lados: 48, tapa: [1, mPelvis ? -0.4 : 1], alLargo: true }), canilla: crearTubo(mPierna, { seg: 40 }), pie: mPie?.isMaterial ? crearTubo(mPie, { seg: 26 }) : crearZapato({ tobillo: F.tobillo, L: nino ? 1 : 1.4, tipo: bano || lycra ? 'sandalia' : ropa === 'vestido' ? 'correa' : F.zapato || 'cordones', color: mPie || '#1b1418', piel, ...(sudadera ? { color: calzado || '#eeeeea', suela: '#ffffff', cordon: '#a8e600', grueso: 1.75 } : {}) }) }; raiz.add(m.muslo, m.canilla, m.pie); if (ropa === 'vestido' || bano) { m.entera = crearTubo(bano ? mTorso : piel, { seg: 96, lados: 48 }); m.muslo.visible = m.canilla.visible = false; raiz.add(m.entera); } /* se ve de una pieza, sin unión en la rodilla; las otras dos quedan para medir */ return m; });

  // sombra de contacto bajo cada pie que toca el piso
  const mancha = lienzo(128, 128, (g) => { const f = g.createRadialGradient(64, 64, 4, 64, 64, 64); f.addColorStop(0, 'rgba(30,18,10,.62)'); f.addColorStop(0.45, 'rgba(30,18,10,.34)'); f.addColorStop(1, 'rgba(30,18,10,0)'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); });
  piernas.forEach((m) => { m.sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); m.sombra.renderOrder = 2; m.sombra.rotation.order = 'YXZ'; raiz.add(m.sombra); });

  /** Dos huesos: devuelve codo/rodilla y extremo alcanzable. */
  const doblar = (S, W, a, b, polo) => { const d = W.clone().sub(S); const L = lim(d.length(), Math.abs(a - b) + 0.01, (a + b) * 0.998); d.normalize(); const p = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(); const x = (a * a - b * b + L * L) / (2 * L); const h = Math.sqrt(Math.max(0, a * a - x * x)); return { E: S.clone().addScaledVector(d, x).addScaledVector(p, h), W: S.clone().addScaledVector(d, L) }; };

  if (bano) for (const m of brazos) m.carne.visible = false; // el brazo va de una pieza en la «manga»
  const pieles = [piel, pielMano, ...(bano ? [mTorso] : [])].map((m) => ({ m, c: m.color.clone() }));
  const rodillasDe = []; let faldon = null; const enMano = new Set(); let aplazado = 0;
  /** Coloca cabeza y cuello con ese giro [baja, gira, ladea]. */
  const ponerCabeza = (rc) => {
      const base = V3(0, F.cuello - 0.03, 0); cabeza.position.set(0, F.cabezaY, 0.02); cabeza.rotation.set(rc[0], rc[1], rc[2]);
      // la cabeza gira sobre el cuello, no sobre su centro
      const eje = V3(0, -R * 0.72, -0.03).multiplyScalar(esc); cabeza.position.add(eje).sub(eje.clone().applyEuler(cabeza.rotation)); mCuello.poner([base, base.clone().lerp(cabeza.position, 0.3).add(V3(0, 0, -0.012)), cabeza.position.clone().add(V3(0, -R * 0.55, -0.03).multiplyScalar(esc).applyEuler(cabeza.rotation))], [F.rCuello * 1.12, F.rCuello, F.rCuello]);
  };
  const persona = {
    /** Iguala la piel entre lugares con luces distintas: factor por canal [r, g, b]. */
    tono(k) { const f = [].concat(k); for (const q of pieles) q.m.color.setRGB(q.c.r * f[0], q.c.g * (f[1] ?? f[0]), q.c.b * (f[2] ?? f[0])); return persona; },
    /** Cuánto sobresale por delante a esa altura (busto o barriga): súmalo al fondo cuando una mano o una prenda pase por ahí. */
    frente: molde.frente, moldear: (grupo = torso, base = torso) => { molde.moldear(grupo, base, [cabeza, mCuello]); return persona; },
    /** El pelo se aparta de manos, mangas y lo que se sujeta (pelo_vivo.js). `cosa`: un objeto que lleva en la mano, hasta la próxima pose. */
    peinar(cosa = null) { if (cosa) enMano.add(cosa); if (!aplazado) cederPelo(persona, [...enMano]); return persona; },
    /** Varias poses seguidas en el mismo fotograma: el pelo se calcula una sola vez, al final. */
    peinarAlFinal(hacer) { aplazado += 1; let r; try { r = hacer(); } finally { aplazado -= 1; } persona.peinar(); return r; },
    capas: [], /* prendas encima que siguen al brazo */ tipo, ficha: F, grupo: raiz, torso, pecho, cabeza, rodillasDe, rTorso, cuello: mCuello, brazos, piernas,
    alto: F.pierna[0] + F.pierna[1] + F.tobillo,
    /** Dobleces pintados de toda su ropa: 1 lo normal, 0 ninguno, 1.5 muy arrugada. */
    pliegues, plegar(k = persona.pliegues) { persona.pliegues = k; return pintarPliegues(persona, { fuerza: k * 0.5 }); },
    expresar(x = {}) { persona.expresion = x; return persona; }, // lo sustituye la cabeza
    /** Mano en reposo (s = 1 su izquierda, -1 su derecha): cuelga pegada al cuerpo y el codo mira atrás. */
    reposo: (s) => ({ loc: true, en: [s * Math.max(F.hombro[0] + 0.03, Math.max(...[-0.05, 0.04, 0.15].map((y) => persona.rTorso(y))) + F.rBrazo[2] + 0.043), F.hombro[1] - (F.brazo[0] + F.brazo[1]) * 0.965, 0.045], dedos: [s * -0.05, -1, 0.16], palma: [-s, 0, -0.12], codo: [s * 0.45, -0.2, -0.9] }), // la tela sobresale hasta 3 cm de rTorso: más pegado, el antebrazo entraba en el cuerpo
    /** Todo en metros del mundo (salvo `loc: true` en una mano: metros desde la cadera, girando con el cuerpo). */
    /** Los ojos y la cabeza buscan un punto del mundo (la cámara, otra persona, un objeto). k: 0 a 1. gira: cuánto hace el cuello; el resto, los ojos. Se llama después de posar(). */
    mirar(punto, { k = 1, gira = 0.72, cuello = true } = {}) {
      const { rc, mira } = persona.quieta; raiz.updateMatrixWorld(true); const q = pecho.worldToLocal(aV3(Array.isArray(punto) ? punto : [punto.x, punto.y, punto.z])).sub(V3(0, F.cabezaY, 0.05)); const a = Math.atan2(q.x, q.z); const b = -Math.atan2(q.y, Math.hypot(q.x, q.z));
      const g = lim(gira) * lim(k) * (cuello ? 1 : 0); const ojo = 0.75; /* el iris centrado en el párpado es lo que se siente como contacto: girado del todo parece mirar más allá */ const nx = mez(rc[0], lim(b, -0.45, 0.45), g * 0.7); const ny = mez(rc[1], lim(a, -0.85, 0.85), g); if (g) ponerCabeza([nx, ny, rc[2]]);
      if (globalThis.RELOJ_TELA?.repaso == null) persona.expresar({ ...persona.pedida, mira: [mez(mira[0], lim((a - ny) * ojo, -0.55, 0.55), k), mez(mira[1], lim((nx - b) * ojo + 0.045, -0.38, 0.38), k)] }); raiz.updateMatrixWorld(true); persona.esqueleto?.seguir(); return persona.peinar();
    },
    posar({ pos = [0, persona.alto, 0], giro = 0, inclina = 0, lado = 0, tuerce = 0, cabeza: rc = [0, 0, 0], pies = null, rodillas = null, manoI = null, manoD = null, cara = {}, piso: suelo = 0.004, escalaMano = 1, hombros = 0, curva = null, cola = 0 } = {}) {
      raiz.position.set(...pos); raiz.rotation.set(0, giro, 0); torso.rotation.set(inclina, tuerce, lado, 'YXZ'); espalda.poner(curva, cola); raiz.updateMatrixWorld(true); torso.updateMatrix(); const mPecho = espalda.doblez ? torso.matrix.clone().multiply(pecho.matrix) : torso.matrix; const gPecho = espalda.doblez ? torso.quaternion.clone().multiply(pecho.quaternion) : torso.quaternion;
      persona.quieta = { rc: [...rc], mira: [...(cara.mira || [0, 0])] }; persona.pedida = cara; ponerCabeza(rc);
      const aLocal = (p, loc) => (loc ? aV3(p) : raiz.worldToLocal(aV3(p))); const dir = (v, loc) => { const q = aV3(v); return loc ? q : q.applyQuaternion(raiz.quaternion.clone().invert()); };
      brazos.forEach((m) => {
        const { s } = m; const q = (s > 0 ? manoI : manoD) || persona.reposo(s);
        const S = V3(s * F.hombro[0], F.hombro[1] + hombros, 0).applyMatrix4(mPecho); const { E, W } = doblar(S, aLocal(q.en, q.loc), F.brazo[0] * (q.estira || 1), F.brazo[1] * (q.estira || 1), q.codo ? dir(q.codo, q.loc) : V3(s * 0.55, -0.6, -0.55));
        m.nudos = { S, E, W }; const f = dir(q.dedos || [0, 0, 1], q.loc).normalize(); const nM = dir(q.palma || [0, -1, 0], q.loc); m.mano.position.copy(W); m.mano.scale.setScalar(s < 0 ? escalaMano : 1); m.mano.orientar(f, nM); m.mano.antebrazo(E.clone().sub(W).applyQuaternion(m.mano.quaternion.clone().invert())); if (Array.isArray(q.pose)) m.mano.poner(...q.pose); else m.mano.poner(q.pose || 'relajada');
        const largo = W.distanceTo(E); const fin = W.clone().lerp(E, (0.050 * F.mano) / largo); m.carne.poner([S.clone().lerp(E, largoManga ? 0.8 : 0.45), S.clone().lerp(E, largoManga ? 0.85 : 0.65), E.clone().lerp(S, 0.1), E.clone().lerp(W, 0.12), E.clone().lerp(W, 0.55), fin], [F.rBrazo[0], F.rBrazo[0], F.rBrazo[0] * 0.96, F.rBrazo[1], F.rBrazo[2], F.rBrazo[3] * 0.97]);
        const SS = S.clone().add(V3(-s * 0.095, -0.020, 0).applyQuaternion(gPecho)); /* la manga nace dentro del torso: por fuera hacía un bulto sobre el hombro */
        if (bano) { const [b0, b1, b2, b3] = F.rBrazo; const k = F.musculo; m.manga.poner([SS, S.clone().lerp(E, 0.16), S.clone().lerp(E, 0.48), S.clone().lerp(E, 0.84), E.clone().lerp(S.clone().lerp(W, 0.5), 0.06), E.clone().lerp(W, 0.26), E.clone().lerp(W, 0.62), fin], [b0 * 1.10, b0 * (1.18 + 0.22 * k), b0 * (1.02 + 0.26 * k), b1 * 0.92, b1 * 0.90, b1 * (0.96 + 0.12 * k), b2 * 0.92, b3 * 0.97]); }
        else if (!largoManga) m.manga.poner([SS, S.clone().lerp(E, 0.20), S.clone().lerp(E, 0.50), S.clone().lerp(E, 0.74)] /* acaba antes del codo: si no, al doblarlo la piel salía por fuera */, [F.rManga[0] * 0.80, F.rManga[1] * 0.97, F.rManga[2], F.rManga[2] * 0.97], (u, d) => 0.0035 * lim((u - 0.1) / 0.3) * lim((1 - u) / 0.12) * Math.sin(u * 17 + 2.6 * d.x + 2.1 * d.z) + 0.0030 * gauss(u - 0.90, 0.018) - 0.0022 * gauss(u - 0.86, 0.014));
        else { const h = E.clone().lerp(W, largoManga - (ropa === 'sueter' ? 0.09 : 0.08)); const dentro = S.clone().add(W).multiplyScalar(0.5).sub(E); const dobla = lim(dentro.length() * 2.4 / (F.brazo[0] + F.brazo[1])); dentro.normalize(); const via = [SS, S.clone().lerp(E, 0.3), S.clone().lerp(E, 0.78), E.clone().lerp(S.clone().lerp(W, 0.5), 0.08), E.clone().lerp(W, 0.25), h]; const gros = [F.rManga[0] * 0.80, F.rManga[1] * 0.95, F.rManga[2], F.rManga[2], F.rManga[3], F.rBrazo[3] * (ropa === 'sueter' ? 1.60 : 1.50)]; const pliegue = pliegueManga(dentro, dobla, ropa === 'sueter' ? 0.45 : 1); m.manga.poner(via, gros, pliegue); for (const q of persona.capas) q.manga(s, via, gros, pliegue); const eje = W.clone().sub(E).normalize(); const dorso = nM.clone().multiplyScalar(-1).addScaledVector(eje, nM.dot(eje)).normalize(); m.puño.position.copy(E).lerp(W, largoManga + 0.02); m.puño.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(eje.clone().cross(dorso), eje, dorso)); for (const q of persona.capas) q.puño(s, m.puño); }
      });
      piernas.forEach((m, i) => {
        const { s } = m; const H = V3(s * F.cadera, 0.01, 0.0); const P = pies ? aV3(pies[i]) : raiz.localToWorld(V3(s * F.cadera * 1.05, -persona.alto + F.tobillo, 0.02)); const yaw = pies?.[i]?.[3]; const A = raiz.worldToLocal(P.clone()); const pol = rodillas ? dir(rodillas[i]) : V3(s * 0.12, 0.25, 1); const { E, W } = doblar(H, A, F.pierna[0], F.pierna[1], pol); rodillasDe[i] = E; m.nudos = { S: H, E, W, pol };
        if (mPelvis && !mPie?.isMaterial && !lycra) { // pantalón de una sola pieza, de la cadera al bajo
          const g = pol.clone().normalize(); m.canilla.visible = false; m.muslo.poner([H, H.clone().lerp(E, 0.33), H.clone().lerp(E, 0.67), E, E.clone().lerp(W, 0.33), E.clone().lerp(W, 0.67), W.clone().add(W.clone().sub(E).normalize().multiplyScalar(0.022))], [F.rMuslo[0] * 0.84, F.rMuslo[1], mez(F.rMuslo[2], F.rMuslo[1], 0.4), F.rPierna[0] * 1.01, F.rPierna[0] * 0.98, F.rPierna[1] * 0.97, Math.max(0.072, F.rPierna[2] * 1.10)], caidaPantalon(g));
        } else if (ropa === 'vestido' || bano) { // pierna desnuda: rodilla, pantorrilla y tobillo
          const g = pol.clone().addScaledVector(W.clone().sub(E).normalize(), -pol.dot(W.clone().sub(E).normalize())).normalize(); const r = F.rPierna[0]; m.muslo.poner([H, H.clone().lerp(E, 0.5), H.clone().lerp(E, 0.94)], F.rMuslo); m.canilla.poner([E.clone().lerp(H, 0.14), E, E.clone().lerp(W, 0.15), E.clone().lerp(W, 0.36).addScaledVector(g, -0.014), E.clone().lerp(W, 0.70), W.clone().lerp(E, 0.03)], [F.rMuslo[2] * 0.97, r * 0.96, r * 0.86, r * 0.98, r * 0.70, r * 0.54], (u, d) => 0.007 * gauss(u - 0.19, 0.05) * Math.max(0, d.x * g.x + d.y * g.y + d.z * g.z));
          if (bano) { const [m0, m1, m2] = F.rMuslo; const k = F.musculo; m.entera.lado0 = g.clone().cross(E.clone().sub(H).normalize()).normalize(); m.entera.poner([H, H.clone().lerp(E, 0.25), H.clone().lerp(E, 0.5), H.clone().lerp(E, 0.75), E.clone().addScaledVector(g, 0.004), E.clone().lerp(W, 0.25).addScaledVector(g, -0.010), E.clone().lerp(W, 0.5).addScaledVector(g, -0.010), E.clone().lerp(W, 0.75), W.clone().addScaledVector(W.clone().sub(E).normalize(), 0.014)], [m0 * 1.06, m1 * (1.07 + 0.05 * k), m1 * (1.0 + 0.06 * k), mez(m2, r, 0.5) * 0.98, r * 0.92, r * (0.96 + 0.08 * k), r * (0.86 + 0.06 * k), r * 0.65, r * 0.55]); }
          else m.entera.poner([H, H.clone().lerp(E, 0.5), H.clone().lerp(E, 0.88), E, E.clone().lerp(W, 0.15), E.clone().lerp(W, 0.36).addScaledVector(g, -0.014), E.clone().lerp(W, 0.70), W.clone().lerp(E, 0.03)], [F.rMuslo[0], F.rMuslo[1], F.rMuslo[2] * 0.97, r * 0.96, r * 0.90, r * 0.98, r * 0.70, r * 0.54], (u, d) => 0.007 * gauss(u - 3 / 7, 0.045) * Math.max(0, d.x * g.x + d.y * g.y + d.z * g.z));
        } else {
        const corto = lycra ? 0.66 : ropa === 'casa' ? 0.94 : ropa === 'bata' ? 0.98 : 1; m.muslo.poner([H, H.clone().lerp(E, 0.5), H.clone().lerp(E, corto)], F.rMuslo); if (lycra) m.canilla.poner([H.clone().lerp(E, 0.56), H.clone().lerp(E, 0.78), E, E.clone().lerp(W, 0.35), E.clone().lerp(W, 0.7), W.clone().lerp(E, 0.03)], [F.rMuslo[1] * 0.84, F.rMuslo[2] * 0.86, F.rPierna[0] * 0.78, F.rPierna[0] * 0.78, F.rPierna[1] * 0.68, F.rPierna[2] * 0.66]); else m.canilla.poner([E.clone().lerp(H, 0.12), E, E.clone().lerp(W, 0.5), W.clone().lerp(E, nino ? 0.14 : 0.07)], [F.rPierna[0], F.rPierna[0] * 1.02, F.rPierna[1], F.rPierna[2]]); }
        const fr = (yaw === undefined || yaw === null ? V3(s * 0.08, 0, 1) : V3(Math.sin(yaw - giro), 0, Math.cos(yaw - giro))).normalize(); const punta = pies?.[i]?.[4] || 0; const L = nino ? 1 : 1.4; const rp = nino ? 0.052 : 0.066;
        m.sombra.visible = suelo !== null && P.y < 0.13; m.sombra.scale.set(0.2 * L * 1.05, 0.34 * L, 1); m.sombra.position.copy(W).addScaledVector(fr, 0.06 * L); m.sombra.position.y = (suelo - raiz.position.y) / raiz.scale.y; m.sombra.rotation.set(-Math.PI / 2, Math.atan2(fr.x, fr.z), 0);
        const arr = V3(0, 1, 0); const t = fr.clone().multiplyScalar(Math.cos(punta)).addScaledVector(arr, -Math.sin(punta)); m.nudos.punta = t; const alto = nino ? F.rPierna[2] * 1.12 : F.rPierna[2] * 1.04;
        if (m.pie.isGroup) { m.pie.position.copy(W.distanceTo(A) < 0.03 ? A : W); /* la pierna estirada se queda 1 cm corta: el zapato baja hasta el piso */ m.pie.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(arr.clone().cross(fr).normalize(), t.clone().cross(arr.clone().cross(fr)).normalize(), t)); if (pies?.[i]?.[5]) m.pie.rotateZ(pies[i][5]); /* suela ladeada en terreno irregular */ }
        else m.pie.poner([W.clone().lerp(E, nino ? 0.24 : 0.06), W.clone().addScaledVector(arr, 0.012), W.clone().addScaledVector(t, 0.05 * L).addScaledVector(arr, -(F.tobillo - rp) * 0.8), W.clone().addScaledVector(t, 0.145 * L).addScaledVector(arr, -(F.tobillo - rp * 0.86))], [alto, alto * 1.04, rp * 1.05, rp * 0.86]);
      });
      if (bajoDe) (faldon ||= faldonDe(persona, [lat, bajoDe.children[0], ...(tapetaDe ? [tapetaDe] : [])].map((o) => { if (o.parent === bajoDe) { bajoDe.updateMatrix(); o.geometry.applyMatrix4(bajoDe.matrix); bajoDe.position.set(0, 0, 0); bajoDe.rotation.set(0, 0, 0); bajoDe.scale.set(1, 1, 1); } return o; })))(rodillasDe); /* el pantalón no muerde la camisa */
      if (globalThis.RELOJ_TELA?.repaso == null) persona.expresar(cara); /* en el repaso para las telas no se ve la cara */ raiz.updateMatrixWorld(true); return persona;
    },
    direccion(v) { return aV3(v).transformDirection(cabeza.matrixWorld); },
    /** Luces y reflejos del globo: se llama una vez por plano. */
    brilloOjos({ ventana = [-0.75, 1, 0.75], reflejo = 1.1, lampara = [0.45, 0.42, 1], lampInt = 0, luz = 1, dirLuz = [-0.5, 0.6] } = {}) { for (const o of persona.ojos) { const { u } = o.globo; u.uVentana.value.set(...ventana); u.uReflejo.value = reflejo; u.uLampInt.value = lampInt; u.uLampara.value.set(...lampara); u.uLuz.value = luz; u.uDirLuz.value.set(...dirLuz); } return persona; },
  };
  const espalda = persona.espalda = crearEspalda(persona);
  /** Rellena la cadera del pantalón en esta pose: a gatas o tumbado con las rodillas dobladas se ve por debajo de la ropa. De pie no hace falta y no se pone. */
  let asiento = null; persona.rellenarCadera = (gluteo = 0) => { /* gluteo: tumbado, cuánto baja hasta el suelo, en gruesos de muslo */
    if (!mPelvis) return persona; if (!asiento) { const rx = Math.min(rTorso(0.03) * 0.88, F.cadera + F.rMuslo[0] * 0.90); const rz = F.rMuslo[0] * 0.97; /* nunca más ancho que los muslos: la camisa ya los esquiva */ const g = new THREE.SphereGeometry(1, 56, 40); const q = g.attributes.position;
      for (let i = 0; i < q.count; i += 1) { const [x, y, z] = [q.getX(i), q.getY(i), q.getZ(i)]; const raja = z < 0 ? 0.10 * gauss(x, 0.16) * suave(lim(-z / 0.5)) * suave(lim((0.5 - y) / 0.6)) : 0; const mete = 1 - 0.16 * suave(lim((y + 0.35) / 0.5)); q.setXYZ(i, Math.sign(x) * Math.abs(x) ** 0.86 * rx * mete, y * (y < 0 ? F.rMuslo[0] * 1.12 : 0.10), z * rz * mete * (1 - raja)); } g.computeVertexNormals(); alisar(persona.asiento = asiento = malla(g, mPelvis)); raiz.add(asiento); }
    { const q = asiento.geometry.attributes.position; const rz = F.rMuslo[0] * 0.97; const k = gluteo ? (gluteo * F.rMuslo[0]) / rz : 1; if ((asiento.userData.k || 1) !== k) { const antes = asiento.userData.k || 1; for (let i = 0; i < q.count; i += 1) if (q.getZ(i) < 0) q.setZ(i, (q.getZ(i) / antes) * k); q.needsUpdate = true; asiento.geometry.computeVertexNormals(); asiento.geometry.boundingSphere = null; asiento.userData.k = k; } } asiento.visible = true; asiento.updateMatrixWorld(true); return persona; };
  if (faldaTela) molde.moldear(faldaTela, raiz);
  if (faldaTela) faldaQueCae(persona, { largo: 1, vuelo: 1, tela: faldaTela, torso }); // se apoya en las piernas: no asoman los muslos
  if (F.overol) ponerOverol(persona, F.overol); if (saco) ponerSaco(persona, saco); if (sudadera && F.capucha !== false) ponerCapucha(persona, arriba);
  persona.moldear(); for (const o of raiz.children) if (o.userData.falda) molde.moldear(o, raiz);
  const unir = unirHombros(persona, lat, molde.sale); const posar = persona.posar; persona.posar = (o) => { posar(o); unir(); persona.esqueleto?.seguir(); enMano.clear(); return persona.peinar(); };
  { ponerCabezaCine(persona, { estilo, ...F.rasgos, ...rasgos }); const m = persona.cine.matPiel; pieles.push({ m, c: m.color.clone() }); } // la cabeza de todos: boca real, labios y pestañas
  if (bano) vestirBano(persona, lat, bano, c, molde.sale);
  { const recta = persona.posar; persona.posar = (o) => { espalda.enderezar(); if (asiento) asiento.visible = false; for (const m of persona.sombrasDeApoyo || []) m.visible = false; recta(o); espalda.doblar(); return persona; }; } // todo se viste recto y se curva al final
  persona.posar(); medirTelas(raiz); if (pliegues !== 1) persona.plegar();
  return persona;
}
export { FICHAS };
