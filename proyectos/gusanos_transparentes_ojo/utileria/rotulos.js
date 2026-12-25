// Rótulos 2D mínimos (Sora 800) compatibles con banco de piezas y futura estación de escenas.
let unico = null;

export async function cargarLetra() {
  try {
    const f = new FontFace('SoraVideo', 'url(/libreria/fuentes/sora-800.woff2)');
    document.fonts.add(await f.load());
  } catch {
    // Respaldo del sistema si la fuente aún no se carga
  }
}

export function crearRotulos(contenedor = document.getElementById('app')) {
  if (unico) return unico;
  const capa = document.createElement('div');
  capa.style.cssText = 'position:absolute;left:0;top:0;width:720px;height:1280px;pointer-events:none;z-index:9000;';
  contenedor?.append(capa);
  unico = {
    capa,
    ocultar() {
      capa.innerHTML = '';
    },
  };
  return unico;
}
