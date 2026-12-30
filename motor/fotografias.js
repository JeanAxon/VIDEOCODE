/**
 * Fotografías del canal: luz, contraste, color y fondo que van juntos, por nombre. Una sola tabla para todos los modos, 2D y 3D.
 * Se piden con `foto`: en planos.json (Flash 3D), en escenas.json (2D) o en proyecto.json (cualquiera), arriba del todo o en un plano o beat; vale desde ahí.
 * Sin `foto` nada cambia. No usa Three.js: solo ajusta las luces que ya tiene la escena.
 *
 * lado, alto: de dónde entra la luz respecto a la cámara · contra: la que recorta por detrás · frente: relleno de la cara · expo, apaga, cieloK, bruma,
 * sat, curva, negro, vin, sombras, luces: acabado · foto: ajustes del acabado de Flash 3D (libreria no lo necesita).
 */
export const FOTOGRAFIAS = {
  hogar: { lado: 62, alto: 22, sol: 0xffd09c, si: 5.4, contra: 0xffc48c, ci: 2.4, cielo: 0xffe6ca, suelo: 0xb08458, hi: .16, amb: .12, frente: .42, expo: .95, apaga: .7, sat: .93, curva: .32, negro: .010, vin: .2, sombras: [.007, .001, -.008], luces: [.020, .007, -.030], foto: { relleno: .6 } },
  intriga: { lado: 82, alto: 24, sol: 0xdfeadb, si: 6.4, contra: 0x7cc4b6, ci: 3.2, cielo: 0x4f8078, suelo: 0x16221f, hi: .05, amb: .035, frente: .26, expo: .82, sube: 1.2, cieloK: .2, apaga: .2, sat: .76, curva: .5, negro: 0, vin: .5, sombras: [-.014, .005, .012], luces: [.004, .008, -.008], foto: { relleno: .4 } },
  clinica: { lado: 44, alto: 50, sol: 0xf4f9ff, si: 4.2, contra: 0xd8ecff, ci: 2.2, cielo: 0xf0f7ff, suelo: 0xcfdbe0, hi: .36, amb: .30, frente: .8, expo: 1.0, apaga: .95, sat: .86, curva: .28, negro: .012, vin: .04, sombras: [-.008, .002, .012], luces: [-.004, .006, .014], foto: { relleno: .95, ventana: false } },
  epoca: { lado: 70, alto: 22, sol: 0xffd3a2, si: 5.2, contra: 0xffb47a, ci: 2.2, cielo: 0xe2d2ba, suelo: 0x6a5038, hi: .14, amb: .10, frente: .36, expo: .86, apaga: .38, sat: .92, curva: .36, negro: .008, vin: .4, sombras: [.008, .003, -.004], luces: [.020, .008, -.022], foto: { relleno: .5 } },
  dinero: { lado: 66, alto: 34, sol: 0xffe2b4, si: 5.4, contra: 0x6fa4ff, ci: 4, cielo: 0x8fa8d0, suelo: 0x2a3040, hi: .10, amb: .09, frente: .36, expo: .9, cieloK: .7, apaga: .45, sat: .95, curva: .46, negro: .002, vin: .3, sombras: [-.012, 0, .024], luces: [.020, .010, -.016], foto: { relleno: .5 } },
  campo: { lado: 104, alto: 24, sol: 0xffcf94, si: 5.6, contra: 0xffe2b0, ci: 3, cielo: 0xd6e6ff, suelo: 0xb09a5c, hi: .3, amb: .22, frente: .9, expo: .94, apaga: .9, bruma: [1, .86, .62, .1], sat: 1.06, curva: .38, negro: .012, vin: .14, sombras: [.004, .003, -.004], luces: [.022, .010, -.026], foto: { relleno: .9, ventana: false } },
  taller: { lado: 50, alto: 58, sol: 0xffeccc, si: 6.2, contra: 0x8fc0ff, ci: 3.4, cielo: 0x9fb0c0, suelo: 0x2c2a28, hi: .07, amb: .08, frente: .34, expo: .9, cieloK: .6, apaga: .45, sat: .9, curva: .48, negro: .002, vin: .36, sombras: [-.006, .001, .010], luces: [.014, .008, -.012], foto: { relleno: .5, ventana: false } },
  revelacion: { lado: 48, alto: 40, sol: 0xfff0d0, si: 5.6, contra: 0xffeccb, ci: 4.4, cielo: 0xe6f1ff, suelo: 0xd8bc92, hi: .2, amb: .17, frente: .55, expo: .93, apaga: 1, bruma: [1, .92, .76, .08], sat: 1.14, curva: .46, negro: .006, sombras: [.002, .001, .004], luces: [.018, .009, -.012], foto: { relleno: .9, ventana: false } },
};

