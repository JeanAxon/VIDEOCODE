// documentoAdn3d.js — Documento forense 3D curvado con barras de electroforesis + sello físico 3D
// Especificación Director 3: hoja 1.65 x 2.15 u + sello 0.95 x 0.34 x 0.12 u
import * as THREE from 'three';
import { etiquetar } from '@motor/revisor.js';
import { COLORES_3D, materialToonOrganico } from './lucesToon.js';

function crearTexturaDocumento({ titulo = 'PRUEBA DE ADN', subtitulo = 'PERFIL MATERNO', alerta = false }) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 670;
  const c = canvas.getContext('2d');

  // Fondo hoja limpia
  c.fillStyle = '#F5F7FC';
  c.fillRect(0, 0, 512, 670);

  // Encabezado oscuro
  c.fillStyle = alerta ? '#2B0D18' : '#0F172A';
  c.fillRect(0, 0, 512, 118);

  c.fillStyle = '#FFD166';
  c.font = 'bold 34px sans-serif';
  c.fillText(titulo, 32, 58);

  c.fillStyle = '#94A3B8';
  c.font = 'bold 20px sans-serif';
  c.fillText(subtitulo, 32, 94);

  // Columnas de electroforesis (barras ADN)
  const cols = [72, 178, 284, 390];
  const etiquetas = ['MADRE', 'HIJO 1', 'HIJO 2', 'MUESTRA'];
  const patrones = [
    [170, 230, 310, 410, 495],
    [195, 270, 345, 440, 520],
    [195, 270, 355, 440, 515],
    [170, 230, 310, 410, 495],
  ];

  for (let i = 0; i < cols.length; i++) {
    c.fillStyle = '#334155';
    c.font = 'bold 18px sans-serif';
    c.fillText(etiquetas[i], cols[i] - 8, 152);

    c.fillStyle = '#E2E8F0';
    c.fillRect(cols[i], 166, 56, 390);

    for (const y of patrones[i]) {
      c.fillStyle = i === 0 || i === 3 ? '#00B4D8' : '#FF3B5C';
      c.fillRect(cols[i] + 6, y, 44, 16);
    }
  }

  // Pie de página
  c.fillStyle = '#64748B';
  c.font = 'bold 18px sans-serif';
  c.fillText('COMPATIBILIDAD GENÉTICA: 0.00 %', 32, 616);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function crearTexturaSello(texto) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 180;
  const c = canvas.getContext('2d');

  c.fillStyle = '#FF3B5C';
  c.fillRect(0, 0, 512, 180);
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = 14;
  c.strokeRect(12, 12, 488, 156);

  c.fillStyle = '#FFFFFF';
  c.font = '900 72px sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(texto, 256, 94);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function crearDocumentoAdn({ titulo = 'PRUEBA DE ADN', subtitulo = 'PERFIL MATERNO', textoSello = 'NEGATIVO' } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'documento_adn';

  // Hoja 3D con leve curvatura (1.65 x 2.15 u)
  const geoHoja = new THREE.PlaneGeometry(1.65, 2.15, 16, 16);
  const pos = geoHoja.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, Math.sin(x * 1.4) * 0.05 + Math.cos(y * 1.1) * 0.04);
  }
  geoHoja.computeVertexNormals();

  const texHoja = crearTexturaDocumento({ titulo, subtitulo, alerta: textoSello === 'COINCIDENCIA' });
  const matHoja = new THREE.MeshToonMaterial({ map: texHoja, side: THREE.DoubleSide });
  const hoja = new THREE.Mesh(geoHoja, matHoja);
  grupo.add(hoja);

  // Marco trasero sutil para dar espesor 3D
  const respaldo = new THREE.Mesh(
    new THREE.BoxGeometry(1.69, 2.19, 0.03),
    materialToonOrganico(0x1e293b)
  );
  respaldo.position.z = -0.055;
  grupo.add(respaldo);

  // Sello físico 3D que cae con impacto (0.95 x 0.34 x 0.12 u)
  const texSello = crearTexturaSello(textoSello);
  const sello = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.35, 0.12),
    [
      materialToonOrganico(COLORES_3D.coral),
      materialToonOrganico(COLORES_3D.coral),
      materialToonOrganico(COLORES_3D.coral),
      materialToonOrganico(COLORES_3D.coral),
      new THREE.MeshBasicMaterial({ map: texSello }),
      materialToonOrganico(COLORES_3D.coral),
    ]
  );
  sello.position.set(0, -0.18, 0.14);
  sello.rotation.z = -0.16;
  sello.visible = false;
  grupo.add(sello);

  etiquetar(grupo, { nombre: 'documento_adn', prioridad: 'alta', objeto: 'sujeto_principal' });

  return {
    grupo,
    sello,
    actualizar(t, estado = {}) {
      const {
        progresoSello = 0, // 0 = no cae aún, 0..1 = cae e impacta
        rotY = 0,
        flotar = 1,
      } = estado;

      grupo.rotation.y = rotY + Math.sin(t * 1.3) * 0.08 * flotar;
      grupo.rotation.x = Math.cos(t * 1.0) * 0.05 * flotar;
      grupo.position.y = Math.sin(t * 1.8) * 0.04 * flotar;

      if (progresoSello > 0.01) {
        sello.visible = true;
        const p = Math.min(1, progresoSello);
        const z = 1.8 * Math.pow(1 - p, 2) + 0.11;
        const esc = 1.55 - 0.55 * p;
        sello.position.z = z;
        sello.scale.setScalar(esc);
      } else {
        sello.visible = false;
      }
    },
  };
}
