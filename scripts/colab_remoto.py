"""Ayudante que corre DENTRO de la máquina de Colab. Lo sube y lo llama scripts/en_colab.mjs.

Cada acción lee un JSON y responde con otro, en base64 y entre @@VC@@ y @@FIN@@. Los trabajos quedan sueltos en
segundo plano: si se corta la red, siguen vivos y se retoma su lectura donde iba.
"""
import base64
import hashlib
import json
import os
import shutil
import signal
import subprocess
import sys
import tarfile
import time

RAIZ = "/content/videocode_render"
TRABAJOS = "/content/vc_trabajos"
NVIDIA = "/usr/lib64-nvidia"


def responder(datos):
    print("@@VC@@" + base64.b64encode(json.dumps(datos).encode()).decode() + "@@FIN@@", flush=True)


def recorrer(rutas):
    """Archivos bajo cada ruta relativa a la raíz."""
    for rel in rutas:
        base = os.path.join(RAIZ, rel)
        if os.path.isfile(base):
            yield rel
        for carpeta, dirs, archivos in os.walk(base):
            dirs[:] = [d for d in dirs if d not in ("node_modules", "cache_render")]
            for a in archivos:
                yield os.path.relpath(os.path.join(carpeta, a), RAIZ)


def sello(rel):
    s = os.stat(os.path.join(RAIZ, rel))
    return [s.st_mtime_ns, s.st_size]


def inventario(e):
    salida = {}
    for rel in recorrer(e["rutas"]):
        h = hashlib.sha256()
        with open(os.path.join(RAIZ, rel), "rb") as f:
            for trozo in iter(lambda: f.read(1 << 20), b""):
                h.update(trozo)
        salida[rel] = h.hexdigest()[:24]
    responder({"archivos": salida})


def aplicar(e):
    """Borra lo que ya no existe en la PC y abre los paquetes subidos."""
    os.makedirs(RAIZ, exist_ok=True)
    for rel in e["borrar"]:
        ruta = os.path.join(RAIZ, rel)
        if os.path.isfile(ruta):
            os.remove(ruta)
    if e["partes"]:
        junto = e["partes"][0] + ".junto"
        with open(junto, "wb") as destino:
            for parte in e["partes"]:
                with open(parte, "rb") as f:
                    shutil.copyfileobj(f, destino)
        with tarfile.open(junto, "r:gz") as t:
            t.extractall(RAIZ)
        # También los trozos que dejó a medias una subida interrumpida.
        for nombre in os.listdir("/content"):
            ruta = os.path.join("/content", nombre)
            sobra = nombre.startswith("vc_") and nombre.count("_") >= 2 and time.time() - os.path.getmtime(ruta) > 1800
            if sobra or ruta in e["partes"] or ruta == junto:
                os.remove(ruta)
    responder({"ok": True})


def preparar(_):
    """Controladores de la tarjeta gráfica, Node, ffmpeg, dependencias y Chromium. Solo hace lo que falte."""
    vendedores = {
        "/usr/share/glvnd/egl_vendor.d/10_nvidia.json": ("libEGL_nvidia.so.0", {}),
        "/usr/share/vulkan/icd.d/nvidia_icd.json": ("libGLX_nvidia.so.0", {"api_version": "1.3.0"}),
    }
    for destino, (lib, extra) in vendedores.items():
        if os.path.isfile(f"{NVIDIA}/{lib}"):
            os.makedirs(os.path.dirname(destino), exist_ok=True)
            with open(destino, "w") as f:
                json.dump({"file_format_version": "1.0.0", "ICD": {"library_path": f"{NVIDIA}/{lib}", **extra}}, f)
    with open(os.path.join(RAIZ, "package-lock.json"), "rb") as f:
        version = hashlib.sha256(f.read()).hexdigest()
    marca = os.path.join(RAIZ, ".preparado")
    if os.path.isfile(marca) and open(marca).read() == version:
        return responder({"nuevo": False})

    def correr(orden, **k):
        r = subprocess.run(orden, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, **k)
        if r.returncode:
            raise RuntimeError(f"{orden}: {r.stdout[-1500:]}")

    node = shutil.which("node")
    if not node or int(subprocess.check_output(["node", "-v"], text=True).strip().lstrip("v").split(".")[0]) < 20:
        correr("curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt-get install -y -qq nodejs", shell=True)
    if not shutil.which("ffmpeg"):
        correr("apt-get update -qq && apt-get install -y -qq ffmpeg", shell=True)
    correr(["npm", "ci", "--no-audit", "--no-fund"], cwd=RAIZ)
    correr(["npx", "playwright-core", "install", "chromium", "--with-deps"], cwd=RAIZ)
    with open(marca, "w") as f:
        f.write(version)
    responder({"nuevo": True})


