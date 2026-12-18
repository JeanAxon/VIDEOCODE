// Efectos visuales deterministas con semilla fija (semilla = 1930) para buffett_como_respirar
import * as THREE from 'three';
import { crearAleatorio, crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';
import { PALETA_BUFFETT, crearPiezaToon, sujetar } from './paleta.js';

/**
 * Fichas negras con garabatos de "fórmulas secretas" que caen en Beat 01 y rebotan fuera de cuadro.
 */
export function crearFichasFormulas(semilla = 1930) {
  const grupo = new THREE.Group();
  grupo.name = 'fx_fichas_formulas';
  const rand = crearAleatorio(semilla);

  const simbolos = ['∑x²', 'Δ%', 'σ³', '∫dt', 'α/β', 'ƒ(x)'];
  const fichas = [];

  for (let i = 0; i < 6; i++) {
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 160;
    const c = canvas.getContext('2d');
    c.fillStyle = '#1A1B1E';
    c.fillRect(0, 0, 160, 160);
    c.strokeStyle = '#E0A43B';
    c.lineWidth = 8;
    c.strokeRect(8, 8, 144, 144);
    c.fillStyle = '#FFFBF2';
    c.font = '900 62px "Bahnschrift", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(simbolos[i], 80, 84);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const malla = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.62, 0.1),
      crearMaterialToon(0xffffff, tex)
    );
    malla.castShadow = true;
    agregarAristasNegras(malla, { anguloUmbral: 22, color: PALETA_BUFFETT.tinta });

    const lado = i % 2 === 0 ? -1 : 1;
    fichas.push({
      malla,
      xInicio: lado * (0.9 + rand() * 1.1),
      zInicio: (rand() - 0.5) * 1.1,
      dirSalidaX: lado * (2.6 + rand() * 1.2),
      retraso: i * 0.08,
      velRot: (rand() > 0.5 ? 1 : -1) * (3.2 + rand() * 2.5),
    });
    grupo.add(malla);
  }

  function actualizar(progresoLocal) {
    if (progresoLocal <= 0 || progresoLocal >= 1) {
      grupo.visible = false;
      return;
    }
    grupo.visible = true;
    for (const f of fichas) {
      const p = sujetar((progresoLocal - f.retraso) / 0.55, 0, 1);
      if (p <= 0 || p >= 1) {
        f.malla.visible = false;
        continue;
      }
      f.malla.visible = true;
      if (p < 0.42) {
        // Caída hacia la copa del árbol
        const q = p / 0.42;
        f.malla.position.set(
          f.xInicio,
          5.2 - q * q * 3.1,
          f.zInicio
        );
        f.malla.scale.setScalar(Math.min(1, q * 2.5));
      } else {
        // Rebote limpio hacia afuera y encogimiento a 0
        const q = (p - 0.42) / 0.58;
        f.malla.position.set(
          f.xInicio + f.dirSalidaX * q,
          2.1 + Math.sin(q * Math.PI) * 1.0 - q * 1.8,
          f.zInicio
        );
        f.malla.scale.setScalar(Math.max(0.001, 1 - q));
      }
      f.malla.rotation.set(p * f.velRot * 0.6, p * f.velRot * 0.4, p * f.velRot);
    }
  }

  return { grupo, actualizar };
}

/**
 * Chispas frescas alrededor de las botellas de refresco en Beat 02.
 */
export function crearChispasFrio(semilla = 1931) {
  const grupo = new THREE.Group();
  grupo.name = 'fx_chispas_frio';
  const rand = crearAleatorio(semilla);
  const chispas = [];

  const geo = new THREE.OctahedronGeometry(0.08, 0);
  for (let i = 0; i < 14; i++) {
    const color = i % 2 === 0 ? PALETA_BUFFETT.papelLuz : PALETA_BUFFETT.azulClaro;
    const malla = crearPiezaToon(geo, color, { conAristas: false, castShadow: false });
    const ang = (i / 14) * Math.PI * 2 + rand() * 0.3;
    chispas.push({
      malla,
      ang,
      radio: 0.45 + rand() * 0.9,
      fase: rand(),
      altura: 0.5 + rand() * 0.9,
    });
    grupo.add(malla);
  }

  function actualizar(t, activo, origen = { x: 0, y: 1.0, z: 0 }) {
    grupo.visible = activo > 0.01;
    if (!grupo.visible) return;
    for (const ch of chispas) {
      const ciclo = (t * 1.5 + ch.fase) % 1;
      const s = Math.sin(ciclo * Math.PI) * activo;
      ch.malla.position.set(
        origen.x + Math.cos(ch.ang) * ch.radio * (0.6 + ciclo * 0.6),
        origen.y + ch.altura * ciclo,
        origen.z + Math.sin(ch.ang) * ch.radio * (0.6 + ciclo * 0.6)
      );
      ch.malla.scale.setScalar(Math.max(0.001, s));
      ch.malla.rotation.y = t * 3 + ch.fase * 6;
    }
  }

  return { grupo, actualizar };
}

/**
 * Nubecitas cel-shaded de olor a pan saliendo de la chimenea en Beat 03.
 */
