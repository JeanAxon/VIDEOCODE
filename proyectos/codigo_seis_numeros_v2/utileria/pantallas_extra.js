// Extensión de pantallas CanvasTexture 512×1024 para los 10 modos nuevos de «El código de seis números».
// 100 % determinista (sin Math.random ni Date.now), sin marcas registradas ni redes de pago locales.
import * as THREE from 'three';

function crearCanvas(ancho, alto) {
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  return { lienzo, ctx: lienzo.getContext('2d') };
}

function rectRedondeado(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function dibujarAvatar(ctx, cx, cy, r, { piel = '#e6b18f', pelo = '#2a1d17', camisa = '#2b6f7c', fondo = '#16283a', borde = '#38bdf8' } = {}) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = fondo;
  ctx.fill();
  ctx.clip();

  // Hombros / suéter
  ctx.fillStyle = camisa;
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.92, r * 0.72, r * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cuello
  ctx.fillStyle = piel;
  ctx.fillRect(cx - r * 0.16, cy + r * 0.25, r * 0.32, r * 0.28);

  // Pelo trasero
  ctx.fillStyle = pelo;
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.1, r * 0.42, 0, Math.PI * 2);
  ctx.fill();

  // Rostro
  ctx.fillStyle = piel;
  ctx.beginPath();
  ctx.ellipse(cx, cy - r * 0.02, r * 0.31, r * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();

  // Copete / fleco
  ctx.fillStyle = pelo;
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.18, r * 0.33, Math.PI * 1.05, Math.PI * 1.98);
  ctx.fill();

  // Ojos y boca discretos
  ctx.fillStyle = '#1b1d24';
  ctx.beginPath();
  ctx.arc(cx - r * 0.11, cy - r * 0.03, r * 0.04, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.11, cy - r * 0.03, r * 0.04, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#6c3c31';
  ctx.lineWidth = Math.max(2, r * 0.045);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.08, r * 0.11, 0.25, Math.PI - 0.25);
  ctx.stroke();

  ctx.restore();
  ctx.strokeStyle = borde;
  ctx.lineWidth = Math.max(3, r * 0.09);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
}

function dibujarCabeceraChat(ctx, W, titulo, subtitulo, colorSub, avatarOpts) {
  ctx.fillStyle = '#10262b';
  ctx.fillRect(0, 0, W, 152);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(0, 149, W, 3);
  dibujarAvatar(ctx, 84, 84, 40, avatarOpts);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f1f5f9';
  ctx.font = '800 34px sans-serif';
  ctx.fillText(titulo, 142, 82);
  ctx.fillStyle = colorSub;
  ctx.font = '600 22px sans-serif';
  ctx.fillText(subtitulo, 142, 114);
}

function dibujarBarraInferior(ctx, W, texto = 'Escribe un mensaje...', colorBoton = '#10b981') {
  ctx.fillStyle = '#111d29';
  rectRedondeado(ctx, 26, 886, 376, 82, 41);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148,163,184,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748b';
  ctx.font = '500 25px sans-serif';
  ctx.fillText(texto, 60, 936);
  ctx.fillStyle = colorBoton;
  ctx.beginPath();
  ctx.arc(448, 927, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#062018';
  ctx.beginPath();
  ctx.moveTo(436, 909);
  ctx.lineTo(470, 927);
  ctx.lineTo(436, 945);
  ctx.closePath();
  ctx.fill();
}

function dibujarCheck(ctx, cx, cy, tam = 14, color = '#6ee7b7', grosor = 4) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = grosor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - tam * 0.55, cy + tam * 0.05);
  ctx.lineTo(cx - tam * 0.12, cy + tam * 0.48);
  ctx.lineTo(cx + tam * 0.62, cy - tam * 0.42);
  ctx.stroke();
  ctx.restore();
}

