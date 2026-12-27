// En la PC del dueño solo se usa la gráfica dedicada (NVIDIA). La integrada queda bloqueada siempre, por tres vías:
//   1. entornoDedicada(): los controladores OpenGL, EGL y Vulkan que se cargan son los de NVIDIA (los de Mesa/Intel ni se abren).
//   2. bloquearIntegrada() y el portero de candado_navegador.mjs: la orden corre en un espacio donde los dispositivos
//      de la integrada (/dev/dri/*) están tapados. Si no se puede bloquear, no se ejecuta.
//   3. exigirDedicada(): se le pregunta a Chrome con qué gráfica dibuja; si no es la dedicada, se detiene.
// En Colab no cambia nada. Solo usa módulos de Node: lo carga el guardián en cada acción.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const NVIDIA = '0x10de';
const esLocal = () => process.env.VIDEOCODE_EN_COLAB !== '1' && !process.env.COLAB_RELEASE_TAG;
const enLinuxLocal = () => process.platform === 'linux' && esLocal();

/** Variables que dejan a la NVIDIA como única gráfica posible. El portero del candado usa estas mismas. */
export const ENTORNO_DEDICADA = {
  __EGL_VENDOR_LIBRARY_FILENAMES: '/usr/share/glvnd/egl_vendor.d/10_nvidia.json',
  EGL_PLATFORM: 'device', // con «wayland», que es lo que trae el escritorio, NVIDIA no arranca sin ventana
  __GLX_VENDOR_LIBRARY_NAME: 'nvidia',
  __NV_PRIME_RENDER_OFFLOAD: '1',
  VK_DRIVER_FILES: '/usr/share/vulkan/icd.d/nvidia_icd.json',
  VK_ICD_FILENAMES: '/usr/share/vulkan/icd.d/nvidia_icd.json',
  LIBVA_DRIVER_NAME: 'nvidia',
  CUDA_DEVICE_ORDER: 'PCI_BUS_ID',
};

/** El entorno recibido, con la dedicada impuesta encima. */
export const entornoDedicada = (base = process.env) => (enLinuxLocal() ? { ...base, ...ENTORNO_DEDICADA } : { ...base });

/** Dispositivos de toda gráfica que no sea NVIDIA. Se miran cada vez: su número cambia al reiniciar. */
export function dispositivosIntegrada({ sys = '/sys/class/drm', dev = '/dev/dri' } = {}) {
  let nombres = [];
  try { nombres = fs.readdirSync(sys).filter((n) => /^(?:card|renderD)\d+$/.test(n)); } catch { return []; }
  return nombres.filter((n) => {
    try { return fs.readFileSync(path.join(sys, n, 'device', 'vendor'), 'utf8').trim() !== NVIDIA; } catch { return true; }
  }).map((n) => path.join(dev, n)).filter((d) => fs.existsSync(d));
}

/** La orden, envuelta para que ni ella ni sus hijos puedan abrir la integrada. */
export function bloquearIntegrada(orden, { dispositivos = enLinuxLocal() ? dispositivosIntegrada() : [], ejecutar = spawnSync } = {}) {
  if (!dispositivos.length) return orden;
  const jaula = ['bwrap', '--dev-bind', '/', '/', ...dispositivos.flatMap((d) => ['--bind', '/dev/null', d])];
  const prueba = ejecutar(jaula[0], [...jaula.slice(1), '--', 'true'], { encoding: 'utf8' });
  if (prueba.error || prueba.status !== 0) {
    throw new Error(`[gpu] No se pudo bloquear la gráfica integrada, así que no se ejecuta nada (${prueba.error?.message || prueba.stderr?.trim()}). Hace falta «bubblewrap».`);
  }
  return [...jaula, '--', ...orden];
}

/** Error si `motor` (el nombre que da WebGL) no es la dedicada. En Colab solo se rechaza dibujar con la CPU. */
export function exigirDedicada(motor, { local = esLocal() } = {}) {
  const texto = String(motor || 'sin WebGL');
  if (/swiftshader|llvmpipe|sin WebGL/i.test(texto) || (local && !/nvidia|geforce|quadro|\brtx\b/i.test(texto))) {
    throw new Error(`[gpu] Chrome no está usando la gráfica dedicada (${texto}); no se dibuja con la integrada ni con la CPU.`);
  }
}
