// Carga tipográfica del proyecto `deudas_fallecido`.
// Tipografía nueva (distinta de Montserrat en dinero_banco_fallecido e Inter en cuenta_congelada):
// POPPINS 800/900 registrada bajo "Montserrat" (familia esperada por @libreria/papel2d)
// + JetBrains Mono 700/800 para montos y cifras.
let cargadas = false;

export async function precargarFuentesProyecto(rutaBase = '/libreria/fuentes') {
  if (cargadas) return;
  const defs = [
    ['Montserrat', `${rutaBase}/poppins-900.woff2`, '900'],
    ['Montserrat', `${rutaBase}/poppins-800.woff2`, '800'],
    ['Poppins', `${rutaBase}/poppins-900.woff2`, '900'],
    ['Poppins', `${rutaBase}/poppins-800.woff2`, '800'],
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
