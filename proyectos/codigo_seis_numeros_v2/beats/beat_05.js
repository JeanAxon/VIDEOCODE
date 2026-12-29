// Beat 05 (7.9 s · noir_electrico · Mesa oscura PBR)
// "El ladrón no puede leer tus conversaciones viejas porque siguen guardadas contigo. Pero casi nadie sabe que sí roba tu foto y tus grupos familiares."
import * as THREE from 'three';
import {
  construirPlanoCine3D,
  curvas,
  lim,
} from '@libreria/estudio3d/index.js';
import {
  crearPlataformaEstudio,
  crearMesaEscritorioPBR,
  crearTelefonoProcedural,
  crearFondoEstudio,
  apoyarEnY,
  formaRedondeada,
} from '../utileria/piezas_estafa.js';
import {
  crearBovedaChatsCifrados,
  crearMarcoFotoPerfil,
} from '../utileria/piezas_mecanismo.js';

const tramo = (t, a, b) => lim((t - a) / Math.max(0.001, b - a), 0, 1);

function crearEtiquetaGrupo(titulo, acento = '#38bdf8') {
  const g = new THREE.Group();
  // Peana mecanizada inclinada de acero cepillado con zócalo de nogal oscuro (cero bloque plástico luminoso)
  const zocaloGeo = new THREE.ExtrudeGeometry(formaRedondeada(0.21, 0.11, 0.010), {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.0025,
    bevelSegments: 2,
  });
  zocaloGeo.rotateX(Math.PI / 2);
  zocaloGeo.center();
  const peana = new THREE.Mesh(
    zocaloGeo,
    new THREE.MeshStandardMaterial({ color: 0x2f241d, metalness: 0.12, roughness: 0.56 }),
  );
  peana.castShadow = true;
  peana.receiveShadow = true;

  const matMetal = new THREE.MeshStandardMaterial({ color: 0x8b9eb5, metalness: 0.84, roughness: 0.28 });
  const matMetalOsc = new THREE.MeshStandardMaterial({ color: 0x2d3b4d, metalness: 0.68, roughness: 0.34 });
  const matTira = new THREE.MeshStandardMaterial({
    color: new THREE.Color(acento),
    emissive: new THREE.Color(acento),
    emissiveIntensity: 0.18,
    roughness: 0.26,
    metalness: 0.35,
  });

  // Dos soportes metálicos latero-frontales sosteniendo la placa grabada inclinada
  for (const sx of [-0.072, 0.072]) {
    const soporte = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.032, 0.030), matMetal);
    soporte.position.set(sx, 0.018, -0.010);
    soporte.castShadow = true;
    g.add(soporte);
  }

  const placaGroup = new THREE.Group();
  placaGroup.position.set(0, 0.062, -0.014);
  placaGroup.rotation.x = -0.30;

  const cuerpoPlaca = new THREE.Mesh(
    new THREE.BoxGeometry(0.194, 0.092, 0.010),
    matMetalOsc,
  );
  cuerpoPlaca.castShadow = true;
  // Marco biselado metálico fino de 4 listones reales (aspecto placa de escritorio grabada)
  const rT = new THREE.Mesh(new THREE.BoxGeometry(0.198, 0.009, 0.014), matMetal);
  rT.position.set(0, 0.044, 0.002);
  const rB = new THREE.Mesh(new THREE.BoxGeometry(0.198, 0.009, 0.014), matMetal);
  rB.position.set(0, -0.044, 0.002);
  const rL = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.084, 0.014), matMetal);
  rL.position.set(-0.094, 0, 0.002);
  const rR = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.084, 0.014), matMetal);
  rR.position.set(0.094, 0, 0.002);
  // Tornillos miniatura en las 4 esquinas del bisel metálico
  for (const sx of [-0.084, 0.084]) {
    for (const sy of [-0.034, 0.034]) {
      const torn = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.005, 10), matMetal);
      torn.rotation.x = Math.PI / 2;
      torn.position.set(sx, sy, 0.0085);
      placaGroup.add(torn);
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 148;
  const c = canvas.getContext('2d');
  c.fillStyle = '#141c27';
  c.fillRect(0, 0, 320, 148);
  // Textura metálica anodizada horizontal muy fina
  c.fillStyle = 'rgba(255,255,255,0.025)';
  for (let y = 0; y < 148; y += 3) c.fillRect(0, y, 320, 1);
  // Filete fino grabado arriba/abajo
  c.fillStyle = acento;
  c.fillRect(22, 16, 276, 3);
  c.fillRect(22, 129, 276, 2);
  // Siluetas finas grabadas de grupo
  c.fillStyle = '#cbd5e1';
  for (const [ox, sc] of [[144, 0.92], [178, 0.78]]) {
    c.beginPath();
    c.arc(ox, 40, 8 * sc, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(ox, 59, 14 * sc, 9 * sc, 0, Math.PI, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#f1f5f9';
  c.font = '800 40px sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(titulo, 160, 96);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const cara = new THREE.Mesh(
    new THREE.PlaneGeometry(0.178, 0.080),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.32 }),
  );
  cara.position.set(0, 0, 0.0056);

  // Delgada línea indicadora superior incrustada en el bisel
  const tiraLed = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.004, 0.004), matTira);
  tiraLed.position.set(0, -0.044, 0.0095);

  placaGroup.add(cuerpoPlaca, rT, rB, rL, rR, cara, tiraLed);
  g.add(peana, placaGroup);
  return {
    grupo: g,
    setActivo(k = 0) {
      matTira.emissiveIntensity = 0.14 + 1.35 * k;
    },
  };
}

