import * as THREE from 'three';
import { crearEngranaje } from '@libreria/mecanismos.js';
import { crearCapa2D } from '@libreria/capas2d.js';
import { aplicarMicroMovimientoCamara } from '@motor/escenaBase.js';

export const beat03 = {
  id: 'beat_03',
  duracion: 3.4,
  preparar(ctx) {
    if (!ctx.demo) {
      const grupo = new THREE.Group();
      const chico = crearEngranaje({ dientes: 10, radioPrimitivo: 0.65, colorHex: 0xef4444 });
      chico.grupo.position.set(-0.95, 0.2, 0);
      const grande = crearEngranaje({ dientes: 30, radioPrimitivo: 1.65, colorHex: 0x3b82f6 });
      grande.grupo.position.set(1.42, 0.2, 0);
      grupo.add(chico.grupo);
      grupo.add(grande.grupo);
      ctx.escena.add(grupo);
      const capa2d = crearCapa2D();
      ctx.demo = { grupo, chico, grande, capa2d };
    }
    ctx.demo.medidor = ctx.demo.medidor || ctx.demo.capa2d.crearMedidorCircular({ etiqueta: 'EFICIENCIA', porcentaje: 96, colorAcento: '#22c55e', x: 360, y: 940, radio: 72 });
  },
  actualizar(ctx, tLocal, progreso) {
    this.preparar(ctx);
    ctx.demo.capa2d.ocultarTodo();
    ctx.hud.fijarTitular('YA LO DOMINAS', 'negro', Math.min(1, progreso * 4));
    const { chico, grande, medidor } = ctx.demo;
    chico.fijarAngulo(Math.PI * 6 + progreso * Math.PI * 3);
    grande.fijarAngulo(-Math.PI * 2 - progreso * Math.PI);
    medidor.actualizar(progreso);
    aplicarMicroMovimientoCamara(ctx.rigCamara, progreso, { dollyZ: -0.22 });
  },
  limpiar(ctx) {
    ctx.demo?.capa2d?.ocultarTodo();
  }
};
