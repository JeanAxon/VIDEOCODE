import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { reiniciarFrame, setFondo, setIR, etiquetaSegura, camaraFija, PALETA_TIMBRE } from '../utileria/estadoEscena.js';

function pulso(p,a,b){return progresoTramo(p,a,(a+b)/2,easing.easeOutCubic)*(1-progresoTramo(p,(a+b)/2,b,easing.easeInOutCubic));}

export function configurarBeat(ctx, id, p, t) {
  const o = reiniciarFrame(ctx);
  const nocheBase = ['beat_01','beat_02','beat_03','beat_04','beat_06','beat_07'].includes(id) ? (id==='beat_01'?p>0.58:true) : ['beat_23'].includes(id)? p>0.3 : false;
  setFondo(ctx, nocheBase);
  camaraFija(ctx, [0.3, -0.1, 10], 1.15);
  o.telefono.visible = ['beat_01','beat_04','beat_09','beat_10','beat_11','beat_12','beat_16','beat_17','beat_18','beat_23','beat_24','beat_25','beat_26','beat_27'].includes(id);

  if(['beat_02','beat_03','beat_04','beat_06','beat_22','beat_23','beat_24','beat_25','beat_26','beat_27'].includes(id)) setIR(ctx, true, id==='beat_04'?0.8:1);
  if(['beat_05','beat_06'].includes(id)){ o.filtro.visible=true; const x = id==='beat_06' ? (p>0.45?mezclar(0,0.8,progresoTramo(p,0.45,0.75,easing.easeOutCubic)):0) : mezclar(0.8,0,progresoTramo(p,0.1,0.5,easing.easeOutCubic)); o.filtro.position.x=x; }

  if(id==='beat_07'){ o.halo.visible=true; o.halo.material.opacity = 0.15 + 0.45*Math.abs(Math.sin(t*2.2)); o.halo.scale.setScalar(1+0.08*Math.sin(t*2)); }
  if(id==='beat_08'){ o.timbre.rotation.z = mezclar(0,-0.22,progresoTramo(p,0.1,0.5,easing.easeOutCubic)); o.timbre.position.y = mezclar(0.4,0.7,progresoTramo(p,0.1,0.5,easing.easeOutCubic)); }
  if(id==='beat_11'){ o.telefono.position.set(1.9,-1.8,1.2); o.telefono.visible=true; }
  if(id==='beat_13'){ etiquetaSegura(ctx,o.timbre.position.clone().add(new THREE.Vector3(0.6,-0.2,0)),'2 CABLES',progresoTramo(p,0.2,0.35,easing.easeOutCubic)); }
  if(id==='beat_14'){ const flick = Math.sin(t*18)>0.2; setIR(ctx, flick, flick?1:0); }
  if(id==='beat_15'){ o.telefono.visible=false; etiquetaSegura(ctx,o.timbre.position,'BATERÍA',progresoTramo(p,0.2,0.35,easing.easeOutCubic)); }
  if(id==='beat_16'){ o.telefono.visible=true; etiquetaSegura(ctx,o.telefono.position,'SIN GRABACIÓN',progresoTramo(p,0.2,0.35,easing.easeOutCubic),-90,80); }
  if(id==='beat_17'){ etiquetaSegura(ctx,o.timbre.position.clone().add(new THREE.Vector3(-0.8,-0.6,0)),'TARJETA',progresoTramo(p,0.15,0.3,easing.easeOutCubic)); etiquetaSegura(ctx,new THREE.Vector3(2.2,1.2,0),'NUBE',progresoTramo(p,0.45,0.6,easing.easeOutCubic),-50,80); }
  if(id==='beat_18'){ etiquetaSegura(ctx,new THREE.Vector3(-1.8,0.8,0),'MÁSCARA PRIVADA',progresoTramo(p,0.2,0.35,easing.easeOutCubic),-90,90); }
  if(id==='beat_19'){ etiquetaSegura(ctx,o.timbre.position.clone().add(new THREE.Vector3(0,-0.3,0)),'ESPUMA',progresoTramo(p,0.2,0.35,easing.easeOutCubic)); }
  if(id==='beat_20'){ etiquetaSegura(ctx,o.timbre.position.clone().add(new THREE.Vector3(0.7,-0.8,0)),'PUENTE',progresoTramo(p,0.2,0.35,easing.easeOutCubic)); }
  if(id==='beat_21'){ o.timbre.position.y = 0.4 + 0.03*Math.sin(t*(p>0.55?35:8)); etiquetaSegura(ctx,o.timbre.position,'SOPORTE FIRME',progresoTramo(p,0.15,0.3,easing.easeOutCubic)); }
  if(id==='beat_22'){ o.halo.visible=true; o.halo.material.opacity = 0.25 + 0.25*Math.sin(t*3); }
  if(id==='beat_23'){ setFondo(ctx, p>0.25); setIR(ctx, p>0.25, 1); etiquetaSegura(ctx,o.telefono.position,'PRUEBA REAL',progresoTramo(p,0.2,0.35,easing.easeOutCubic),-90,80); }
  if(id==='beat_24' || id==='beat_25' || id==='beat_26' || id==='beat_27'){ setIR(ctx,true,1); }

  const titulos = {
    beat_01: p>0.58?['DE NOCHE, SE QUEDA CIEGA','rojo']:['VES LA PUERTA AL INSTANTE','negro'],
    beat_02: ['EL PUNTITO ROJO NO DECORA','blanco'],
    beat_03: ['LUZ INVISIBLE PARA TUS OJOS','blanco'],
    beat_04: ['EL SENSOR CUENTA LUZ, NO COLOR','blanco'],
    beat_05: ['DE DÍA, EL FILTRO ÁMBAR ACTÚA','negro'],
    beat_06: [p>0.45?'MODO NOCHE':'MODO DÍA', p>0.45?'blanco':'negro'],
    beat_07: ['TRAS EL VIDRIO: MANCHA LECHOSA','rojo'],
    beat_08: ['AFUERA Y UN POCO HACIA ABAJO','negro'],
    beat_09: ['LA APP COMPARA MANCHAS','negro'],
    beat_10: ['DETECCIÓN POR MOVIMIENTO','negro'],
    beat_11: ['CAJA DE ZONA, NO CALLE','negro'],
    beat_12: ['MENOS FALSAS ALARMAS','negro'],
    beat_13: ['ENERGÍA POR DOS CABLES','negro'],
    beat_14: ['TRANSFORMADOR VIEJO PARPADEA','rojo'],
    beat_15: ['BATERÍA Y FRÍO','negro'],
    beat_16: ['EN VIVO NO ES SUFICIENTE','rojo'],
    beat_17: ['TARJETA O NUBE','negro'],
    beat_18: ['ENMASCARA LO PRIVADO','negro'],
    beat_19: ['ESPUMA CONTRA EL VIENTO','negro'],
    beat_20: ['PUENTE PARA LA CAMPANA','negro'],
    beat_21: ['SOPORTE FIRME','negro'],
    beat_22: ['CRISTAL LIMPIO, SIN HALO','negro'],
    beat_23: ['PRUEBA AL ATARDECER','blanco'],
    beat_24: ['YA TIENES LA BASE','negro'],
    beat_25: ['VIGILAR SIN SUERTE','negro'],
    beat_26: ['ILUMINA, DECIDE Y GUARDA','negro'],
    beat_27: ['UN OJO QUE VE DE NOCHE','blanco'],
  };
  const [txt,col]=titulos[id]||[id,'negro'];
  ctx.hud.mostrarTitularPop(txt, col, t, 0.12);
  return o;
}
