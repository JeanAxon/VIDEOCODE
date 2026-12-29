// Beat 09 (8.3 s · alerta_dramatica · Mesa oscura PBR)
// "Mucha gente pierde horas mandando correos desesperados al soporte oficial. Pero casi nadie sabe que esa bandeja ya no atiende solicitudes."
import * as THREE from 'three';
import {
  construirPlanoCine3D,
  curvas,
  lim,
} from '@libreria/estudio3d/index.js';
import {
  crearPlataformaEstudio,
  crearMesaEscritorioPBR,
  crearFondoEstudio,
  apoyarEnY,
} from '../utileria/piezas_estafa.js';
import { crearBandejaCorreoMuerta } from '../utileria/piezas_mecanismo.js';
import { crearSobre } from '../utileria/_reuso/cuenta_congelada_definitivo/utileria/papeles.js';

const tramo = (t, a, b) => lim((t - a) / Math.max(0.001, b - a), 0, 1);

/** Sobre superior físico con solapa triangular en relieve, sombra de pliegue y sello 1:1 sin estiramiento. */
function crearSobreAvisoOficial() {
  const g = new THREE.Group();
  const W = 0.345;
  const D = 0.222;
  const T = 0.0042;

  // Cuerpo de papel crema (canvas 512×330 = 1.55:1, igualando W/D = 1.55:1).
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 330;
  const x = c.getContext('2d');
  x.fillStyle = '#ece2cc';
  x.fillRect(0, 0, 512, 330);
  x.strokeStyle = 'rgba(100,84,60,0.38)';
  x.lineWidth = 6;
  x.strokeRect(4, 4, 504, 322);
  // Sombra profunda bajo el vértice y lados de la solapa triangular.
  x.fillStyle = 'rgba(48,38,24,0.34)';
  x.beginPath();
  x.moveTo(8, 10);
  x.lineTo(256, 154);
  x.lineTo(504, 10);
  x.lineTo(504, 28);
  x.lineTo(256, 174);
  x.lineTo(8, 28);
  x.closePath();
  x.fill();
  // Sello azul ligeramente desgastado tipo tinta real.
  x.save();
  x.translate(256, 240);
  x.rotate(-0.03);
  x.strokeStyle = 'rgba(30,64,175,0.78)';
  x.lineWidth = 7;
  x.strokeRect(-136, -54, 272, 108);
  x.fillStyle = 'rgba(30,64,175,0.82)';
  x.font = '900 40px sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText('AVISO', 0, -18);
  x.fillText('OFICIAL', 0, 26);
  x.restore();

  const texCuerpo = new THREE.CanvasTexture(c);
  texCuerpo.colorSpace = THREE.SRGBColorSpace;
  texCuerpo.anisotropy = 4;
  const matCanto = new THREE.MeshStandardMaterial({ color: 0xbcae92, roughness: 0.94, metalness: 0.0 });
  const matCuerpo = new THREE.MeshStandardMaterial({ map: texCuerpo, roughness: 0.92, metalness: 0.0 });
  const cuerpo = new THREE.Mesh(
    new THREE.BoxGeometry(W, T, D),
    [matCanto, matCanto, matCuerpo, matCanto, matCanto, matCanto],
  );
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  g.add(cuerpo);

  // Solapa triangular física delgada levantada con pliegue marcado.
  const flapShape = new THREE.Shape();
  flapShape.moveTo(-W / 2 + 0.004, D / 2 - 0.004);
  flapShape.lineTo(W / 2 - 0.004, D / 2 - 0.004);
  flapShape.lineTo(0, 0.010);
  flapShape.closePath();
  const flapGeo = new THREE.ExtrudeGeometry(flapShape, {
    depth: 0.0022,
    bevelEnabled: true,
    bevelThickness: 0.0006,
    bevelSize: 0.0008,
    bevelSegments: 2,
  });
  flapGeo.rotateX(-Math.PI / 2);
  const solapa = new THREE.Mesh(
    flapGeo,
    new THREE.MeshStandardMaterial({ color: 0xf4ecda, roughness: 0.92, metalness: 0.0 }),
  );
  solapa.position.set(0, T / 2 + 0.0008, 0);
  solapa.castShadow = true;
  solapa.receiveShadow = true;
  g.add(solapa);
  return g;
}