export const NOMBRES_FOTO = Object.freeze(Object.keys(FOTOGRAFIAS));
/** De noche o al atardecer la hora pone el color de la luz y la fotografía, lo demás. */
const HORA_PROPIA = ['noche', 'oscuro', 'atardecer'];
const nombreDe = (f) => (typeof f === 'string' ? f : f?.nombre);

/** Comprueba el nombre: devuelve '' si vale o el aviso si no. */
export const errorDeFoto = (f) => (f === undefined || f === null || FOTOGRAFIAS[nombreDe(f)] ? '' : `foto «${nombreDe(f)}» no existe. Hay: ${NOMBRES_FOTO.join(' ')}`);

/** Valores de una fotografía. f: nombre o { nombre, hora }. null si no hay. */
export function fotografiaDe(f) {
  const L = f && FOTOGRAFIAS[nombreDe(f)]; if (!L || !HORA_PROPIA.includes(f.hora)) return L || null;
  return { ...L, expo: Math.max(.9, Math.min(1, L.expo)), sube: undefined, bruma: L.bruma && [...L.bruma.slice(0, 3).map((v) => v * .5), L.bruma[3] * .5], apaga: Math.max(.45, L.apaga) }; // lo que ya es oscuro no se oscurece dos veces
}

/**
 * Coloca las luces de `crearLuces` (libreria/piezas3d/luces.js) según la fotografía. az: ángulo de la cámara.
 * f.astro: { direccion, luz, color, noche } de la luna o el sol que se ven en el cielo: la luz con sombra viene de ahí.
 * f.sol: dirección fija del sol en ese lugar, en grados, para que no salte entre planos; sin ella, va con la cámara.
 */
export function iluminar(luces, escena, f, az = 0) { colocarLuces(luces, escena, f, az); if (f?.astro && luces.sol) luzDelAstro(luces, f, az); }
function colocarLuces(luces, escena, f, az) {
  const { sol, contra } = luces, L = fotografiaDe(f); escena.userData.fotoPuesta = Boolean(L && sol); if (!sol) return;
  sol.shadow.normalBias = L ? .036 : .012; if (!L) return; // luz muy de lado: sin este margen, la piel sale con una trama
  const r = Math.PI / 180, a = sol.target.position, l = az < -20 ? 1 : -1, de = f.sol ?? az + l * L.lado, s = Math.sin((de - az) * r) < 0 ? -1 : 1;
  const poner = (luz, g, alto, d) => luz.position.set(a.x + d * Math.sin(g * r) * Math.cos(alto * r), a.y + d * Math.sin(alto * r), a.z + d * Math.cos(g * r) * Math.cos(alto * r));
  const propia = HORA_PROPIA.includes(f.hora), frente = sol.parent.children.find((o) => o.isDirectionalLight && !o.castShadow && o !== contra && o.visible), hemi = sol.parent.children.find((o) => o.isHemisphereLight);
  poner(sol, de, propia ? Math.min(L.alto, 34) : L.alto, 4.2); contra.target.position.copy(a); poner(contra, az - s * 158, 34, 4); if (frente) poner(frente, az - s * 28, 12, 4); // el recorte viene de detrás: más de lado mancha la nariz
  if (propia) return;
  sol.color.set(L.sol); sol.intensity = L.si; contra.color.set(L.contra); contra.intensity = L.ci; if (frente) { frente.color.set(L.sol); frente.intensity = L.frente; }
  if (hemi) { hemi.color.set(L.cielo); hemi.groundColor.set(L.suelo); hemi.intensity = L.hi; } escena.environmentIntensity = L.amb;
}

