// Encuadre por píxeles, sin inclinar la cámara: se dice dónde caen el piso y lo más alto, y salen la distancia y el corrimiento.
/** zs: plano del protagonista · alto: altura (u) que cae en `techo` · suelo: píxel del piso en zs · y: altura de la cámara. */
export function encuadra(camara, { x = 0, zs = 0, alto, techo = 190, suelo = 830, y = 1.95, fov = 36, mira = x }) { const ppu = (suelo - techo) / alto; const d = 640 / (Math.tan((fov * Math.PI) / 360) * ppu); return camara([x, y, zs + d], [mira, y, zs], fov, { sube: Math.round(640 + y * ppu - suelo) }); }
