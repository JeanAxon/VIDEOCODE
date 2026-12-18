// Carga tipográfica del proyecto `construir_terreno_suegros`.
// La librería compartida @libreria/papel2d espera la familia "Montserrat" (y "JetBrains Mono"
// para cifras), así que registramos los woff2 del repo bajo esas familias para que titulares,
// bombas, subtítulos y props se rendericen idénticos en navegador y en render headless.
let cargadas = false;

export async function precargarFuentesProyecto(rutaBase = '/libreria/fuentes') {
  if (cargadas) return;
  const defs = [
    ['Montserrat', `${rutaBase}/montserrat-900.woff2`, '900'],
    ['Montserrat', `${rutaBase}/montserrat-800.woff2`, '800'],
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
