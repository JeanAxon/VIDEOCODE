"""Ayudante que corre DENTRO de la máquina de Colab. Lo sube y lo llama scripts/en_colab.mjs.

Cada acción lee un JSON y responde con otro, en base64 y entre @@VC@@ y @@FIN@@. Los trabajos quedan sueltos en
segundo plano: si se corta la red, siguen vivos y se retoma su lectura donde iba.
"""
import base64
import hashlib
import io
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
CACHE_INVENTARIO = "/content/vc_inventario_cache.json"
PIP_INSTALADOS = "/content/vc_pip_instalados.json"
DRIVE_MONTADO = "/content/drive/MyDrive"
CACHE_LOCAL_DEFECTO = "/content/vc_cache"
CACHE_MATERIALES = "/content/vc_materiales"


EN_LOTE = None


def responder(datos):
    if EN_LOTE is not None:
        EN_LOTE.append(datos)
        return
    print("@@VC@@" + base64.b64encode(json.dumps(datos).encode()).decode() + "@@FIN@@", flush=True)


def recorrer(rutas):
    """Archivos bajo cada ruta relativa a la raíz."""
    for rel in rutas:
        base = os.path.join(RAIZ, rel)
        if os.path.isfile(base):
            yield rel
        for carpeta, dirs, archivos in os.walk(base):
            dirs[:] = [d for d in dirs if d != "node_modules"]
            for a in archivos:
                yield os.path.relpath(os.path.join(carpeta, a), RAIZ)


def sello(rel):
    s = os.stat(os.path.join(RAIZ, rel))
    return [s.st_mtime_ns, s.st_size]


def inventario(e):
    try:
        with open(CACHE_INVENTARIO, encoding="utf-8") as f:
            datos_cache = json.load(f)
            cache = datos_cache if isinstance(datos_cache, dict) else {}
    except (OSError, ValueError):
        cache = {}
    salida = {}
    modificado = False
    for rel in recorrer(e["rutas"]):
        ruta = os.path.join(RAIZ, rel)
        try:
            st = os.stat(ruta)
        except OSError:
            continue
        entrada_previa = cache.get(rel)
        if (
            isinstance(entrada_previa, list)
            and len(entrada_previa) == 3
            and entrada_previa[0] == st.st_mtime_ns
            and entrada_previa[1] == st.st_size
            and isinstance(entrada_previa[2], str)
        ):
            sha24 = entrada_previa[2]
        else:
            h = hashlib.sha256()
            with open(ruta, "rb") as f:
                for trozo in iter(lambda: f.read(1 << 20), b""):
                    h.update(trozo)
            sha24 = h.hexdigest()[:24]
            cache[rel] = [st.st_mtime_ns, st.st_size, sha24]
            modificado = True
        salida[rel] = sha24
    if modificado:
        tmp = CACHE_INVENTARIO + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(cache, f)
        os.replace(tmp, CACHE_INVENTARIO)
    responder({"archivos": salida})


def aplicar(e):
    """Borra lo que ya no existe en la PC y abre los paquetes subidos."""
    os.makedirs(RAIZ, exist_ok=True)
    for rel in e["borrar"]:
        ruta = os.path.join(RAIZ, rel)
        if os.path.isfile(ruta):
            os.remove(ruta)
    if e.get("contenido"):  # pocos cambios: llegan dentro de la misma llamada, sin subir archivos
        with tarfile.open(fileobj=io.BytesIO(base64.b64decode(e["contenido"])), mode="r:gz") as t:
            t.extractall(RAIZ)
    if e.get("partes"):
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


def es_cache_externo(ruta_cache):
    """Indica si el caché vive fuera del caché efímero local (Drive montado o cache_dir externo)."""
    if not ruta_cache:
        return False
    return os.path.abspath(ruta_cache) != os.path.abspath(CACHE_LOCAL_DEFECTO)