export function crearNubesPanaderia(semilla = 1932) {
  const grupo = new THREE.Group();
  grupo.name = 'fx_nubes_panaderia';
  const rand = crearAleatorio(semilla);
  const nubes = [];
  const geo = new THREE.IcosahedronGeometry(0.24, 1);

  for (let i = 0; i < 8; i++) {
    const malla = crearPiezaToon(geo, PALETA_BUFFETT.papelLuz, {
      castShadow: false,
      receiveShadow: false,
    });
    nubes.push({
      malla,
      fase: i / 8,
      derivaX: (rand() - 0.3) * 0.6,
      derivaZ: (rand() - 0.5) * 0.35,
    });
    grupo.add(malla);
  }

  function actualizar(t, intensidad = 1, origen = { x: 0.85, y: 2.55, z: -0.35 }) {
    grupo.visible = intensidad > 0.02;
    if (!grupo.visible) return;
    for (const n of nubes) {
      const ciclo = (t * 0.55 + n.fase) % 1;
      const escala = Math.sin(ciclo * Math.PI) * (0.55 + ciclo * 0.85) * intensidad;
      n.malla.position.set(
        origen.x + n.derivaX * ciclo + Math.sin(ciclo * 4 + n.fase * 6) * 0.12,
        origen.y + ciclo * 1.9,
        origen.z + n.derivaZ * ciclo
      );
      n.malla.scale.setScalar(Math.max(0.001, escala));
    }
  }

  return { grupo, actualizar };
}

/**
 * Ondas sonoras verdes o rojas que salen del megáfono del vecino en Beat 04.
 */
export function crearOndasMegafono() {
  const grupo = new THREE.Group();
  grupo.name = 'fx_ondas_megafono';
  const aros = [];
  const geo = new THREE.TorusGeometry(0.24, 0.035, 8, 20);

  for (let i = 0; i < 4; i++) {
    const malla = crearPiezaToon(geo, PALETA_BUFFETT.verdeArbol, {
      conAristas: false,
      castShadow: false,
    });
    aros.push({ malla, fase: i / 4 });
    grupo.add(malla);
  }

  function actualizar(t, intensidad, modoPanico = false, origen = { x: 1.5, y: 1.55, z: 0.3 }) {
    grupo.visible = intensidad > 0.02;
    if (!grupo.visible) return;
    const color = modoPanico ? PALETA_BUFFETT.terracota : PALETA_BUFFETT.verdeArbol;
    for (const a of aros) {
      const ciclo = (t * (modoPanico ? 2.4 : 1.5) + a.fase) % 1;
      a.malla.material.color.setHex(color);
      a.malla.position.set(
        origen.x - ciclo * 1.15,
        origen.y + Math.sin(ciclo * 3) * 0.08,
        origen.z
      );
      a.malla.rotation.y = Math.PI / 2;
      const s = (0.45 + ciclo * 1.4) * Math.sin(ciclo * Math.PI) * intensidad;
      a.malla.scale.setScalar(Math.max(0.001, s));
    }
  }

  return { grupo, actualizar };
}

/**
 * Partículas de nieve cel-shaded levantadas por la bola de nieve en Beat 06.
 */
export function crearEstelaNieve(semilla = 1933) {
  const grupo = new THREE.Group();
  grupo.name = 'fx_estela_nieve';
  const rand = crearAleatorio(semilla);
  const copos = [];
  const geo = new THREE.IcosahedronGeometry(0.11, 0);

  for (let i = 0; i < 18; i++) {
    const malla = crearPiezaToon(geo, PALETA_BUFFETT.papelLuz, {
      conAristas: true,
      castShadow: false,
    });
    copos.push({
      malla,
      fase: i / 18,
      ang: (rand() - 0.5) * 1.6,
      velY: 0.55 + rand() * 0.85,
      velAtras: 0.7 + rand() * 0.9,
      velZ: (rand() - 0.5) * 1.1,
    });
    grupo.add(malla);
  }

  function actualizar(t, intensidad, posBola, radioBola) {
    grupo.visible = intensidad > 0.02;
    if (!grupo.visible) return;
    for (const c of copos) {
      const ciclo = (t * 2.2 + c.fase) % 1;
      const s = Math.sin(ciclo * Math.PI) * (0.45 + radioBola * 0.6) * intensidad;
      c.malla.position.set(
        posBola.x - c.velAtras * ciclo * (0.6 + radioBola * 0.5),
        posBola.y - radioBola * 0.5 + c.velY * ciclo - ciclo * ciclo * 0.6,
        posBola.z + c.velZ * ciclo
      );
      c.malla.scale.setScalar(Math.max(0.001, s));
      c.malla.rotation.set(ciclo * 4, ciclo * 3, 0);
    }
  }

  return { grupo, actualizar };
}

/**
 * Líneas de lluvia estilizada cel-shaded para el árbol en Beat 07.
 */
export function crearLluviaEstilizada(semilla = 1934) {
  const grupo = new THREE.Group();
  grupo.name = 'fx_lluvia_estilizada';
  const rand = crearAleatorio(semilla);
  const gotas = [];
  const geo = new THREE.CylinderGeometry(0.018, 0.018, 0.42, 6);

  for (let i = 0; i < 36; i++) {
    const malla = crearPiezaToon(geo, PALETA_BUFFETT.azulClaro, {
      conAristas: false,
      castShadow: false,
    });
    malla.rotation.z = 0.16;
    gotas.push({
      malla,
      x: (rand() - 0.5) * 5.2,
      z: (rand() - 0.5) * 3.4,
      fase: rand(),
      vel: 1.5 + rand() * 0.6,
    });
    grupo.add(malla);
  }

  function actualizar(t, intensidad = 0) {
    grupo.visible = intensidad > 0.02;
    if (!grupo.visible) return;
    for (const g of gotas) {
      const ciclo = (t * g.vel + g.fase) % 1;
      const y = 4.6 - ciclo * 4.5;
      g.malla.position.set(g.x - ciclo * 0.65, y, g.z);
      const fade = Math.min(ciclo * 6, (1 - ciclo) * 6, 1) * intensidad;
      g.malla.scale.set(1, Math.max(0.001, fade), 1);
    }
  }

  return { grupo, actualizar };
}
