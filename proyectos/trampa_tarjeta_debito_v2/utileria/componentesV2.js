// Sistema visual y utilería vectorial propia para `trampa_tarjeta_debito_v2`.
// Papel 2D Cinético (720x1280, 30 fps) — 100% determinista, sin Math.random ni Date.now.
import { C, FUENTE, FUENTE_MONO, objeto, lim, mezcla, formatoMiles } from '@libreria/papel2d/index.js';

// Versiones con comillas simples para insertarlas de forma segura dentro de atributos style="...".
const F_SANS = FUENTE.replace(/"/g, "'");
const F_MONO = FUENTE_MONO.replace(/"/g, "'");

/** Paleta por acto (Acto 1 oscuro pérdida → Acto 2 crema giro → Acto 3 fintech reglas → B11 oscuro loop). */
export const PALETA_V2 = {
  acto1: ['#0F172A', '#111827', '#161D31', '#0D1526', '#141B2D'],
  acto2: ['#FBF6EE', '#F3EDE2'],
  acto3: ['#DCFCE7', '#E0F2FE', '#D9F99D'],
  cierre: '#0F172A',
  rojoAlerta: '#FF3B30',
  rojoOscuro: '#7F1D1D',
  amarillo: '#FFDD00',
  verdeEscudo: '#19D46B',
  verdeOscuro: '#065F46',
  azulFintech: '#0284C7',
  azulMarino: '#0F265C',
  hielo: '#7DD3FC',
  superficieOscura: '#1E293B',
  bordeClaro: '#E2E8F0',
};

/** Celular POV grande con banner de cobro visible en fotograma 0, saldo animado y etiqueta EJEMPLO. */
export function crearCelularPOV(padre) {
  const w = 370;
  const h = 560;
  const obj = objeto(
    padre,
    `<div style="position:relative;width:${w}px;height:${h}px;background:#0B1220;border:7px solid #E2E8F0;border-radius:42px;padding:18px 18px 20px;box-sizing:border-box;display:flex;flex-direction:column;gap:14px;overflow:hidden;font-family:${F_SANS}">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:0 6px;">
        <span style="font-family:${F_MONO};font-size:20px;font-weight:800;color:#94A3B8;">03:14</span>
        <div style="width:94px;height:14px;border-radius:10px;background:#1E293B;"></div>
        <span style="font-family:${F_MONO};font-size:18px;font-weight:800;color:#FF3B30;">● 14%</span>
      </div>
      <div data-banner style="background:#FF3B30;border:5px solid #14121F;border-radius:20px;padding:14px 16px;color:#FFFFFF;box-shadow:0 6px 0 #14121F;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <span style="font-size:18px;font-weight:900;letter-spacing:.04em;background:#14121F;color:#FFDD00;padding:3px 10px;border-radius:8px;">ALERTA BANCO</span>
          <span style="font-family:${F_MONO};font-size:18px;font-weight:800;">03:14 AM</span>
        </div>
        <div style="font-size:27px;font-weight:900;line-height:1.1;margin-top:4px;">COBRO −$1.200</div>
        <div style="font-size:19px;font-weight:800;opacity:0.95;margin-top:2px;">COMERCIO DESCONOCIDO</div>
      </div>
      <div style="flex:1;background:#1E293B;border:4px solid #334155;border-radius:24px;padding:18px;display:flex;flex-direction:column;justify-content:space-between;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:20px;font-weight:800;color:#94A3B8;letter-spacing:.04em;">CUENTA DÉBITO</span>
          <span style="font-size:18px;font-weight:900;background:#334155;color:#F8FAFC;padding:3px 10px;border-radius:8px;">EJEMPLO</span>
        </div>
        <div style="text-align:center;margin:6px 0;">
          <div style="font-size:20px;font-weight:800;color:#CBD5E1;margin-bottom:4px;">SALDO DISPONIBLE</div>
          <div data-saldo style="font-family:${F_MONO};font-size:66px;font-weight:800;color:#FFFFFF;line-height:1;">$1.850</div>
        </div>
        <div>
          <div style="height:22px;background:#0F172A;border-radius:12px;border:3px solid #475569;overflow:hidden;">
            <div data-barra style="width:100%;height:100%;background:#19D46B;"></div>
          </div>
          <div data-estado style="text-align:center;font-size:21px;font-weight:900;color:#FFDD00;margin-top:10px;letter-spacing:.03em;">RETIRO INMEDIATO</div>
        </div>
      </div>
    </div>`,
    w,
    h,
    { sombra: 12, colorSombra: '#020617' }
  );

  const elSaldo = obj.el.querySelector('[data-saldo]');
  const elBarra = obj.el.querySelector('[data-barra]');
  const elEstado = obj.el.querySelector('[data-estado]');
  const elBanner = obj.el.querySelector('[data-banner]');

  return {
    ...obj,
    actualizar({ saldo = 1850, progresoVacio = 0, pulsoBanner = 0, x = 360, y = 550, s = 1, r = 0, op = 1 } = {}) {
      const q = lim(progresoVacio);
      const valor = Math.max(0, Math.round(saldo));
      elSaldo.textContent = `$${formatoMiles(valor)}`;
      elSaldo.style.color = valor <= 0 ? '#FF3B30' : q > 0.3 ? '#FFDD00' : '#FFFFFF';
      elBarra.style.width = `${Math.max(0, (1 - q) * 100).toFixed(1)}%`;
      elBarra.style.background = q > 0.65 ? '#FF3B30' : q > 0.25 ? '#FF9F1C' : '#19D46B';
      elEstado.textContent = valor <= 0 ? 'CUENTA EN CERO' : 'CARGO EN CURSO...';
      elEstado.style.color = valor <= 0 ? '#FF3B30' : '#FFDD00';
      const escBanner = 1 + pulsoBanner * 0.04;
      elBanner.style.transform = `scale(${escBanner.toFixed(4)})`;
      obj.poner({ x, y, s, r, op });
    },
  };
}

/** Calendario con días que se tachan + lupa "INVESTIGACIÓN" + tarjeta gris $0. */
export function crearCalendarioTachado(padre) {
  const w = 540;
  const h = 440;
  let celdas = '';
  for (let i = 1; i <= 21; i += 1) {
    celdas += `<div data-dia="${i}" style="position:relative;height:52px;background:#0F172A;border:3px solid #334155;border-radius:10px;display:flex;align-items:center;justify-content:center;font-family:${F_MONO};font-size:22px;font-weight:800;color:#CBD5E1;">
      <span>${i}</span>
      <svg data-x="${i}" viewBox="0 0 40 40" style="position:absolute;inset:0;width:100%;height:100%;display:none;">
        <line x1="7" y1="7" x2="33" y2="33" stroke="#FF3B30" stroke-width="6" stroke-linecap="round"/>
        <line x1="33" y1="7" x2="7" y2="33" stroke="#FF3B30" stroke-width="6" stroke-linecap="round"/>
      </svg>
    </div>`;
  }

  const obj = objeto(
    padre,
    `<div style="position:relative;width:${w}px;height:${h}px;font-family:${F_SANS};">
      <div style="width:460px;margin:0 auto;background:#1E293B;border:6px solid #E2E8F0;border-radius:28px;overflow:hidden;">
        <div style="background:#FF3B30;padding:12px 20px;display:flex;justify-content:space-between;align-items:center;border-bottom:5px solid #14121F;">
          <span style="font-size:26px;font-weight:900;color:#FFFFFF;letter-spacing:.04em;">CASO EN REVISIÓN</span>
          <span style="font-family:${F_MONO};font-size:22px;font-weight:800;background:#14121F;color:#FFDD00;padding:4px 12px;border-radius:10px;">DÍAS</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px;padding:16px;">${celdas}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 18px 16px;background:#0F172A;border-top:3px solid #334155;">
          <span style="font-size:22px;font-weight:800;color:#94A3B8;">TU DÉBITO:</span>
          <span style="font-family:${F_MONO};font-size:32px;font-weight:900;color:#FF3B30;">$0 DISPONIBLE</span>
        </div>
      </div>
      <div data-lupa style="position:absolute;left:180px;top:120px;width:230px;pointer-events:none;">
        <div style="background:#FFDD00;color:#14121F;border:5px solid #14121F;border-radius:16px;padding:8px 16px;font-size:24px;font-weight:900;text-align:center;box-shadow:6px 6px 0 #14121F;">INVESTIGACIÓN</div>
      </div>
    </div>`,
    w,
    h,
    { sombra: 10, colorSombra: '#020617' }
  );

  const cruces = [];
  for (let i = 1; i <= 21; i += 1) {
    cruces.push(obj.el.querySelector(`[data-x="${i}"]`));
  }
  const elLupa = obj.el.querySelector('[data-lupa]');

  return {
    ...obj,
    actualizar({ diasTachados = 0, barridoLupa = 0, x = 360, y = 550, s = 1, r = 0, op = 1 } = {}) {
      const n = Math.max(0, Math.min(21, Math.floor(diasTachados)));
      for (let i = 0; i < 21; i += 1) {
        cruces[i].style.display = i < n ? 'block' : 'none';
      }
      const lx = mezcla(35, 195, lim(barridoLupa));
      const ly = 115 + Math.sin(lim(barridoLupa) * Math.PI * 2) * 28;
      elLupa.style.transform = `translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px) rotate(-4deg)`;
      obj.poner({ x, y, s, r, op });
    },
  };
}

/** Pantalla dividida DÉBITO ($0 rojo) vs CRÉDITO (saldo intacto + sello EN DISPUTA + bóveda). */
export function crearPantallaDividida(padre) {
  const w = 620;
  const h = 480;
  const obj = objeto(
    padre,
    `<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;width:${w}px;height:${h}px;font-family:${F_SANS};">
      <div style="background:#2A1215;border:6px solid #FF3B30;border-radius:28px;padding:18px;display:flex;flex-direction:column;justify-content:space-between;position:relative;">
        <div style="text-align:center;background:#FF3B30;color:#FFFFFF;font-size:26px;font-weight:900;padding:8px;border-radius:14px;">DÉBITO</div>
        <div style="text-align:center;">
          <div style="font-size:20px;font-weight:800;color:#FCA5A5;">TU SALDO</div>
          <div style="font-family:${F_MONO};font-size:62px;font-weight:900;color:#FF3B30;line-height:1.1;">$0</div>
        </div>
        <div style="background:#14121F;border:3px solid #FF3B30;border-radius:14px;padding:10px;text-align:center;font-size:22px;font-weight:900;color:#FFFFFF;">SALE DE TU BOLSILLO</div>
      </div>
      <div style="background:#0C291E;border:6px solid #19D46B;border-radius:28px;padding:18px;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden;">
        <div style="text-align:center;background:#19D46B;color:#14121F;font-size:26px;font-weight:900;padding:8px;border-radius:14px;">CRÉDITO</div>
        <div style="text-align:center;">
          <div style="font-size:20px;font-weight:800;color:#A7F3D0;">TU SALDO</div>
          <div style="font-family:${F_MONO};font-size:52px;font-weight:900;color:#FFFFFF;line-height:1.1;">$1.850</div>
        </div>
        <div data-sello style="position:absolute;left:20px;right:20px;top:175px;background:#FFDD00;color:#14121F;border:5px solid #14121F;border-radius:14px;padding:8px 10px;text-align:center;font-size:26px;font-weight:900;transform:rotate(-7deg) scale(0);opacity:0;">EN DISPUTA</div>
        <div data-boveda style="background:#0F265C;border:3px solid #7DD3FC;border-radius:14px;padding:10px;text-align:center;font-size:22px;font-weight:900;color:#7DD3FC;">DINERO DEL BANCO</div>
      </div>
    </div>`,
    w,
    h,
    { sombra: 10, colorSombra: '#020617' }
  );

  const elSello = obj.el.querySelector('[data-sello]');
  const elBoveda = obj.el.querySelector('[data-boveda]');

  return {
    ...obj,
    actualizar({ qSello = 0, qBoveda = 0, x = 360, y = 570, s = 1, r = 0, op = 1 } = {}) {
      const qs = lim(qSello);
      elSello.style.opacity = qs > 0.02 ? '1' : '0';
      elSello.style.transform = `rotate(-7deg) scale(${mezcla(1.5, 1.0, qs).toFixed(3)})`;
      const qb = lim(qBoveda);
      elBoveda.style.transform = `scale(${(1 + Math.sin(qb * Math.PI) * 0.09).toFixed(3)})`;
      elBoveda.style.background = qb > 0.5 ? '#19D46B' : '#0F265C';
      elBoveda.style.color = qb > 0.5 ? '#14121F' : '#7DD3FC';
      obj.poner({ x, y, s, r, op });
    },
  };
}

/** Barra de saldo total con 3 tramos que se bloquean y se congelan con hielo. */
export function crearBarraSaldoBloqueado(padre) {
  const w = 600;
  const h = 230;
  const obj = objeto(
    padre,
    `<div style="width:${w}px;height:${h}px;background:#1E293B;border:6px solid #E2E8F0;border-radius:28px;padding:20px 22px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;font-family:${F_SANS};">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:24px;font-weight:900;color:#F8FAFC;">TU SALDO REAL</span>
        <span data-etiqueta style="font-family:${F_MONO};font-size:24px;font-weight:900;color:#19D46B;">100% LIBRE</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr 0.7fr;gap:8px;height:86px;background:#0F172A;border:4px solid #334155;border-radius:18px;padding:8px;">
        <div data-t1 style="border-radius:10px;background:#19D46B;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:900;color:#14121F;">LIBRE</div>
        <div data-t2 style="border-radius:10px;background:#19D46B;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:900;color:#14121F;">LIBRE</div>
        <div data-t3 style="border-radius:10px;background:#19D46B;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:900;color:#14121F;">LIBRE</div>
        <div style="border-radius:10px;background:#19D46B;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:900;color:#14121F;">OK</div>
      </div>
      <div style="font-size:20px;font-weight:800;color:#94A3B8;text-align:center;">RETENCIÓN DE DEPÓSITO POR DÍAS</div>
    </div>`,
    w,
    h,
    { sombra: 10, colorSombra: '#020617' }
  );

  const tramos = [
    obj.el.querySelector('[data-t1]'),
    obj.el.querySelector('[data-t2]'),
    obj.el.querySelector('[data-t3]'),
  ];
  const elEtiqueta = obj.el.querySelector('[data-etiqueta]');

  return {
    ...obj,
    actualizar({ bloqueados = 0, congelado = 0, x = 360, y = 680, s = 1, r = 0, op = 1 } = {}) {
      const etiquetas = ['HOTEL', 'AUTO', 'COMBUST.'];
      for (let i = 0; i < 3; i += 1) {
        const bloq = i < bloqueados;
        if (!bloq) {
          tramos[i].style.background = '#19D46B';
          tramos[i].style.color = '#14121F';
          tramos[i].textContent = 'LIBRE';
        } else if (congelado > 0.35) {
          tramos[i].style.background = '#7DD3FC';
          tramos[i].style.color = '#0F172A';
          tramos[i].textContent = '❄ HIELO';
        } else {
          tramos[i].style.background = '#FF3B30';
          tramos[i].style.color = '#FFFFFF';
          tramos[i].textContent = etiquetas[i];
        }
      }
      if (congelado > 0.35) {
        elEtiqueta.textContent = 'SALDO CONGELADO';
        elEtiqueta.style.color = '#7DD3FC';
      } else if (bloqueados > 0) {
        elEtiqueta.textContent = `${bloqueados} DEPÓSITOS BLOQUEADOS`;
        elEtiqueta.style.color = '#FFDD00';
      } else {
        elEtiqueta.textContent = '100% LIBRE';
        elEtiqueta.style.color = '#19D46B';
      }
      obj.poner({ x, y, s, r, op });
    },
  };
}

/** Pegatina de comercio (hotel, auto, gasolinera) para B04. */
export function crearStickerComercio(padre, { icono = '🏨', titulo = 'HOTEL', subtitulo = 'DEPÓSITO', fondo = '#FFDD00' } = {}) {
  const w = 186;
  const h = 156;
  return objeto(
    padre,
    `<div style="width:${w}px;height:${h}px;background:${fondo};border:5px solid #14121F;border-radius:22px;padding:12px 10px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-family:${F_SANS};color:#14121F;">
      <div style="font-size:44px;line-height:1;">${icono}</div>
      <div style="font-size:24px;font-weight:900;line-height:1.05;">${titulo}</div>
      <div style="font-size:18px;font-weight:800;background:#14121F;color:#FFFFFF;padding:2px 10px;border-radius:8px;">${subtitulo}</div>
    </div>`,
    w,
    h,
    { sombra: 8, colorSombra: '#020617' }
  );
}

/** Medidor de historial atascado en SIN SCORE + silueta punteada frente a puerta bancaria (B05). */
export function crearSiluetaInvisible(padre) {
  const w = 580;
  const h = 440;
  const obj = objeto(
    padre,
    `<div style="width:${w}px;height:${h}px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;font-family:${F_SANS};">
      <div style="width:460px;background:#1E293B;border:6px solid #E2E8F0;border-radius:26px;padding:16px 20px;text-align:center;">
        <div style="font-size:22px;font-weight:800;color:#94A3B8;margin-bottom:6px;">HISTORIAL CREDITICIO</div>
        <svg viewBox="0 0 320 120" width="320" height="120" style="display:block;margin:0 auto;">
          <path d="M 35 105 A 125 125 0 0 1 285 105" fill="none" stroke="#334155" stroke-width="22" stroke-linecap="round"/>
          <path d="M 35 105 A 125 125 0 0 1 95 25" fill="none" stroke="#FF3B30" stroke-width="22" stroke-linecap="round"/>
          <g data-aguja transform="translate(160 105) rotate(-75)">
            <line x1="0" y1="0" x2="0" y2="-86" stroke="#FFDD00" stroke-width="8" stroke-linecap="round"/>
            <circle cx="0" cy="0" r="12" fill="#FFFFFF" stroke="#14121F" stroke-width="4"/>
          </g>
        </svg>
        <div style="font-family:${F_MONO};font-size:32px;font-weight:900;color:#FF3B30;">SIN SCORE · 0</div>
      </div>
      <div style="display:flex;align-items:center;gap:28px;">
        <svg viewBox="0 0 120 150" width="120" height="150">
          <circle cx="60" cy="36" r="24" fill="none" stroke="#94A3B8" stroke-width="6" stroke-dasharray="10 8"/>
          <path d="M 20 138 C 20 88 100 88 100 138 Z" fill="none" stroke="#94A3B8" stroke-width="6" stroke-dasharray="10 8"/>
        </svg>
        <div style="background:#0F265C;border:5px solid #E2E8F0;border-radius:20px;padding:16px 24px;color:#FFFFFF;text-align:center;">
          <div style="font-size:28px;font-weight:900;">BANCO</div>
          <div style="font-size:20px;font-weight:800;color:#FFDD00;margin-top:4px;">¿QUIÉN ERES?</div>
        </div>
      </div>
    </div>`,
    w,
    h,
    { sombra: 10, colorSombra: '#020617' }
  );

  const elAguja = obj.el.querySelector('[data-aguja]');
  return {
    ...obj,
    actualizar({ temblor = 0, x = 360, y = 570, s = 1, r = 0, op = 1 } = {}) {
      const ang = -78 + Math.sin(temblor * 18) * 5;
      elAguja.setAttribute('transform', `translate(160 105) rotate(${ang.toFixed(2)})`);
      obj.poner({ x, y, s, r, op });
    },
  };
}

/** Tarjeta editorial v2 (diseño limpio con banda vertical, chip metálico y etiqueta tachable). */
export function crearTarjetaEditorialV2(padre, { etiqueta = 'CRÉDITO', numero = '•••• 4821', fondo = '#0F265C', acento = '#19D46B' } = {}) {
  const w = 440;
  const h = 270;
  return objeto(
    padre,
    `<div style="position:relative;width:${w}px;height:${h}px;background:${fondo};border:6px solid #14121F;border-radius:28px;padding:24px 28px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;color:#FFFFFF;font-family:${F_SANS};overflow:hidden;">
      <div style="position:absolute;left:0;top:0;bottom:0;width:20px;background:${acento};border-right:5px solid #14121F;"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding-left:14px;">
        <span style="font-size:28px;font-weight:900;letter-spacing:.04em;">${etiqueta}</span>
        <div style="width:52px;height:38px;border-radius:8px;background:#FFDD00;border:4px solid #14121F;"></div>
      </div>
      <div style="padding-left:14px;font-family:${F_MONO};font-size:32px;font-weight:800;letter-spacing:.12em;color:#E2E8F0;">${numero}</div>
      <div style="padding-left:14px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:20px;font-weight:800;color:${acento};">PROTECCIÓN ACTIVA</span>
        <span style="font-size:20px;font-weight:900;">12/29</span>
      </div>
    </div>`,
    w,
    h,
    { sombra: 10, colorSombra: C.tinta }
  );
}

/** Escudo v2 con check animado + flujo cuenta → tarjeta → PAGO TOTAL (B07). */
export function crearEscudoV2(padre) {
  const w = 580;
  const h = 470;
  const obj = objeto(
    padre,
    `<div style="width:${w}px;height:${h}px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;font-family:${F_SANS};">
      <svg viewBox="0 0 220 250" width="210" height="238" style="display:block;overflow:visible;">
        <path d="M110 12 L202 48 L194 140 C190 190 152 224 110 240 C68 224 30 190 26 140 L18 48 Z" fill="#19D46B" stroke="#14121F" stroke-width="10" stroke-linejoin="round"/>
        <path d="M110 30 L182 58 L176 135 C173 175 142 204 110 218 Z" fill="#15B85B"/>
        <path data-check d="M68 128 L98 158 L156 92" fill="none" stroke="#14121F" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="150" stroke-dashoffset="150"/>
      </svg>
      <div style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;">
        <div style="flex:1;background:#FFFFFF;border:5px solid #14121F;border-radius:18px;padding:12px 8px;text-align:center;">
          <div style="font-size:22px;font-weight:900;color:#14121F;">TU CUENTA</div>
          <div style="font-size:18px;font-weight:800;color:#065F46;">SALDO LISTO</div>
        </div>
        <div style="font-size:32px;font-weight:900;color:#14121F;">→</div>
        <div style="flex:1;background:#0F265C;border:5px solid #14121F;border-radius:18px;padding:12px 8px;text-align:center;color:#FFFFFF;">
          <div style="font-size:22px;font-weight:900;">CRÉDITO</div>
          <div style="font-size:18px;font-weight:800;color:#FFDD00;">ESCUDO</div>
        </div>
        <div style="font-size:32px;font-weight:900;color:#14121F;">→</div>
        <div data-pago style="flex:1;background:#FFDD00;border:5px solid #14121F;border-radius:18px;padding:12px 8px;text-align:center;">
          <div style="font-size:22px;font-weight:900;color:#14121F;">PAGO TOTAL</div>
          <div style="font-size:18px;font-weight:900;color:#065F46;">✓ 0% INTERÉS</div>
        </div>
      </div>
    </div>`,
    w,
    h,
    { sombra: 8, colorSombra: C.tinta }
  );

  const elCheck = obj.el.querySelector('[data-check]');
  const elPago = obj.el.querySelector('[data-pago]');

  return {
    ...obj,
    actualizar({ qCheck = 0, qPago = 0, x = 360, y = 570, s = 1, r = 0, op = 1 } = {}) {
      elCheck.setAttribute('stroke-dashoffset', String((150 * (1 - lim(qCheck))).toFixed(1)));
      elPago.style.transform = `scale(${(1 + Math.sin(lim(qPago) * Math.PI) * 0.1).toFixed(3)})`;
      obj.poner({ x, y, s, r, op });
    },
  };
}

/** Dos billeteras separadas (AHORROS con candado vs GASTOS diarios) + cable cortado (B08). */
export function crearBilleterasSeparadas(padre) {
  const w = 600;
  const h = 420;
  const obj = objeto(
    padre,
    `<div style="position:relative;width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:space-between;font-family:${F_SANS};">
      <div style="width:240px;background:#065F46;border:6px solid #14121F;border-radius:26px;padding:22px 18px;color:#FFFFFF;text-align:center;">
        <div style="font-size:48px;line-height:1;">🔒</div>
        <div style="font-size:30px;font-weight:900;margin-top:8px;">AHORROS</div>
        <div style="font-size:20px;font-weight:800;color:#A7F3D0;margin-top:6px;">SIN TARJETA</div>
      </div>
      <div data-corte style="width:80px;text-align:center;font-size:48px;font-weight:900;color:#FF3B30;">✂</div>
      <div style="width:240px;background:#0284C7;border:6px solid #14121F;border-radius:26px;padding:22px 18px;color:#FFFFFF;text-align:center;">
        <div style="font-size:48px;line-height:1;">💳</div>
        <div style="font-size:30px;font-weight:900;margin-top:8px;">GASTOS</div>
        <div style="font-size:20px;font-weight:800;color:#FFDD00;margin-top:6px;">MONTO FIJO</div>
      </div>
    </div>`,
    w,
    h,
    { sombra: 8, colorSombra: C.tinta }
  );

  const elCorte = obj.el.querySelector('[data-corte]');
  return {
    ...obj,
    actualizar({ qCorte = 0, x = 360, y = 560, s = 1, r = 0, op = 1 } = {}) {
      const qc = lim(qCorte);
      elCorte.style.transform = `scale(${mezcla(0.6, 1.25, qc).toFixed(3)}) rotate(${mezcla(-25, 0, qc).toFixed(1)}deg)`;
      obj.poner({ x, y, s, r, op });
    },
  };
}

/** Tarjeta virtual con CVV que rueda, etiqueta LÍMITE BAJO y botón BORRAR ✕ (B09). */
export function crearTarjetaVirtualV2(padre) {
  const w = 480;
  const h = 360;
  const obj = objeto(
    padre,
    `<div style="width:${w}px;height:${h}px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;font-family:${F_SANS};">
      <div data-card style="width:450px;height:255px;background:linear-gradient(135deg,#0F265C,#0284C7);border:6px solid #14121F;border-radius:28px;padding:22px 26px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;color:#FFFFFF;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:26px;font-weight:900;">VIRTUAL</span>
          <span style="font-size:20px;font-weight:900;background:#FFDD00;color:#14121F;padding:4px 12px;border-radius:10px;border:3px solid #14121F;">LÍMITE BAJO</span>
        </div>
        <div style="font-family:${F_MONO};font-size:30px;font-weight:800;letter-spacing:.1em;">5412 •••• 9031</div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:20px;font-weight:800;color:#BAE6FD;">CVV DINÁMICO</span>
          <span data-cvv style="font-family:${F_MONO};font-size:34px;font-weight:900;background:#14121F;color:#19D46B;padding:4px 16px;border-radius:12px;">482</span>
        </div>
      </div>
      <div data-btn style="background:#FF3B30;color:#FFFFFF;border:5px solid #14121F;border-radius:18px;padding:12px 34px;font-size:28px;font-weight:900;letter-spacing:.04em;">BORRAR ✕</div>
    </div>`,
    w,
    h,
    { sombra: 8, colorSombra: C.tinta }
  );

  const elCvv = obj.el.querySelector('[data-cvv]');
  const elCard = obj.el.querySelector('[data-card]');
  const elBtn = obj.el.querySelector('[data-btn]');

  return {
    ...obj,
    actualizar({ cvv = 482, qBorrar = 0, x = 360, y = 560, s = 1, r = 0, op = 1 } = {}) {
      elCvv.textContent = String(Math.floor(cvv) % 1000).padStart(3, '0');
      const qb = lim(qBorrar);
      elCard.style.opacity = String((1 - qb * 0.85).toFixed(3));
      elCard.style.transform = `scale(${mezcla(1, 0.72, qb).toFixed(3)}) rotate(${mezcla(0, -8, qb).toFixed(1)}deg)`;
      elBtn.style.transform = `scale(${qb > 0.05 && qb < 0.35 ? 0.9 : 1})`;
      elBtn.textContent = qb > 0.4 ? 'ELIMINADA ✓' : 'BORRAR ✕';
      elBtn.style.background = qb > 0.4 ? '#19D46B' : '#FF3B30';
      elBtn.style.color = qb > 0.4 ? '#14121F' : '#FFFFFF';
      obj.poner({ x, y, s, r, op });
    },
  };
}

/** App móvil con toggles de seguridad (online OFF, extranjero OFF, alertas ON) + banner COBRO (B10). */
export function crearAppSeguridadV2(padre) {
  const w = 440;
  const h = 480;
  const obj = objeto(
    padre,
    `<div style="width:${w}px;height:${h}px;background:#0F172A;border:7px solid #14121F;border-radius:36px;padding:22px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;color:#FFFFFF;font-family:${F_SANS};">
      <div style="font-size:26px;font-weight:900;text-align:center;color:#38BDF8;letter-spacing:.04em;">CONTROL DE TARJETA</div>
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div style="background:#1E293B;border:4px solid #334155;border-radius:18px;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:22px;font-weight:800;">PAGOS WEB</span>
          <span data-t1 style="font-size:20px;font-weight:900;padding:6px 16px;border-radius:20px;background:#19D46B;color:#14121F;">ON</span>
        </div>
        <div style="background:#1E293B;border:4px solid #334155;border-radius:18px;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:22px;font-weight:800;">EXTRANJERO</span>
          <span data-t2 style="font-size:20px;font-weight:900;padding:6px 16px;border-radius:20px;background:#19D46B;color:#14121F;">ON</span>
        </div>
        <div style="background:#1E293B;border:4px solid #334155;border-radius:18px;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:22px;font-weight:800;">ALERTAS PUSH</span>
          <span data-t3 style="font-size:20px;font-weight:900;padding:6px 16px;border-radius:20px;background:#475569;color:#FFFFFF;">OFF</span>
        </div>
      </div>
      <div data-notif style="background:#FFDD00;color:#14121F;border:4px solid #14121F;border-radius:16px;padding:12px 16px;text-align:center;font-size:22px;font-weight:900;opacity:0;transform:translateY(12px);">🔔 ALERTA: COBRO $25 DETECTADO</div>
    </div>`,
    w,
    h,
    { sombra: 10, colorSombra: C.tinta }
  );

  const t1 = obj.el.querySelector('[data-t1]');
  const t2 = obj.el.querySelector('[data-t2]');
  const t3 = obj.el.querySelector('[data-t3]');
  const notif = obj.el.querySelector('[data-notif]');

  return {
    ...obj,
    actualizar({ off1 = false, off2 = false, on3 = false, qNotif = 0, x = 360, y = 570, s = 1, r = 0, op = 1 } = {}) {
      t1.textContent = off1 ? 'OFF' : 'ON';
      t1.style.background = off1 ? '#FF3B30' : '#19D46B';
      t1.style.color = off1 ? '#FFFFFF' : '#14121F';
      t2.textContent = off2 ? 'OFF' : 'ON';
      t2.style.background = off2 ? '#FF3B30' : '#19D46B';
      t2.style.color = off2 ? '#FFFFFF' : '#14121F';
      t3.textContent = on3 ? 'ON ✓' : 'OFF';
      t3.style.background = on3 ? '#19D46B' : '#475569';
      t3.style.color = on3 ? '#14121F' : '#FFFFFF';
      const qn = lim(qNotif);
      notif.style.opacity = String(qn.toFixed(3));
      notif.style.transform = `translateY(${mezcla(14, 0, qn).toFixed(1)}px)`;
      obj.poner({ x, y, s, r, op });
    },
  };
}

/** Burbuja de comentario ficticio etiquetada como EJEMPLO (B11). */
export function crearBurbujaEjemplo(padre, { texto = '«Me retuvieron 5 días un depósito»', fondo = '#1E293B' } = {}) {
  const w = 520;
  const h = 112;
  return objeto(
    padre,
    `<div style="width:${w}px;height:${h}px;background:${fondo};border:5px solid #E2E8F0;border-radius:22px;padding:12px 18px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:4px;font-family:${F_SANS};color:#FFFFFF;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:18px;font-weight:900;color:#FFDD00;">COMENTARIO</span>
        <span style="font-size:18px;font-weight:800;color:#94A3B8;">EJEMPLO</span>
      </div>
      <div style="font-size:23px;font-weight:800;line-height:1.15;">${texto}</div>
    </div>`,
    w,
    h,
    { sombra: 8, colorSombra: '#020617' }
  );
}

/** Avión de papel para compartir en B11. */
export function crearAvionPapelV2(padre) {
  return objeto(
    padre,
    `<svg viewBox="0 0 110 110" width="110" height="110" style="display:block;overflow:visible;">
      <polygon points="10,55 98,16 74,96 50,66" fill="#19D46B" stroke="#14121F" stroke-width="7" stroke-linejoin="round"/>
      <line x1="98" y1="16" x2="50" y2="66" stroke="#14121F" stroke-width="6" stroke-linecap="round"/>
    </svg>`,
    110,
    110,
    { sombra: 6, colorSombra: '#020617' }
  );
}