function dibujarTrianguloAlerta(ctx, cx, cy, tam = 15, color = '#fecaca') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - tam * 0.88);
  ctx.lineTo(cx + tam * 0.92, cy + tam * 0.72);
  ctx.lineTo(cx - tam * 0.92, cy + tam * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3b151a';
  ctx.fillRect(cx - 2.2, cy - tam * 0.28, 4.4, tam * 0.56);
  ctx.beginPath();
  ctx.arc(cx, cy + tam * 0.48, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export const MODOS_PANTALLA_EXTRA = [
  'chat_hijo_urgente',
  'chat_hermana_error',
  'grupos_familiares',
  'llamada_madrugada',
  'pago_enviado',
  'codigo_nuevo_sim',
  'espera_siete_dias',
  'ajustes_dos_pasos',
  'llamada_hermana',
  'chat_papas_enviado',
];

/** Genera una CanvasTexture 512×1024 para cualquiera de los 10 modos nuevos de pantalla. */
export function crearTexturaPantallaExtra(modo = 'chat_hijo_urgente') {
  const W = 512;
  const H = 1024;
  const { lienzo, ctx } = crearCanvas(W, H);

  if (modo === 'chat_hijo_urgente') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#2a1a1d');
    g.addColorStop(1, '#141317');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    dibujarCabeceraChat(ctx, W, 'Papá / Mamá', '● En línea · urgente', '#e59595', {
      camisa: '#3f6e78', pelo: '#2a1d17', borde: '#d46a6a',
    });

    // Burbuja impostor
    ctx.fillStyle = '#2d1e22';
    rectRedondeado(ctx, 28, 204, 412, 168, 28);
    ctx.fill();
    ctx.strokeStyle = '#c96262';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#f5e2e2';
    ctx.font = '700 32px sans-serif';
    ctx.fillText('Hijo, tuve un problema.', 54, 260);
    ctx.fillText('Necesito dinero ya.', 54, 306);
    ctx.fillStyle = '#e2b5b5';
    ctx.font = '600 24px sans-serif';
    ctx.fillText('Te lo regreso hoy mismo.', 54, 346);

    // Tarjeta de alerta roja
    ctx.fillStyle = '#3b1d22';
    rectRedondeado(ctx, 36, 424, 440, 210, 28);
    ctx.fill();
    ctx.strokeStyle = '#d47c7c';
    ctx.lineWidth = 5;
    ctx.stroke();
    dibujarTrianguloAlerta(ctx, 84, 478, 16, '#f5d2d2');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5d2d2';
    ctx.font = '900 30px sans-serif';
    ctx.fillText('SOLICITUD URGENTE', W / 2 + 16, 488);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 62px monospace';
    ctx.fillText('$ $$$', W / 2, 566);
    ctx.fillStyle = '#e2b5b5';
    ctx.font = '600 22px sans-serif';
    ctx.fillText('Suplantando tu número real', W / 2, 608);

    // Respuesta del hijo
    ctx.textAlign = 'left';
    ctx.fillStyle = '#243530';
    rectRedondeado(ctx, 134, 694, 350, 118, 26);
    ctx.fill();
    ctx.fillStyle = '#e1efe6';
    ctx.font = '700 31px sans-serif';
    ctx.fillText('¿Qué pasó? ¿Estás', 164, 744);
    ctx.fillText('bien? Te llamo...', 164, 784);
    dibujarBarraInferior(ctx, W, '¿Responder?', '#c96262');
  } else if (modo === 'chat_hermana_error') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#182228');
    g.addColorStop(1, '#11161c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    dibujarCabeceraChat(ctx, W, 'Hermana', '● En línea', '#78c998', {
      camisa: '#a36f50', pelo: '#261a15', borde: '#cfb16a',
    });

    ctx.fillStyle = '#1f2933';
    rectRedondeado(ctx, 28, 206, 420, 198, 28);
    ctx.fill();
    ctx.fillStyle = '#eef2f6';
    ctx.font = '700 29px sans-serif';
    ctx.fillText('¡Perdón! Cambié de', 54, 262);
    ctx.fillText('teléfono y puse tu', 54, 304);
    ctx.fillText('número por error.', 54, 346);
    ctx.fillStyle = '#9aa6b5';
    ctx.font = '500 20px sans-serif';
    ctx.fillText('21:14', 368, 382);

    ctx.fillStyle = '#29241b';
    rectRedondeado(ctx, 28, 444, 424, 146, 28);
    ctx.fill();
    ctx.strokeStyle = '#cfb16a';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#f0e0b6';
    ctx.font = '700 30px sans-serif';
    ctx.fillText('¿Me reenvías el código', 56, 508);
    ctx.fillText('de 6 números porfa?', 56, 552);

    // Advertencia editorial
    ctx.fillStyle = 'rgba(180,85,85,0.20)';
    rectRedondeado(ctx, 42, 650, W - 84, 144, 22);
    ctx.fill();
    ctx.strokeStyle = '#c96262';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f2d0d0';
    ctx.font = '800 28px sans-serif';
    ctx.fillText('EXCUSA TÍPICA', W / 2, 706);
    ctx.fillStyle = '#e0b4b4';
    ctx.font = '600 24px sans-serif';
    ctx.fillText('Es la llave oficial de TU cuenta', W / 2, 750);
    dibujarBarraInferior(ctx, W, 'No compartas el código', '#c9a04c');
  } else if (modo === 'grupos_familiares') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#16202c');
    g.addColorStop(1, '#10161e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1b2734';
    ctx.fillRect(0, 0, W, 134);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '900 36px sans-serif';
    ctx.fillText('GRUPOS EXPUESTOS', 42, 82);
    ctx.fillStyle = '#7bb0cc';
    ctx.font = '600 22px sans-serif';
    ctx.fillText('3 grupos detectados con tu foto', 42, 114);

    const grupos = [
      { nombre: 'Familia Ruiz', sub: '14 miembros · activo', col: '#76a8c4', badge: '!' },
      { nombre: 'Primos y Tíos', sub: '9 miembros · activo', col: '#cfab65', badge: '!' },
      { nombre: 'Casa y Papás', sub: '5 miembros · activo', col: '#c96f6f', badge: '!' },
    ];
    grupos.forEach((gr, i) => {
      const y = 186 + i * 204;
      ctx.fillStyle = '#1a232e';
      rectRedondeado(ctx, 28, y, W - 56, 168, 26);
      ctx.fill();
      ctx.strokeStyle = gr.col;
      ctx.lineWidth = 4;
      ctx.stroke();

      dibujarAvatar(ctx, 100, y + 84, 44, { camisa: gr.col, fondo: '#161d26', borde: gr.col });
      ctx.textAlign = 'left';
      ctx.fillStyle = '#eef2f6';
      ctx.font = '800 34px sans-serif';
      ctx.fillText(gr.nombre, 166, y + 74);
      ctx.fillStyle = '#9aa6b5';
      ctx.font = '600 23px sans-serif';
      ctx.fillText(gr.sub, 166, y + 114);

      ctx.fillStyle = gr.col;
      ctx.beginPath();
      ctx.arc(432, y + 84, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#101419';
      ctx.font = '900 30px sans-serif';
      ctx.fillText(gr.badge, 432, y + 94);
    });

    ctx.fillStyle = '#331c21';
    rectRedondeado(ctx, 40, 822, W - 80, 106, 24);
    ctx.fill();
    ctx.strokeStyle = '#c96262';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f2dede';
    ctx.font = '800 28px sans-serif';
    ctx.fillText('0 CHATS VIEJOS LEÍDOS', W / 2, 868);
    ctx.fillStyle = '#e0b4b4';
    ctx.font = '600 22px sans-serif';
    ctx.fillText('Pero tu foto y grupos sí quedan expuestos', W / 2, 902);
  } else if (modo === 'llamada_madrugada') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#12151c');
    g.addColorStop(0.55, '#1d161f');
    g.addColorStop(1, '#101318');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#cfd6df';
    ctx.font = '700 84px monospace';
    ctx.fillText('03:17', W / 2, 168);
    ctx.fillStyle = '#7e8896';
    ctx.font = '600 24px sans-serif';
    ctx.fillText('MADRUGADA · SILENCIO', W / 2, 212);

    // Anillos de llamada perdida
    for (const r of [146, 118, 92]) {
      ctx.strokeStyle = r === 146 ? 'rgba(195,95,95,0.22)' : r === 118 ? 'rgba(195,95,95,0.42)' : 'rgba(210,120,120,0.68)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(W / 2, 430, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#24181e';
    ctx.beginPath();
    ctx.arc(W / 2, 430, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c96262';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = '#f2dede';
    ctx.font = '900 58px sans-serif';
    ctx.fillText('?', W / 2, 450);

    ctx.fillStyle = '#f1f5f9';
    ctx.font = '800 38px sans-serif';
    ctx.fillText('Número desconocido', W / 2, 628);
    ctx.fillStyle = '#e0b4b4';
    ctx.font = '600 26px sans-serif';
    ctx.fillText('Desviando directo al buzón →', W / 2, 678);

    // Botones colgar / buzón
    ctx.fillStyle = '#b54a4a';
    ctx.beginPath();
    ctx.arc(146, 836, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 38px sans-serif';
    ctx.fillText('×', 146, 849);

    ctx.fillStyle = '#c99c4d';
    ctx.beginPath();
    ctx.arc(366, 836, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b1610';
    ctx.font = '800 26px monospace';
    ctx.fillText('OO', 366, 846);
    ctx.fillStyle = '#9aa6b5';
    ctx.font = '600 21px sans-serif';
    ctx.fillText('Sin contestar', 146, 922);
    ctx.fillText('Buzón voz', 366, 922);
  } else if (modo === 'pago_enviado') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#18212c');
    g.addColorStop(1, '#11161d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    dibujarCabeceraChat(ctx, W, 'Tu contacto', 'Viendo tu foto real', '#d6b06b', {
      camisa: '#3f6e78', pelo: '#2a1d17', borde: '#7bb0cc',
    });

    ctx.fillStyle = '#1b2633';
    rectRedondeado(ctx, 36, 224, W - 72, 468, 34);
    ctx.fill();
    ctx.strokeStyle = '#c96262';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = '#c96262';
    ctx.beginPath();
    ctx.arc(W / 2, 336, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 58px sans-serif';
    ctx.fillText('!', W / 2, 356);

    ctx.fillStyle = '#f2dede';
    ctx.font = '900 44px sans-serif';
    ctx.fillText('PAGO ENVIADO', W / 2, 456);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 26px sans-serif';
    ctx.fillText('Transferencia sin verificar', W / 2, 506);
    ctx.fillText('por llamada de voz', W / 2, 542);

    ctx.fillStyle = '#222a35';
    rectRedondeado(ctx, 74, 584, W - 148, 70, 18);
    ctx.fill();
    ctx.fillStyle = '#f0e0b6';
    ctx.font = '800 32px monospace';
    ctx.fillText('DESTINO: EXTRAÑO', W / 2, 630);

    ctx.fillStyle = '#1f2732';
    rectRedondeado(ctx, 48, 756, W - 96, 120, 24);
    ctx.fill();
    ctx.fillStyle = '#afc7de';
    ctx.font = '700 27px sans-serif';
    ctx.fillText('Confiaron en tu foto', W / 2, 810);
    ctx.fillText('antes de llamarte', W / 2, 846);
  } else if (modo === 'codigo_nuevo_sim') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#142320');
    g.addColorStop(1, '#101716');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const rg = ctx.createRadialGradient(W / 2, 360, 20, W / 2, 360, 250);
    rg.addColorStop(0, 'rgba(92,168,140,0.34)');
    rg.addColorStop(1, 'rgba(92,168,140,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 110, W, 500);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#4f9e80';
    rectRedondeado(ctx, 74, 86, W - 148, 66, 33);
    ctx.fill();
    ctx.fillStyle = '#0d1f19';
    ctx.font = '900 28px sans-serif';
    ctx.fillText('● DESDE TU CHIP SIM', W / 2, 129);

    ctx.fillStyle = '#e5f2ec';
    ctx.font = '900 44px sans-serif';
    ctx.fillText('CÓDIGO NUEVO', W / 2, 260);
    ctx.fillStyle = '#8ec9b2';
    ctx.font = '600 26px sans-serif';
    ctx.fillText('Expulsa al extraño ahora', W / 2, 308);

    const digs = ['7', '1', '5', '3', '0', '8'];
    digs.forEach((d, i) => {
      const bx = 46 + i * 71;
      ctx.fillStyle = '#15221f';
      rectRedondeado(ctx, bx, 386, 60, 108, 16);
      ctx.fill();
      ctx.strokeStyle = '#62b394';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#dceee6';
      ctx.font = '900 58px monospace';
      ctx.fillText(d, bx + 30, 460);
    });

    // Llave / escudo check
    ctx.fillStyle = '#4f9e80';
    ctx.beginPath();
    ctx.arc(W / 2, 650, 72, 0, Math.PI * 2);
    ctx.fill();
    dibujarCheck(ctx, W / 2, 650, 52, '#0d1f19', 14);

    ctx.fillStyle = '#b9ddd0';
    ctx.font = '800 30px sans-serif';
    ctx.fillText('OTRA SESIÓN CERRADA', W / 2, 816);
    ctx.fillStyle = '#8ec9b2';
    ctx.font = '600 24px sans-serif';
    ctx.fillText('La llave vieja quedó inválida', W / 2, 862);
  } else if (modo === 'espera_siete_dias') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#262016');
    g.addColorStop(1, '#141311');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#d1ac60';
    ctx.font = '900 34px sans-serif';
    ctx.fillText('VERIFICACIÓN ACTIVA', W / 2, 130);

    // Reloj de arena / círculo 7 días
    ctx.strokeStyle = '#c9a04c';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(W / 2, 340, 118, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#292216';
    ctx.beginPath();
    ctx.arc(W / 2, 340, 106, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5ecd2';
    ctx.font = '900 104px sans-serif';
    ctx.fillText('7', W / 2, 360);
    ctx.fillStyle = '#e0c079';
    ctx.font = '800 30px sans-serif';
    ctx.fillText('DÍAS', W / 2, 412);

    ctx.fillStyle = '#f1f5f9';
    ctx.font = '800 36px sans-serif';
    ctx.fillText('Espera para entrar', W / 2, 548);
    ctx.fillStyle = '#e8d8ad';
    ctx.font = '600 26px sans-serif';
    ctx.fillText('Solo te frena a ti al reiniciar', W / 2, 594);

    ctx.fillStyle = '#142320';
    rectRedondeado(ctx, 42, 680, W - 84, 152, 26);
    ctx.fill();
    ctx.strokeStyle = '#4f9e80';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#8ec9b2';
    ctx.font = '900 29px sans-serif';
    ctx.fillText('ÉL YA FUE EXPULSADO', W / 2, 742);
    ctx.fillStyle = '#b9ddd0';
    ctx.font = '600 24px sans-serif';
    ctx.fillText('Al escribir tu código nuevo', W / 2, 788);
  } else if (modo === 'ajustes_dos_pasos') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#142024');
    g.addColorStop(1, '#101519');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#18282d';
    ctx.fillRect(0, 0, W, 134);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '800 34px sans-serif';
    ctx.fillText('Ajustes · Dos pasos', 42, 82);
    ctx.fillStyle = '#6db89b';
    ctx.font = '700 22px sans-serif';
    ctx.fillText('Cuenta › Seguridad activa', 42, 114);

    // Escudo
    ctx.fillStyle = '#4f9e80';
    ctx.beginPath();
    ctx.moveTo(W / 2, 198);
    ctx.lineTo(W / 2 + 68, 224);
    ctx.lineTo(W / 2 + 56, 304);
    ctx.quadraticCurveTo(W / 2, 356, W / 2, 356);
    ctx.quadraticCurveTo(W / 2, 356, W / 2 - 56, 304);
    ctx.lineTo(W / 2 - 68, 224);
    ctx.closePath();
    ctx.fill();
    dibujarCheck(ctx, W / 2 + 2, 274, 42, '#0d1f19', 11);

    // Campo contraseña segura
    ctx.textAlign = 'left';
    ctx.fillStyle = '#9aa6b5';
    ctx.font = '700 24px sans-serif';
    ctx.fillText('CONTRASEÑA SEGURA (≥ 8)', 44, 428);
    ctx.fillStyle = '#162129';
    rectRedondeado(ctx, 38, 448, W - 76, 94, 20);
    ctx.fill();
    ctx.strokeStyle = '#4f9e80';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#dceee6';
    ctx.font = '900 40px monospace';
    ctx.fillText('K9m2·x7P4', 76, 510);

    // Campo correo propio
    ctx.fillStyle = '#9aa6b5';
    ctx.font = '700 24px sans-serif';
    ctx.fillText('TU CORREO PROPIO', 44, 608);
    ctx.fillStyle = '#162129';
    rectRedondeado(ctx, 38, 628, W - 76, 94, 20);
    ctx.fill();
    ctx.strokeStyle = '#7bb0cc';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#e0eef5';
    ctx.font = '700 30px monospace';
    ctx.fillText('tu.nombre@correo', 66, 686);

    // Botón activo
    ctx.fillStyle = '#4f9e80';
    rectRedondeado(ctx, 56, 788, W - 112, 92, 46);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0d1f19';
    ctx.font = '900 32px sans-serif';
    ctx.fillText('PROTECCIÓN ACTIVA', W / 2, 845);
  } else if (modo === 'llamada_hermana') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#142420');
    g.addColorStop(1, '#101616');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#8ec9b2';
    ctx.font = '700 28px sans-serif';
    ctx.fillText('● LLAMADA DIRECTA · 00:42', W / 2, 128);

    // Halo verde tranquilo
    for (const r of [148, 122]) {
      ctx.strokeStyle = r === 148 ? 'rgba(92,168,140,0.28)' : 'rgba(115,188,160,0.52)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(W / 2, 360, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    dibujarAvatar(ctx, W / 2, 360, 102, { camisa: '#a36f50', pelo: '#261a15', borde: '#4f9e80' });

    ctx.fillStyle = '#f1f5f9';
    ctx.font = '900 50px sans-serif';
    ctx.fillText('Hermana', W / 2, 560);
    ctx.fillStyle = '#b9ddd0';
    ctx.font = '600 28px sans-serif';
    ctx.fillText('Voz real confirmada', W / 2 - 12, 608);
    dibujarCheck(ctx, W / 2 + 138, 599, 14, '#8ec9b2', 4);

    // Onda sonora verde
    ctx.fillStyle = '#6db89b';
    for (let i = 0; i < 15; i += 1) {
      const h = 18 + Math.round(48 * Math.abs(Math.sin(i * 0.7 + 0.5)));
      rectRedondeado(ctx, 98 + i * 22, 720 - h / 2, 12, h, 6);
      ctx.fill();
    }

    ctx.fillStyle = '#182925';
    rectRedondeado(ctx, 64, 816, W - 128, 86, 24);
    ctx.fill();
    ctx.strokeStyle = '#4f9e80';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#dceee6';
    ctx.font = '800 26px sans-serif';
    ctx.fillText('SIN COMPARTIR CÓDIGOS', W / 2, 868);
  } else {
    // 'chat_papas_enviado'
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1f201c');
    g.addColorStop(1, '#121518');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    dibujarCabeceraChat(ctx, W, 'Papás', '● En línea', '#78c998', {
      camisa: '#3f506e', pelo: '#64748b', borde: '#e0cfa8',
    });

    // Tarjeta de video compartido
    ctx.fillStyle = '#1a2d27';
    rectRedondeado(ctx, 56, 210, 424, 320, 30);
    ctx.fill();
    ctx.strokeStyle = '#4f9e80';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#121f1c';
    rectRedondeado(ctx, 84, 238, 368, 178, 20);
    ctx.fill();
    ctx.fillStyle = '#e0cfa8';
    ctx.beginPath();
    ctx.arc(W / 2 + 12, 326, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1812';
    ctx.beginPath();
    ctx.moveTo(W / 2 + 2, 308);
    ctx.lineTo(W / 2 + 30, 326);
    ctx.lineTo(W / 2 + 2, 344);
    ctx.closePath();
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#e5f2ec';
    ctx.font = '800 28px sans-serif';
    ctx.fillText('El código de 6 números', 88, 464);
    ctx.fillStyle = '#8ec9b2';
    ctx.font = '600 22px sans-serif';
    ctx.fillText('Enviado hoy · leído', 88, 502);
    dibujarCheck(ctx, 302, 495, 11, '#8ec9b2', 3);
    dibujarCheck(ctx, 311, 495, 11, '#8ec9b2', 3);

    // Respuesta cálida de papás
    ctx.fillStyle = '#262d36';
    rectRedondeado(ctx, 28, 588, 412, 146, 28);
    ctx.fill();
    ctx.strokeStyle = '#e0cfa8';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#f2ead4';
    ctx.font = '700 30px sans-serif';
    ctx.fillText('Gracias hijo, ya', 58, 646);
    ctx.fillText('activamos dos pasos', 58, 692);
    dibujarCheck(ctx, 376, 682, 15, '#8ec9b2', 4);

    ctx.fillStyle = '#152923';
    rectRedondeado(ctx, 64, 778, W - 128, 72, 22);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8ec9b2';
    ctx.font = '800 26px sans-serif';
    ctx.fillText('CUENTA PROTEGIDA', W / 2, 824);
    dibujarBarraInferior(ctx, W, 'Familia avisada', '#4f9e80');
  }

  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function crearMapaTexturasExtra() {
  const mapa = {};
  for (const modo of MODOS_PANTALLA_EXTRA) {
    mapa[modo] = crearTexturaPantallaExtra(modo);
  }
  return mapa;
}
