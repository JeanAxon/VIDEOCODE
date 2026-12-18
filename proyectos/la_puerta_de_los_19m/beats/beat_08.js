// Beat 08 — "TWITTER Y FACEBOOK" · Acto 3 Gancho Intermedio.
// Secuencia multi-fase articulada:
// - Fase A ("Aplicó a... Twitter y Facebook"): Dos marcos de puerta iluminados se abren hacia adentro revelando logo_twitter.svg y logo_facebook.svg dentro de las oficinas; dos sobres/CVs ("CV JAN KOUM") vuelan en trayectoria curva hacia cada puerta.
// - Fase B/C ("Ambas le cerraron la puerta en la cara"): Ambas hojas de puerta se CIERRAN DE GOLPE con escala horizontal física (scaleX) desde sus bisagras, expulsando los dos CVs arrugados/rebotando hacia abajo mientras cae un sello rojo RECHAZADO con estela de tinta y vibración amortiguada.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearStickerSVG, crearSelloRojo, objeto, ease, tramo, mezcla, lim, FUENTE,
} from '../utileria/puerta.js';
import { crearAnillo } from '@libreria/papel2d/index.js';

function crearMarcoOficina(padre, { colorLuz, colorVentana }) {
  const html = `<div style="width:224px;height:328px;box-sizing:border-box;background:linear-gradient(180deg, ${colorLuz} 0%, #FFFFFF 70%, #E2E8F0 100%);border:7px solid ${C.tinta};border-radius:16px;position:relative;overflow:hidden">
    <div style="position:absolute;left:18px;right:18px;top:22px;height:142px;border-radius:10px;background:${colorVentana};border:3px solid rgba(26,26,26,0.16)"></div>
    <div style="position:absolute;left:0;right:0;bottom:0;height:66px;background:rgba(26,26,26,0.08);border-top:3px solid rgba(26,26,26,0.14)"></div>
  </div>`;
  return objeto(padre, html, 224, 328, { sombra: 7 });
}

function crearCV(padre) {
  const html = `<div style="width:124px;height:148px;box-sizing:border-box;background:${C.papel};border:5px solid ${C.tinta};border-radius:12px;padding:10px;position:relative;font-family:${FUENTE}">
    <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid ${C.tinta};padding-bottom:4px">
      <span style="font-weight:900;font-size:17px;color:${C.tinta}">CV</span>
      <span style="width:18px;height:18px;border-radius:50%;background:${C.oro};border:2.5px solid ${C.tinta};display:inline-block"></span>
    </div>
    <div style="font-weight:900;font-size:13px;color:${C.tinta};margin-top:6px;letter-spacing:.02em">JAN KOUM</div>
    <div style="height:6px;width:88%;background:#94A3B8;border-radius:4px;margin-top:8px"></div>
    <div style="height:6px;width:72%;background:#CBD5E1;border-radius:4px;margin-top:7px"></div>
    <div style="height:6px;width:82%;background:#CBD5E1;border-radius:4px;margin-top:7px"></div>
    <div style="height:6px;width:62%;background:#CBD5E1;border-radius:4px;margin-top:7px"></div>
    <svg class="arrugas" width="114" height="138" viewBox="0 0 114 138" style="position:absolute;left:0;top:0;opacity:0;pointer-events:none">
      <path d="M12 22 L48 56 L22 96 L64 124" fill="none" stroke="${C.tinta}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M98 18 L66 64 L96 108" fill="none" stroke="${C.rojo}" stroke-width="3" stroke-linecap="round"/>
    </svg>
  </div>`;
  const obj = objeto(padre, html, 124, 148, { sombra: 6 });
  const arr = obj.el.querySelector('.arrugas');
  obj.arrugar = (op) => { if (arr) arr.style.opacity = String(lim(op)); };
  return obj;
}

