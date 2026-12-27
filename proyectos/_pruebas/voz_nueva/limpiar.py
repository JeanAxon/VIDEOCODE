"""Compara limpiadores de ruido sobre las notas de voz y las transcribe (se ejecuta en Colab)."""
import glob, json, os, subprocess, sys, traceback
AQUI = os.path.dirname(os.path.abspath(__file__))
ENT, SAL = f"{AQUI}/entrada", f"{AQUI}/limpias"
os.makedirs(SAL, exist_ok=True)
VENV = "/content/vozvenv"
def correr(*a): print("+", *a[:6], flush=True); subprocess.check_call(a)
if len(sys.argv) < 2:
    if not os.path.exists(VENV + "/listo"):
        correr(sys.executable, "-m", "pip", "-q", "install", "virtualenv")
        correr(sys.executable, "-m", "virtualenv", "-q", "--system-site-packages", VENV)
        for p in (["faster-whisper"], ["demucs"], ["speechmos", "onnxruntime", "librosa"], ["speechbrain"], ["clearvoice"]):
            r = subprocess.run([VENV + "/bin/pip", "-q", "install", *p], capture_output=True, text=True)
            print("pip", p, r.returncode, r.stderr[-400:], flush=True)
        open(VENV + "/listo", "w").close()
    subprocess.run([VENV + "/bin/pip", "-q", "install", "nvidia-cublas-cu12", "nvidia-cudnn-cu12==9.*"])
    for paso in ("demucs", "clearvoice", "medir"):
        r = subprocess.run([VENV + "/bin/python", __file__, paso], cwd="/content", capture_output=True, text=True)
        print(f"== {paso} {r.returncode}\n", r.stdout[-7000:], r.stderr[-1500:] if r.returncode else "", flush=True)
    sys.exit(0)
import numpy as np, soundfile as sf
notas = sorted(glob.glob(ENT + "/n*.wav"))
PREFIJO = {"demucs": "demucs", "clearvoice": "moss"}.get(sys.argv[1])
pendientes = [f for f in notas if not os.path.exists(f"{SAL}/{PREFIJO}_{os.path.basename(f)}")]
if sys.argv[1] == "demucs":
    import torch, librosa
    from demucs.pretrained import get_model
    from demucs.apply import apply_model
    m = get_model("htdemucs_ft").cuda().eval()
    for f in pendientes:
        x, sr = sf.read(f, dtype="float32")
        y = librosa.resample(x, orig_sr=sr, target_sr=m.samplerate)
        g = 0.1 / (y.std() + 1e-9)
        t = torch.tensor(np.stack([y, y]) * g)[None].cuda()
        with torch.no_grad(): v = apply_model(m, t, shifts=4, overlap=.5)[0, m.sources.index("vocals")].mean(0).cpu().numpy() / g
        sf.write(f"{SAL}/demucs_{os.path.basename(f)}", librosa.resample(v, orig_sr=m.samplerate, target_sr=48000), 48000, subtype="PCM_24")
elif sys.argv[1] == "clearvoice":
    from clearvoice import ClearVoice
    cv = ClearVoice(task="speech_enhancement", model_names=["MossFormer2_SE_48K"])
    for f in pendientes:
        o = cv(input_path=f, online_write=False)
        o = next(iter(o.values())) if isinstance(o, dict) else o
        sf.write(f"{SAL}/moss_{os.path.basename(f)}", np.asarray(o).reshape(-1), 48000, subtype="PCM_24")
else:
    import librosa, torch
    from faster_whisper import WhisperModel
    from speechmos import dnsmos
    from speechbrain.inference.speaker import EncoderClassifier
    try:
        import ctypes, site
        libs = [l for d in site.getsitepackages() for l in glob.glob(d + "/nvidia/cublas/lib/libcublas*.so.12") + glob.glob(d + "/nvidia/cudnn/lib/libcudnn*.so.9")]
        for l in sorted(libs, key=lambda r: "Lt" not in r): ctypes.CDLL(l, mode=ctypes.RTLD_GLOBAL)
        w = WhisperModel("large-v3", device="cuda", compute_type="float16")
        list(w.transcribe(np.random.randn(16000).astype(np.float32) * .01, language="es")[0])
    except Exception as e:
        print("whisper en CPU:", e, flush=True); w = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8", cpu_threads=8)
    ec = EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb", savedir="/content/ecapa")
    def huella(x): 
        e = ec.encode_batch(torch.tensor(x)[None]).squeeze().cpu().numpy(); return e / np.linalg.norm(e)
    ref, res = {}, {}
    for f in notas + sorted(glob.glob(SAL + "/*.wav")) + ["libreria/audio/voces/narrador_principal.wav"]:
        if not os.path.isabs(f): f = os.path.join(AQUI, "../../..", f)
        x, _ = librosa.load(f, sr=16000); n = os.path.basename(f)[:-4]; base = n.split("_")[-1]
        e = huella(x); ref.setdefault(base, e)
        d = dnsmos.run(np.clip(x / (abs(x).max() + 1e-9) * .7, -1, 1), 16000)
        s, _ = w.transcribe(x.astype(np.float32), language="es", word_timestamps=True, beam_size=5)
        pal = [(round(p.start, 2), round(p.end, 2), p.word.strip(), round(p.probability, 2)) for q in s for p in q.words]
        res[n] = {"mos": {k: round(float(v), 2) for k, v in d.items() if "mos" in k}, "huella_vs_original": round(float(e @ ref[base]), 3), "texto": " ".join(p[2] for p in pal), "palabras": pal}
        print(n, res[n]["mos"], res[n]["huella_vs_original"], res[n]["texto"], flush=True)
    json.dump(res, open(AQUI + "/medidas.json", "w"), ensure_ascii=False)
