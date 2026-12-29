// La base única vive en libreria/personajes3d; aquí solo queda el nombre de siempre.
import { crearPersona as crear } from '@libreria/personajes3d/persona.js';
const DE = { suegra: 'suegraRizos' }; /* en la cocina, «suegra» es la de rizos y mandil */ const quien = (q) => DE[q] || q;
export const crearPersona = (q, o) => crear(quien(q), o);
export { alturaNatural } from '@libreria/personajes3d/persona.js';
export const ESTATURA = { suegra: 156, nuera: 163, cientifica: 166, mama: 154 };
/** Persona ya a la escala de `cocina_casa`. */
export const crearAdulta = (q, ropa, cambios = null) => { const p = crearPersona(q, { ropa, cambios }); p.grupo.scale.setScalar((ESTATURA[q] * 0.01688) / (p.alto + p.ficha.cabezaY + p.ficha.R * p.ficha.cara.alto * (p.ficha.esc || 1))); return p; };