export const beat08 = crearBeat(8, {
  fxImpacto: true,
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.rojo });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.rojo, n: 8 });

    // Dos marcos de puerta iluminados mostrando oficinas abiertas
    const marcoIzq = crearMarcoOficina(capas.medio, { colorLuz: '#DBEAFE', colorVentana: 'rgba(29,161,242,0.16)' });
    const marcoDer = crearMarcoOficina(capas.medio, { colorLuz: '#DBEAFE', colorVentana: 'rgba(24,119,242,0.16)' });

    // Logos dentro de cada oficina abierta (quedan ocultos al cerrarse las puertas)
    const twitter = crearStickerSVG(capas.medio, { archivo: 'logo_twitter.svg', w: 128, h: 128 });
    const facebook = crearStickerSVG(capas.medio, { archivo: 'logo_facebook.svg', w: 128, h: 128 });

    // Dos CVs volando en trayectoria curva y luego expulsados/arrugados
    const cvIzq = crearCV(capas.heroe);
    const cvDer = crearCV(capas.heroe);

    // Dos hojas de puerta con escala horizontal física (scaleX) desde las bisagras
    const puertaIzq = objeto(capas.heroe, `<svg width="224" height="328" viewBox="0 0 224 328" style="display:block">
      <rect x="6" y="6" width="212" height="316" rx="12" fill="#BAE6FD" stroke="${C.tinta}" stroke-width="7"/>
      <rect x="24" y="26" width="176" height="122" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect x="24" y="170" width="176" height="128" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4.5"/>
      <circle cx="190" cy="164" r="10" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
    </svg>`, 224, 328, { sombra: 6 });

    const puertaDer = objeto(capas.heroe, `<svg width="224" height="328" viewBox="0 0 224 328" style="display:block">
      <rect x="6" y="6" width="212" height="316" rx="12" fill="#BFDBFE" stroke="${C.tinta}" stroke-width="7"/>
      <rect x="24" y="26" width="176" height="122" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect x="24" y="170" width="176" height="128" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4.5"/>
      <circle cx="34" cy="164" r="10" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
    </svg>`, 224, 328, { sombra: 6 });

    // Ráfagas de portazo al cerrarse ambas puertas
    const rafagas = objeto(capas.frente, `<svg width="560" height="220" viewBox="0 0 560 220" style="display:block">
      <g stroke="${C.tinta}" stroke-width="5" stroke-linecap="round">
        <line x1="256" y1="66" x2="210" y2="54"/>
        <line x1="252" y1="112" x2="202" y2="112"/>
        <line x1="256" y1="158" x2="210" y2="170"/>
        <line x1="304" y1="66" x2="350" y2="54"/>
        <line x1="308" y1="112" x2="358" y2="112"/>
        <line x1="304" y1="158" x2="350" y2="170"/>
      </g>
    </svg>`, 560, 220, { sombra: 0 });

    // Estela de tinta roja al golpear el sello RECHAZADO
    const estelaTinta = objeto(capas.frente, `<svg width="440" height="160" viewBox="0 0 440 160" style="display:block">
      <circle cx="48" cy="42" r="10" fill="${C.rojo}"/>
      <circle cx="32" cy="84" r="6" fill="${C.rojo}"/>
      <circle cx="72" cy="128" r="8" fill="${C.rojo}"/>
      <circle cx="392" cy="36" r="11" fill="${C.rojo}"/>
      <circle cx="412" cy="88" r="7" fill="${C.rojo}"/>
      <circle cx="372" cy="132" r="9" fill="${C.rojo}"/>
      <ellipse cx="220" cy="80" rx="188" ry="52" fill="rgba(201,48,44,0.18)"/>
    </svg>`, 440, 160, { sombra: 0 });

    const sello = crearSelloRojo(capas.frente, { texto: 'RECHAZADO', color: C.rojo, w: 368, h: 90 });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });

    return {
      particulas, marcoIzq, marcoDer, twitter, facebook,
      cvIzq, cvDer, puertaIzq, puertaDer, rafagas, estelaTinta, sello, anillo,
    };
  },
  render(o, t, { tBomba, palabra, sfx }) {
    animarParticulas(o.particulas, t);

    const tTwitter = palabra('twitter', 3.72);
    const tFacebook = palabra('facebook', 4.68);
    const tCerraron = palabra('cerraron', sfx('puerta_golpe_cara', 6.02));

    const qBase = tramo(t, 0.08, 0.42, ease.out);
    const yMarco = 568;
    const wPuerta = 224;
    const xMarcoIzq = 204;
    const xMarcoDer = 516;

    o.marcoIzq.poner({ x: xMarcoIzq, y: yMarco, s: 1, op: qBase });
    o.marcoDer.poner({ x: xMarcoDer, y: yMarco, s: 1, op: qBase });

    // Fase A: puertas se abren hacia adentro (scaleX: 1.0 → 0.22); Fase B: se CIERRAN DE GOLPE (0.22 → 1.0)
    const pAbrir = tramo(t, 0.25, 1.05, ease.out);
    const pCerrar = tramo(t, tCerraron - 0.06, tCerraron + 0.14, ease.in);
    const dtGolpe = Math.max(0, t - (tCerraron + 0.14));
    const rebotePuerta = t >= tCerraron + 0.14 ? Math.sin(dtGolpe * 34) * Math.exp(-dtGolpe * 9) * 0.05 : 0;

    const sxPuerta = lim(mezcla(mezcla(1.0, 0.22, pAbrir), 1.0, pCerrar) + rebotePuerta, 0.18, 1.06);

    // Bisagra izquierda en borde izquierdo del marco (xMarcoIzq - wPuerta/2)
    const xBisIzq = xMarcoIzq - wPuerta / 2;
    const xBisDer = xMarcoDer + wPuerta / 2;

    // Logos visibles dentro de los marcos abiertos, ocultos en cuanto las hojas cierran
    const opInterior = 1 - tramo(sxPuerta, 0.55, 0.92, ease.out);
    const qTw = tramo(t, 0.75, 1.25, ease.back);
    const qFb = tramo(t, 1.05, 1.55, ease.back);
    const pulsoTw = 1 + tramo(t, tTwitter, tTwitter + 0.35, (u) => Math.sin(u * Math.PI)) * 0.14;
    const pulsoFb = 1 + tramo(t, tFacebook, tFacebook + 0.35, (u) => Math.sin(u * Math.PI)) * 0.14;

    o.twitter.poner({ x: xMarcoIzq + 14, y: 526, s: 0.94 * pulsoTw, r: -3, op: qTw * opInterior });
    o.facebook.poner({ x: xMarcoDer - 14, y: 526, s: 0.94 * pulsoFb, r: 3, op: qFb * opInterior });

    // Hojas de puerta pivoteando físicamente desde sus bisagras con scaleX
    o.puertaIzq.poner({ x: xBisIzq + (wPuerta * sxPuerta) / 2, y: yMarco, sx: sxPuerta, sy: 1, r: 0, op: qBase });
    o.puertaDer.poner({ x: xBisDer - (wPuerta * sxPuerta) / 2, y: yMarco, sx: sxPuerta, sy: 1, r: 0, op: qBase });

    // CVs: Fase A vuelan en curva entrando a las puertas; Fase B/C salen expulsados arrugados y rebotando hacia abajo
    const pCvIzqIn = tramo(t, 1.15, tTwitter + 0.25, ease.inOut);
    const pCvDerIn = tramo(t, 2.05, tFacebook + 0.25, ease.inOut);
    const expulsado = t >= tCerraron + 0.04;
    const dtExp = Math.max(0, t - (tCerraron + 0.04));

    if (!expulsado) {
      o.cvIzq.arrugar(0);
      o.cvDer.arrugar(0);
      const x1 = mezcla(335, xMarcoIzq + 12, pCvIzqIn) - Math.sin(pCvIzqIn * Math.PI) * 58;
      const y1 = mezcla(775, 622, pCvIzqIn) - Math.sin(pCvIzqIn * Math.PI) * 52;
      const s1 = mezcla(0.92, 0.72, pCvIzqIn);
      o.cvIzq.poner({ x: x1, y: y1, s: s1, r: mezcla(-14, -4, pCvIzqIn), op: tramo(t, 1.05, 1.32, ease.back) });

      const x2 = mezcla(385, xMarcoDer - 12, pCvDerIn) + Math.sin(pCvDerIn * Math.PI) * 58;
      const y2 = mezcla(775, 622, pCvDerIn) - Math.sin(pCvDerIn * Math.PI) * 52;
      const s2 = mezcla(0.92, 0.72, pCvDerIn);
      o.cvDer.poner({ x: x2, y: y2, s: s2, r: mezcla(14, 4, pCvDerIn), op: tramo(t, 1.95, 2.22, ease.back) });
    } else {
      // Expulsión física con gravedad + rebote en piso seguro (y = 768) + arrugado
      o.cvIzq.arrugar(tramo(dtExp, 0, 0.14, ease.out));
      o.cvDer.arrugar(tramo(dtExp, 0, 0.14, ease.out));
      const pisoY = 762;
      const yLibre = 622 - 195 * dtExp + 0.5 * 820 * dtExp * dtExp;
      let yReb = yLibre;
      if (yLibre > pisoY) {
        const dtP = dtExp - 0.86;
        yReb = dtP > 0 ? pisoY - Math.abs(Math.sin(dtP * 7.5)) * Math.exp(-dtP * 3.5) * 42 : pisoY;
      }
      const xExpIzq = Math.max(88, xMarcoIzq - dtExp * 86);
      const xExpDer = Math.min(632, xMarcoDer + dtExp * 86);
      const squash = yReb >= pisoY - 4 ? 0.14 : 0;
      const opExp = 1 - tramo(dtExp, 1.15, 1.65, ease.out);

      o.cvIzq.poner({
        x: xExpIzq,
        y: Math.min(pisoY, yReb),
        sx: 0.78 + squash,
        sy: 0.72 - squash,
        r: -18 - dtExp * 155,
        op: opExp,
      });
      o.cvDer.poner({
        x: xExpDer,
        y: Math.min(pisoY, yReb),
        sx: 0.78 + squash,
        sy: 0.72 - squash,
        r: 18 + dtExp * 155,
        op: opExp,
      });
    }

    // Ráfagas de aire en el instante del portazo
    const qRaf = tramo(t, tCerraron + 0.08, tCerraron + 0.42, (u) => Math.sin(u * Math.PI));
    o.rafagas.poner({ x: 360, y: 568, s: mezcla(0.82, 1.14, tramo(t, tCerraron + 0.08, tCerraron + 0.42, ease.out)), op: qRaf });

    // Sello rojo RECHAZADO cae con estela de tinta y vibración amortiguada
    const tSello = tCerraron + 0.24;
    const qSello = tramo(t, tSello, tSello + 0.22, ease.back);
    const dtS = Math.max(0, t - (tSello + 0.16));
    const vibX = t >= tSello + 0.16 ? Math.sin(dtS * 44) * Math.exp(-dtS * 7.5) * 9 : 0;
    const vibR = t >= tSello + 0.16 ? Math.cos(dtS * 38) * Math.exp(-dtS * 7.5) * 2.5 : 0;

    o.estelaTinta.poner({
      x: 360 + vibX * 0.5,
      y: 676,
      s: mezcla(0.55, 1.08, tramo(t, tSello + 0.1, tSello + 0.42, ease.out)),
      op: tramo(t, tSello + 0.08, tSello + 0.22, ease.out) * 0.9,
    });
    o.sello.poner({
      x: 360 + vibX,
      y: 676,
      s: mezcla(1.72, 1.0, qSello),
      r: -6 + vibR,
      op: qSello,
    });

    o.anillo.poner(t, tCerraron + 0.12, { x: 360, y: 568, r0: 54, r1: 270, dur: 0.36, col: C.rojo });
  },
  camara: (t, { tBomba, palabra, sfx }) => {
    const tCerraron = palabra('cerraron', sfx('puerta_golpe_cara', 6.02));
    return {
      zoom: [1.0, 1.07],
      rot: [0.3, -0.35],
      punch: [{ t: tCerraron + 0.12, amp: 0.095 }, { t: tBomba, amp: 0.07 }],
      sacudidas: [[tCerraron + 0.12, 0.22, 15], [tBomba, 0.16, 10]],
    };
  },
});
