// puentePlacentario3d.js — Túnel vascular placentario de alto detalle (vellosidades coriónicas,
// barrera sincitiotrofoblástica, glóbulos rojos bicóncavos y flujo bidireccional de células doradas y cian)
import * as THREE from 'three';
import { etiquetar } from '@motor/revisor.js';
import { COLORES_3D, materialToonOrganico } from './lucesToon.js';

function crearGeometriaEritrocito() {
  // Glóbulo rojo bicóncavo real (LatheGeometry)
  const pts = [
    new THREE.Vector2(0.005, 0.018),
    new THREE.Vector2(0.032, 0.022),
    new THREE.Vector2(0.068, 0.042),
    new THREE.Vector2(0.092, 0.032),
    new THREE.Vector2(0.098, 0.0),
    new THREE.Vector2(0.092, -0.032),
    new THREE.Vector2(0.068, -0.042),
    new THREE.Vector2(0.032, -0.022),
    new THREE.Vector2(0.005, -0.018),
  ];
  return new THREE.LatheGeometry(pts, 18);
}

export function crearPuentePlacentario() {
  const grupo = new THREE.Group();
  grupo.name = 'puente_placentario';

  const curva = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.42, 2.8, -1.6),
    new THREE.Vector3(0.35, 1.0, -0.5),
    new THREE.Vector3(-0.25, -0.8, 0.4),
    new THREE.Vector3(0.22, -2.6, 1.3),
  ]);

  // Pared vascular translúcida con profundidad orgánica
  const geoTubo = new THREE.TubeGeometry(curva, 48, 0.88, 22, false);
  const matTubo = new THREE.MeshPhongMaterial({
    color: 0x6b142d,
    emissive: 0x3b0818,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  grupo.add(new THREE.Mesh(geoTubo, matTubo));

  // Vellosidades coriónicas (ramificaciones orgánicas en las paredes del túnel placentario)
  const matVellosidad = materialToonOrganico(0xb52b50, {
    emisivo: 0x590d22,
    intensidadEmisiva: 0.38,
  });
  for (let i = 0; i < 12; i++) {
    const u = 0.08 + (i / 11) * 0.84;
    const pt = curva.getPointAt(u);
    const lado = i % 2 === 0 ? -1 : 1;
    const rama = new THREE.CatmullRomCurve3([
      new THREE.Vector3(pt.x + lado * 0.84, pt.y, pt.z),
      new THREE.Vector3(pt.x + lado * 0.56, pt.y + (i % 3 === 0 ? 0.14 : -0.12), pt.z + 0.12),
      new THREE.Vector3(pt.x + lado * 0.36, pt.y + (i % 3 === 0 ? 0.24 : -0.2), pt.z + 0.06),
    ]);
    grupo.add(new THREE.Mesh(new THREE.TubeGeometry(rama, 10, 0.048, 8, false), matVellosidad));
    const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), matVellosidad);
    bulbo.position.copy(rama.getPointAt(1));
    grupo.add(bulbo);
  }

  // Membrana placentaria semipermeable en el centro (doble anillo poroso)
  const centro = curva.getPointAt(0.5);
  const barrera = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.84, 0.06, 28, 1, false),
    new THREE.MeshBasicMaterial({ color: COLORES_3D.dorado, transparent: true, opacity: 0.22, depthWrite: false })
  );
  barrera.position.copy(centro);
  grupo.add(barrera);
  const aroBarrera = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.032, 10, 32),
    new THREE.MeshBasicMaterial({ color: COLORES_3D.dorado, transparent: true, opacity: 0.65 })
  );
  aroBarrera.position.copy(centro);
  aroBarrera.rotation.x = Math.PI / 2;
  grupo.add(aroBarrera);

  // 18 glóbulos rojos bicóncavos (eritrocitos) flotando en el torrente sanguíneo real
  const geoErit = crearGeometriaEritrocito();
  const matErit = materialToonOrganico(0xc1121f, { emisivo: 0x660708, intensidadEmisiva: 0.35 });
  const eritrocitos = [];
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(geoErit, matErit);
    grupo.add(m);
    eritrocitos.push({
      m,
      offset: (i * 0.19) % 1,
      radialX: (((i * 7) % 5) - 2) * 0.22,
      radialZ: (((i * 3) % 5) - 2) * 0.18,
      fase: i * 1.3,
    });
  }

  // Células doradas (mamá -> bebé) y cian (bebé -> mamá)
  const geoCel = new THREE.SphereGeometry(0.115, 16, 14);
  const matDor = materialToonOrganico(COLORES_3D.dorado, { emisivo: COLORES_3D.dorado, intensidadEmisiva: 0.78 });
  const matCian = materialToonOrganico(COLORES_3D.cian, { emisivo: COLORES_3D.cian, intensidadEmisiva: 0.68 });

  const doradas = [];
  const cianes = [];
  for (let i = 0; i < 12; i++) {
    const md = new THREE.Mesh(geoCel, matDor);
    grupo.add(md);
    doradas.push({ m: md, offset: i / 12, radial: ((i % 3) - 1) * 0.24, fase: i * 0.9 });

    const mc = new THREE.Mesh(geoCel, matCian);
    grupo.add(mc);
    cianes.push({ m: mc, offset: i / 12, radial: ((i % 3) - 1) * -0.24, fase: i * 1.1 });
  }

  etiquetar(grupo, { nombre: 'puente_placentario', prioridad: 'alta', objeto: 'sujeto_principal' });

  return {
    grupo,
    curva,
    actualizar(t, estado = {}) {
      const { bidireccional = false, velocidad = 0.22 } = estado;

      for (let i = 0; i < eritrocitos.length; i++) {
        const e = eritrocitos[i];
        const u = (e.offset + t * velocidad * 0.82) % 1;
        const p = curva.getPointAt(u);
        e.m.position.set(p.x + e.radialX, p.y, p.z + e.radialZ);
        e.m.rotation.set(t * 1.4 + e.fase, t * 0.9 + e.fase, e.fase);
      }

      for (let i = 0; i < doradas.length; i++) {
        const d = doradas[i];
        const u = (d.offset + t * velocidad) % 1;
        const p = curva.getPointAt(u);
        d.m.position.set(p.x + d.radial + Math.sin(t * 3 + d.fase) * 0.08, p.y, p.z + Math.cos(t * 2.5 + d.fase) * 0.14);
        d.m.scale.setScalar(0.85 + 0.25 * Math.sin(t * 4.5 + d.fase));
      }

      for (let i = 0; i < cianes.length; i++) {
        const c = cianes[i];
        c.m.visible = bidireccional;
        if (!bidireccional) continue;
        const u = (1 - ((c.offset + t * velocidad * 0.95) % 1)) % 1;
        const p = curva.getPointAt(u);
        c.m.position.set(p.x + c.radial + Math.cos(t * 2.8 + c.fase) * 0.08, p.y, p.z - 0.18 + Math.sin(t * 2.4 + c.fase) * 0.12);
        c.m.scale.setScalar(0.82 + 0.22 * Math.sin(t * 4.1 + c.fase));
      }

      aroBarrera.scale.setScalar(1 + Math.sin(t * 4.0) * 0.04);
    },
  };
}
