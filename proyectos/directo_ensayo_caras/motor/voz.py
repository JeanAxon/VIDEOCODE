# Convierte los tiempos y las palabras del repo al formato que usan los personajes y los subtítulos.
import json, re
from pathlib import Path
import numpy as np
import soundfile as sf

aqui = Path(__file__).resolve().parent
video = aqui.parent.name
raiz = aqui.parents[2]
tiempos = json.loads((raiz / 'salida' / video / 'audio_tiempos.json').read_text())
texto = (aqui.parent / 'utileria/anclasPalabras.js').read_text()
m = re.search(r'export const ANCLAS\s*=\s*', texto)
anclas, _ = json.JSONDecoder().raw_decode(texto[m.end():])

fps = 30
dur = tiempos['beats'][-1]['finSeg']
env = np.zeros(int(dur * fps) + 1)
lineas = []
for b in tiempos['beats']:
    a = anclas[b['id']]
    ini = b['inicioSeg']
    palabras = [[p['txt'], ini + p['t0'], ini + p['t1']] for p in a['palabras']]
    lineas.append({'id': b['id'], 't0': palabras[0][1], 't1': palabras[-1][2], 'words': palabras})
    x, sr = sf.read(raiz / b['archivoVoz'])
    if x.ndim > 1:
        x = x.mean(axis=1)
    paso = sr / fps
    for i in range(int(len(x) / paso)):
        j = int((ini + b.get('pausaPreSeg', 0)) * fps) + i
        if j < len(env):
            env[j] = np.sqrt(np.mean(x[int(i * paso):int((i + 1) * paso)] ** 2))
env *= 0.16 / max(np.percentile(env[env > 0.005], 90), 1e-6)
(aqui / 'web/voz.json').write_text(json.dumps({'dur': dur, 'lines': lineas, 'env': env.tolist()}, ensure_ascii=False))
print(f'voz: {dur:.1f} s, {len(lineas)} partes')