def lanzar(e):
    """Arranca el trabajo suelto. Repetir la llamada con el mismo id no lo arranca dos veces."""
    dir_t = os.path.join(TRABAJOS, e["id"])
    if not os.path.isdir(dir_t):
        os.makedirs(dir_t)
        antes = {rel: sello(rel) for rel in recorrer(e["devolver"])}
        with open(os.path.join(dir_t, "antes.json"), "w") as f:
            json.dump({"devolver": e["devolver"], "sellos": antes}, f)
        with open(os.path.join(dir_t, "orden.json"), "w") as f:
            json.dump(e["comando"], f)
        entorno = {
            **os.environ,
            "VIDEOCODE_EN_COLAB": "1",
            "LD_LIBRARY_PATH": f"{NVIDIA}:" + os.environ.get("LD_LIBRARY_PATH", ""),
            # Guarda los materiales 3D ya compilados: sin esto, cada Chrome que se abre los compila otra vez.
            "__GL_SHADER_DISK_CACHE": "1",
            "__GL_SHADER_DISK_CACHE_PATH": "/content/vc_materiales",
            "__GL_SHADER_DISK_CACHE_SKIP_CLEANUP": "1",
        }
        os.makedirs("/content/vc_materiales", exist_ok=True)
        with open(os.path.join(dir_t, "salida.log"), "wb") as log:
            p = subprocess.Popen(
                [sys.executable, os.path.abspath(__file__), "envolver", dir_t],
                cwd=RAIZ, env=entorno, stdin=subprocess.DEVNULL, stdout=log, stderr=log, start_new_session=True,
            )
        with open(os.path.join(dir_t, "pid"), "w") as f:
            f.write(str(p.pid))
    responder({"ok": True})


def envolver(dir_t):
    with open(os.path.join(dir_t, "orden.json")) as f:
        orden = json.load(f)
    try:
        codigo = subprocess.call(orden, cwd=RAIZ, stdin=subprocess.DEVNULL)
    except OSError as err:
        print(err, flush=True)
        codigo = 127
    with open(os.path.join(dir_t, "codigo.tmp"), "w") as f:
        f.write(str(codigo))
    os.rename(os.path.join(dir_t, "codigo.tmp"), os.path.join(dir_t, "codigo"))


def seguir(e):
    """Espera hasta 25 s a que haya algo nuevo y devuelve el texto desde `desde` (en bytes)."""
    dir_t = os.path.join(TRABAJOS, e["id"])
    if not os.path.isdir(dir_t):
        return responder({"perdido": True})
    fin = time.time() + 25
    while True:
        rc = os.path.join(dir_t, "codigo")
        codigo = int(open(rc).read()) if os.path.isfile(rc) else None
        if codigo is None and not vivo(dir_t):
            time.sleep(1)
            codigo = int(open(rc).read()) if os.path.isfile(rc) else 137
        with open(os.path.join(dir_t, "salida.log"), "rb") as f:
            f.seek(e["desde"])
            nuevo = f.read(200_000)
        # Un renglón a medias espera a la próxima vez, para no partir letras con acento.
        corte = len(nuevo) if codigo is not None and len(nuevo) < 200_000 else nuevo.rfind(b"\n") + 1
        quedan = len(nuevo) == 200_000
        if codigo is not None or corte or time.time() > fin:
            return responder({
                "texto": nuevo[:corte].decode("utf-8", "replace"),
                "desde": e["desde"] + corte,
                "codigo": None if quedan else codigo,
            })
        time.sleep(1)


def vivo(dir_t):
    try:
        with open(f"/proc/{open(os.path.join(dir_t, 'pid')).read()}/stat") as f:
            return f.read().rsplit(")", 1)[1].split()[0] != "Z"
    except OSError:
        return False


def recoger(e):
    """Empaqueta lo que el trabajo creó o cambió y dice qué borró."""
    dir_t = os.path.join(TRABAJOS, e["id"])
    with open(os.path.join(dir_t, "antes.json")) as f:
        antes = json.load(f)
    ahora = {rel: sello(rel) for rel in recorrer(antes["devolver"])}
    cambiados = sorted(r for r, s in ahora.items() if antes["sellos"].get(r) != s)
    paquete = os.path.join(dir_t, "vuelta.tar")
    with tarfile.open(paquete, "w") as t:
        for rel in cambiados:
            t.add(os.path.join(RAIZ, rel), arcname=rel, recursive=False)
    responder({
        "paquete": paquete,
        "bytes": os.path.getsize(paquete),
        "cambiados": cambiados,
        "borrados": sorted(set(antes["sellos"]) - set(ahora)),
    })


def instalar(e):
    """Paquetes de Python que pide una orden concreta (p. ej. Whisper para las anclas)."""
    r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", *e["paquetes"]], capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(r.stderr[-1500:])
    responder({"ok": True})


def matar(e):
    try:
        os.killpg(int(open(os.path.join(TRABAJOS, e["id"], "pid")).read()), signal.SIGKILL)
    except (OSError, ValueError):
        pass
    responder({"ok": True})


if __name__ == "__main__":
    if sys.argv[1] == "envolver":
        envolver(sys.argv[2])
    else:
        with open(sys.argv[2], encoding="utf-8") as archivo:
            entrada = json.load(archivo)
        {f.__name__: f for f in (inventario, aplicar, preparar, instalar, lanzar, seguir, recoger, matar)}[sys.argv[1]](entrada)