/** Agrega una base delgada y discreta de nogal/latón debajo del portarretratos (sin bloque gris tipo dock). */
function agregarSoporteMarco(marcoGrupo) {
  const posTmp = marcoGrupo.position.clone();
  const rotTmp = marcoGrupo.rotation.clone();
  const escTmp = marcoGrupo.scale.clone();
  marcoGrupo.position.set(0, 0, 0);
  marcoGrupo.rotation.set(0, 0, 0);
  marcoGrupo.scale.setScalar(1);
  marcoGrupo.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(marcoGrupo);
  const yBase = b.min.y;

  const soporte = new THREE.Group();
  soporte.name = 'soporte_trasero_marco';
  const matNogal = new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.56, metalness: 0.06 });
  const matLaton = new THREE.MeshStandardMaterial({ color: 0xc9a862, metalness: 0.85, roughness: 0.28 });

  const baseGeo = new THREE.ExtrudeGeometry(formaRedondeada(0.39, 0.13, 0.010), {
    depth: 0.010,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.0025,
    bevelSegments: 2,
  });
  baseGeo.rotateX(Math.PI / 2);
  baseGeo.center();
  const base = new THREE.Mesh(baseGeo, matNogal);
  base.position.set(0, yBase + 0.006, -0.028);
  base.castShadow = true;
  base.receiveShadow = true;

  const filete = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.003, 0.006), matLaton);
  filete.position.set(0, yBase + 0.012, 0.024);
  soporte.add(base, filete);
  marcoGrupo.add(soporte);
  marcoGrupo.position.copy(posTmp);
  marcoGrupo.rotation.copy(rotTmp);
  marcoGrupo.scale.copy(escTmp);
}

