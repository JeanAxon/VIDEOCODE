// Casa habitable de la librería, con cuartos y muebles que se abren. Se corrige en `libreria/casa3d/`, no aquí. Cómo usarla con personas: libreria/casa3d/GUIA.md.
import { crearCasa } from '@libreria/casa3d/index.js';

/** Casa de ciudad amueblada por dentro: sala, cocina, comedor, dos dormitorios, baño, lavadero, jardín y patio. poner({ refri, tv, puerta_entrada… }), sitio(), punto(), ruta() y ver(): libreria/casa3d/GUIA.md. familia: casa */
export function crearCasaHabitable(o = {}) { return crearCasa(o); }
