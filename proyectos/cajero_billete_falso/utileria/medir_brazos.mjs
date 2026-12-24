// Mide los brazos de cada toma en tres instantes (entrada, mitad y salida). Ayuda para revisar; manda lo que se ve.
// Uso, desde la raíz del repositorio: node proyectos/cajero_billete_falso/utileria/medir_brazos.mjs [2,3,4]
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const aqui = path.dirname(fileURLToPath(import.meta.url)), raiz = path.resolve(aqui, '../../..'), pide = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
const vite = await createServer({ root: raiz, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true }, resolve: { alias: { '@libreria': path.join(raiz, 'libreria'), '@motor': path.join(raiz, 'motor') } } });
try {
  const carga = (f) => vite.ssrLoadModule(path.join(aqui, f));
  const elenco = await carga('elenco.js'), { medirBrazos, fallosBrazo } = await carga('poses.js'), { ANCLAS } = await carga('anclasPalabras.js'), { PLANOS } = await carga('planos.js');
  const { programarPlanos } = await vite.ssrLoadModule(path.join(raiz, 'libreria/personajes2d/escenas.js'));
  const tiempos = JSON.parse(fs.readFileSync(path.join(raiz, 'salida/cajero_billete_falso/audio_tiempos.json'), 'utf8')).beats, limpia = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9ñ]/g, '');
  let visto = [];
  for (const [nombre, p] of Object.entries(elenco)) {
    const { dibuja, antebrazo } = p;
    p.dibuja = (pose, ...r) => { visto.push({ nombre, brazos: medirBrazos(p, pose) }); return dibuja(pose, ...r); };
    p.antebrazo = (...a) => { if (!a[0].deCuerpo) visto.push({ nombre, suelto: true }); return antebrazo(...a); };
  }
  for (const [i, b] of tiempos.entries()) {
    const dur = (tiempos[i + 1]?.inicioSeg ?? b.inicioSeg + b.duracionSeg) - b.inicioSeg;
    for (const plano of programarPlanos(b.id, PLANOS[b.id], ANCLAS[b.id], dur)) {
      if (pide && !pide.includes(plano.n)) continue;
      const largo = plano.fin - plano.ini, filas = new Map();
      const segundo = (clave) => { if (clave === 'inicio') return -plano.ini; const [w, vez = '1'] = clave.split('#'); return ANCLAS[b.id].palabras.filter((q) => limpia(q.txt) === limpia(w))[vez - 1].t0 - plano.ini; };
      ['entrada', 'mitad', 'salida'].forEach((momento, k) => {
        const t = [0.03, largo / 2, largo - 0.05][k]; visto = [];
        plano.svg(t, { dur: largo, p: t / largo, tBeat: plano.ini + t, s: segundo });
        const vistos = new Set();
        for (const v of visto) {
          if (v.suelto) { filas.set(`${v.nombre} mano suelta`, null); continue; }
          if (vistos.has(v.nombre)) continue; vistos.add(v.nombre);
          for (const m of v.brazos) { const c = `${v.nombre} brazo ${m.lado < 0 ? 'izq' : 'der'}`; filas.set(c, [...(filas.get(c) || []), { momento, m }]); }
        }
      });
      console.log(`\nToma ${plano.n} · ${plano.titulo}`);
      for (const [c, datos] of filas) {
        if (!datos) { console.log(`  ${c}`); continue; }
        const malos = [...new Set(datos.flatMap(({ momento, m }) => fallosBrazo(m).map((f) => `${f} (${momento})`)))];
        console.log(`  ${malos.length ? 'REVISAR' : 'bien   '} ${c}: ${datos.map(({ m }) => `codo ${m.codo.toFixed(0)}° antebrazo ${(m.antebrazo * 100).toFixed(0)}% muñeca ${m.muneca.toFixed(0)}°`).join(' | ')}${datos.some(({ m }) => m.trabaja) ? '' : ' · en reposo'}${malos.length ? `  ← ${malos.join(', ')}` : ''}`);
      }
    }
  }
} finally { await vite.close(); }
