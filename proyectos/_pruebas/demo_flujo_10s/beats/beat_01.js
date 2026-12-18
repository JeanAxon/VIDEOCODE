import * as THREE from 'three';
import { crearEngranaje } from '@libreria/mecanismos.js';
import { crearCapa2D } from '@libreria/capas2d.js';
import { aplicarMicroMovimientoCamara } from '@motor/escenaBase.js';

export const beat01 = {
  id: 'beat_01',
  duracion: 3.6,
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
  },
  actualizar(ctx, tLocal, progreso) {
    this.preparar(ctx);
    ctx.demo.capa2d.ocultarTodo();
    ctx.hud.fijarTitular('MAGIA MECÁNICA', 'negro', Math.min(1, progreso * 4));
    const { chico, grande } = ctx.demo;
    chico.fijarAngulo(progreso * Math.PI * 3);
    grande.fijarAngulo(-progreso * Math.PI);
    aplicarMicroMovimientoCamara(ctx.rigCamara, progreso);
  },
  limpiar(ctx) {
    ctx.demo?.capa2d?.ocultarTodo();
  }
};
