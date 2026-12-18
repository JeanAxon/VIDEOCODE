// Carga tipográfica del proyecto `cuenta_congelada`.
// Diferenciación de estilo frente a `dinero_banco_fallecido` (que usa Montserrat 800/900):
// este short usa INTER 600/700 como familia principal de titulares y bombas.
// Registramos los archivos Inter bajo la familia "Montserrat", la que ya espera el
// motor compartido @libreria/papel2d, para cambiar la tipografía de TODA la interfaz
// (titular, bomba, subtítulos, componentes) sin tocar la librería compartida.
let cargadas = false;

export async function precargarFuentesProyecto(rutaBase = '/libreria/fuentes') {
  if (cargadas) return;
  const defs = [
    // Inter actuando como familia principal del motor.
    ['Montserrat', `${rutaBase}/inter-700.woff2`, '900'],
    ['Montserrat', `${rutaBase}/inter-600.woff2`, '800'],
    // Mono para cifras y dial de plazos.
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
