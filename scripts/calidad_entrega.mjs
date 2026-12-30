// Calidad con la que salen los videos: un solo sitio para el render de todos los modos y para las copias de redes.
//
// Facebook siempre vuelve a comprimir lo que se sube; lo único que se controla es darle el mejor original posible.
// Meta pide para Reels 1080×1920, H.264, 24-60 fotogramas fijos, 4:2:0, un fotograma completo cada 2-5 s con el grupo
// cerrado y AAC estéreo a 48 kHz; en Instagram, además, 25 Mbps y 300 MB como máximo.
//   https://developers.facebook.com/docs/video-api/guides/reels-publishing
//   https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media

/** Techo de datos por segundo: cabe en el nivel 4.0 de H.264 y deja 2 minutos por debajo de 300 MB. */
export const TECHO_BITS = '18M';
export const COLCHON_BITS = '36M';

/** Un fotograma completo al menos cada 2 s (60 a 30 por segundo) y grupos cerrados. */
export const GRUPO_CERRADO = {
  x264: ['-g', '60', '-flags', '+cgop'],
  nvenc: ['-g', '60', '-forced-idr', '1'], // NVENC ya abre cada grupo con un fotograma IDR
};

export const TECHO = ['-maxrate', TECHO_BITS, '-bufsize', COLCHON_BITS];