export function crearBeat09(_ctx) {
  const grupo = new THREE.Group();
  grupo.name = 'beat_09';

  const plat = crearPlataformaEstudio({ radio: 4.2 });
  const fondo = crearFondoEstudio({ colorCentro: '#5a4326', colorBorde: '#11151d', y: 1.28, z: -1.65 });
  const mesa = crearMesaEscritorioPBR({ ancho: 3.4, fondo: 1.15, altura: 0.78 });
  const mesaY = mesa.superficieY;
  grupo.add(plat, fondo.malla, mesa.grupo);

  // Bandeja metálica de soporte muerta héroe, centrada y apoyada exactamente en mesaY.
  const bandeja = crearBandejaCorreoMuerta({ escala: 1.12 });
  bandeja.grupo.position.set(0.0, 0, 0.08);
  bandeja.grupo.rotation.y = -0.06;
  apoyarEnY(bandeja.grupo, mesaY);
  if (bandeja.polvo) bandeja.polvo.visible = false;
  grupo.add(bandeja.grupo);

  // Sobres voladores en arco determinista desde ambos lados hacia la bandeja.
  const sobresVolando = [];
  const iniciosSobres = [0.22, 0.76, 1.28, 1.85, 2.38, 2.90, 3.40, 3.92, 4.38];
  const origenes = [
    [0.86, mesaY + 0.38, 0.30],
    [-0.82, mesaY + 0.44, 0.14],
    [0.74, mesaY + 0.34, 0.44],
    [-0.86, mesaY + 0.42, 0.22],
    [0.72, mesaY + 0.44, 0.40],
    [-0.78, mesaY + 0.36, 0.16],
    [0.88, mesaY + 0.46, 0.28],
    [-0.74, mesaY + 0.40, 0.26],
    [0.84, mesaY + 0.35, 0.36],
  ];
  iniciosSobres.forEach((tIni, idx) => {
    const s = crearSobre();
    s.scale.setScalar(0.92);
    s.visible = false;
    grupo.add(s);
    sobresVolando.push({
      mesh: s,
      tIni,
      durVuelo: 0.62,
      origen: origenes[idx],
      destino: [
        ((idx % 3) - 1) * 0.03,
        mesaY + 0.072 + idx * 0.005,
        0.08 + (((idx + 1) % 3) - 1) * 0.018,
      ],
      rotFinalY: -0.08 + ((idx % 5) - 2) * 0.035,
    });
  });

  // Un sobre extra con solapa triangular física y sello 1:1 descansando justo sobre la pila de 11 sobres separados.
  const sobreBorde = crearSobreAvisoOficial();
  sobreBorde.position.set(0.01, 0, 0.09);
  sobreBorde.rotation.set(0, -0.07, 0);
  apoyarEnY(sobreBorde, mesaY + 0.111);
  const sobreBordeY = sobreBorde.position.y;
  sobreBorde.visible = false;
  grupo.add(sobreBorde);

  // Luz roja/ámbar discreta para marcar la placa y el LED muerto.
  const luzPlaca = new THREE.PointLight(0xc96f6f, 0.90, 1.9, 1.5);
  luzPlaca.position.set(0.08, mesaY + 0.36, 0.64);
  grupo.add(luzPlaca);

  // Anillo/pulso rojo tenue plano sobre la mesa FUERA del perímetro de la bandeja (nunca corta paredes).
  const aroSello = new THREE.Mesh(
    new THREE.RingGeometry(0.41, 0.44, 56),
    new THREE.MeshBasicMaterial({
      color: 0xc96f6f,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  aroSello.rotation.x = -Math.PI / 2;
  aroSello.position.set(0.0, mesaY + 0.005, 0.08);
  grupo.add(aroSello);

  const planos = [
    {
      ...construirPlanoCine3D('PG_ESTABLECIMIENTO', { t0: 0, t1: 2.10, objetivo: [0.0, mesaY + 0.15, 0.06], distancia: 1.72 }),
      encuadre: { tipo: 'PG' },
      desdePos: [0.96, mesaY + 0.86, 1.54],
      hastaPos: [0.58, mesaY + 0.68, 1.44],
      desdeObj: [0.0, mesaY + 0.15, 0.05],
      hastaObj: [0.0, mesaY + 0.14, 0.06],
      fov: 54,
    },
    {
      ...construirPlanoCine3D('PM_ACCION', { t0: 2.10, t1: 4.15, objetivo: [0.0, mesaY + 0.14, 0.08], distancia: 1.48 }),
      encuadre: { tipo: 'PM' },
      desdePos: [-0.88, mesaY + 0.42, 1.30],
      hastaPos: [-0.62, mesaY + 0.36, 1.24],
      desdeObj: [0.0, mesaY + 0.14, 0.08],
      hastaObj: [0.0, mesaY + 0.14, 0.08],
      fov: 50,
      transicionSeg: 0.04,
    },
    {
      ...construirPlanoCine3D('CONTRAPICADO_HEROE', { t0: 4.15, t1: 6.20, objetivo: [0.0, mesaY + 0.12, 0.08], distancia: 1.56 }),
      encuadre: { tipo: 'PR' },
      desdePos: [0.16, mesaY + 0.78, 1.42],
      hastaPos: [0.06, mesaY + 0.70, 1.34],
      desdeObj: [0.0, mesaY + 0.12, 0.08],
      hastaObj: [0.0, mesaY + 0.12, 0.08],
      fov: 52,
      transicionSeg: 0.04,
    },
    {
      ...construirPlanoCine3D('PP_EMOCION', { t0: 6.20, t1: 8.30, objetivo: [0.0, mesaY + 0.12, 0.08], distancia: 1.28 }),
      encuadre: { tipo: 'PP' },
      desdePos: [-0.14, mesaY + 0.30, 1.26],
      hastaPos: [0.04, mesaY + 0.28, 1.18],
      desdeObj: [0.0, mesaY + 0.12, 0.08],
      hastaObj: [0.0, mesaY + 0.12, 0.08],
      fov: 48,
      transicionSeg: 0.04,
    },
  ];

  return {
    id: 'beat_09',
    look: 'alerta_dramatica',
    esEscenario: false,
    grupo,
    actualizar(t, _dur, _p, ctxFrame) {
      ctxFrame.fijarPlano?.((planos.find((x) => t >= x.t0 && t < x.t1) || planos[planos.length - 1]).encuadre.tipo);
      ctxFrame.camaraCine.secuenciaPlanos(t, planos);
      if (t < 2.10) fondo.setTono('#6c522c', '#181416', 1.15);
      else if (t < 4.15) fondo.setTono('#2c4462', '#0e1622', 1.12);
      else if (t < 6.20) fondo.setTono('#6e2c2a', '#161014', 1.15);
      else fondo.setTono('#7d222a', '#140c10', 1.18);

      // Cantidad de sobres acumulados en la bandeja según aterrizajes.
      let aterrizados = 2;
      sobresVolando.forEach((sv) => {
        const u = (t - sv.tIni) / sv.durVuelo;
        if (u < 0) {
          sv.mesh.visible = false;
        } else if (u <= 1) {
          const k = curvas.easeOutCubic(u);
          sv.mesh.visible = true;
          const x = sv.origen[0] + (sv.destino[0] - sv.origen[0]) * k;
          const z = sv.origen[2] + (sv.destino[2] - sv.origen[2]) * k;
          const yBase = sv.origen[1] + (sv.destino[1] - sv.origen[1]) * k;
          const arco = Math.sin(u * Math.PI) * 0.24;
          sv.mesh.position.set(x, yBase + arco, z);
          sv.mesh.rotation.set(
            (1 - k) * 0.35,
            sv.rotFinalY + (1 - k) * 0.9,
            (1 - k) * -0.42,
          );
        } else {
          sv.mesh.visible = false;
          aterrizados += 1;
        }
      });

      const nSobres = Math.min(11, aterrizados);
      bandeja.setCantidadSobres(nSobres);
      sobreBorde.visible = t >= 5.02;
      if (sobreBorde.visible) {
        const kb = curvas.easeOutCubic(tramo(t, 5.02, 5.34));
        sobreBorde.position.set(0.02, sobreBordeY + (1 - kb) * 0.08, 0.08 + 0.02 * kb);
        sobreBorde.rotation.set(0, -0.04 + 0.09 * kb, 0);
      }

      // Pulso rojo plano en la mesa al sonar el sello (4.6 s) y al entrar al plano final (6.25 s).
      const kSello = tramo(t, 4.55, 5.25);
      const kSello2 = tramo(t, 6.25, 7.15);
      if (t >= 4.55 && t < 5.25) {
        aroSello.visible = true;
        aroSello.scale.setScalar(1.0 + kSello * 0.32);
        aroSello.material.opacity = 0.56 * (1 - kSello);
      } else if (t >= 6.25 && t < 7.15) {
        aroSello.visible = true;
        aroSello.scale.setScalar(1.0 + kSello2 * 0.28);
        aroSello.material.opacity = 0.46 * (1 - kSello2);
      } else {
        aroSello.visible = false;
      }
      if (t >= 4.56 && t < 4.90) {
        ctxFrame.destello(0.18 * (1 - tramo(t, 4.56, 4.90)), '#ef4444');
      }
      luzPlaca.intensity = t >= 4.55 && t < 5.15
        ? 1.55 - 0.55 * kSello
        : t >= 6.20 && t < 7.15
          ? 1.35 - 0.75 * kSello2
          : t >= 5.65
            ? 0.48 + 0.18 * Math.sin(t * 3.0)
            : 0.85;

      if (t < 2.10) {
        ctxFrame.rotulo('CORREOS AL SOPORTE', { color: '#e6b64c', opacidad: tramo(t, 0.06, 0.24) });
      } else if (t < 4.15) {
        ctxFrame.rotulo('HORAS SIN RESPUESTA', { color: '#ef4444', opacidad: tramo(t, 2.10, 2.28) });
      } else if (t < 6.20) {
        ctxFrame.rotulo('NUNCA RESPONDEN', { color: '#ef4444', opacidad: tramo(t, 4.15, 4.33) });
      } else {
        ctxFrame.rotulo('BANDEJA SIN ATENCIÓN', { color: '#ef4444', opacidad: tramo(t, 6.20, 6.38) });
      }
    },
  };
}
