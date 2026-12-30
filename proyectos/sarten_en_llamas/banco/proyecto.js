// La página termina de cargar antes de fabricar las piezas: si no, el navegador corta a los 30 s. Las vistas están en vistas.js.
setTimeout(() => import('./vistas.js'), 0);