def resolver_cache_persistente(e=None):
    """Resuelve el directorio de caché persistente (cache_dir, env, Drive montado o /content/vc_cache)."""
    datos = e if isinstance(e, dict) else {}
    ruta_explicita = str(datos.get("cache_dir") or "").strip()
    ruta_env = str(os.environ.get("VIDEOCODE_COLAB_CACHE_DIR") or "").strip()
    if ruta_explicita:
        base = ruta_explicita
    elif ruta_env:
        base = ruta_env
    elif os.path.isdir(DRIVE_MONTADO) and os.access(DRIVE_MONTADO, os.W_OK):
        base = os.path.join(DRIVE_MONTADO, ".videocode_cache")
    else:
        base = CACHE_LOCAL_DEFECTO
    os.makedirs(os.path.join(base, "hf"), exist_ok=True)
    if es_cache_externo(base):
        os.makedirs(os.path.join(base, "entorno"), exist_ok=True)
    return base


def _correr_comando(orden, **k):
    r = subprocess.run(orden, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, **k)
    if r.returncode:
        raise RuntimeError(f"{orden}: {r.stdout[-1500:]}")


def _instalar_paquetes_python(pedidos):
    """Instala únicamente los paquetes Python faltantes respecto a PIP_INSTALADOS."""
    lista = [str(p) for p in (pedidos or []) if p]
    if not lista:
        return {"ok": True, "cache": True}
    try:
        with open(PIP_INSTALADOS, encoding="utf-8") as f:
            datos = json.load(f)
            instalados = datos if isinstance(datos, list) else []
    except (OSError, ValueError):
        instalados = []
    conjunto = set(instalados)
    faltantes = [p for p in lista if p not in conjunto]
    if not faltantes:
        return {"ok": True, "cache": True}
    r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", *faltantes], capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(r.stderr[-1500:])
    actualizados = sorted(conjunto.union(lista))
    dir_pip = os.path.dirname(PIP_INSTALADOS)
    if dir_pip:
        os.makedirs(dir_pip, exist_ok=True)
    tmp = PIP_INSTALADOS + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(actualizados, f)
    os.replace(tmp, PIP_INSTALADOS)
    return {"ok": True, "cache": False}


