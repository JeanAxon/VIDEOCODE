---
name: vc-escenarios
description: Crea fondos y escenarios 2D con perspectiva real para VIDEOCODE mediante fichas cortas (calles, avenidas, barrios, parques, playa, interiores, edificios, casas, árboles, bancas y objetos cotidianos), con hora del día, clima, luna, estrellas y auroras. Úsala siempre que un video o prueba necesite un lugar, un cielo o un objeto de ambiente, y antes de dibujar cualquier fondo nuevo.
---

# Escenarios por ficha

**En 3D** (ciudad, edificios, rascacielos, puentes): lee solo `libreria/ciudad3d/GUIA.md`; bancos, cajeros, bóveda y bolsa de valores ya están en `npm run piezas:inventario -- --buscar=banco --estilo=3d`. **Casa 3D con cuartos y muebles que se usan:** `libreria/casa3d/GUIA.md`. **Objetos sueltos** (computadora, tele, mesas, sillas, luces, baño): `libreria/objetos3d/GUIA.md`. **Taller mecánico 3D:** `libreria/mecanica3d/GUIA.md`. **Campo 3D** (tierra arada, parcelas, lomas, piedras, río, canales de riego): lee solo `libreria/campo3d/GUIA.md`. **En 2D, lee solo** `libreria/escenarios2d/GUIA.md`. No abras el motor: no hace falta para componer.

## Pasos
1. Decide qué debe sentir el plano y elige `lugar`, `hora` y `clima` según eso.
2. Parte de un lugar hecho y cambia 3 o 4 valores; añade cosas con `mas`.
3. Coloca a las personas (`vc-personajes`) en metros con `x` y `z`.
4. Enseña los fotogramas al dueño antes de animar.

## Reglas
- **Nunca dibujes un fondo con rectángulos sueltos** ni escales personas a mano.
- No repitas el mismo lugar y la misma hora de un video a otro.
- Lugar reutilizable: agrégalo a `lugares.js`. Si falta un objeto, amplía el molde para todos y actualiza `GUIA.md`.
- Tras tocar el molde: `npm run probar:escenarios` debe dar 0 fallos.

## Dónde se puede usar hoy
- **En un video:** como fondo de un plano con personajes (`utileria/planos.js`; ver «Usarlos en un video» en `libreria/personajes2d/GUIA.md`).
- **No** se declaran dentro de `escenas.json`: los beats que dibuja Laboratorio 2D conservan sus propios fondos.
- La base oficial es `libreria/escenarios2d/`; cambiarla exige `npm run regresion:visual`. `proyectos/_pruebas/escenarios_base/` se conserva como origen: no la edites ni la borres.
