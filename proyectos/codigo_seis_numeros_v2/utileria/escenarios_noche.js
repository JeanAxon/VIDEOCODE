// Los 2 escenarios nocturnos propios de «El código de seis números»:
//   1. crearEscenarioSalaNocturna()      (4.8 × 3.2 × 2.8 m, cero beige, luminancia pared sRGB ≤ 0.18)
//   2. crearEscenarioCuartoMadrugada()   (3.6 × 3.0 × 2.6 m, reutiliza crearCama, crearAlmohada y crearDespertador)
// 100 % determinista (sin Math.random ni Date.now).
import * as THREE from 'three';
import {
  crearCanvas,
  formaRedondeada,
  azarDeterminista,
  apoyarEnY,
  crearTexturaNogalOscuro,
  crearTelefonoProcedural,
  crearTimbreOndas,
} from './piezas_estafa.js';
import { crearCama, crearAlmohada } from './_reuso/piezas_directo/utileria/dormitorio.js';
import { crearDespertador } from './_reuso/piezas_directo/utileria/mostrador.js';

/** Textura sutil de yeso/pintura mate azul-pizarra (luminancia sRGB estrictamente ≤ 0.18). */
function crearTexturaParedPizarra(base = '#131f33', semilla = 71) {
  const { lienzo: cMap, ctx: gM } = crearCanvas(512, 512);
  const { lienzo: cBump, ctx: gB } = crearCanvas(512, 512);
  const col = new THREE.Color(base);
  const r0 = Math.round(col.r * 255);
  const g0 = Math.round(col.g * 255);
  const b0 = Math.round(col.b * 255);
  gM.fillStyle = `rgb(${r0},${g0},${b0})`;
  gM.fillRect(0, 0, 512, 512);
  gB.fillStyle = '#808080';
  gB.fillRect(0, 0, 512, 512);

  const rng = azarDeterminista(semilla);
  for (let i = 0; i < 650; i += 1) {
    const x = rng() * 512;
    const y = rng() * 512;
    const rad = 10 + rng() * 28;
    const d = Math.round((rng() - 0.5) * 14);
    gM.fillStyle = `rgba(${Math.max(4, r0 + d)},${Math.max(6, g0 + d)},${Math.max(10, b0 + d + 2)},0.16)`;
    gM.beginPath();
    gM.arc(x, y, rad, 0, Math.PI * 2);
    gM.fill();
    const bv = Math.max(96, Math.min(160, 128 + d * 2));
    gB.fillStyle = `rgba(${bv},${bv},${bv},0.22)`;
    gB.beginPath();
    gB.arc(x, y, rad * 0.7, 0, Math.PI * 2);
    gB.fill();
  }
  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/** Textura de cielo nocturno urbano para el fondo de las ventanas (sin bordes blancos). */
function crearTexturaCiudadNocturna(semilla = 19, { calida = true } = {}) {
  const W = 512;
  const H = 640;
  const { lienzo, ctx } = crearCanvas(W, H);
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#101318');
  grad.addColorStop(0.55, '#171c23');
  grad.addColorStop(0.88, '#1f252e');
  grad.addColorStop(1.0, '#181c23');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const rng = azarDeterminista(semilla);
  // Estrellas discretas
  for (let i = 0; i < 65; i += 1) {
    const sx = rng() * W;
    const sy = rng() * (H * 0.48);
    const a = 0.25 + rng() * 0.65;
    ctx.fillStyle = `rgba(210, 232, 255, ${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 0.8 + rng() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Luna fría con halo tenue
  const mx = W * 0.72;
  const my = H * 0.22;
  const mh = ctx.createRadialGradient(mx, my, 8, mx, my, 92);
  mh.addColorStop(0, 'rgba(186,216,255,0.45)');
  mh.addColorStop(1, 'rgba(186,216,255,0)');
  ctx.fillStyle = mh;
  ctx.beginPath();
  ctx.arc(mx, my, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#dcebff';
  ctx.beginPath();
  ctx.arc(mx, my, 24, 0, Math.PI * 2);
  ctx.fill();

  // Dos planos de edificios en silueta
  const dibujarCapa = (color, baseY, minH, maxH, minW, maxW, probLuz) => {
    let x = -12;
    while (x < W + 16) {
      const bw = minW + rng() * (maxW - minW);
      const bh = minH + rng() * (maxH - minH);
      const by = baseY - bh;
      ctx.fillStyle = color;
      ctx.fillRect(x, by, bw, H - by);
      const cols = Math.max(2, Math.floor((bw - 12) / 16));
      const filas = Math.max(2, Math.floor((bh - 18) / 22));
      for (let r = 0; r < filas; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          if (rng() < probLuz) {
            const tono = calida && rng() > 0.35
              ? `rgba(255, 206, 128, ${(0.35 + rng() * 0.45).toFixed(2)})`
              : `rgba(110, 205, 255, ${(0.28 + rng() * 0.42).toFixed(2)})`;
            ctx.fillStyle = tono;
            ctx.fillRect(x + 8 + c * 15, by + 12 + r * 21, 7, 10);
          }
        }
      }
      x += bw + 4 + rng() * 14;
    }
  };
  dibujarCapa('#1a2028', H, 150, 320, 44, 78, 0.16);
  dibujarCapa('#12161c', H, 85, 230, 52, 92, 0.24);

  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Textura tejida mate determinista para alfombra (trama urdimbre/trama + borde discreto). */
function crearTexturaAlfombraTejida({ base = '#33465e', hilo = '#425874', borde = '#223146', semilla = 31 } = {}) {
  const S = 512;
  const { lienzo: cMap, ctx: gM } = crearCanvas(S, S);
  const { lienzo: cBump, ctx: gB } = crearCanvas(S, S);
  gM.fillStyle = base;
  gM.fillRect(0, 0, S, S);
  gB.fillStyle = '#787878';
  gB.fillRect(0, 0, S, S);

  const rng = azarDeterminista(semilla);
  for (let y = 0; y < S; y += 6) {
    const varL = Math.round((rng() - 0.5) * 16);
    gM.fillStyle = varL > 0 ? 'rgba(210,224,242,0.06)' : 'rgba(10,16,26,0.08)';
    gM.fillRect(0, y, S, 3);
    gB.fillStyle = varL > 0 ? '#969696' : '#5f5f5f';
    gB.fillRect(0, y, S, 3);
  }
  for (let x = 0; x < S; x += 6) {
    const offset = ((x / 6) % 2) * 3;
    gM.fillStyle = hilo;
    gM.globalAlpha = 0.24;
    for (let y = offset; y < S; y += 12) {
      gM.fillRect(x, y, 4, 6);
    }
    gM.globalAlpha = 1.0;
    gB.fillStyle = '#a6a6a6';
    for (let y = offset; y < S; y += 12) {
      gB.fillRect(x, y, 4, 5);
    }
  }
  // Marco geométrico tejido discreto
  gM.strokeStyle = borde;
  gM.lineWidth = 24;
  gM.strokeRect(18, 18, S - 36, S - 36);
  gM.strokeStyle = 'rgba(201,160,72,0.28)';
  gM.lineWidth = 4;
  gM.strokeRect(42, 42, S - 84, S - 84);

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.anisotropy = 4;
  return { map, bumpMap };
}

/** Sombra suave radial de contacto para apoyar muebles sobre la alfombra. */
function crearTexturaSombraContacto(opacidad = 0.78) {
  const { lienzo, ctx } = crearCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 24, 128, 128, 124);
  g.addColorStop(0.0, `rgba(4,6,12,${opacidad})`);
  g.addColorStop(0.55, `rgba(4,6,12,${(opacidad * 0.58).toFixed(2)})`);
  g.addColorStop(1.0, 'rgba(4,6,12,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(lienzo);
}

/** Textura tejida mate determinista para cortinas y tapicería (trama sutil + slub vertical). */
function crearTexturaTela({ base = '#2b3442', trama = '#384354', semilla = 61, paso = 6, contraste = 14, vertical = true } = {}) {
  const S = 512;
  const { lienzo: cMap, ctx: gM } = crearCanvas(S, S);
  const { lienzo: cBump, ctx: gB } = crearCanvas(S, S);
  const col = new THREE.Color(base);
  const r0 = Math.round(col.r * 255);
  const g0 = Math.round(col.g * 255);
  const b0 = Math.round(col.b * 255);
  gM.fillStyle = `rgb(${r0},${g0},${b0})`;
  gM.fillRect(0, 0, S, S);
  gB.fillStyle = '#808080';
  gB.fillRect(0, 0, S, S);

  const rng = azarDeterminista(semilla);
  for (let y = 0; y < S; y += paso) {
    const d = Math.round((rng() - 0.5) * contraste);
    gM.fillStyle = d > 0 ? 'rgba(220,232,245,0.06)' : 'rgba(6,10,16,0.09)';
    gM.fillRect(0, y, S, Math.max(1, paso * 0.45));
    const bv = Math.max(85, Math.min(170, 128 + d * 2));
    gB.fillStyle = `rgb(${bv},${bv},${bv})`;
    gB.fillRect(0, y, S, Math.max(1, paso * 0.45));
  }
  for (let x = 0; x < S; x += paso) {
    const d = Math.round((rng() - 0.5) * contraste);
    gM.fillStyle = trama;
    gM.globalAlpha = 0.16 + (rng() * 0.12);
    gM.fillRect(x, 0, Math.max(1, paso * 0.4), S);
    gM.globalAlpha = 1.0;
    const bv = Math.max(80, Math.min(175, 128 + d * 2));
    gB.fillStyle = `rgba(${bv},${bv},${bv},0.55)`;
    gB.fillRect(x, 0, Math.max(1, paso * 0.4), S);
  }
  if (vertical) {
    for (let i = 0; i < 42; i += 1) {
      const sx = rng() * S;
      const sw = 10 + rng() * 26;
      const a = 0.04 + rng() * 0.06;
      gM.fillStyle = rng() > 0.5 ? `rgba(210,224,240,${a.toFixed(3)})` : `rgba(8,12,20,${(a * 1.2).toFixed(3)})`;
      gM.fillRect(sx, 0, sw, S);
    }
  }
  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = 4;
  return { map, bumpMap };
}

/** Cortina de lino grueso mate con pliegues orgánicos irregulares (evita aspecto de tubos rígidos). */
function crearCortinaPlisada({ ancho = 0.42, alto = 1.98, color = 0x263140, lado = -1, pliegues = 3.5 } = {}) {
  const segX = 80;
  const segY = 56;
  const geo = new THREE.PlaneGeometry(ancho, alto, segX, segY);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = x / ancho + 0.5;
    const v = Math.max(0, Math.min(1, 0.5 - y / alto)); // 0 arriba, 1 abajo
    // Warp orgánico de fase para romper la periodicidad mecánica tipo tubo
    const uOrg = u + 0.045 * Math.sin(u * Math.PI * 2 + 0.6) * (0.4 + 0.6 * v);
    const amp = 0.008 + 0.014 * Math.pow(v, 0.72);
    const onda1 = Math.sin(uOrg * pliegues * Math.PI * 2 + lado * 0.4) * amp;
    const onda2 = Math.sin(uOrg * (pliegues * 1.9 + 0.7) * Math.PI * 2 + 1.3) * (amp * 0.34);
    const sag = Math.sin(v * Math.PI * 1.15) * 0.007 * Math.cos(u * Math.PI * 3);
    const recogido = Math.sin(v * Math.PI * 0.85) * 0.032 * lado;
    const ensanche = (u - 0.5) * 0.045 * Math.pow(v, 1.15);
    pos.setX(i, x + recogido * u + ensanche);
    pos.setZ(i, onda1 + onda2 + sag);
  }
  geo.computeVertexNormals();
  const baseHex = '#' + new THREE.Color(color).getHexString();
  const telaTex = crearTexturaTela({ base: baseHex, trama: '#3f4c5e', semilla: lado < 0 ? 61 : 67, paso: 5, contraste: 14, vertical: true });
  telaTex.map.repeat.set(1.5, 4.0);
  telaTex.bumpMap.repeat.set(1.5, 4.0);
  const mat = new THREE.MeshStandardMaterial({
    map: telaTex.map,
    bumpMap: telaTex.bumpMap,
    bumpScale: 0.0045,
    roughness: 0.94,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const malla = new THREE.Mesh(geo, mat);
  malla.castShadow = true;
  malla.receiveShadow = true;
  return malla;
}

/** Cuadro minimalista con marco 3D biselado real de nogal, passe-partout hundido y cristal tenue. */
function crearCuadroPared({ ancho = 0.72, alto = 0.54, semilla = 9 } = {}) {
  const grupo = new THREE.Group();
  const { lienzo, ctx } = crearCanvas(480, 360);
  // Passe-partout crema-pizarra suave perimetral + pintura central con textura de lienzo
  ctx.fillStyle = '#d4cdc0';
  ctx.fillRect(0, 0, 480, 360);
  ctx.strokeStyle = 'rgba(20,16,12,0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 38, 396, 284);
  const grad = ctx.createLinearGradient(44, 40, 436, 320);
  grad.addColorStop(0, '#182b44');
  grad.addColorStop(0.6, '#233b56');
  grad.addColorStop(1, '#122236');
  ctx.fillStyle = grad;
  ctx.fillRect(44, 40, 392, 280);
  // Pincelada sutil / textura lienzo
  const rng = azarDeterminista(semilla);
  for (let i = 0; i < 120; i += 1) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,244,224,0.035)' : 'rgba(8,14,24,0.05)';
    ctx.fillRect(44 + rng() * 360, 40 + rng() * 260, 28 + rng() * 52, 3 + rng() * 6);
  }
  // Composición geométrica sutil azul/latón/arena
  ctx.fillStyle = 'rgba(218,176,102,0.34)';
  ctx.beginPath();
  ctx.arc(286, 152, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(130,196,238,0.42)';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(198, 178, 82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(14,24,38,0.72)';
  ctx.fillRect(62, 232, 356, 68);
  ctx.strokeStyle = 'rgba(218,176,102,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(86, 258);
  ctx.lineTo(394, 258);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const nogalM = crearTexturaNogalOscuro({ base: '#5c3c24', semilla: semilla + 21, tablones: 1 });
  const matMarco = new THREE.MeshStandardMaterial({
    map: nogalM.map,
    bumpMap: nogalM.bumpMap,
    bumpScale: 0.004,
    roughness: 0.56,
    metalness: 0.06,
  });
  const matBiselInt = new THREE.MeshStandardMaterial({ color: 0xb99652, roughness: 0.40, metalness: 0.55 });
  const matFondo = new THREE.MeshStandardMaterial({ color: 0x16120e, roughness: 0.90 });

  const grosorM = 0.044;
  const profM = 0.046;
  // Respaldo y arte hundidos dentro del marco (da sombra real perimetral)
  const respaldo = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.02, alto + 0.02, 0.012), matFondo);
  respaldo.position.z = 0.006;
  const arte = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, alto),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78, metalness: 0.02 }),
  );
  arte.position.z = 0.014;
  arte.receiveShadow = true;
  const vidrioC = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, alto),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.08, metalness: 0.05, clearcoat: 1.0,
    }),
  );
  vidrioC.position.z = 0.026;

  // 4 listones de madera biselados reales sobresaliendo 4.6 cm desde la pared
  const mkRail = (w, h, d, x, y, z, mat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  const zRail = profM / 2;
  const topR = mkRail(ancho + grosorM * 2, grosorM, profM, 0, alto / 2 + grosorM / 2, zRail, matMarco);
  const botR = mkRail(ancho + grosorM * 2, grosorM, profM, 0, -alto / 2 - grosorM / 2, zRail, matMarco);
  const izqR = mkRail(grosorM, alto, profM, -ancho / 2 - grosorM / 2, 0, zRail, matMarco);
  const derR = mkRail(grosorM, alto, profM, ancho / 2 + grosorM / 2, 0, zRail, matMarco);
  // Moldura escalonada frontal exterior + filete fino interior latón
  const topB = mkRail(ancho + grosorM * 2 + 0.012, 0.018, 0.014, 0, alto / 2 + grosorM + 0.002, profM + 0.002, matMarco);
  const botB = mkRail(ancho + grosorM * 2 + 0.012, 0.018, 0.014, 0, -alto / 2 - grosorM - 0.002, profM + 0.002, matMarco);
  const izqB = mkRail(0.018, alto + grosorM * 2 + 0.004, 0.014, -ancho / 2 - grosorM - 0.002, 0, profM + 0.002, matMarco);
  const derB = mkRail(0.018, alto + grosorM * 2 + 0.004, 0.014, ancho / 2 + grosorM + 0.002, 0, profM + 0.002, matMarco);
  const filT = mkRail(ancho + 0.010, 0.009, 0.016, 0, alto / 2 + 0.003, 0.022, matBiselInt);
  const filB = mkRail(ancho + 0.010, 0.009, 0.016, 0, -alto / 2 - 0.003, 0.022, matBiselInt);
  const filL = mkRail(0.009, alto, 0.016, -ancho / 2 - 0.003, 0, 0.022, matBiselInt);
  const filR = mkRail(0.009, alto, 0.016, ancho / 2 + 0.003, 0, 0.022, matBiselInt);

  grupo.add(respaldo, arte, vidrioC, topR, botR, izqR, derR, topB, botB, izqB, derB, filT, filB, filL, filR);
  return grupo;
}

/**
 * Escenario 1: Sala nocturna (4.8 × 3.2 × 2.8 m).
 * Rasgos de silueta: (1) paredes pizarra-azul con lambrín y zócalos oscuros (cero beige),
 * (2) ventana amplia con skyline nocturno iluminado y cortinas plisadas, (3) lámpara de pie 2700K
 * y sofá bajo oscuro que deja libre el centro para personajes y pedestales.
 */
export function crearEscenarioSalaNocturna({ conSofa = true, calidezInicial = 0.65 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'escenario_sala_nocturna';

  const ANCHO = 4.8;
  const FONDO = 3.2;
  const ALTO = 2.8;

  // 1. Piso de duela nogal oscuro satinado (#1f1916, roughness 0.58)
  const nogal = crearTexturaNogalOscuro({ base: '#211a16', semilla: 101, tablones: 8 });
  nogal.map.repeat.set(3, 2);
  nogal.bumpMap.repeat.set(3, 2);
  const piso = new THREE.Mesh(
    new THREE.PlaneGeometry(ANCHO + 1.2, FONDO + 2.4),
    new THREE.MeshStandardMaterial({
      map: nogal.map,
      bumpMap: nogal.bumpMap,
      bumpScale: 0.008,
      roughness: 0.58,
      metalness: 0.06,
    }),
  );
  piso.rotation.x = -Math.PI / 2;
  piso.position.z = 0.6;
  piso.receiveShadow = true;
  grupo.add(piso);

  // Alfombra tejida mate azul-pizarra que enmarca sofá y lámpara (recibe luz cálida y sombras)
  const texAlf = crearTexturaAlfombraTejida({ base: '#343b45', hilo: '#464f5c', borde: '#252b33', semilla: 31 });
  const alfombra = new THREE.Mesh(
    new THREE.BoxGeometry(3.40, 0.012, 2.20),
    new THREE.MeshStandardMaterial({
      map: texAlf.map,
      bumpMap: texAlf.bumpMap,
      bumpScale: 0.006,
      roughness: 0.92,
      metalness: 0.02,
    }),
  );
  alfombra.position.set(0.32, 0.006, -0.45);
  alfombra.receiveShadow = true;
  grupo.add(alfombra);

  // 2. Paredes pizarra-acero con lambrín y molduras (albedo calibrado para ACES nocturnal legible y saturación moderada)
  const texPared = crearTexturaParedPizarra('#28303b', 71);
  texPared.map.repeat.set(2.4, 1.4);
  texPared.bumpMap.repeat.set(2.4, 1.4);
  const matPared = new THREE.MeshStandardMaterial({
    map: texPared.map,
    bumpMap: texPared.bumpMap,
    bumpScale: 0.005,
    roughness: 0.85,
    metalness: 0.04,
  });
  const matZocalo = new THREE.MeshStandardMaterial({ color: 0x1d232b, roughness: 0.62, metalness: 0.14 });
  const matMoldura = new THREE.MeshStandardMaterial({ color: 0x313a46, roughness: 0.68, metalness: 0.08 });

  // Pared trasera con hueco de ventana real (x: -1.82..-0.58, y: 0.72..2.28)
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-ANCHO / 2, 0);
  wallShape.lineTo(ANCHO / 2, 0);
  wallShape.lineTo(ANCHO / 2, ALTO);
  wallShape.lineTo(-ANCHO / 2, ALTO);
  wallShape.closePath();

  const winHole = new THREE.Path();
  winHole.moveTo(-1.82, 0.72);
  winHole.lineTo(-0.58, 0.72);
  winHole.lineTo(-0.58, 2.28);
  winHole.lineTo(-1.82, 2.28);
  winHole.closePath();
  wallShape.holes.push(winHole);

  const paredTras = new THREE.Mesh(
    new THREE.ExtrudeGeometry(wallShape, { depth: 0.12, bevelEnabled: false }),
    matPared,
  );
  paredTras.position.set(0, 0, -FONDO / 2 - 0.12);
  paredTras.receiveShadow = true;
  grupo.add(paredTras);

  // Paredes laterales (izquierda y derecha)
  for (const sx of [-1, 1]) {
    const pLat = new THREE.Mesh(new THREE.BoxGeometry(0.12, ALTO, FONDO + 1.8), matPared);
    pLat.position.set(sx * (ANCHO / 2 + 0.06), ALTO / 2, 0.3);
    pLat.receiveShadow = true;
    grupo.add(pLat);

    const zocLat = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, FONDO + 1.8), matZocalo);
    zocLat.position.set(sx * (ANCHO / 2 - 0.015), 0.07, 0.3);
    grupo.add(zocLat);
  }

  // Techo oscuro mate para no rebotar luz crema
  const techo = new THREE.Mesh(
    new THREE.PlaneGeometry(ANCHO + 0.4, FONDO + 2.0),
    new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.94, metalness: 0.02 }),
  );
  techo.rotation.x = Math.PI / 2;
  techo.position.set(0, ALTO, 0.3);
  grupo.add(techo);

  // Zócalo y cornisa trasera
  const zocTras = new THREE.Mesh(new THREE.BoxGeometry(ANCHO, 0.14, 0.032), matZocalo);
  zocTras.position.set(0, 0.07, -FONDO / 2 + 0.016);
  const corTras = new THREE.Mesh(new THREE.BoxGeometry(ANCHO, 0.09, 0.055), matMoldura);
  corTras.position.set(0, ALTO - 0.045, -FONDO / 2 + 0.025);
  grupo.add(zocTras, corTras);

  // Paneles de lambrín bajo en el lado derecho de la pared trasera
  for (const px of [-0.05, 0.85, 1.75]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 0.018), matMoldura);
    panel.position.set(px, 0.45, -FONDO / 2 + 0.01);
    const liston = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.035, 0.028), matZocalo);
    liston.position.set(px, 0.78, -FONDO / 2 + 0.014);
    grupo.add(panel, liston);
  }

  // 3. Ventana nocturna en x = -1.2, z = -1.55 con skyline urbano y cortinas plisadas
  const cxV = -1.2;
  const cyV = 1.5;
  const wV = 1.24;
  const hV = 1.56;
  const texCiudad = crearTexturaCiudadNocturna(27, { calida: true });
  const fondoCiudad = new THREE.Mesh(
    new THREE.PlaneGeometry(wV + 0.08, hV + 0.08),
    new THREE.MeshBasicMaterial({ map: texCiudad }),
  );
  fondoCiudad.position.set(cxV, cyV, -FONDO / 2 - 0.14);
  grupo.add(fondoCiudad);

  // Marco y travesaños oscuros de ventana
  const matMarcoV = new THREE.MeshStandardMaterial({ color: 0x0d1523, metalness: 0.35, roughness: 0.42 });
  const marcoSup = new THREE.Mesh(new THREE.BoxGeometry(wV + 0.16, 0.075, 0.18), matMarcoV);
  marcoSup.position.set(cxV, cyV + hV / 2 + 0.02, -FONDO / 2 - 0.04);
  const marcoInf = new THREE.Mesh(new THREE.BoxGeometry(wV + 0.22, 0.055, 0.18), matMarcoV);
  marcoInf.position.set(cxV, cyV - hV / 2 - 0.01, -FONDO / 2 - 0.04);
  const parteluzV = new THREE.Mesh(new THREE.BoxGeometry(0.035, hV, 0.04), matMarcoV);
  parteluzV.position.set(cxV, cyV, -FONDO / 2 - 0.04);
  const parteluzH = new THREE.Mesh(new THREE.BoxGeometry(wV, 0.035, 0.04), matMarcoV);
  parteluzH.position.set(cxV, cyV + 0.1, -FONDO / 2 - 0.04);
  for (const sx of [-1, 1]) {
    const jamba = new THREE.Mesh(new THREE.BoxGeometry(0.075, hV + 0.06, 0.18), matMarcoV);
    jamba.position.set(cxV + sx * (wV / 2 + 0.02), cyV, -FONDO / 2 - 0.04);
    grupo.add(jamba);
  }
  grupo.add(marcoSup, marcoInf, parteluzV, parteluzH);

  // Vidrio frío reflectante sutil
  const vidrio = new THREE.Mesh(
    new THREE.PlaneGeometry(wV, hV),
    new THREE.MeshPhysicalMaterial({
      color: 0x0f2544,
      transparent: true,
      opacity: 0.18,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
    }),
  );
  vidrio.position.set(cxV, cyV, -FONDO / 2 - 0.02);
  grupo.add(vidrio);

  // Barra metálica con soportes de pared y cortinas plisadas colgadas con anillas doradas reales
  const matBarra = new THREE.MeshStandardMaterial({ color: 0xc9a048, metalness: 0.84, roughness: 0.24 });
  const barraY = cyV + hV / 2 + 0.13;
  const barraZ = -FONDO / 2 + 0.105;
  const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, wV + 0.72, 24), matBarra);
  barra.rotation.z = Math.PI / 2;
  barra.position.set(cxV, barraY, barraZ);
  grupo.add(barra);
  // 3 ménsulas de pared fuera de los paños de cortina (plato, vástago y abrazadera)
  for (const bx of [cxV - (wV / 2 + 0.31), cxV, cxV + (wV / 2 + 0.31)]) {
    const plato = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.012, 20), matBarra);
    plato.rotation.x = Math.PI / 2;
    plato.position.set(bx, barraY, -FONDO / 2 + 0.006);
    const vastago = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.010, 0.105, 14), matBarra);
    vastago.rotation.x = Math.PI / 2;
    vastago.position.set(bx, barraY, -FONDO / 2 + 0.0525);
    const abrazadera = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.0055, 14, 24), matBarra);
    abrazadera.rotation.y = Math.PI / 2;
    abrazadera.position.set(bx, barraY, barraZ);
    grupo.add(plato, vastago, abrazadera);
  }
  const anchoCortina = 0.44;
  const altoCortina = 2.40;
  for (const sx of [-1, 1]) {
    const remate = new THREE.Mesh(new THREE.SphereGeometry(0.028, 18, 14), matBarra);
    remate.position.set(cxV + sx * (wV / 2 + 0.37), barraY, barraZ);
    const cxCort = cxV + sx * (wV / 2 + 0.06);
    const cortina = crearCortinaPlisada({ ancho: anchoCortina, alto: altoCortina, color: 0x263140, lado: sx, pliegues: 3.5 });
    // El borde superior de la tela sube hasta barraY - 0.006 (toca la barra, 0 hueco oscuro)
    cortina.position.set(cxCort, barraY - 0.006 - altoCortina / 2, barraZ);
    grupo.add(remate, cortina);

    // 6 anillas doradas reales abrazando la barra y prendidas al borde superior de la cortina
    const nAnillas = 6;
    for (let k = 0; k < nAnillas; k += 1) {
      const u = 0.07 + (k / (nAnillas - 1)) * 0.86;
      const ax = cxCort + (u - 0.5) * anchoCortina;
      const anilla = new THREE.Mesh(new THREE.TorusGeometry(0.023, 0.0046, 16, 28), matBarra);
      anilla.rotation.y = Math.PI / 2;
      anilla.position.set(ax, barraY - 0.003, barraZ);
      const pinza = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.020, 12), matBarra);
      pinza.position.set(ax, barraY - 0.024, barraZ);
      grupo.add(anilla, pinza);
    }
  }

  // 4. Lámpara de pie cálida 2700K en x = -1.35, z = -1.05 (regulable para Beat 15)
  const lampara = new THREE.Group();
  lampara.name = 'lampara_pie_calida';
  const matHierro = new THREE.MeshStandardMaterial({ color: 0x121923, metalness: 0.72, roughness: 0.36 });
  const matLaton = new THREE.MeshStandardMaterial({ color: 0xc99c45, metalness: 0.88, roughness: 0.26 });
  const baseL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.04, 32), matHierro);
  baseL.position.y = 0.02;
  const collarL = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.075, 0.055, 24), matLaton);
  collarL.position.y = 0.065;
  const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 1.48, 20), matLaton);
  mastil.position.y = 0.82;
  mastil.castShadow = true;

  const texPant = crearTexturaTela({ base: '#dfbe92', trama: '#c9a678', semilla: 83, paso: 4, contraste: 10, vertical: false });
  texPant.map.repeat.set(3, 2);
  texPant.bumpMap.repeat.set(3, 2);
  const matPantalla = new THREE.MeshStandardMaterial({
    map: texPant.map,
    bumpMap: texPant.bumpMap,
    bumpScale: 0.0025,
    emissive: 0xffbe76,
    emissiveIntensity: 0.85 * calidezInicial,
    roughness: 0.94,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const pantalla = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.34, 32, 1, true), matPantalla);
  pantalla.position.y = 1.62;
  // Portalámparas, bombilla cálida y estructura araña de 3 varillas visibles desde plano picado
  const casquilloL = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.020, 0.075, 18), matLaton);
  casquilloL.position.y = 1.565;
  const cuelloBomb = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.026, 16), matHierro);
  cuelloBomb.position.y = 1.610;
  const focoCalido = new THREE.Mesh(
    new THREE.SphereGeometry(0.044, 18, 14),
    new THREE.MeshStandardMaterial({
      color: 0xfff0cc,
      emissive: 0xffd28a,
      emissiveIntensity: 2.2 * Math.max(0.5, calidezInicial),
      roughness: 0.25,
      metalness: 0.05,
    }),
  );
  focoCalido.scale.set(1, 1.18, 1);
  focoCalido.position.y = 1.655;
  const centroArana = new THREE.Mesh(new THREE.TorusGeometry(0.020, 0.0055, 10, 20), matLaton);
  centroArana.rotation.x = Math.PI / 2;
  centroArana.position.y = 1.755;
  const ejeArana = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.17, 10), matLaton);
  ejeArana.position.y = 1.685;
  const remateArana = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), matLaton);
  remateArana.position.y = 1.765;
  const aroSup = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.008, 10, 32), matLaton);
  aroSup.rotation.x = Math.PI / 2;
  aroSup.position.y = 1.79;
  const aroInf = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.008, 10, 32), matLaton);
  aroInf.rotation.x = Math.PI / 2;
  aroInf.position.y = 1.45;
  const cadenita = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.12, 8), matLaton);
  cadenita.position.set(0.06, 1.39, 0.05);
  const bolita = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), matLaton);
  bolita.position.set(0.06, 1.32, 0.05);
  lampara.add(baseL, collarL, mastil, pantalla, casquilloL, cuelloBomb, focoCalido, centroArana, ejeArana, remateArana, aroSup, aroInf, cadenita, bolita);
  // 3 varillas radiales doradas de sujeción (spider fitter) desde el aro central al aro superior
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2 + 0.42;
    const pIn = new THREE.Vector3(Math.cos(a) * 0.018, 1.755, Math.sin(a) * 0.018);
    const pOut = new THREE.Vector3(Math.cos(a) * 0.16, 1.788, Math.sin(a) * 0.16);
    const varilla = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.LineCurve3(pIn, pOut), 4, 0.0042, 8, false),
      matLaton,
    );
    lampara.add(varilla);
  }
  lampara.position.set(-1.12, 0.012, -1.05);
  grupo.add(lampara);

  const luzLampara = new THREE.PointLight(0xead0a8, 2.3 * calidezInicial, 6.8, 1.4);
  luzLampara.position.set(-1.12, 1.56, -0.82);
  // PointLight cálida suave dentro de la pantalla que baña la pared trasera y el brazo del sofá
  const luzPantalla = new THREE.PointLight(0xe6c89a, 6.8 * calidezInicial, 8.6, 1.1);
  luzPantalla.position.set(-0.98, 1.58, -1.04);
  // Cono cálido inferior bajo la pantalla que baña suavemente la alfombra tejida y patas del sofá
  const luzAlfombra = new THREE.PointLight(0xe6c89a, 2.2 * calidezInicial, 4.8, 1.25);
  luzAlfombra.position.set(-0.96, 1.28, -0.92);
  grupo.add(luzLampara, luzPantalla, luzAlfombra);

  // Luz azul fría tenue entrando por la ventana
  const luzVentana = new THREE.PointLight(0x88a2bd, 1.45, 5.8, 1.4);
  luzVentana.position.set(cxV, 1.55, -1.05);
  grupo.add(luzVentana);

  // 5. Sofá bajo oscuro al fondo derecho (sin invadir el centro) + cuadro en la pared
  if (conSofa) {
    const sofa = new THREE.Group();
    sofa.name = 'sofa_nocturno';
    const telaSofa = crearTexturaTela({ base: '#343f4f', trama: '#4d5b70', semilla: 92, paso: 5, contraste: 22, vertical: false });
    telaSofa.map.repeat.set(3.5, 3.5);
    telaSofa.bumpMap.repeat.set(3.5, 3.5);
    const telaSofaOsc = crearTexturaTela({ base: '#262f3b', trama: '#384456', semilla: 97, paso: 5, contraste: 18, vertical: false });
    telaSofaOsc.map.repeat.set(3.5, 3.5);
    telaSofaOsc.bumpMap.repeat.set(3.5, 3.5);
    const matTela = new THREE.MeshStandardMaterial({
      map: telaSofa.map,
      bumpMap: telaSofa.bumpMap,
      bumpScale: 0.0055,
      roughness: 0.95,
      metalness: 0.0,
    });
    const matTelaOsc = new THREE.MeshStandardMaterial({
      map: telaSofaOsc.map,
      bumpMap: telaSofaOsc.bumpMap,
      bumpScale: 0.005,
      roughness: 0.96,
      metalness: 0.0,
    });
    const matCostura = new THREE.MeshStandardMaterial({ color: 0x1c232d, roughness: 0.92, metalness: 0.0 });
    const matMaderaS = new THREE.MeshStandardMaterial({ color: 0x6b472d, roughness: 0.46, metalness: 0.08 });
    const matCasquilloLaton = new THREE.MeshStandardMaterial({ color: 0xd9b056, roughness: 0.24, metalness: 0.86 });

    const zocaloS = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.08, 0.72), matMaderaS);
    zocaloS.position.y = 0.18;
    zocaloS.castShadow = true;
    zocaloS.receiveShadow = true;
    const texSombraPata = crearTexturaSombraContacto(0.84);
    const matSombraPata = new THREE.MeshBasicMaterial({ map: texSombraPata, transparent: true, depthWrite: false });
    const sombraSofa = new THREE.Mesh(
      new THREE.PlaneGeometry(2.18, 1.04),
      new THREE.MeshBasicMaterial({ map: crearTexturaSombraContacto(0.76), transparent: true, depthWrite: false }),
    );
    sombraSofa.rotation.x = -Math.PI / 2;
    sombraSofa.position.set(0, 0.002, 0);
    sofa.add(sombraSofa);
    for (const sx of [-0.8, 0.8]) {
      for (const sz of [-0.28, 0.28]) {
        const px = sx * 1.05;
        const pataMadera = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.106, 20), matMaderaS);
        pataMadera.position.set(px, 0.095, sz);
        pataMadera.castShadow = true;
        pataMadera.receiveShadow = true;
        const casquillo = new THREE.Mesh(new THREE.CylinderGeometry(0.0265, 0.022, 0.042, 20), matCasquilloLaton);
        casquillo.position.set(px, 0.021, sz);
        casquillo.castShadow = true;
        const discoSombra = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), matSombraPata);
        discoSombra.rotation.x = -Math.PI / 2;
        discoSombra.position.set(px, 0.0025, sz);
        sofa.add(pataMadera, casquillo, discoSombra);
      }
      const geoBrazo = new THREE.ExtrudeGeometry(formaRedondeada(0.18, 0.56, 0.045), {
        depth: 0.72, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.018, bevelSegments: 3,
      });
      geoBrazo.center();
      const brazo = new THREE.Mesh(geoBrazo, matTelaOsc);
      brazo.position.set(sx * 1.05, 0.44, 0);
      brazo.castShadow = true;
      sofa.add(brazo);
    }

    // 2 cojines de asiento biselados
    for (const sx of [-0.39, 0.39]) {
      const geoC = new THREE.ExtrudeGeometry(formaRedondeada(0.75, 0.16, 0.045), {
        depth: 0.62, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 3,
      });
      geoC.center();
      const cojin = new THREE.Mesh(geoC, matTela);
      cojin.position.set(sx, 0.31, 0.03);
      cojin.castShadow = true;
      cojin.receiveShadow = true;
      sofa.add(cojin);

      const geoR = new THREE.ExtrudeGeometry(formaRedondeada(0.74, 0.44, 0.055), {
        depth: 0.16, bevelEnabled: true, bevelThickness: 0.028, bevelSize: 0.022, bevelSegments: 3,
      });
      geoR.center();
      const respaldo = new THREE.Mesh(geoR, matTela);
      respaldo.position.set(sx, 0.61, -0.25);
      respaldo.rotation.x = -0.14;
      respaldo.castShadow = true;
      respaldo.receiveShadow = true;
      sofa.add(respaldo);

      // Costuras/ribete de tapicería y 2 botones hundidos por cojín para silueta textil real
      const ribeteAs = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.010, 0.012), matCostura);
      ribeteAs.position.set(sx, 0.39, 0.355);
      const ribeteRe = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.010, 0.012), matCostura);
      ribeteRe.position.set(sx, 0.84, -0.27);
      sofa.add(ribeteAs, ribeteRe);
      for (const bx of [-0.18, 0.18]) {
        const boton = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 10), matCostura);
        boton.scale.set(1, 1, 0.45);
        boton.position.set(sx + bx, 0.62, -0.155);
        boton.rotation.x = -0.14;
        sofa.add(boton);
      }
    }
    const cajaTras = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.54, 0.12), matTelaOsc);
    cajaTras.position.set(0, 0.48, -0.34);
    sofa.add(cajaTras, zocaloS);

    // Cojín decorativo mostaza apagado con trama de tela mate
    const telaAlm = crearTexturaTela({ base: '#7d6030', trama: '#96763f', semilla: 109, paso: 4, contraste: 20, vertical: false });
    telaAlm.map.repeat.set(2.5, 2.5);
    telaAlm.bumpMap.repeat.set(2.5, 2.5);
    const geoAlm = new THREE.ExtrudeGeometry(formaRedondeada(0.32, 0.30, 0.06), {
      depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 3,
    });
    geoAlm.center();
    const alm = new THREE.Mesh(
      geoAlm,
      new THREE.MeshStandardMaterial({ map: telaAlm.map, bumpMap: telaAlm.bumpMap, bumpScale: 0.005, roughness: 0.96, metalness: 0.0 }),
    );
    alm.position.set(0.55, 0.52, -0.06);
    alm.rotation.set(-0.22, -0.32, 0.14);
    sofa.add(alm);

    sofa.position.set(0.92, 0.012, -1.16);
    grupo.add(sofa);
  }

  const cuadro = crearCuadroPared({ ancho: 0.78, alto: 0.52 });
  cuadro.position.set(0.95, 1.72, -FONDO / 2 + 0.02);
  grupo.add(cuadro);

  return {
    grupo,
    lampara,
    luzLampara,
    luzVentana,
    setCalidez(k = 0.65) {
      const v = Math.max(0.15, Math.min(1.6, k));
      matPantalla.emissiveIntensity = 1.15 * v;
      luzLampara.intensity = 2.6 * v;
      luzLampara.color.set(v > 1.0 ? 0xffcf8a : 0xffcb85);
      luzPantalla.intensity = 7.6 * v;
      luzAlfombra.intensity = 2.4 * v;
    },
    actualizar(t) {
      const pulso = 0.06 * Math.sin(t * 2.1);
      luzLampara.intensity = luzLampara.intensity * 0.98 + (2.6 * calidezInicial + pulso) * 0.02;
      luzPantalla.intensity = luzPantalla.intensity * 0.98 + (7.6 * calidezInicial + pulso * 1.5) * 0.02;
      luzAlfombra.intensity = luzAlfombra.intensity * 0.98 + (2.4 * calidezInicial + pulso * 0.8) * 0.02;
    },
  };
}

/** Display OLED compacto de reloj digital 03:17 para buró nocturno. */
function crearModuloHoraDigital(texto = '03:17') {
  const g = new THREE.Group();
  const geo = new THREE.ExtrudeGeometry(formaRedondeada(0.16, 0.072, 0.012), {
    depth: 0.048, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 3,
  });
  geo.center();
  const cuerpo = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ color: 0x101722, metalness: 0.55, roughness: 0.34 }),
  );
  cuerpo.castShadow = true;

  const { lienzo, ctx } = crearCanvas(320, 144);
  ctx.fillStyle = '#070c14';
  ctx.fillRect(0, 0, 320, 144);
  ctx.strokeStyle = 'rgba(239,68,68,0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 304, 128);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ff6b6b';
  ctx.font = '900 84px monospace';
  ctx.fillText(texto, 160, 76);
  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  const cara = new THREE.Mesh(
    new THREE.PlaneGeometry(0.145, 0.06),
    new THREE.MeshBasicMaterial({ map: tex }),
  );
  cara.position.z = 0.033;
  g.add(cuerpo, cara);
  apoyarEnY(g, 0);
  return g;
}

/**
 * Escenario 2: Recámara de madrugada (3.6 × 3.0 × 2.6 m).
 * Reutiliza crearCama, crearAlmohada (dormitorio.js) y crearDespertador (mostrador.js) a 03:17.
 */
export function crearEscenarioCuartoMadrugada() {
  const grupo = new THREE.Group();
  grupo.name = 'escenario_cuarto_madrugada';

  const ANCHO = 3.6;
  const FONDO = 3.0;
  const ALTO = 2.6;

  // Piso y alfombra oscura
  const nogal = crearTexturaNogalOscuro({ base: '#1a1412', semilla: 88, tablones: 7 });
  nogal.map.repeat.set(2.5, 2.2);
  nogal.bumpMap.repeat.set(2.5, 2.2);
  const piso = new THREE.Mesh(
    new THREE.PlaneGeometry(ANCHO + 1.2, FONDO + 2.0),
    new THREE.MeshStandardMaterial({
      map: nogal.map,
      bumpMap: nogal.bumpMap,
      bumpScale: 0.008,
      roughness: 0.62,
      metalness: 0.05,
    }),
  );
  piso.rotation.x = -Math.PI / 2;
  piso.position.z = 0.35;
  piso.receiveShadow = true;
  grupo.add(piso);

  const alfombra = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.012, 1.85),
    new THREE.MeshStandardMaterial({ color: 0x1c2028, roughness: 0.96 }),
  );
  alfombra.position.set(-0.2, 0.006, 0.25);
  alfombra.receiveShadow = true;
  grupo.add(alfombra);

  // Paredes pizarra-acero mate (albedo ligeramente más claro para que la cabecera de nogal y el cuadro se recorten nítidos)
  const texP = crearTexturaParedPizarra('#364456', 113);
  const matPared = new THREE.MeshStandardMaterial({
    map: texP.map, bumpMap: texP.bumpMap, bumpScale: 0.004, roughness: 0.92, metalness: 0.0,
  });
  const matZocalo = new THREE.MeshStandardMaterial({ color: 0x1d232b, roughness: 0.7, metalness: 0.1 });

  const paredTras = new THREE.Mesh(new THREE.BoxGeometry(ANCHO + 0.4, ALTO, 0.12), matPared);
  paredTras.position.set(0, ALTO / 2, -FONDO / 2 - 0.06);
  paredTras.receiveShadow = true;
  const zocTras = new THREE.Mesh(new THREE.BoxGeometry(ANCHO + 0.2, 0.13, 0.03), matZocalo);
  zocTras.position.set(0, 0.065, -FONDO / 2 + 0.015);
  grupo.add(paredTras, zocTras);

  // Pared izquierda con ventana de luna fría y cortina plisada
  const wallLat = new THREE.Shape();
  wallLat.moveTo(-FONDO / 2, 0);
  wallLat.lineTo(FONDO / 2 + 0.8, 0);
  wallLat.lineTo(FONDO / 2 + 0.8, ALTO);
  wallLat.lineTo(-FONDO / 2, ALTO);
  wallLat.closePath();
  const winL = new THREE.Path();
  winL.moveTo(-0.78, 0.82);
  winL.lineTo(0.28, 0.82);
  winL.lineTo(0.28, 2.18);
  winL.lineTo(-0.78, 2.18);
  winL.closePath();
  wallLat.holes.push(winL);
  const paredIzq = new THREE.Mesh(
    new THREE.ExtrudeGeometry(wallLat, { depth: 0.12, bevelEnabled: false }),
    matPared,
  );
  paredIzq.rotation.y = Math.PI / 2;
  paredIzq.position.set(-ANCHO / 2 - 0.12, 0, 0);
  paredIzq.receiveShadow = true;
  grupo.add(paredIzq);

  const cieloL = new THREE.Mesh(
    new THREE.PlaneGeometry(1.14, 1.44),
    new THREE.MeshBasicMaterial({ map: crearTexturaCiudadNocturna(45, { calida: false }) }),
  );
  cieloL.rotation.y = Math.PI / 2;
  cieloL.position.set(-ANCHO / 2 - 0.14, 1.5, 0.25);
  grupo.add(cieloL);

  const cortinaIzq = crearCortinaPlisada({ ancho: 0.48, alto: 1.78, color: 0x20324a, lado: 1, pliegues: 3.5 });
  cortinaIzq.rotation.y = Math.PI / 2;
  cortinaIzq.position.set(-ANCHO / 2 + 0.09, 1.38, -0.45);
  grupo.add(cortinaIzq);

  // Pared derecha de cierre oscuro
  const paredDer = new THREE.Mesh(new THREE.BoxGeometry(0.12, ALTO, FONDO + 1.4), matPared);
  paredDer.position.set(ANCHO / 2 + 0.06, ALTO / 2, 0.2);
  grupo.add(paredDer);

  const cuadroM = crearCuadroPared({ ancho: 0.64, alto: 0.44 });
  cuadroM.position.set(-0.52, 1.66, -FONDO / 2 + 0.02);
  grupo.add(cuadroM);

  // Cama reutilizada de piezas_directo/dormitorio.js con telas 100% mate (algodón tejido, sin brillo plástico/cera)
  const texCobija = crearTexturaTela({ base: '#2c3d54', trama: '#3a4e68', semilla: 121, paso: 4, contraste: 18, vertical: false });
  texCobija.map.repeat.set(4, 4);
  texCobija.bumpMap.repeat.set(4, 4);
  const texSabana = crearTexturaTela({ base: '#b8c1ce', trama: '#cbd3de', semilla: 127, paso: 3, contraste: 10, vertical: false });
  texSabana.map.repeat.set(3, 3);
  texSabana.bumpMap.repeat.set(3, 3);
  const nogalCama = crearTexturaNogalOscuro({ base: '#4a3526', semilla: 131, tablones: 3 });

  const camaObj = crearCama({
    cobija: 0x2c3d54,
    sabana: 0xb8c1ce,
    madera: 0x4a3526,
    tapada: true,
    bulto: 0.34,
  });
  camaObj.grupo.traverse((obj) => {
    if (obj.isMesh && obj.material && obj.material.color) {
      const c = obj.material.color;
      if (c.r > 0.55 && c.g > 0.45 && c.b < 0.42) {
        obj.visible = false;
        return;
      }
      const lum = c.r * 0.299 + c.g * 0.587 + c.b * 0.114;
      if (lum > 0.45) {
        // Sábana de algodón mate suave (sin apariencia de lámina plástica blanca brillante)
        obj.material = new THREE.MeshStandardMaterial({
          map: texSabana.map,
          bumpMap: texSabana.bumpMap,
          bumpScale: 0.0045,
          roughness: 0.97,
          metalness: 0.0,
        });
      } else if (c.b > c.r * 1.15 && lum > 0.12) {
        // Edredón / cobija azul mate tejido con caída natural (sin brillo cera)
        obj.material = new THREE.MeshStandardMaterial({
          map: texCobija.map,
          bumpMap: texCobija.bumpMap,
          bumpScale: 0.0055,
          roughness: 0.96,
          metalness: 0.0,
        });
      } else if (c.r > c.b * 1.1 && lum < 0.35) {
        // Madera nogal visible en cabecera/postes/piesera
        obj.material = new THREE.MeshStandardMaterial({
          map: nogalCama.map,
          bumpMap: nogalCama.bumpMap,
          bumpScale: 0.004,
          roughness: 0.62,
          metalness: 0.04,
        });
      }
      obj.receiveShadow = true;
    }
  });
  camaObj.grupo.position.set(-0.52, 0, -0.35);
  apoyarEnY(camaObj.grupo, 0);
  grupo.add(camaObj.grupo);

  // Manta/pie de cama tejida mate doblada a los pies con pliegues orgánicos suaves (rompe uniformidad de la cobija)
  const geoManta = new THREE.PlaneGeometry(1.42, 0.58, 36, 16);
  const pm = geoManta.attributes.position;
  for (let i = 0; i < pm.count; i += 1) {
    const u = pm.getX(i) / 1.42;
    const v = pm.getY(i) / 0.58;
    const caida = Math.abs(u) > 0.42 ? -0.14 * Math.pow((Math.abs(u) - 0.42) / 0.08, 1.4) : 0;
    const pliegue = Math.sin(u * 19 + v * 4) * 0.010 + Math.cos(v * 14) * 0.006;
    pm.setZ(i, caida + pliegue);
  }
  geoManta.computeVertexNormals();
  const texManta = crearTexturaTela({ base: '#1e2c3f', trama: '#2c3d54', semilla: 139, paso: 5, contraste: 24, vertical: true });
  texManta.map.repeat.set(3, 1.5);
  texManta.bumpMap.repeat.set(3, 1.5);
  const mantaPie = new THREE.Mesh(
    geoManta,
    new THREE.MeshStandardMaterial({
      map: texManta.map, bumpMap: texManta.bumpMap, bumpScale: 0.006, roughness: 0.97, metalness: 0.0, side: THREE.DoubleSide,
    }),
  );
  mantaPie.rotation.x = -Math.PI / 2;
  mantaPie.position.set(-0.52, 0.585, 0.24);
  mantaPie.castShadow = true;
  mantaPie.receiveShadow = true;
  grupo.add(mantaPie);

  // Almohada rectangular mullida mate con tela tejida y costura perimetral (no esfera lisa fundida con sábana)
  const texAlm = crearTexturaTela({ base: '#50647e', trama: '#607694', semilla: 149, paso: 4, contraste: 14, vertical: false });
  texAlm.map.repeat.set(2, 2);
  texAlm.bumpMap.repeat.set(2, 2);
  const geoAlm = new THREE.ExtrudeGeometry(formaRedondeada(0.62, 0.36, 0.085), {
    depth: 0.082, bevelEnabled: true, bevelThickness: 0.036, bevelSize: 0.032, bevelSegments: 5,
  });
  geoAlm.rotateX(Math.PI / 2);
  geoAlm.center();
  const alm = new THREE.Mesh(
    geoAlm,
    new THREE.MeshStandardMaterial({
      map: texAlm.map, bumpMap: texAlm.bumpMap, bumpScale: 0.0045, roughness: 0.97, metalness: 0.0,
    }),
  );
  alm.position.set(-0.52, 0.625, -1.03);
  alm.rotation.x = 0.08;
  alm.castShadow = true;
  alm.receiveShadow = true;
  grupo.add(alm);

  // Buró nogal medio legible en estudio nocturno (y = 0..0.62, sin empastarse en negro)
  const buro = new THREE.Group();
  buro.name = 'buro_nocturno';
  const nogalB = crearTexturaNogalOscuro({ base: '#4c382a', semilla: 64, tablones: 2 });
  const matBuro = new THREE.MeshStandardMaterial({
    map: nogalB.map, bumpMap: nogalB.bumpMap, bumpScale: 0.004, roughness: 0.56, metalness: 0.06,
  });
  const matCajon = new THREE.MeshStandardMaterial({
    color: 0x5c4433, roughness: 0.54, metalness: 0.06,
  });
  const matJuntaB = new THREE.MeshStandardMaterial({ color: 0x1a120d, roughness: 0.9 });
  const matHerraje = new THREE.MeshStandardMaterial({ color: 0xdcb352, metalness: 0.88, roughness: 0.24 });

  const cuerpoB = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.44), matBuro);
  cuerpoB.position.y = 0.38;
  cuerpoB.castShadow = true;
  cuerpoB.receiveShadow = true;
  const tapaB = new THREE.Mesh(
    new THREE.ExtrudeGeometry(formaRedondeada(0.60, 0.48, 0.018), {
      depth: 0.028, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2,
    }).rotateX(Math.PI / 2).center(),
    matCajon,
  );
  tapaB.position.y = 0.60;
  tapaB.castShadow = true;
  tapaB.receiveShadow = true;
  buro.add(cuerpoB, tapaB);

  // 2 cajones biselados legibles con ranura oscura y tiradores de latón
  for (const cy of [0.47, 0.29]) {
    const marcoC = new THREE.Mesh(new THREE.BoxGeometry(0.505, 0.162, 0.012), matJuntaB);
    marcoC.position.set(0, cy, 0.220);
    const cajon = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.142, 0.022), matCajon);
    cajon.position.set(0, cy, 0.228);
    const tirador = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.022, 16), matHerraje);
    tirador.rotation.x = Math.PI / 2;
    tirador.position.set(0, cy, 0.246);
    buro.add(marcoC, cajon, tirador);
  }
  for (const sx of [-0.22, 0.22]) {
    for (const sz of [-0.16, 0.16]) {
      const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.014, 0.17, 14), matBuro);
      pata.position.set(sx, 0.085, sz);
      pata.castShadow = true;
      buro.add(pata);
    }
  }
  buro.position.set(0.76, 0, -1.06);
  apoyarEnY(buro, 0);
  grupo.add(buro);

  const boxBuro = new THREE.Box3().setFromObject(buro);
  const topBuroY = boxBuro.max.y;

  // Solo un reloj digital limpio 03:17 (sin encimar despertador analógico encima)
  const relojDig = crearModuloHoraDigital('03:17');
  relojDig.scale.setScalar(1.38);
  relojDig.position.set(0.62, topBuroY, -1.05);
  relojDig.rotation.set(-0.08, -0.18, 0);
  apoyarEnY(relojDig, topBuroY);
  grupo.add(relojDig);
  const desp = { grupo: new THREE.Group() };

  // Celular boca arriba sobre el buró (pantalla llamada_madrugada, sin cápsulas rojas sueltas)
  const telBuro = crearTelefonoProcedural({
    colorMarco: '#94a3b8',
    colorFunda: '#1a4954',
    alto: 0.25,
    pantalla: 'llamada_madrugada',
    brillo: 1.05,
    conBase: false,
  });
  telBuro.grupo.rotation.set(-Math.PI / 2, 0, -0.16);
  telBuro.grupo.position.set(0.90, topBuroY + 0.02, -0.96);
  apoyarEnY(telBuro.grupo, topBuroY);
  telBuro.alumbrar(0.55);
  grupo.add(telBuro.grupo);

  const ondas = { grupo: new THREE.Group(), poner() {} };

  // Luz lunar fría lateral + baño azulado suave en la pared trasera + acento cálido sobre buró
  const luzLuna = new THREE.PointLight(0x8fb0d4, 3.1, 7.2, 1.35);
  luzLuna.position.set(-1.15, 2.05, 0.55);
  const luzParedTras = new THREE.PointLight(0x526e94, 2.2, 5.4, 1.4);
  luzParedTras.position.set(-0.35, 1.85, -0.45);
  const luzReloj = new THREE.PointLight(0xdcb4ac, 1.15, 2.8, 1.5);
  luzReloj.position.set(0.75, topBuroY + 0.36, -0.58);
  grupo.add(luzLuna, luzParedTras, luzReloj);

  return {
    grupo,
    cama: camaObj,
    despertador: desp,
    relojDigital: relojDig,
    telefono: telBuro,
    ondas,
    topBuroY,
    actualizar(t, vibrar = 1) {
      ondas.poner(0.75 * vibrar, t);
      telBuro.grupo.position.x = 0.91 + 0.004 * vibrar * Math.sin(t * 42);
    },
  };
}
