# Se ejecuta en Colab: instala Chromium, captura en paralelo y codifica con NVENC (x264 si no hay).
import glob, os, shutil, subprocess, sys, time
R = "/content/cajero_render"; t0 = time.time()
shutil.rmtree(R, ignore_errors=True); os.makedirs(R)
subprocess.check_call(["tar", "xzf", "/content/cajero.tar.gz", "-C", R]); os.chdir(R)
subprocess.check_call([sys.executable, "-m", "pip", "install", "-q", "playwright"])
subprocess.check_call([sys.executable, "-m", "playwright", "install", "--with-deps", "chromium"], stdout=subprocess.DEVNULL)
print(subprocess.run(["nvidia-smi", "-L"], capture_output=True, text=True).stdout, "nucleos", os.cpu_count(), flush=True)
N = max(2, os.cpu_count() or 2); t1 = time.time()
ps = [subprocess.Popen([sys.executable, "capturar.py", "pagina.html", "f", "0", "99999", str(N), str(i)], stdout=None if i else subprocess.PIPE, text=True) for i in range(N)]
for l in ps[0].stdout: print(l, end="", flush=True)
assert all(p.wait() == 0 for p in ps), "fallo una captura"
n = len(glob.glob("f/*.jpg")); print("capturados", n, "en", round(time.time() - t1), "s", flush=True)
assert n == 3429, n
base = ["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", "f/%05d.jpg", "-i", "mezcla.wav", "-map", "0:v", "-map", "1:a", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]
fin = ["-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", "-t", "114.3", "/content/cajero_actuado.mp4"]
nv = subprocess.run(base + ["-c:v", "h264_nvenc", "-preset", "p7", "-tune", "hq", "-rc", "vbr", "-cq", "17", "-b:v", "0", "-maxrate", "30M", "-bufsize", "60M", "-g", "60", "-profile:v", "high"] + fin, capture_output=True, text=True)
if nv.returncode:
    print("sin NVENC:", nv.stderr[-300:], flush=True)
    subprocess.check_call(base + ["-c:v", "libx264", "-preset", "slow", "-crf", "16", "-g", "60", "-profile:v", "high"] + fin)
else: print("codificado con NVENC", flush=True)
print("RENDER_LISTO", os.path.getsize("/content/cajero_actuado.mp4"), "bytes en", round(time.time() - t0), "s", flush=True)