/** Con el astro detrás, su luz recorta la figura y un relleno suave del lado de la cámara deja leer la cara; con el astro detrás de la cámara, alumbra de frente y sobra el relleno. */
function luzDelAstro({ sol, contra }, { astro }, az) {
  const r = Math.PI / 180, a = sol.target.position, d = astro.direccion, plano = Math.hypot(d.x, d.z) || 1, alto = Math.max(Math.asin(d.y) / r, 13), c = Math.cos(alto * r) / plano;
  sol.position.set(a.x + 4.2 * d.x * c, a.y + 4.2 * Math.sin(alto * r), a.z + 4.2 * d.z * c);
  const detras = Math.max(0, -(d.x * Math.sin(az * r) + d.z * Math.cos(az * r)) / plano), lado = d.x * Math.cos(az * r) - d.z * Math.sin(az * r) < 0 ? 1 : -1, luna = astro.noche;
  sol.color.copy(astro.color); if (luna) sol.color.lerp(sol.color.clone().set('#a9c0ff'), .55); sol.intensity = luna ? .9 + 1.2 * astro.luz : 5.2; // por debajo de 2.2: más, y el acabado la toma por día
  const g = (az + lado * 38) * r; contra.target.position.copy(a); contra.position.set(a.x + 4 * Math.sin(g) * .87, a.y + 2, a.z + 4 * Math.cos(g) * .87); // el relleno, tres cuartos hacia la cara
  contra.color.set(luna ? '#8ea6e6' : '#ffd2ac'); contra.intensity = (luna ? .75 : 1.5) * detras;
}

/**
 * Para escenas con luces propias (Pesado, proyectos sueltos): tiñe y equilibra las que haya, sin moverlas. Se llama justo antes de dibujar y
 * devuelve la función que las deja como estaban: así cada fotograma sale igual en cualquier orden.
 */
export function teñirLuces(escena, f) {
  const L = fotografiaDe(f); if (!L || !escena?.traverseVisible || escena.userData.fotoPuesta) return () => {};
  const antes = [], relleno = Math.max(.45, Math.min(1.15, .4 + L.frente * .9)), tinte = (luz, color, k) => { const c = luz.color.clone().set(color), m = Math.max(c.r, c.g, c.b) || 1; luz.color.lerp(c.multiplyScalar(1 / m).multiply(luz.color), k); };
  escena.traverseVisible((o) => {
    if (!o.isLight || !(o.intensity > 0)) return; antes.push([o, o.color.clone(), o.intensity, o.groundColor?.clone()]);
    if (o.isHemisphereLight || o.isAmbientLight) { tinte(o, L.cielo, .6); o.intensity *= relleno; } else if (o.castShadow) { tinte(o, L.sol, .8); o.intensity *= .96 + (1 - relleno) * .3; } else if (o.isDirectionalLight) { tinte(o, L.contra, .6); o.intensity *= Math.max(.6, relleno); }
  });
  const amb = escena.environmentIntensity; if (typeof amb === 'number') escena.environmentIntensity = amb * relleno;
  return () => { for (const [o, c, i, g] of antes) { o.color.copy(c); o.intensity = i; if (g) o.groundColor.copy(g); } if (typeof amb === 'number') escena.environmentIntensity = amb; };
}

/** Curvas de color de una fotografía para un `<filter>` SVG: contraste, negros y tinte de sombras y luces, en una tabla por canal. k: fuerza, 0 a 1. */
export function curvasDeColor(nombre, k = 1) {
  const L = FOTOGRAFIAS[nombre]; if (!L) return null; const lim = (x) => Math.max(0, Math.min(1, x)), suave = (a, b, x) => { const q = lim((x - a) / (b - a)); return q * q * (3 - 2 * q); };
  const contraste = Math.max(0, L.curva - .2), expo = 1 + (L.expo - 1) * .75; // sin luces que cambiar, la exposición va aquí
  const canal = (n) => Array.from({ length: 17 }, (_, i) => { const x = i / 16; let v = lim(x * expo); v += (v * v * (3 - 2 * v) - v) * contraste; v += L.luces[n] * 2.4 * suave(.3, .9, x) + L.sombras[n] * 2.4 * (1 - suave(0, .45, x)); return lim(x + (v - x) * k).toFixed(4); }).join(' ');
  return { saturacion: 1 + (L.sat * 1.06 - 1) * k, tablas: [0, 1, 2].map(canal), vineta: L.vin * k };
}
