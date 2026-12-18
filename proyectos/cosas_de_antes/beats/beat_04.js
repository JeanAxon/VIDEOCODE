import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';

let grupo = null;

export const beat04 = {
  id: 'beat_04',
  duracion: 7,
  preparar(ctx) {
    if (grupo) return;
    const fondo = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), crearMaterialToon(0x3a1520));
    fondo.position.set(0, 0, -3);
    ctx.escena.add(fondo);
    grupo = new THREE.Group();
    const malla = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 1.6, 1.6),
      crearMaterialToon(0xf1c40f)
    );
    malla.position.set(0, 1.0, 0);
    agregarAristasNegras(malla);
    grupo.add(malla);
    // esferas orbitantes
    for (let i=0;i<3;i++){
      const esf = new THREE.Mesh(new THREE.SphereGeometry(0.3,10,10), crearMaterialToon([0xff3b30,0x34c759,0x007aff][i]));
      esf.position.set(0,1.0,0);
      esf.userData.radio = 1.6 + i*0.2;
      esf.userData.vel = 1.2 + i*0.4;
      esf.userData.fase = i*2.1;
      agregarAristasNegras(esf);
      grupo.add(esf);
    }
    ctx.escena.add(grupo);
  },
  actualizar(ctx, tLocal) {
    ctx.configurarEntorno({ preset: 'estudioClaro', mostrarCesped: false });
    ctx.hud.limpiarEtiquetas3D();
    const fCam = progresoTramo(tLocal, 0, 7, easing.easeInOutCubic);
    ctx.camaraRig.interpolar(
      { posicion: new THREE.Vector3(0, 8, 11), objetivo: new THREE.Vector3(0, 1.0, 0), zoom: 0.95 },
      { posicion: new THREE.Vector3(2, 6, 9), objetivo: new THREE.Vector3(0, 1.0, 0), zoom: 1.08 },
      fCam
    );
    ctx.camaraRig.aplicar();
    if (grupo) {
      grupo.visible = true;
      // pulso de la caja central
      const caja = grupo.children[0];
      if (caja) {
        const s = 1 + Math.sin(tLocal*3)*0.12;
        caja.scale.setScalar(s);
      }
      // orbitar esferas
      for (let i=1;i<grupo.children.length;i++){
        const e = grupo.children[i];
        if (e.userData && e.userData.radio){
          const ang = tLocal*e.userData.vel + e.userData.fase;
          e.position.set(Math.cos(ang)*e.userData.radio, 1.0 + Math.sin(tLocal*2+i)*0.2, Math.sin(ang)*e.userData.radio);
        }
      }
    }
    ctx.hud.mostrarTitularPop("EL CEMENTERIO", 'negro', tLocal, 0.12);
  },
};
