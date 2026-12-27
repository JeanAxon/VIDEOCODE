import { crearEnchufe, crearClavija, crearCargador, crearPunta, enchufar } from '../../utileria/enchufe.js';
import { crearCable, rutaEntre, RADIO } from '../../utileria/cable.js';
import { crearFlujo } from '../../utileria/flujo.js';
import { crearRecibo } from '../../utileria/recibo.js';
import { crearMedidor } from '../../utileria/medidor.js';
import { crearMesita, crearLampara, crearPuf, MESA_ALTO } from '../../utileria/mesita.js';
import { crearMoneda, crearBilletes, GRUESO_MONEDA, RADIO_MONEDA } from '../../utileria/dinero.js';
import { sombraContacto } from '../../utileria/sombra.js';

const conEnchufe = (m, fuera, chorro) => {
  const e = crearEnchufe(); e.position.set(0, 0.35, 0); const c = chorro ? crearClavija() : crearCargador(); const p = crearPunta(); p.position.set(0.24, 0.0040, 0.34); p.rotation.y = -Math.PI / 2 - 0.35; p.rotation.y += Math.PI; m.grupo.add(e, c, p); enchufar(c, e, 0, fuera);
  const radio = chorro ? RADIO.normal : RADIO.fino; const cable = crearCable({ color: chorro ? 'oscuro' : 'claro', radio }); const f = crearFlujo(chorro ? 'chorro' : 'hilo'); m.grupo.add(cable, f); m.grupo.updateMatrixWorld(true); const r = rutaEntre(c.salida, p.salida, { radio, avance: 0.13 }); cable.poner(r); f.poner(r); p.visible = !chorro; return { e, c, f };
};
export default {
  enchufe: { pos: [0.10, 0.40, 0.42], mira: [0, 0.35, 0], radio: 0.12, crear: (m) => { const e = crearEnchufe(); e.position.set(0, 0.35, 0); m.grupo.add(e); } },
  clavija: { escenario: 'mesa', pos: [-0.13, 0.12, 0.17], mira: [0, 0.012, 0.015], radio: 0.09, crear: (m) => { const c = crearClavija(); c.position.set(0, 0.0125, 0); c.rotation.y = -0.5; m.grupo.add(c, sombraContacto(0.03, 0.036, { fuerza: 0.4, dz: 0.015 })); } },
  cargador: { escenario: 'mesa', pos: [-0.17, 0.15, 0.22], mira: [0, 0.022, 0.015], radio: 0.11, crear: (m) => { const c = crearCargador(); c.position.set(0, 0.0292, 0); c.rotation.y = -0.45; const d = crearCargador(); d.position.set(0.07, 0.0292, -0.03); d.rotation.y = Math.PI - 0.6; m.grupo.add(c, d); } },
  hilo: { pos: [0.22, 0.42, 1.02], mira: [0.08, 0.20, 0.08], radio: 0.35, crear: (m) => { const x = conEnchufe(m, 0, false); return (t) => x.f.actualizar(t); } },
  hilo_cortado: { pos: [0.22, 0.42, 1.02], mira: [0.08, 0.20, 0.08], radio: 0.35, crear: (m) => { const x = conEnchufe(m, 0.03, false); return (t) => x.f.actualizar(t, { corte: 0.55 }); } },
  chorro: { pos: [0.22, 0.42, 1.02], mira: [0.08, 0.20, 0.08], radio: 0.35, crear: (m) => { const x = conEnchufe(m, 0, true); return (t) => x.f.actualizar(t); } },
  recibo: { escenario: 'mesa', pos: [-0.16, 0.24, 0.62], mira: [0, 0.135, 0], radio: 0.24, crear: (m) => { const r = crearRecibo(); r.rotation.x = -0.2; m.grupo.add(r, sombraContacto(0.13, 0.03, { fuerza: 0.45, dz: -0.01 })); } },
  medidor: { pos: [0.16, 1.62, 0.92], mira: [0, 1.43, 0.06], radio: 0.28, crear: (m) => { const d = crearMedidor(); d.position.set(0, 1.45, 0); m.grupo.add(d); return (t) => d.poner(0.06 + t * 0.02); } },
  mesita: { pos: [-0.55, 0.95, 2.35], mira: [0, 0.46, 0.2], radio: 0.65, crear: (m) => { const a = crearMesita(); a.position.set(0, 0, 0.2); const l = crearLampara(); l.position.set(0.11, MESA_ALTO, 0.15); const p = crearPuf(); p.position.set(-0.42, 0, 0.42); m.grupo.add(a, l, p, sombraContacto(0.32, 0.27, { fuerza: 0.45, dz: 0.2 }), sombraContacto(0.29, 0.29, { fuerza: 0.55, dx: -0.42, dz: 0.42 })); } },
  monedas: { escenario: 'mesa', pos: [-0.05, 0.10, 0.16], mira: [0, 0.006, 0], radio: 0.07, crear: (m) => { const h = GRUESO_MONEDA; [[-0.022, h / 2, 0.012, 0.3], [0.012, h / 2, 0.020, -0.5], [0.010, h * 1.5, 0.012, 0.9]].forEach(([x, y, z, a]) => { const c = crearMoneda(); c.position.set(x, y, z); c.rotation.y = a; m.grupo.add(c); }); const d = crearMoneda(); d.position.set(-0.012, RADIO_MONEDA * 1.01, -0.022); d.rotation.set(Math.PI / 2, 0, 0.3); m.grupo.add(d); } },
  billetes: { escenario: 'mesa', pos: [-0.22, 0.27, 0.42], mira: [0, 0.035, 0], radio: 0.24, crear: (m) => { const a = crearBilletes(1); a.position.set(-0.03, 0, 0.13); const b = crearBilletes(30); b.position.set(-0.09, 0, 0); const c = crearBilletes(100); c.position.set(0.09, 0, -0.03); m.grupo.add(a, b, c); } },
  casa: { escenario: 'casa', pos: [-0.35, 2.9, 19.5], mira: [-0.35, 2.75, 1], fov: 37, radio: 4.2, foco: [0, 2.8, 1.5], crear: () => {} },
  casa_sala: { escenario: 'casa', pos: [-1.25, 1.25, 4.6], mira: [-1.25, 1.12, 0], fov: 37, radio: 1.6, crear: () => {} },
  casa_medidor: { escenario: 'casa', pos: [-2.75, 1.5, 3.9], mira: [-2.85, 1.35, 0], fov: 37, radio: 1.2, crear: () => {} },
};
