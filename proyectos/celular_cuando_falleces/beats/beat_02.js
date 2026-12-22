// Beat ★ estrella 02 (`custom`): la anécdota del conocido frente a la pantalla de bloqueo.
// Fase A: el teléfono entra y un dedo invisible lo toca. Fase B: la tarjeta de bloqueo aparece
// y el teléfono se niega con un shake. Fase C: onda de toque viva y respiración del teléfono.
import { componerBeatPapel2D, objeto } from '@libreria/papel2d/index.js';
import { tramo, ease, llegadaConPeso, respirarSutil } from '@libreria/papel2d/fx2d.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearSincronizadorAnclas } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const S = crearSincronizadorAnclas(ANCLAS, 2);

function htmlTelefono() {
  const teclas = Array.from({ length: 9 }, (_, i) =>
    `<div style="width:52px;height:52px;border-radius:50%;border:3px solid rgba(28,25,23,0.7);display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:800;color:#1C1917">${i + 1}</div>`
  ).join('');
  const puntos = Array.from({ length: 4 }, () =>
    `<span class="punto-codigo" style="width:18px;height:18px;border-radius:50%;border:4px solid #1C1917;display:inline-block;background:transparent"></span>`
  ).join('');
  return `<div style="width:300px;height:500px;box-sizing:border-box;background:#FFFDF8;border:7px solid #1C1917;border-radius:38px;overflow:hidden;display:flex;flex-direction:column;align-items:center;padding:20px 18px 24px">
    <div style="background:#C2410C;color:#FFFFFF;font-size:24px;font-weight:900;letter-spacing:0.08em;border-radius:999px;padding:6px 18px">BLOQUEADO</div>
    <svg width="92" height="104" viewBox="0 0 92 104" style="margin-top:26px"><path d="M22 46 V32 a24 24 0 0 1 48 0 V46" fill="none" stroke="#1C1917" stroke-width="10"/><rect x="10" y="44" width="72" height="54" rx="12" fill="#C2410C"/><circle cx="46" cy="66" r="8" fill="#FFFDF8"/><rect x="42" y="66" width="8" height="16" rx="4" fill="#FFFDF8"/></svg>
    <div style="margin-top:14px;display:flex;gap:16px">${puntos}</div>
    <div style="margin-top:20px;display:grid;grid-template-columns:repeat(3,52px);gap:10px;justify-content:center">${teclas}</div>
    <div style="margin-top:auto;font-size:24px;font-weight:800;color:rgba(28,25,23,0.85)">Solo pide el código</div>
  </div>`;
}

function htmlTarjeta() {
  return `<div style="width:460px;height:150px;box-sizing:border-box;background:#FFFDF8;border:6px solid #1C1917;border-radius:24px;padding:16px 22px;display:flex;flex-direction:column;justify-content:center;gap:8px">
    <div style="display:flex;justify-content:space-between;align-items:center">
      <span style="font-size:24px;font-weight:900;color:#C2410C;letter-spacing:0.04em">PANTALLA BLOQUEADA</span>
      <span style="font-size:20px;font-weight:800;color:#57534E">SIN TU CÓDIGO</span>
    </div>
    <div style="font-size:30px;font-weight:900;color:#1C1917">Ingresa tu código</div>
  </div>`;
}

