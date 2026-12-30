// Lo que hay que saber de cada ejercicio sin abrir el 3D: lo leen el montador del plan (Node) y el director. Las posturas están en ejercicios.js.
// usa: objeto que lleva siempre · admite: el que puede llevar · estera: va en colchoneta · corre: metros de los pies (o la cadera) al centro del cuerpo, hacia delante
// ve: altura que mira la cámara y distancia para que quepa entero (lente de 30°, un adulto) · perfil: se entiende de lado
const D = (o) => ({ usa: null, admite: null, estera: false, corre: 0, ve: [0.92, 5.2], perfil: false, dice: '', ...o });
export const DATOS_EJERCICIO = {
  sentadilla: D({ admite: 'mancuernas', perfil: true, ve: [0.86, 5], dice: 'hace sentadillas' }), zancada: D({ admite: 'mancuernas', corre: 0.35, perfil: true, ve: [0.86, 5], dice: 'hace zancadas' }),
  tijera: D({ ve: [1.02, 5.8], dice: 'hace saltos de tijera' }), curl: D({ usa: 'mancuernas', ve: [0.92, 4.7], dice: 'levanta mancuernas con los bíceps' }), press: D({ usa: 'mancuernas', ve: [1.02, 5.1], dice: 'levanta mancuernas sobre la cabeza' }),
  peso_muerto: D({ usa: 'barra', perfil: true, ve: [0.86, 5.4], dice: 'levanta una barra del suelo' }), plancha: D({ estera: true, corre: 0.86, perfil: true, ve: [0.45, 6.3], dice: 'aguanta en plancha' }), lagartija: D({ estera: true, corre: 0.86, perfil: true, ve: [0.40, 6.3], dice: 'hace lagartijas' }),
  abdominal: D({ estera: true, corre: -0.12, perfil: true, ve: [0.48, 5.3], dice: 'hace abdominales' }), abdominal_corto: D({ estera: true, corre: -0.12, perfil: true, ve: [0.42, 5.3], dice: 'hace abdominales cortos' }), puente: D({ estera: true, corre: -0.15, perfil: true, ve: [0.36, 5.3], dice: 'sube la cadera en puente' }),
  gato_vaca: D({ estera: true, corre: 0.70, perfil: true, ve: [0.42, 5.2], dice: 'arquea y redondea la espalda a gatas' }), dominada: D({ usa: 'dominadas', ve: [1.24, 5.8], dice: 'hace dominadas' }), burpee: D({ perfil: true, ve: [0.92, 6.2], dice: 'hace burpees' }),
};
const OTROS = { sentadillas: 'sentadilla', squat: 'sentadilla', zancadas: 'zancada', desplante: 'zancada', tijeras: 'tijera', saltos_de_tijera: 'tijera', jumping_jack: 'tijera', biceps: 'curl', press_de_hombros: 'press', peso_muerto_con_barra: 'peso_muerto', plancha_alta: 'plancha', flexion: 'lagartija', flexiones: 'lagartija', lagartijas: 'lagartija', abdominales: 'abdominal', crunch: 'abdominal_corto', gluteo: 'puente', puente_de_gluteo: 'puente', gato: 'gato_vaca', dominadas: 'dominada', burpees: 'burpee' };
/** Nombre propio del ejercicio, o null si no existe. */
export function nombreDeEjercicio(x) { const k = String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[ -]+/g, '_'); return DATOS_EJERCICIO[k] ? k : OTROS[k] || null; }
