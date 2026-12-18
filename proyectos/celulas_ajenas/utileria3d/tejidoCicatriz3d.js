// tejidoCicatriz3d.js — Corte histológico 3D orgánico ondulado (epidermis, dermis con capilares,
// hipodermis con glóbulos adiposos, incisión quirúrgica y malla entrecruzada de fibras de colágeno doradas)
import * as THREE from 'three';
import { etiquetar } from '@motor/revisor.js';
import { COLORES_3D, materialToonOrganico } from './lucesToon.js';

function crearCapaOndulada(ancho, alto, prof, amplitud = 0.045) {
  const geo = new THREE.BoxGeometry(ancho, alto, prof, 14, 4, 12);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const onda = Math.sin(x * 4.5 + z * 3.2) * amplitud;
    pos.setY(i, y + onda);
  }
  geo.computeVertexNormals();
  return geo;
}

export function crearTejidoCicatriz() {
  const grupo = new THREE.Group();
  grupo.name = 'tejido_cicatriz';

  const matEpidermis = materialToonOrganico(0xf4a261, { emisivo: 0x4a220c, intensidadEmisiva: 0.22 });
  const matDermis = materialToonOrganico(0xd94b6a, { emisivo: 0x451020, intensidadEmisiva: 0.28 });
  const matMusculo = materialToonOrganico(0x9e2a47, { emisivo: 0x2b0a14, intensidadEmisiva: 0.24 });
  const matAdiposo = materialToonOrganico(0xfbbf24, { emisivo: 0x78350f, intensidadEmisiva: 0.2 });
  const matCapilar = materialToonOrganico(0xff3b5c, { emisivo: 0xc1121f, intensidadEmisiva: 0.55 });

  function crearBloqueHistologico(signo) {
    const lado = new THREE.Group();

    // Epidermis ondulada
    const epi = new THREE.Mesh(crearCapaOndulada(1.18, 0.20, 1.24, 0.03), matEpidermis);
    epi.position.set(signo * 0.59, 0.44, 0);
    lado.add(epi);

    // Dermis vascularizada
    const der = new THREE.Mesh(crearCapaOndulada(1.18, 0.44, 1.22, 0.025), matDermis);
    der.position.set(signo * 0.59, 0.10, 0);
    lado.add(der);

    // Capa profunda muscular/hipodermis
    const sub = new THREE.Mesh(crearCapaOndulada(1.18, 0.36, 1.22, 0.02), matMusculo);
    sub.position.set(signo * 0.59, -0.32, 0);
    lado.add(sub);

    // Glóbulos adiposos en la cara frontal del corte histológico
    for (let i = 0; i < 6; i++) {
      const adip = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), matAdiposo);
      adip.position.set(signo * (0.18 + i * 0.16), -0.32 + (i % 2 === 0 ? 0.05 : -0.05), 0.61);
      adip.scale.set(1.1, 0.85, 0.45);
      lado.add(adip);
    }

    // Vasos capilares serpenteantes visibles en la cara frontal de la dermis
    const curvaCap = new THREE.CatmullRomCurve3([
      new THREE.Vector3(signo * 1.12, -0.04, 0.62),
      new THREE.Vector3(signo * 0.72, 0.14, 0.63),
      new THREE.Vector3(signo * 0.38, 0.06, 0.63),
      new THREE.Vector3(signo * 0.06, 0.20, 0.62),
    ]);
    lado.add(new THREE.Mesh(new THREE.TubeGeometry(curvaCap, 16, 0.022, 8, false), matCapilar));

    return lado;
  }

  const ladoIzq = crearBloqueHistologico(-1);
  const ladoDer = crearBloqueHistologico(1);
  grupo.add(ladoIzq, ladoDer);

  // Lecho vascular profundo de la incisión
  const lecho = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.85, 1.12),
    materialToonOrganico(0x7a0d23, { emisivo: COLORES_3D.coral, intensidadEmisiva: 0.5 })
  );
  lecho.position.set(0, -0.14, -0.02);
  grupo.add(lecho);

  // Malla entrecruzada de 10 fibras doradas de colágeno tejiendo la cicatriz
  const fibras = [];
  const matFibra = materialToonOrganico(COLORES_3D.dorado, { emisivo: COLORES_3D.dorado, intensidadEmisiva: 0.85 });
  for (let i = 0; i < 10; i++) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.78, 10), matFibra);
    p.rotation.z = Math.PI / 2 + (i % 2 === 0 ? 0.28 : -0.28);
    p.position.set(0, 0.36 - (i % 4) * 0.18, -0.45 + i * 0.10);
    grupo.add(p);
    fibras.push(p);
  }

  // 10 células rescatistas doradas migrando hacia el centro de la herida
  const rescatistas = [];
  const geoCel = new THREE.SphereGeometry(0.088, 14, 12);
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(geoCel, matFibra);
    grupo.add(m);
    rescatistas.push({ m, fase: i * 0.85, z: -0.46 + (i / 9) * 0.92, y: -0.12 + (i % 3) * 0.26 });
  }

  etiquetar(grupo, { nombre: 'tejido_cicatriz', prioridad: 'alta', objeto: 'sujeto_principal' });

  return {
    grupo,
    actualizar(t, estado = {}) {
      const apertura = Math.max(0, Math.min(1, estado.apertura ?? 0.5));
      const sep = apertura * 0.38;
      ladoIzq.position.x = -sep;
      ladoDer.position.x = sep;

      const cierre = 1 - apertura;
      lecho.scale.x = Math.max(0.05, apertura * 0.9);
      lecho.visible = apertura > 0.04;

      for (let i = 0; i < fibras.length; i++) {
        const pt = fibras[i];
        pt.visible = cierre > 0.10;
        pt.scale.y = Math.max(0.15, apertura * 1.15 + 0.18);
        pt.scale.x = 0.65 + cierre * 0.55;
      }

      for (let i = 0; i < rescatistas.length; i++) {
        const r = rescatistas[i];
        const radioX = 0.06 + apertura * 0.58;
        const lado = i % 2 === 0 ? -1 : 1;
        r.m.position.set(
          lado * radioX * (1 - cierre * 0.72) + Math.sin(t * 4 + r.fase) * 0.04,
          r.y + Math.cos(t * 3.5 + r.fase) * 0.06 + cierre * 0.14,
          r.z
        );
        r.m.scale.setScalar(0.85 + 0.3 * Math.sin(t * 5 + r.fase));
      }
    },
  };
}
