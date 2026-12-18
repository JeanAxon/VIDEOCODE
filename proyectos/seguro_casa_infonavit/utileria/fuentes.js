// Carga tipográfica del proyecto `seguro_casa_infonavit`.
// Diferenciación de estilo frente a `cuenta_congelada` (Inter) y `dinero_banco_fallecido` (Montserrat):
// este short usa POPPINS 800/900 como familia principal de titulares y bombas,
// registrada bajo la familia "Montserrat" que espera el motor compartido @libreria/papel2d.
let cargadas = false;

export async function precargarFuentesProyecto(rutaBase = '/libreria/fuentes') {
  if (cargadas) return;
  const defs = [
    // Poppins actuando como familia principal del motor.
    ['Montserrat', `${rutaBase}/poppins-900.woff2`, '900'],
    ['Montserrat', `${rutaBase}/poppins-800.woff2`, '800'],
    // Mono para cifras, teléfonos y contador de deuda.
    ['JetBrains Mono', `${rutaBase}/jetbrains-mono-800.woff2`, '800'],
    ['JetBrains Mono', `${rutaBase}/jetbrains-mono-700.woff2`, '700'],
  ];
  await Promise.all(
    defs.map(async ([familia, url, weight]) => {
      try {
        const ff = new FontFace(familia, `url(${url})`, { weight, style: 'normal' });
        await ff.load();
        document.fonts.add(ff);
      } catch (_) {}
    })
  );
  try {
    await Promise.all([
      document.fonts.load('900 52px "Montserrat"'),
      document.fonts.load('800 42px "JetBrains Mono"'),
    ]);
  } catch (_) {}
  cargadas = true;
}
