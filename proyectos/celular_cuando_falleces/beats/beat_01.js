// Beat ★ estrella 01 (`custom`): teléfono bloqueado sobre la mesa con pantalla de bloqueo real.
// Fase A: entrada con peso. Fase B: en la palabra «código» se llena el primer punto y cae el sello.
// Fase C: respiración continua del teléfono hasta el final del beat.
import { componerBeatPapel2D, objeto } from '@libreria/papel2d/index.js';
import { tramo, ease, llegadaConPeso, respirarSutil } from '@libreria/papel2d/fx2d.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearSincronizadorAnclas } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const S = crearSincronizadorAnclas(ANCLAS, 1);

function htmlTelefono() {
  const teclas = Array.from({ length: 9 }, (_, i) =>
    `<div style="width:52px;height:52px;border-radius:50%;border:3px solid rgba(248,250,252,0.55);display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:800;color:rgba(248,250,252,0.85)">${i + 1}</div>`
  ).join('');
  const puntos = Array.from({ length: 4 }, () =>
    `<span class="punto-codigo" style="width:18px;height:18px;border-radius:50%;border:4px solid #F8FAFC;display:inline-block;background:transparent"></span>`
  ).join('');
  return `<div style="width:300px;height:500px;box-sizing:border-box;background:#17110E;border:7px solid #0C0A09;border-radius:38px;overflow:hidden;display:flex;flex-direction:column;align-items:center;padding:20px 18px 24px">
    <div style="background:#C2410C;color:#FFFFFF;font-size:24px;font-weight:900;letter-spacing:0.08em;border-radius:999px;padding:6px 18px">BLOQUEADO</div>
    <svg width="92" height="104" viewBox="0 0 92 104" style="margin-top:26px"><path d="M22 46 V32 a24 24 0 0 1 48 0 V46" fill="none" stroke="#F8FAFC" stroke-width="10"/><rect x="10" y="44" width="72" height="54" rx="12" fill="#C2410C"/><circle cx="46" cy="66" r="8" fill="#17110E"/><rect x="42" y="66" width="8" height="16" rx="4" fill="#17110E"/></svg>
    <div style="margin-top:14px;font-size:29px;font-weight:900;color:#F8FAFC">Ingresa tu código</div>
    <div style="margin-top:14px;display:flex;gap:16px">${puntos}</div>
    <div style="margin-top:20px;display:grid;grid-template-columns:repeat(3,52px);gap:10px;justify-content:center">${teclas}</div>
    <div style="margin-top:auto;font-size:24px;font-weight:800;color:rgba(248,250,252,0.75)">Tus fotos adentro</div>
  </div>`;
}

export const beat01 = componerBeatPapel2D({
  numero: 1,
  id: 'beat_01',
  anclas: ANCLAS,
  fondo: '#241611',
  titular: {
    texto: 'NADIE PODRÁ TOCARLO',
    palabraAcento: 'TOCARLO',
    colorAcento: '#FB923C',
    relleno: '#FFFFFF',
    trazoColor: '#7C2D12',
  },
  bomba: { texto: 'SIN TU CÓDIGO', fondo: '#C2410C', color: '#FFFFFF' },
  construir({ capas }) {
    const halo = document.createElement('div');
    halo.style.cssText =
      'position:absolute;left:110px;top:250px;width:500px;height:500px;border-radius:50%;background:radial-gradient(circle, rgba(234,88,12,0.28) 0%, rgba(234,88,12,0) 68%);';
    capas.fondo.appendChild(halo);

    const mesa = document.createElement('div');
    mesa.style.cssText =
      'position:absolute;left:0px;top:846px;width:720px;height:434px;background:linear-gradient(#3B2417, #241611);opacity:0.9;';
    capas.medio.appendChild(mesa);

    const sombra = document.createElement('div');
    sombra.style.cssText =
      'position:absolute;left:205px;top:862px;width:310px;height:30px;border-radius:50%;background:#000000;opacity:0.35;';
    capas.medio.appendChild(sombra);

    const telefono = objeto(capas.heroe, htmlTelefono(), 300, 500, { sombra: 10, colorSombra: '#000000' });
    const puntosCod = telefono.el.querySelectorAll('.punto-codigo');

    return { telefono, puntosCod, fx: null };
  },
  render(o, t, ctx) {
    const dur = ctx?.duracion || 6;
    const pCodigo = S.palabra('codigo');
    const tCodigo = pCodigo.encontrada ? pCodigo.t0 : (ctx?.tBomba ?? dur * 0.55);

    if (!o.fx && ctx?.escena?.ctx) {
      o.fx = crearFXPantalla(null, { ctx: ctx.escena.ctx });
    }

    // Fase A: el teléfono baja con peso desde el frame 0 (portada descubierta).
    const pEntrada = llegadaConPeso(tramo(t, 0, 0.55, ease.out), 0.14);
    const escala = 0.92 + 0.14 * pEntrada;
    o.telefono.poner({
      x: 360,
      y: 620 + (1 - pEntrada) * -26 + respirarSutil(t, 2.6, 3),
      s: escala * (1 + Math.sin(t * 2.2) * 0.008),
      r: Math.sin(t * 1.7) * 0.7,
      op: 1,
    });

    // Fase B: al decir «código» se enciende el primer punto.
    const pPunto = tramo(t, tCodigo + 0.15, tCodigo + 0.35);
    if (o.puntosCod && o.puntosCod[0]) {
      o.puntosCod[0].style.background = pPunto > 0.5 ? '#EA580C' : 'transparent';
    }

    // FX de pantalla en la bomba: viñeta cálida breve.
    if (o.fx) {
      const pFx = tramo(t, tCodigo - 0.25, tCodigo + 0.6) * (1 - tramo(t, tCodigo + 0.6, tCodigo + 1.6));
      o.fx.vigneta(0.2 * Math.max(0, pFx), { color: '#7C2D12' });
    }
  },
});
