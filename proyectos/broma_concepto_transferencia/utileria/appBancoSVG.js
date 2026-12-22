import { objeto } from '@libreria/papel2d/index.js';

/**
 * Smartphone bancario SVG limpio y nítido (sin textos cortados ni montos fijos).
 * Estados: 'normal' | 'alerta' | 'congelado' | 'ok'
 */
export function crearAppBancoCelular(
  padre,
  {
    estado = 'normal',
    encabezado = 'BANCO MÓVIL',
    monto = '$45.00',
    concepto = '"Para drogas jaja"',
    boton = 'ENVIAR AHORA',
  } = {}
) {
  const pal = {
    normal: { hdr: '#1D4ED8', bg: '#F8FAFC', bordeCaja: '#3B82F6', txtConcepto: '#0F172A', btn: '#2563EB' },
    alerta: { hdr: '#DC2626', bg: '#FEF2F2', bordeCaja: '#EF4444', txtConcepto: '#991B1B', btn: '#B91C1C' },
    congelado: { hdr: '#0284C7', bg: '#F0F9FF', bordeCaja: '#38BDF8', txtConcepto: '#0369A1', btn: '#0369A1' },
    ok: { hdr: '#15803D', bg: '#F0FDF4', bordeCaja: '#22C55E', txtConcepto: '#166534', btn: '#16A34A' },
  }[estado] || { hdr: '#1D4ED8', bg: '#F8FAFC', bordeCaja: '#3B82F6', txtConcepto: '#0F172A', btn: '#2563EB' };

  const fsConcepto = concepto.length > 16 ? 16 : 19;

  const html = `<svg viewBox="0 0 260 460" width="260" height="460">
    <!-- Carcasa moderna con sombra -->
    <rect x="12" y="10" width="236" height="440" rx="34" fill="#1E293B" stroke="#0F172A" stroke-width="5"/>
    <rect x="22" y="24" width="216" height="412" rx="24" fill="${pal.bg}"/>
    <!-- Isla superior / altavoz -->
    <rect x="92" y="34" width="76" height="10" rx="5" fill="#0F172A"/>
    <!-- Cabecera app bancaria -->
    <rect x="22" y="54" width="216" height="54" fill="${pal.hdr}"/>
    <text x="130" y="88" text-anchor="middle" font-family="sans-serif" font-size="17" font-weight="900" fill="#FFFFFF" letter-spacing="0.5">${encabezado}</text>
    <!-- Tarjeta monto -->
    <rect x="36" y="124" width="188" height="84" rx="14" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2.5"/>
    <text x="130" y="150" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="800" fill="#64748B">MONTO</text>
    <text x="130" y="192" text-anchor="middle" font-family="sans-serif" font-size="34" font-weight="900" fill="#0F172A">${monto}</text>
    <!-- Campo concepto destacado -->
    <rect x="36" y="224" width="188" height="92" rx="14" fill="#FFFFFF" stroke="${pal.bordeCaja}" stroke-width="3.5"/>
    <text x="130" y="250" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="800" fill="#64748B">CONCEPTO</text>
    <text x="130" y="292" text-anchor="middle" font-family="sans-serif" font-size="${fsConcepto}" font-weight="900" fill="${pal.txtConcepto}">${concepto}</text>
    <!-- Botón de estado / acción -->
    <rect x="38" y="340" width="184" height="54" rx="14" fill="${pal.btn}"/>
    <text x="130" y="373" text-anchor="middle" font-family="sans-serif" font-size="17" font-weight="900" fill="#FFFFFF">${boton}</text>
    <!-- Barra inferior gestos -->
    <rect x="92" y="416" width="76" height="6" rx="3" fill="#94A3B8"/>
  </svg>`;

  return objeto(padre, html, 260, 460, { sombra: 10, colorSombra: 'rgba(15,23,42,0.32)' });
}
