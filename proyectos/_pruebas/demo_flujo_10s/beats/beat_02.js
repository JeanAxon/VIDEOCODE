import * as THREE from 'three';
import { crearEngranaje } from '@libreria/mecanismos.js';
import { crearCapa2D } from '@libreria/capas2d.js';
import { aplicarMicroMovimientoCamara } from '@motor/escenaBase.js';

export const beat02 = {
  id: 'beat_02',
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
    ctx.demo.tarjeta = ctx.demo.tarjeta || ctx.demo.capa2d.crearTarjetaDato({ titulo: 'TORQUE', valor: 300, sufijo: '%', subtitulo: '3x más fuerza mecánica', colorAcento: '#f59e0b', x: 360, y: 960 });
  },
  actualizar(ctx, tLocal, progreso) {
    this.preparar(ctx);
    ctx.demo.capa2d.ocultarTodo();
    ctx.hud.fijarTitular('3× MÁS TORQUE', 'rojo', Math.min(1, progreso * 4));
    const { chico, grande, tarjeta } = ctx.demo;
    chico.fijarAngulo(Math.PI * 3 + progreso * Math.PI * 3);
    grande.fijarAngulo(-Math.PI - progreso * Math.PI);
    tarjeta.actualizar(Math.min(1, progreso * 1.4), { progresoConteo: progreso });
    aplicarMicroMovimientoCamara(ctx.rigCamara, progreso, { paneoX: -0.14 });
  },
  limpiar(ctx) {
    ctx.demo?.capa2d?.ocultarTodo();
  }
};
