"""Mide y transcribe los WAV de una carpeta contra la voz original (se ejecuta en Colab)."""
import glob, json, os, subprocess, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); PY = "/content/vozvenv/bin/python"
if "--dentro" not in sys.argv:
    import glob as g
    libs = ":".join(g.glob("/content/vozvenv/lib/python3*/site-packages/nvidia/cu*/lib") or g.glob("/usr/local/lib/python3*/dist-packages/nvidia/cu*/lib"))
    sys.exit(subprocess.call([PY, os.path.abspath(__file__), *sys.argv[1:], "--dentro"], cwd="/content", env={**os.environ, "LD_LIBRARY_PATH": libs + ":" + os.environ.get("LD_LIBRARY_PATH", "")}))
import numpy as np, librosa, torch
from faster_whisper import WhisperModel
from speechmos import dnsmos
from speechbrain.inference.speaker import EncoderClassifier
try:
    w = WhisperModel("large-v3", device="cuda", compute_type="float16"); list(w.transcribe(np.zeros(16000, "float32") + 1e-4, language="es")[0])
except Exception as e:
    print("whisper en CPU:", e, flush=True); w = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8", cpu_threads=8)
ec = EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb", savedir="/content/ecapa")
def huella(x):
    e = ec.encode_batch(torch.tensor(x)[None]).squeeze().cpu().numpy(); return e / np.linalg.norm(e)
orig = np.mean([huella(librosa.load(f"{AQUI}/entrada/n{i}.wav", sr=16000)[0]) for i in (6, 7, 8, 9)], 0); orig /= np.linalg.norm(orig)
for f in sorted(glob.glob(f"{AQUI}/{sys.argv[1]}/*.wav")):
    x, _ = librosa.load(f, sr=16000); d = dnsmos.run(np.clip(x, -1, 1), 16000)
    f0, v, _ = librosa.pyin(x, fmin=70, fmax=300, sr=16000); f0 = f0[v]
    s, _ = w.transcribe(x, language="es", beam_size=5); t = " ".join(q.text.strip() for q in s)
    print(json.dumps({"id": os.path.basename(f)[:-4], "seg": round(len(x) / 16000, 1), "ppm": round(len(t.split()) / len(x) * 16000 * 60), "parecido": round(float(huella(x) @ orig), 3), "calidad": round(float(d["ovrl_mos"]), 2), "ruido": round(float(d["bak_mos"]), 2), "semitonos": round(12 * float(np.log2(np.percentile(f0, 95) / np.percentile(f0, 5))), 1), "f0": round(float(np.median(f0))), "texto": t}, ensure_ascii=False), flush=True)
