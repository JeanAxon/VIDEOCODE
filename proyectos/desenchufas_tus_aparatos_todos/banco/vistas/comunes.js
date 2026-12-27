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
  const radio = chorro ? RADIO.normal : RADIO.fino; const cable = crearCable({ color: chorro ? 'oscuro' : 'claro', radio }); const f = crearFlujo(chorro ? 'chorro' : 'hilo'); m.grupo.add(cable, f); m.grupo.updateMatrixWorld(true); const r = rutaEntre(c.salida, p.salida, { radio, avance: 0.09, onda: 0.03 }); cable.poner(r); f.poner(r); p.visible = !chorro; return { e, c, f };
};
export default {
  enchufe: { pos: [0.10, 0.40, 0.42], mira: [0, 0.35, 0], radio: 0.12, crear: (m) => { const e = crearEnchufe(); e.position.set(0, 0.35, 0); m.grupo.add(e); } },
  clavija: { escenario: 'mesa', pos: [-0.10, 0.17, 0.26], mira: [0.022, 0.010, 0], radio: 0.10, crear: (m) => { const c = crearClavija(); c.position.set(0, 0.0125, 0); c.rotation.y = -0.5; const d = crearClavija({ color: 'claro' }); d.position.set(0.055, 0.0125, -0.025); d.rotation.y = Math.PI - 0.7; m.grupo.add(c, d); } },
  cargador: { escenario: 'mesa', pos: [-0.17, 0.15, 0.22], mira: [0, 0.022, 0.015], radio: 0.11, crear: (m) => { const c = crearCargador(); c.position.set(0, 0.0292, 0); c.rotation.y = -0.45; const d = crearCargador(); d.position.set(0.07, 0.0292, -0.03); d.rotation.y = Math.PI - 0.6; m.grupo.add(c, d); } },
  enchufe_flojo: { pos: [0.16, 0.42, 0.40], mira: [0, 0.35, 0.01], radio: 0.12, crear: (m) => { const e = crearEnchufe(); e.position.set(0, 0.35, 0); e.aflojar(1).quemar(0.8); const c = crearClavija(); m.grupo.add(e, c); enchufar(c, e, 0, 0.008); c.rotation.x += 0.12; c.calentar(1); } },
  hilo: { pos: [0.30, 0.42, 1.30], mira: [0.09, 0.20, 0.08], radio: 0.40, crear: (m) => { const x = conEnchufe(m, 0, false); return (t) => x.f.actualizar(t); } },
  hilo_cortado: { pos: [0.30, 0.42, 1.30], mira: [0.09, 0.20, 0.08], radio: 0.40, crear: (m) => { const x = conEnchufe(m, 0.03, false); return (t) => x.f.actualizar(t, { corte: 0.55 }); } },
  chorro: { pos: [0.30, 0.42, 1.30], mira: [0.09, 0.20, 0.08], radio: 0.40, crear: (m) => { const x = conEnchufe(m, 0, true); return (t) => x.f.actualizar(t); } },
  recibo: { escenario: 'mesa', pos: [-0.18, 0.26, 0.86], mira: [0, 0.135, 0], radio: 0.24, crear: (m) => { const r = crearRecibo(); r.rotation.x = -0.2; m.grupo.add(r, sombraContacto(0.13, 0.03, { fuerza: 0.45, dz: -0.01 })); } },
  recibo_cobro: { escenario: 'mesa', pos: [-0.18, 0.26, 0.86], mira: [0, 0.135, 0], radio: 0.24, crear: (m) => { const r = crearRecibo(); r.rotation.x = -0.2; r.teñir(1).marcarTotal(1); m.grupo.add(r); } },
  medidor: { pos: [0.16, 1.62, 0.92], mira: [0, 1.43, 0.06], radio: 0.28, crear: (m) => { const d = crearMedidor(); d.position.set(0, 1.45, 0); m.grupo.add(d); return (t) => d.poner(0.06 + t * 0.02); } },
  mesita: { pos: [-0.6, 0.95, 2.9], mira: [-0.1, 0.46, 0.2], radio: 0.65, crear: (m) => { const a = crearMesita(); a.position.set(0, 0, 0.2); const l = crearLampara(); l.position.set(0.11, MESA_ALTO, 0.15); const p = crearPuf(); p.position.set(-0.42, 0, 0.42); m.grupo.add(a, l, p, sombraContacto(0.32, 0.27, { fuerza: 0.45, dz: 0.2 }), sombraContacto(0.29, 0.29, { fuerza: 0.55, dx: -0.42, dz: 0.42 })); } },
  monedas: { escenario: 'mesa', pos: [-0.05, 0.13, 0.21], mira: [0, 0.006, 0], radio: 0.07, crear: (m) => { const h = GRUESO_MONEDA; [[-0.022, h / 2, 0.012, 0.3], [0.012, h / 2, 0.020, -0.5], [0.010, h * 1.5, 0.012, 0.9]].forEach(([x, y, z, a]) => { const c = crearMoneda(); c.position.set(x, y, z); c.rotation.y = a; m.grupo.add(c); }); const d = crearMoneda(); d.position.set(-0.012, RADIO_MONEDA * 1.01, -0.022); d.rotation.set(Math.PI / 2, 0, 0.3); m.grupo.add(d); } },
  billetes: { escenario: 'mesa', pos: [-0.22, 0.27, 0.42], mira: [0, 0.035, 0], radio: 0.24, crear: (m) => { const a = crearBilletes(1); a.position.set(-0.03, 0, 0.13); const b = crearBilletes(30); b.position.set(-0.09, 0, 0); const c = crearBilletes(100); c.position.set(0.09, 0, -0.03); m.grupo.add(a, b, c); } },
  casa: { escenario: 'casa', pos: [-0.4, 3.0, 24.5], mira: [-0.4, 2.85, 1], fov: 37, noche: 0.5, radio: 4.4, foco: [0, 2.8, 1.5], crear: () => {} },
  casa_sala: { escenario: 'casa', pos: [-1.25, 1.25, 4.6], mira: [-1.25, 1.12, 0], fov: 37, radio: 1.6, crear: () => {} },
  casa_medidor: { escenario: 'casa', pos: [-2.95, 1.5, 4.9], mira: [-3.0, 1.35, 2.8], fov: 37, radio: 1.2, crear: () => {} },
};
