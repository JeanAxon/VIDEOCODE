// Beat 07 — "EL GOLPE DE 2009" · Acto 2 Origen.
// Secuencia multi-fase articulada:
// - Fase A ("programar por su cuenta y entró como ingeniero a Yahoo casi diez años"): Odómetro de años sube 1997 → 2007 mientras 4 escalones crecen en secuencia y un icono de código/terminal sube hasta coronar con logo_yahoo.svg.
// - Fase B ("Renunció en 2007"): La credencial YAHOO! STAFF · JAN KOUM se desengancha de su cordón y cae girando con gravedad real; la atmósfera se tensa.
// - Fase C ("en 2009 recibió un golpe brutal"): Un rayo rojo articulado desciende con estela y parte físicamente los escalones en dos bloques inclinados que se separan con chispas balísticas.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearStickerSVG, objeto, ease, tramo, mezcla, lim, hash01, FUENTE, FUENTE_MONO,
} from '../utileria/puerta.js';
import { crearAnillo } from '@libreria/papel2d/index.js';

export const beat07 = crearBeat(7, {
  fxImpacto: true,
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.moradoYahoo });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.moradoYahoo, n: 7 });

    // Capa de atmósfera tensa (entra al renunciar y se intensifica en 2009)
    const atmosferaTensa = objeto(capas.fondo, `<div style="width:608px;height:440px;border-radius:26px;background:radial-gradient(circle at 50% 45%, rgba(201,48,44,0.16), rgba(26,26,26,0.42))"></div>`, 608, 440, { sombra: 0 });

    // Odómetro / calendario de años 1997 → 2007 → 2009
    const odometro = objeto(capas.medio, `<div style="width:188px;height:94px;box-sizing:border-box;background:${C.tinta};border:5px solid ${C.tinta};border-radius:16px;padding:8px 12px;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;font-family:${FUENTE}">
      <div style="font-size:12px;font-weight:800;letter-spacing:.14em;color:#CBD5E1">CRONOLOGÍA</div>
      <div class="odo-anio" style="font-family:${FUENTE_MONO};font-size:44px;font-weight:900;color:${C.amarillo};line-height:1.02;letter-spacing:.04em">1997</div>
      <div style="position:absolute;left:12px;right:12px;top:56%;height:2px;background:rgba(255,255,255,0.16)"></div>
    </div>`, 188, 94, { sombra: 6 });
    const elAnio = odometro.el.querySelector('.odo-anio');
    odometro.fijarAnio = (anio, color) => {
      if (elAnio) {
        elAnio.textContent = String(anio);
        elAnio.style.color = color;
      }
    };

    // 4 escalones que crecen físicamente en altura y luego se parten en dos bloques
    const etiquetas = ['1997', '2000', '2004', '2007'];
    const alturas = [66, 102, 138, 174];
    const escalones = etiquetas.map((txt, i) => {
      const h = alturas[i];
      const bg = i === 3 ? C.oro : i === 2 ? '#E9D5FF' : C.blanco;
      return objeto(capas.medio, `<div style="width:120px;height:${h}px;box-sizing:border-box;background:${bg};border:5px solid ${C.tinta};border-radius:12px 12px 6px 6px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:10px;font-family:${FUENTE_MONO};font-weight:900;font-size:18px;color:${C.tinta};position:relative;overflow:hidden">
        <span>${txt}</span>
        <div style="position:absolute;left:10px;right:10px;bottom:10px;height:6px;border-radius:3px;background:rgba(26,26,26,0.12)"></div>
      </div>`, 120, h, { sombra: 6 });
    });

    // Logo oficial de Yahoo coronando la escalera
    const yahoo = crearStickerSVG(capas.heroe, { archivo: 'logo_yahoo.svg', w: 220, h: 98 });

    // Icono de código / terminal que salta de escalón en escalón hasta coronar con Yahoo
    const terminal = objeto(capas.heroe, `<svg width="96" height="74" viewBox="0 0 96 74" style="display:block">
      <rect x="4" y="4" width="88" height="66" rx="12" fill="#0F172A" stroke="${C.tinta}" stroke-width="5"/>
      <rect x="4" y="4" width="88" height="18" rx="8" fill="#334155" stroke="${C.tinta}" stroke-width="4"/>
      <circle cx="17" cy="13" r="3" fill="${C.rojo}"/>
      <circle cx="27" cy="13" r="3" fill="${C.amarillo}"/>
      <circle cx="37" cy="13" r="3" fill="${C.verde}"/>
      <text x="15" y="44" font-family="${FUENTE_MONO}" font-weight="900" font-size="16" fill="${C.verde}">&gt;_</text>
      <rect class="term-l1" x="38" y="34" width="38" height="5" rx="2.5" fill="#94A3B8"/>
      <rect class="term-l2" x="15" y="52" width="54" height="5" rx="2.5" fill="${C.oro}"/>
    </svg>`, 96, 74, { sombra: 6 });

    // Cordón / lanyard del que cuelga la credencial
    const cordon = objeto(capas.frente, `<svg width="70" height="74" viewBox="0 0 70 74" style="display:block">
      <path d="M18 4 L35 52 L52 4" fill="none" stroke="${C.moradoYahoo}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="27" y="48" width="16" height="18" rx="4" fill="#94A3B8" stroke="${C.tinta}" stroke-width="4"/>
    </svg>`, 70, 74, { sombra: 3 });

    // Credencial YAHOO! STAFF · JAN KOUM
    const credencial = objeto(capas.frente, `<div style="width:194px;height:106px;box-sizing:border-box;background:${C.blanco};border:5px solid ${C.tinta};border-radius:14px;padding:8px 10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-family:${FUENTE};position:relative">
      <div style="width:28px;height:6px;border-radius:4px;background:${C.tinta};margin-bottom:3px"></div>
      <div style="font-size:12px;font-weight:900;color:${C.moradoYahoo};letter-spacing:.1em">YAHOO! STAFF</div>
      <div style="font-size:21px;font-weight:900;color:${C.tinta};line-height:1.05">JAN KOUM</div>
      <div class="cred-sub" style="font-family:${FUENTE_MONO};font-size:12px;font-weight:800;color:${C.verdeOsc};margin-top:2px">INGENIERO · ACTIVO</div>
    </div>`, 194, 106, { sombra: 7 });
    const elCredSub = credencial.el.querySelector('.cred-sub');
    credencial.marcarRenuncia = (si) => {
      if (!elCredSub) return;
      elCredSub.textContent = si ? 'RENUNCIA · 2007' : 'INGENIERO · ACTIVO';
      elCredSub.style.color = si ? C.rojo : C.verdeOsc;
    };

    // Estela del rayo rojo
    const estelaRayo = objeto(capas.frente, `<svg width="110" height="330" viewBox="0 0 110 330" style="display:block">
      <polygon points="62,0 24,155 62,155 34,330 88,136 52,136" fill="rgba(201,48,44,0.34)"/>
    </svg>`, 110, 330, { sombra: 0 });

    // Rayo rojo articulado en 3 tramos que desciende y parte los escalones
    const rayo = objeto(capas.frente, `<svg width="144" height="310" viewBox="0 0 144 310" style="display:block;overflow:visible">
      <polygon class="r-seg-0" points="86,6 42,112 78,112 96,40" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <polygon class="r-seg-1" points="78,96 34,198 76,198 106,112" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <polygon class="r-seg-2" points="72,184 48,302 114,174 74,174" fill="#FF4D4D" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
    </svg>`, 144, 310, { sombra: 8 });
    const rSegs = [0, 1, 2].map((i) => rayo.el.querySelector(`.r-seg-${i}`));
    rayo.descender = (p) => {
      const q = lim(p);
      rSegs.forEach((seg, i) => {
        if (!seg) return;
        const loc = lim((q - i * 0.28) / 0.36);
        seg.setAttribute('opacity', loc > 0.02 ? '1' : '0');
        seg.setAttribute('transform', `translate(0 ${((1 - loc) * -28).toFixed(1)})`);
      });
    };

    // 8 chispas rojas/amarillas balísticas al partir los escalones
    const chispas = Array.from({ length: 8 }, (_, i) =>
      objeto(capas.frente, `<svg width="24" height="24" viewBox="0 0 24 24"><polygon points="12,2 15,9 22,12 15,15 12,22 9,15 2,12 9,9" fill="${i % 2 === 0 ? C.rojo : C.amarillo}" stroke="${C.tinta}" stroke-width="2.5"/></svg>`, 24, 24, { sombra: 0 })
    );

    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return {
      particulas, atmosferaTensa, odometro, escalones, alturas,
      yahoo, terminal, cordon, credencial, estelaRayo, rayo, chispas, anillo,
    };
  },
  render(o, t, { tBomba, palabra }) {
    animarParticulas(o.particulas, t);

    const tYahoo = palabra('yahoo', 3.32);
    const tRenuncio = palabra('renuncio', 5.26);
    const t2009 = palabra('2009', 8.18);
    const tGolpe = palabra('golpe', 9.44);

    // Atmósfera tensa desde renuncia hasta el golpe
    const opTensa = tramo(t, tRenuncio, tRenuncio + 1.0, ease.out) * 0.48 + tramo(t, t2009, t2009 + 0.5, ease.out) * 0.52;
    o.atmosferaTensa.poner({ x: 360, y: 580, s: 1, op: opTensa });

    // Odómetro de años 1997 → 2007 → 2009
    const qOdo = tramo(t, 0.12, 0.5, ease.back);
    const pAnios = tramo(t, 0.35, tRenuncio - 0.35, ease.inOut);
    const anio = t >= t2009 ? 2009 : Math.round(1997 + pAnios * 10);
    const colAnio = t >= t2009 ? C.rojo : t >= tRenuncio ? C.oro : C.amarillo;
    o.odometro.fijarAnio(anio, colAnio);
    const vibOdo = t >= t2009 ? Math.sin((t - t2009) * 38) * Math.exp(-(t - t2009) * 5) * 6 : 0;
    o.odometro.poner({ x: 164 + vibOdo, y: 428, s: mezcla(0.75, 1.0, qOdo), op: qOdo });

    // Escalones crecen en Fase A y se parten físicamente en dos bloques en Fase C
    const qImpacto = tramo(t, t2009 + 0.32, t2009 + 0.62, ease.out);
    const qRemate = tramo(t, tGolpe, tGolpe + 0.22, ease.out);
    const fractura = lim(qImpacto * 0.65 + qRemate * 0.35);
    const baseY = 786;

    o.escalones.forEach((escObj, i) => {
      const h = o.alturas[i];
      const qE = tramo(t, 0.25 + i * 0.65, 0.72 + i * 0.65, ease.back);
      const lado = i < 2 ? -1 : 1;
      const sepX = lado * fractura * (i === 1 || i === 2 ? 32 : 20);
      const rotG = lado * fractura * (i === 1 || i === 2 ? 15 : 10);
      const dyG = fractura * (i === 1 || i === 2 ? 12 : 4);
      escObj.poner({
        x: 162 + i * 132 + sepX,
        y: baseY - (h * qE) / 2 + dyG,
        sx: 1,
        sy: Math.max(0.05, qE),
        r: rotG,
        op: qE > 0.02 ? 1 : 0,
      });
    });

    // Icono de código/terminal salta en arcos de escalón en escalón (0→1→2→3) y corona junto a Yahoo
    const pSubida = tramo(t, 0.6, tYahoo + 0.2, (u) => u);
    const paso = pSubida * 3;
    const idxE = Math.min(2, Math.floor(paso));
    const frac = paso - idxE;
    const xDesde = 162 + idxE * 132;
    const xHasta = 162 + (idxE + 1) * 132;
    const yDesde = baseY - o.alturas[idxE] - 42;
    const yHasta = baseY - o.alturas[idxE + 1] - 42;
    const xTerm = mezcla(xDesde, xHasta, ease.inOut(frac)) + fractura * 26;
    const yTerm = mezcla(yDesde, yHasta, ease.inOut(frac)) - Math.sin(frac * Math.PI) * 56 + fractura * 18;
    const opTerm = tramo(t, 0.45, 0.72, ease.back) * (1 - tramo(t, tRenuncio + 0.15, tRenuncio + 0.55, ease.in));
    o.terminal.poner({
      x: xTerm,
      y: yTerm,
      s: 0.94,
      r: (frac > 0.02 && frac < 0.98 ? Math.sin(frac * Math.PI) * 12 : 0) + fractura * 18,
      op: opTerm,
    });

    // Logo Yahoo coronando la cima
    const qY = tramo(t, tYahoo - 0.25, tYahoo + 0.22, ease.back);
    const opYahoo = qY * (1 - tramo(t, t2009 + 0.45, t2009 + 0.9, ease.out) * 0.45);
    o.yahoo.poner({
      x: 458 + fractura * 18,
      y: 432 + fractura * 8,
      s: mezcla(0.6, 0.96, qY),
      r: -2 + fractura * 9,
      op: opYahoo,
    });

    // Fase B: Cordón y credencial YAHOO! STAFF · JAN KOUM se desengancha y cae con física de gravedad
    const qCredIn = tramo(t, tYahoo + 0.35, tYahoo + 0.75, ease.back);
    const dtCae = Math.max(0, t - tRenuncio);
    const desenganchada = t >= tRenuncio;
    o.credencial.marcarRenuncia(desenganchada);

    // Cordón permanece arriba y se retrae después de soltar la credencial
    const qCordonRetrae = tramo(t, tRenuncio + 0.12, tRenuncio + 0.65, ease.in);
    o.cordon.poner({
      x: 540,
      y: mezcla(504, 466, qCordonRetrae),
      s: 0.94,
      r: desenganchada ? -12 * (1 - qCordonRetrae) : Math.sin(t * 3.2) * 3,
      op: qCredIn * (1 - qCordonRetrae),
    });

    // Física real de caída libre para la credencial (g = 540 px/s^2)
    const xCred = 540 + (desenganchada ? dtCae * 38 : Math.sin(t * 3.2) * 6);
    const yCred = 582 + (desenganchada ? 0.5 * 540 * dtCae * dtCae : 0);
    const rCred = desenganchada ? -4 + dtCae * 92 + 34 * dtCae * dtCae : Math.sin(t * 3.2) * 4;
    const opCred = qCredIn * (1 - tramo(yCred, 725, 795, ease.in));
    o.credencial.poner({ x: xCred, y: Math.min(795, yCred), s: 0.94, r: rCred, op: opCred });

    // Fase C: Rayo rojo articulado desciende con estela y parte los escalones
    const pRayo = tramo(t, t2009 + 0.08, t2009 + 0.44, ease.in);
    o.rayo.descender(pRayo);
    const opRayo = tramo(t, t2009 + 0.06, t2009 + 0.16, ease.out);
    const parpadeo = t >= tGolpe ? 0.92 + 0.08 * Math.sin((t - tGolpe) * 40) : 1;
    o.estelaRayo.poner({
      x: 360,
      y: 556,
      sx: 1.15,
      sy: Math.max(0.05, pRayo),
      op: opRayo * 0.85 * parpadeo,
    });
    o.rayo.poner({
      x: 360,
      y: 556,
      s: 1 + qRemate * 0.08,
      r: -3,
      op: opRayo * parpadeo,
    });

    // 8 chispas rojas/amarillas disparadas balísticamente desde el punto de fractura (360, 678)
    const tChispa0 = t2009 + 0.34;
    const dtCh = Math.max(0, t - tChispa0);
    o.chispas.forEach((ch, i) => {
      const ang = -Math.PI * 0.15 - (i / 7) * Math.PI * 0.7;
      const vel = 190 + hash01(i * 41 + 7) * 145;
      const vx = Math.cos(ang) * vel * (i % 2 === 0 ? 1 : -1);
      const vy = -Math.abs(Math.sin(ang)) * vel - 60;
      const xC = 360 + vx * dtCh;
      const yC = 678 + vy * dtCh + 0.5 * 520 * dtCh * dtCh;
      const opC = t >= tChispa0 ? (1 - tramo(dtCh, 0.55, 1.05, ease.out)) * (yC < 792 ? 1 : 0) : 0;
      ch.poner({
        x: Math.max(64, Math.min(656, xC)),
        y: Math.max(370, Math.min(792, yC)),
        s: mezcla(1.05, 0.35, lim(dtCh)),
        r: dtCh * (180 + i * 35),
        op: opC,
      });
    });

    o.anillo.poner(t, tGolpe, { x: 360, y: 676, r0: 50, r1: 255, dur: 0.38, col: C.rojo });
  },
  camara: (t, { tBomba, palabra }) => {
    const tGolpe = palabra('golpe', tBomba - 0.28);
    return {
      zoom: [1.0, 1.06],
      rot: [-0.3, 0.35],
      punch: [{ t: tGolpe, amp: 0.08 }, { t: tBomba, amp: 0.07 }],
      sacudidas: [[tGolpe, 0.2, 13], [tBomba, 0.16, 10]],
    };
  },
});
