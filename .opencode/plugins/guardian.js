// Conecta OpenCode con el guardián de VIDEOCODE (scripts/guardian_universal.mjs). Lanzar un error frena la acción y el agente lee el motivo.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const VIGILADAS = /^(bash|shell|write|edit|multiedit|patch|apply_patch)$|^(mcp_)?(filesystem|desktop-commander)_/;

const consultar = (evento) => new Promise((listo) => {
  const falla = { decision: 'deny', reason: '[guardián] El control de VIDEOCODE no respondió, así que la acción no se ejecuta. Avisa al dueño.' };
  const p = spawn('sh', [path.join(RAIZ, 'scripts', 'guardian.sh'), 'opencode'], { cwd: RAIZ, stdio: ['pipe', 'pipe', 'ignore'], timeout: 20000 });
  let texto = '';
  p.stdout.on('data', (d) => { texto += d; });
  p.on('error', () => listo(falla));
  p.on('close', () => { try { listo(JSON.parse(texto)); } catch { listo(falla); } });
  p.stdin.on('error', () => {});
  p.stdin.end(JSON.stringify(evento));
});

export default {
  id: 'videocode.guardian',
  // OpenCode 2
  async setup(ctx) {
    // Sin saber si es un subagente, `padre` queda indefinido y no se aplica el reparto (lo comprueba npm run cerrar).
    const padre = async (sessionID) => { try { const s = await ctx.session.get({ sessionID }); return (s?.data ?? s)?.parentID ?? null; } catch { return undefined; } };
    const evento = async (e, antes) => ({ antes, herramienta: e.tool, entrada: e.input, cwd: RAIZ, sesion: e.sessionID, padre: await padre(e.sessionID) });
    await ctx.tool.hook('execute.before', async (e) => {
      if (!VIGILADAS.test(e.tool)) return;
      const r = await consultar(await evento(e, true));
      if (r.decision === 'deny') throw new Error(r.reason);
    });
    await ctx.tool.hook('execute.after', async (e) => { if (VIGILADAS.test(e.tool)) await consultar(await evento(e, false)); });
  },
  // OpenCode 1
  async server({ client }) {
    const padre = async (id) => { try { return (await client.session.get({ path: { id } })).data?.parentID ?? null; } catch { return undefined; } };
    const evento = async (e, entrada, antes) => ({ antes, herramienta: e.tool, entrada, cwd: RAIZ, sesion: e.sessionID, padre: await padre(e.sessionID) });
    return {
      'tool.execute.before': async (e, salida) => {
        if (!VIGILADAS.test(e.tool)) return;
        const r = await consultar(await evento(e, salida.args, true));
        if (r.decision === 'deny') throw new Error(r.reason);
      },
      'tool.execute.after': async (e) => { if (VIGILADAS.test(e.tool)) await consultar(await evento(e, e.args, false)); },
    };
  },
};
