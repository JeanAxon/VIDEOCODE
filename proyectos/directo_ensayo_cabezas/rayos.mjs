// qué hay delante de los dientes al reír, sin navegador
const ctx = new Proxy({}, { get: (t, k) => k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ getContext: () => ctx, width: 0, height: 0 }), createElementNS: () => ({}) };
const T = await import('three'); const { crearCabezaCine } = await import('../../libreria/piezas3d/cabeza_cine.js');
for (const forma of ['corazon', 'larga']) { const t0 = performance.now(); const c = crearCabezaCine({ forma, peinado: null }); const t1 = performance.now(); c.expresar({ boca: 1, ancho: .115, abreBoca: .065, dientes: 1, abre: .84, abajo: .5 }); console.log(forma, 'crear', (t1 - t0 | 0), 'ms · gesto', (performance.now() - t1 | 0), 'ms'); c.g.updateMatrixWorld(true);
  const nom = new Map(); c.g.children.forEach((o, i) => nom.set(o, i)); const YB = c.C.boca;
  }