def preparar(e=None):
    """Controladores de la tarjeta gráfica, Node, ffmpeg, dependencias, Chromium y paquetes Python opcionales."""
    datos = e if isinstance(e, dict) else {}
    cache_dir = resolver_cache_persistente(datos)
    cache_externo = es_cache_externo(cache_dir)
    pedidos = [str(p) for p in datos.get("paquetes", []) if p]

    vendedores = {
        "/usr/share/glvnd/egl_vendor.d/10_nvidia.json": ("libEGL_nvidia.so.0", {}),
        "/usr/share/vulkan/icd.d/nvidia_icd.json": ("libGLX_nvidia.so.0", {"api_version": "1.3.0"}),
    }
    for destino, (lib, extra) in vendedores.items():
        if os.path.isfile(f"{NVIDIA}/{lib}"):
            os.makedirs(os.path.dirname(destino), exist_ok=True)
            with open(destino, "w") as f:
                json.dump({"file_format_version": "1.0.0", "ICD": {"library_path": f"{NVIDIA}/{lib}", **extra}}, f)

    os.makedirs(RAIZ, exist_ok=True)
    ruta_lock = os.path.join(RAIZ, "package-lock.json")
    nuevo = False

    if not os.path.isfile(ruta_lock):
        node = shutil.which("node")
        if not node or int(subprocess.check_output(["node", "-v"], text=True).strip().lstrip("v").split(".")[0]) < 20:
            _correr_comando("curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt-get install -y -qq nodejs", shell=True)
            nuevo = True
        if not shutil.which("ffmpeg"):
            _correr_comando("apt-get update -qq && apt-get install -y -qq ffmpeg", shell=True)
            nuevo = True
        res_paquetes = _instalar_paquetes_python(pedidos) if pedidos else None
        return responder({"nuevo": nuevo, "paquetes": res_paquetes, "cacheDir": cache_dir})

    with open(ruta_lock, "rb") as f:
        version = hashlib.sha256(f.read()).hexdigest()
    marca = os.path.join(RAIZ, ".preparado")
    ya_preparado = False
    if os.path.isfile(marca):
        with open(marca, encoding="utf-8") as f:
            ya_preparado = f.read().strip() == version

    if not ya_preparado:
        node = shutil.which("node")
        if not node or int(subprocess.check_output(["node", "-v"], text=True).strip().lstrip("v").split(".")[0]) < 20:
            _correr_comando("curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt-get install -y -qq nodejs", shell=True)
        if not shutil.which("ffmpeg"):
            _correr_comando("apt-get update -qq && apt-get install -y -qq ffmpeg", shell=True)

        lockhash12 = version[:12]
        tarball_entorno = os.path.join(cache_dir, "entorno", f"entorno_{lockhash12}.tgz") if cache_externo else None
        dir_node_modules = os.path.join(RAIZ, "node_modules")
        restaurado = False
        if tarball_entorno and os.path.isfile(tarball_entorno) and not os.path.isdir(dir_node_modules):
            try:
                with tarfile.open(tarball_entorno, "r:gz") as t:
                    t.extractall(RAIZ)
                restaurado = os.path.isdir(dir_node_modules)
            except (OSError, tarfile.TarError):
                shutil.rmtree(dir_node_modules, ignore_errors=True)
                restaurado = False

        if not restaurado:
            _correr_comando(["npm", "ci", "--no-audit", "--no-fund"], cwd=RAIZ)
            if tarball_entorno and os.path.isdir(dir_node_modules):
                tmp_tar = f"{tarball_entorno}.{os.getpid()}.tmp"
                try:
                    with tarfile.open(tmp_tar, "w:gz", compresslevel=1) as t:
                        t.add(dir_node_modules, arcname="node_modules")
                    os.replace(tmp_tar, tarball_entorno)
                except (OSError, tarfile.TarError):
                    try:
                        if os.path.exists(tmp_tar):
                            os.remove(tmp_tar)
                    except OSError:
                        pass

        _correr_comando(["npx", "playwright-core", "install", "chromium", "--with-deps"], cwd=RAIZ)
        with open(marca, "w", encoding="utf-8") as f:
            f.write(version)
        nuevo = True

    res_paquetes = _instalar_paquetes_python(pedidos) if pedidos else None
    responder({"nuevo": nuevo, "paquetes": res_paquetes, "cacheDir": cache_dir})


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
        cache_dir = resolver_cache_persistente(e)
        hf_dir = os.path.join(cache_dir, "hf")
        dir_materiales = CACHE_MATERIALES
        try:
            os.makedirs(dir_materiales, exist_ok=True)
        except OSError:
            dir_materiales = os.path.join(cache_dir, "materiales")
            os.makedirs(dir_materiales, exist_ok=True)
        entorno = {
            **os.environ,
            "VIDEOCODE_EN_COLAB": "1",
            "VIDEOCODE_COLAB_RAIZ": RAIZ,
            "HF_HOME": hf_dir,
            "HUGGINGFACE_HUB_CACHE": hf_dir,
            "LD_LIBRARY_PATH": f"{NVIDIA}:" + os.environ.get("LD_LIBRARY_PATH", ""),
            # Guarda los materiales 3D ya compilados: sin esto, cada Chrome que se abre los compila otra vez.
            "__GL_SHADER_DISK_CACHE": "1",
            "__GL_SHADER_DISK_CACHE_PATH": dir_materiales,
            "__GL_SHADER_DISK_CACHE_SKIP_CLEANUP": "1",
        }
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
    cwd_trabajo = os.environ.get("VIDEOCODE_COLAB_RAIZ") or RAIZ
    if not os.path.isdir(cwd_trabajo):
        cwd_trabajo = os.getcwd()
    try:
        codigo = subprocess.call(orden, cwd=cwd_trabajo, stdin=subprocess.DEVNULL)
    except OSError as err:
        print(err, flush=True)
        codigo = 127
    with open(os.path.join(dir_t, "codigo.tmp"), "w") as f:
        f.write(str(codigo))
    os.rename(os.path.join(dir_t, "codigo.tmp"), os.path.join(dir_t, "codigo"))


