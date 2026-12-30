// La página termina de cargar antes de fabricar la cocina: si no, el navegador corta a los 30 s. Los beats están en escenas.js.
setTimeout(() => import('./escenas.js'), 0);