export const beat02 = componerBeatPapel2D({
  numero: 2,
  id: 'beat_02',
  anclas: ANCLAS,
  fondo: '#FBF6EE',
  titular: {
    texto: 'BUSCAN UNA FOTO',
    palabraAcento: 'FOTO',
    colorAcento: '#C2410C',
  },
  bomba: { texto: 'SOLO PIDE EL CÓDIGO', fondo: '#C2410C', color: '#FFFFFF' },
  construir({ capas }) {
    const mesa = document.createElement('div');
    mesa.style.cssText =
      'position:absolute;left:0px;top:846px;width:720px;height:434px;background:linear-gradient(#EFE6D8, #FBF6EE);opacity:0.85;';
    capas.medio.appendChild(mesa);

    const sombra = document.createElement('div');
    sombra.style.cssText =
      'position:absolute;left:205px;top:862px;width:310px;height:30px;border-radius:50%;background:#1C1917;opacity:0.14;';
    capas.medio.appendChild(sombra);

    const telefono = objeto(capas.heroe, htmlTelefono(), 300, 500, { sombra: 9, colorSombra: '#1C1917' });
    const puntosCod = telefono.el.querySelectorAll('.punto-codigo');
    const tarjeta = objeto(capas.frente, htmlTarjeta(), 460, 150, { sombra: 8, colorSombra: '#1C1917' });

    const onda = objeto(
      capas.frente,
      `<div style="width:76px;height:76px;border-radius:50%;border:6px solid #C2410C"></div>`,
      76,
      76,
      {}
    );

    return { telefono, puntosCod, tarjeta, onda, fx: null };
  },
  render(o, t, ctx) {
    const dur = ctx?.duracion || 7;
    const pAbrir = S.palabra('abrir');
    const pTel = S.palabra('telefono');
    const pCodigo = S.palabra('codigo');
    const tAbrir = pAbrir.encontrada ? pAbrir.t0 : dur * 0.4;
    const tTel = pTel.encontrada ? pTel.t0 : dur * 0.55;
    const tCodigo = pCodigo.encontrada ? pCodigo.t0 : (ctx?.tBomba ?? dur * 0.75);

    if (!o.fx && ctx?.escena?.ctx) {
      o.fx = crearFXPantalla(null, { ctx: ctx.escena.ctx });
    }

    // Fase A: entrada del teléfono y onda de toque viva sobre el teclado.
    const pEntrada = llegadaConPeso(tramo(t, 0.05, 0.6, ease.out), 0.14);
    const shake = t >= tAbrir ? Math.sin((t - tAbrir) * 28) * 7 * Math.exp(-(t - tAbrir) * 3.2) : 0;
    o.telefono.poner({
      x: 360 + shake,
      y: 620 + (1 - pEntrada) * -22 + respirarSutil(t, 2.6, 3),
      s: (0.92 + 0.14 * pEntrada) * (1 + Math.sin(t * 2.2) * 0.008),
      r: Math.sin(t * 1.7) * 0.7,
      op: 1,
    });

    const faseOnda = (t % 1.3) / 1.3;
    o.onda.poner({
      x: 360 + shake,
      y: 714,
      s: 0.55 + faseOnda * 0.9,
      r: 0,
      op: Math.max(0, 0.8 * (1 - faseOnda)) * tramo(t, 0.7, 1.1),
    });

    // Fase B: la tarjeta de bloqueo cae al decir «teléfono» y el teléfono se niega.
    const qTarjeta = llegadaConPeso(tramo(t, tTel - 0.06, tTel + 0.35, ease.lineal), 0.16);
    const opTarjeta = tramo(t, tTel - 0.06, tTel + 0.04, ease.out);
    o.tarjeta.poner({
      x: 360,
      y: 322 + (495 - 322) * qTarjeta + respirarSutil(t, 2.4, 2.4),
      s: 0.92 + 0.08 * qTarjeta,
      r: -1.5 + (t > tTel ? Math.sin(t * 3.5) * 1.2 : 0),
      op: opTarjeta,
    });

    const pPunto = tramo(t, tCodigo + 0.1, tCodigo + 0.3);
    if (o.puntosCod && o.puntosCod[0]) {
      o.puntosCod[0].style.background = pPunto > 0.5 ? '#EA580C' : 'transparent';
    }

    if (o.fx) {
      const pFx = tramo(t, tCodigo - 0.25, tCodigo + 0.6) * (1 - tramo(t, tCodigo + 0.6, tCodigo + 1.6));
      o.fx.vigneta(0.16 * Math.max(0, pFx), { color: '#7C2D12' });
    }
  },
});
