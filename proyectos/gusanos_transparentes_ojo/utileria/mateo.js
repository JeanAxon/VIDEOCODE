// Personaje protagonista Mateo (reutiliza crearPersona de policoria_dos_pupilas con ojos limpios sin venas).
import { crearPersona } from './_reuso/policoria_dos_pupilas/utileria/persona.js';

export function crearMateo() {
  const persona = crearPersona('papa', { ropa: 'camisa' });
  for (const o of persona.ojos) {
    if (o.globo?.u?.uVenas) o.globo.u.uVenas.value = 0.0;
  }
  persona.brilloOjos({ ventana: [-0.55, 0.9, 0.85], reflejo: 1.32, luz: 1.15 });
  return persona;
}