/** Sombra suave de contacto para anclar visualmente las placas a la mesa. */
function crearSombraContacto(rx, rz, opacidad = 0.42) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, `rgba(0,0,0,${opacidad})`);
  g.addColorStop(0.65, `rgba(0,0,0,${opacidad * 0.45})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(rx * 2, rz * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}

export function crearBeat05(_ctx) {
  const grupo = new THREE.Group();
  grupo.name = 'beat_05';

  const plat = crearPlataformaEstudio({ radio: 4.2 });
  const fondo = crearFondoEstudio({ colorCentro: '#234a54', colorBorde: '#0e1622', y: 1.32, z: -1.65 });
  const mesa = crearMesaEscritorioPBR({ ancho: 3.4, fondo: 1.15, altura: 0.78 });
  const mesaY = mesa.superficieY;
  grupo.add(plat, fondo.malla, mesa.grupo);

  const sinReflejo = (tel) => {
    tel.luzPantalla.position.set(0, 0.35, tel.alto * 0.65);
    tel.mallaPant.material.clearcoat = 0.04;
    tel.mallaPant.material.roughness = 0.72;
  };

  // Bóveda blindada de chats viejos cifrados (héroe izquierdo aislado, sin recortarse en otros planos).
  const boveda = crearBovedaChatsCifrados({ escala: 1.0 });
  boveda.grupo.position.set(-0.68, 0, -0.04);
  boveda.grupo.rotation.y = 0.14;
  apoyarEnY(boveda.grupo, mesaY);
  grupo.add(boveda.grupo);

  // Teléfono del extraño (separado ampliamente de la bóveda para cero solape y cero recorte).
  const telExtrano = crearTelefonoProcedural({
    alto: 0.50,
    pantalla: 'extrano_nombre',
    brillo: 1.02,
    conBase: true,
    colorMarco: '#6b7a8c',
    colorFunda: '#18212e',
  });
  sinReflejo(telExtrano);
  telExtrano.grupo.position.set(0.28, 0, -0.04);
  telExtrano.grupo.rotation.y = -0.10;
  apoyarEnY(telExtrano.grupo, mesaY);
  grupo.add(telExtrano.grupo);

  // Marco-careta con tu foto de perfil (peana + puntales traseros visibles para apoyo sólido).
  const marcoTu = crearMarcoFotoPerfil({ retrato: 'tu', escala: 0.64, conPeana: true });
  agregarSoporteMarco(marcoTu.grupo);
  marcoTu.grupo.position.set(-0.02, 0, 0.04);
  marcoTu.grupo.rotation.y = -0.06;
  apoyarEnY(marcoTu.grupo, mesaY);
  const marcoReposoY = marcoTu.grupo.position.y;
  grupo.add(marcoTu.grupo);

  // Tres fichas físicas de grupos familiares apoyadas limpiamente en la mesa con buena separación (sin varillas flotantes).
  const specsGrupos = [
    { label: 'FAMILIA', pos: [0.06, 0.44], acento: '#38bdf8' },
    { label: 'PRIMOS', pos: [0.34, 0.46], acento: '#38bdf8' },
    { label: 'HOGAR', pos: [0.62, 0.44], acento: '#60a5fa' },
  ];
  const gruposDom = specsGrupos.map((sp) => {
    const et = crearEtiquetaGrupo(sp.label, sp.acento);
    const sombra = crearSombraContacto(0.14, 0.10, 0.52);
    sombra.position.set(0, -0.011, 0);
    et.grupo.add(sombra);
    et.grupo.scale.setScalar(0.84);
    et.grupo.position.set(sp.pos[0], 0, sp.pos[1]);
    et.grupo.rotation.y = -0.04;
    apoyarEnY(et.grupo, mesaY);
    et.grupo.visible = false;
    grupo.add(et.grupo);
    return { et };
  });

  // Luces dedicadas para separar bóveda esmeralda vs. robo cian sin empastar sombras.
  const luzBoveda = new THREE.PointLight(0x10b981, 0.95, 2.0, 1.5);
  luzBoveda.position.set(-0.68, mesaY + 0.56, 0.54);
  const luzRobo = new THREE.PointLight(0x38bdf8, 0.85, 2.2, 1.5);
  luzRobo.position.set(0.42, mesaY + 0.62, 0.68);
  grupo.add(luzBoveda, luzRobo);

  const planos = [
    {
      ...construirPlanoCine3D('PG_ESTABLECIMIENTO', { t0: 0, t1: 1.90, objetivo: [-0.14, mesaY + 0.28, -0.02], distancia: 2.35 }),
      encuadre: { tipo: 'PG' },
      desdePos: [0.46, mesaY + 0.88, 2.28],
      hastaPos: [0.18, mesaY + 0.72, 2.12],
      desdeObj: [-0.14, mesaY + 0.28, -0.02],
      hastaObj: [-0.18, mesaY + 0.28, -0.02],
      fov: 56,
    },
    {
      ...construirPlanoCine3D('PM_ACCION', { t0: 1.90, t1: 4.05, objetivo: [-0.68, mesaY + 0.28, -0.04], distancia: 1.82 }),
      encuadre: { tipo: 'PM' },
      desdePos: [-1.02, mesaY + 0.42, 1.82],
      hastaPos: [-0.72, mesaY + 0.46, 1.72],
      desdeObj: [-0.68, mesaY + 0.28, -0.04],
      hastaObj: [-0.68, mesaY + 0.28, -0.04],
      fov: 50,
      transicionSeg: 0.04,
    },
    {
      ...construirPlanoCine3D('PP_EMOCION', { t0: 4.05, t1: 5.95, objetivo: [0.34, mesaY + 0.28, 0.04], distancia: 1.78 }),
      encuadre: { tipo: 'PP' },
      desdePos: [0.84, mesaY + 0.56, 1.76],
      hastaPos: [0.58, mesaY + 0.48, 1.66],
      desdeObj: [0.30, mesaY + 0.28, 0.02],
      hastaObj: [0.36, mesaY + 0.28, 0.02],
      fov: 52,
      transicionSeg: 0.04,
    },
    {
      ...construirPlanoCine3D('HOLANDES_TENSION', { t0: 5.95, t1: 7.90, objetivo: [0.36, mesaY + 0.22, 0.14], distancia: 2.02 }),
      encuadre: { tipo: 'PR' },
      desdePos: [0.22, mesaY + 0.78, 2.06],
      hastaPos: [0.32, mesaY + 0.72, 1.98],
      desdeObj: [0.36, mesaY + 0.22, 0.14],
      hastaObj: [0.38, mesaY + 0.22, 0.14],
      fov: 52,
      transicionSeg: 0.04,
    },
  ];

  return {
    id: 'beat_05',
    look: 'noir_electrico',
    esEscenario: false,
    grupo,
    actualizar(t, _dur, _p, ctxFrame) {
      ctxFrame.fijarPlano?.((planos.find((x) => t >= x.t0 && t < x.t1) || planos[planos.length - 1]).encuadre.tipo);
      ctxFrame.camaraCine.secuenciaPlanos(t, planos);
      if (t < 1.90) fondo.setTono('#3d5a78', '#141f2e', 1.12);
      else if (t < 4.05) fondo.setTono('#1a5c4c', '#0d1818', 1.08);
      else if (t < 5.95) fondo.setTono('#4f3f6b', '#14121f', 1.10);
      else fondo.setTono('#245a7c', '#0f1b28', 1.15);

      // 1) Bóveda blindada resiste los intentos de apertura (volante forcejea y rebota verde).
      const sacude = t >= 1.65 && t < 3.12 ? (1 - tramo(t, 2.85, 3.12)) : 0;
      boveda.intentarAbrir(sacude > 0 ? Math.sin(t * 24) * 0.92 * sacude : 0.06 * Math.sin(t * 2.2));
      const pulsoVerde = 0.65 + 0.45 * Math.max(sacude, 0.35 * Math.sin(t * 4.2) + 0.35);
      boveda.setEmblema(t < 4.2 ? pulsoVerde : 0.48);
      luzBoveda.intensity = t < 4.2 ? 0.90 + 0.85 * sacude : 0.55;

      if (t >= 2.95 && t < 3.25) {
        ctxFrame.destello(0.18 * (1 - tramo(t, 2.95, 3.25)), '#10b981');
      }

      // 2) Despegue de marco_foto_perfil (whoosh_rapido_01) hacia el costado derecho del teléfono (asentado en mesaY).
      const kFoto = curvas.easeInOutCubic(tramo(t, 4.75, 5.65));
      const arcoFoto = Math.sin(kFoto * Math.PI) * 0.22;
      const fx = -0.02 + (0.66 - -0.02) * kFoto;
      const fy = marcoReposoY + arcoFoto;
      const fz = 0.04 + (-0.02 - 0.04) * kFoto;
      marcoTu.grupo.position.set(fx, fy, fz);
      marcoTu.grupo.scale.setScalar(0.64);
      marcoTu.grupo.rotation.set(0, -0.06 - 0.16 * kFoto, 0.04 * Math.sin(kFoto * Math.PI));
      marcoTu.setGlow(t >= 4.75 ? 0x38bdf8 : 0xe6b64c, t >= 4.75 ? 0.95 + 0.35 * Math.sin(t * 6) : 0.32);

      // 3) Grupos familiares (5.9..7.9 s): aparecen al entrar el plano final con cables planos por la base.
      const enGrupos = t >= 5.90;
      telExtrano.mostrar(
        enGrupos ? 'grupos_familiares' : 'extrano_nombre',
        enGrupos ? 1.12 : 0.94,
        enGrupos ? 0x38bdf8 : 0x10b981,
      );
      telExtrano.alumbrar(enGrupos ? 1.18 : 0.85);
      luzRobo.intensity = enGrupos ? 1.35 : 0.72 + 0.45 * kFoto;

      gruposDom.forEach(({ et }, idx) => {
        et.grupo.visible = enGrupos;
        const kUno = tramo(t, 5.98 + idx * 0.14, 6.26 + idx * 0.14);
        et.setActivo(kUno);
      });

      if (t >= 5.95 && t < 6.22) {
        ctxFrame.destello(0.16 * (1 - tramo(t, 5.95, 6.22)), '#38bdf8');
      }

      if (t < 4.05) {
        ctxFrame.rotulo('0 CHATS VIEJOS', { color: '#10b981', opacidad: tramo(t, 0.12, 0.40) * (t < 3.8 ? 1 : 1 - tramo(t, 3.8, 4.05)) });
      } else if (t < 5.95) {
        ctxFrame.rotulo('ROBA TU FOTO', { color: '#38bdf8', opacidad: tramo(t, 4.08, 4.35) });
      } else {
        ctxFrame.rotulo('TUS GRUPOS FAMILIARES', { color: '#38bdf8', opacidad: tramo(t, 5.98, 6.25) });
      }
    },
  };
}
