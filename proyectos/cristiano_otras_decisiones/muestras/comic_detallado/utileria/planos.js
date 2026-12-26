// Gancho con el rostro detallado. El dibujo está en ../../comun/ para que las dos variantes solo difieran en la cara.
import { planos } from '../../comun/planos.js';
const p = planos('detallado');
export const PLANOS = { beat_01: [
  { en: 'inicio', svg: p.cara },
  { en: 'paso', svg: p.espalda },
  { en: 'mil', svg: p.meta },
  { en: 'Pero', svg: p.duda },
  { en: 'carrera', svg: p.equipos },
  { en: 'todavía', svg: p.mayor },
] };