def seguir(e):
    """Espera hasta 25 s a que haya algo nuevo y devuelve el texto desde `desde` (en bytes). Al terminar, también el paquete."""
    dir_t = os.path.join(TRABAJOS, e["id"])
    if not os.path.isdir(dir_t):
        return responder({"perdido": True})
    fin = time.time() + 25
    primero = None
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
        # Con texto nuevo espera un poco más: si el trabajo está por acabar, se ahorra otra llamada de 2 s.
        if corte and primero is None:
            primero = time.time()
        if codigo is not None or quedan or (primero and time.time() - primero > 3) or time.time() > fin:
            return responder({
                "vuelta": empaquetar(e) if codigo is not None and not quedan else None,
                "texto": nuevo[:corte].decode("utf-8", "replace"),
                "desde": e["desde"] + corte,
                "codigo": None if quedan else codigo,
            })
        time.sleep(0.4)


def vivo(dir_t):
    try:
        with open(f"/proc/{open(os.path.join(dir_t, 'pid')).read()}/stat") as f:
            return f.read().rsplit(")", 1)[1].split()[0] != "Z"
    except OSError:
        return False


def empaquetar(e):
    """Empaqueta lo que el trabajo creó o cambió y dice qué borró."""
    dir_t = os.path.join(TRABAJOS, e["id"])
    with open(os.path.join(dir_t, "antes.json")) as f:
        antes = json.load(f)
    ahora = {rel: sello(rel) for rel in recorrer(antes["devolver"])}
    cambiados = sorted(r for r, s in ahora.items() if antes["sellos"].get(r) != s)
    paquete = os.path.join(dir_t, "vuelta.tgz")
    with tarfile.open(paquete, "w:gz", compresslevel=1) as t:
        for rel in cambiados:
            t.add(os.path.join(RAIZ, rel), arcname=rel, recursive=False)
    return {
        "paquete": paquete,
        "bytes": os.path.getsize(paquete),
        "cambiados": cambiados,
        "borrados": sorted(set(antes["sellos"]) - set(ahora)),
    }


def recoger(e):
    responder(empaquetar(e))


def instalar(e):
    """Paquetes de Python que pide una orden concreta (p. ej. Whisper para las anclas)."""
    pedidos = [str(p) for p in e.get("paquetes", []) if p]
    res = _instalar_paquetes_python(pedidos)
    responder({"ok": res["ok"], "cache": res["cache"]})


def matar(e):
    try:
        os.killpg(int(open(os.path.join(TRABAJOS, e["id"], "pid")).read()), signal.SIGKILL)
    except (OSError, ValueError):
        pass
    responder({"ok": True})


def varias(e):
    """Varias acciones en una sola llamada: cada viaje a Colab cuesta unos 2 s."""
    global EN_LOTE
    EN_LOTE = []
    for accion, datos in e["pasos"]:
        ACCIONES[accion](datos)
    hechas, EN_LOTE = EN_LOTE, None
    responder(hechas)


ACCIONES = {f.__name__: f for f in (inventario, aplicar, preparar, instalar, lanzar, seguir, recoger, matar, varias)}

if __name__ == "__main__":
    if sys.argv[1] == "envolver":
        envolver(sys.argv[2])
    else:
        with open(sys.argv[2], encoding="utf-8") as archivo:
            entrada = json.load(archivo)
        ACCIONES[sys.argv[1]](entrada)
