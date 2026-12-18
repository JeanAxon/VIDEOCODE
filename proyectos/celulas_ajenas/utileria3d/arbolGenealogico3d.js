// arbolGenealogico3d.js — Estructura vertical luminosa de 5 niveles (Tatarabuela -> Tú + Hermano)
// Especificación Director 3: altura 3.2 u (5 niveles separados 0.68 u en Y)
import * as THREE from 'three';
import { etiquetar } from '@motor/revisor.js';
import { COLORES_3D, materialToonOrganico } from './lucesToon.js';

function crearPlacaNivel(texto, colorHex = '#FFD166') {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 96;
  const c = canvas.getContext('2d');
  c.fillStyle = 'rgba(11, 16, 32, 0.92)';
  c.fillRect(4, 8, 376, 80);
  c.strokeStyle = colorHex;
  c.lineWidth = 6;
  c.strokeRect(6, 10, 372, 76);
  c.fillStyle = '#FFFFFF';
  c.font = '900 34px sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(texto, 192, 50);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(1.25, 0.31, 1);
  return sp;
}

export function crearArbolGenealogico() {
  const grupo = new THREE.Group();
  grupo.name = 'arbol_genealogico';

  const niveles = [
    { id: 'tatarabuela', etiqueta: 'TATARABUELA', y: 1.36, x: 0, color: COLORES_3D.dorado, hex: '#FFD166' },
    { id: 'bisabuela', etiqueta: 'BISABUELA', y: 0.68, x: 0, color: COLORES_3D.dorado, hex: '#FFD166' },
    { id: 'abuela', etiqueta: 'ABUELA', y: 0.0, x: 0, color: COLORES_3D.dorado, hex: '#FFD166' },
    { id: 'madre', etiqueta: 'TU MAMÁ', y: -0.68, x: 0, color: 0xffb703, hex: '#FFB703' },
    { id: 'tu', etiqueta: 'TÚ', y: -1.36, x: -0.22, color: COLORES_3D.cian, hex: '#00E5FF' },
    { id: 'hermano', etiqueta: 'HERMANO', y: -1.36, x: 0.62, color: COLORES_3D.dorado, hex: '#FFD166' },
  ];

  // Tronco vertical luminoso
  const tronco = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 2.72, 12),
    new THREE.MeshBasicMaterial({ color: COLORES_3D.dorado, transparent: true, opacity: 0.55 })
  );
  tronco.position.set(0, 0, 0);
  grupo.add(tronco);

  // Rama hacia hermano mayor
  const rama = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.92, 10),
    new THREE.MeshBasicMaterial({ color: COLORES_3D.dorado, transparent: true, opacity: 0.55 })
  );
  rama.position.set(0.31, -1.02, 0);
  rama.rotation.z = 0.72;
  grupo.add(rama);

  const nodos = [];
  for (let i = 0; i < niveles.length; i++) {
    const n = niveles[i];
    const gNodo = new THREE.Group();
    gNodo.position.set(n.x, n.y, 0);

    const esfera = new THREE.Mesh(
      new THREE.SphereGeometry(n.id === 'tu' ? 0.21 : 0.17, 18, 16),
      materialToonOrganico(n.color, { emisivo: n.color, intensidadEmisiva: 0.65 })
    );
    const aro = new THREE.Mesh(
      new THREE.TorusGeometry(n.id === 'tu' ? 0.27 : 0.22, 0.02, 10, 24),
      new THREE.MeshBasicMaterial({ color: n.color, transparent: true, opacity: 0.75 })
    );
    const placa = crearPlacaNivel(n.etiqueta, n.hex);
    placa.position.set(n.id === 'hermano' ? 0.0 : -0.82, n.id === 'hermano' ? -0.34 : 0, 0.12);

    gNodo.add(esfera, aro, placa);
    grupo.add(gNodo);
    nodos.push({ ...n, grupo: gNodo, esfera, aro, fase: i * 0.8 });
  }

  // Cascada de 14 chispas doradas descendiendo desde Tatarabuela hasta Tú
  const chispas = [];
  const geoChispa = new THREE.SphereGeometry(0.055, 10, 10);
  const matChispa = new THREE.MeshBasicMaterial({ color: COLORES_3D.dorado });
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(geoChispa, matChispa);
    grupo.add(m);
    chispas.push({ m, offset: i / 14 });
  }

  etiquetar(grupo, { nombre: 'arbol_genealogico', prioridad: 'alta', objeto: 'sujeto_principal' });

  return {
    grupo,
    nodos,
    actualizar(t, estado = {}) {
      const { cascada = 1 } = estado;
      for (let i = 0; i < nodos.length; i++) {
        const n = nodos[i];
        n.aro.rotation.z = t * 1.4 + n.fase;
        n.aro.rotation.x = Math.sin(t * 1.1 + n.fase) * 0.45;
        const pulso = 1 + Math.sin(t * 3.6 + n.fase) * 0.08;
        n.esfera.scale.setScalar(pulso);
      }
      for (let i = 0; i < chispas.length; i++) {
        const ch = chispas[i];
        const u = (ch.offset + t * 0.42 * cascada) % 1;
        const y = 1.36 - u * 2.72;
        const x = u > 0.75 ? -0.22 * ((u - 0.75) / 0.25) : Math.sin(u * Math.PI * 6) * 0.08;
        ch.m.position.set(x, y, 0.12);
        ch.m.scale.setScalar(0.7 + 0.5 * Math.sin(u * Math.PI));
      }
    },
  };
}
