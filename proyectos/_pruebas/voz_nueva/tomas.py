"""Escucha, restaura y clona las 4 tomas actuadas (se ejecuta en Colab)."""
import glob, json, os, subprocess, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); PY = "/content/vozvenv/bin/python"
if "escuchar" in sys.argv:
    import librosa
    from faster_whisper import WhisperModel
    w = WhisperModel("large-v3", device="cuda", compute_type="float16"); R = {}
    for i in range(1, 5):
        x, _ = librosa.load(f"{AQUI}/entrada/t{i}.wav", sr=16000)
        p = [q for s in w.transcribe(x / abs(x).max() * .8, language="es", word_timestamps=True)[0] for q in s.words]
        R[f"T{i}"] = dict(a=max(0, p[0].start - .15), b=min(len(x) / 16000, p[-1].end + .25), texto="".join(q.word for q in p).strip()); print(i, R[f"T{i}"], [(q.word, round(q.start, 2)) for q in p if q.probability < .5], flush=True)
    json.dump(R, open(AQUI + "/entrada/tomas.json", "w"), ensure_ascii=False, indent=1); sys.exit()
if not os.path.exists("/content/vozvenv/listo_tomas"):
    q = subprocess.Popen([sys.executable, "-m", "pip", "-q", "install", "-U", "qwen-tts", "soundfile"])
    subprocess.check_call([sys.executable, "-m", "pip", "-q", "install", "--target", "/content/venvtool", "virtualenv"])
    subprocess.check_call([sys.executable, "-m", "virtualenv", "-q", "--system-site-packages", "/content/vozvenv"], env={**os.environ, "PYTHONPATH": "/content/venvtool"})
    subprocess.check_call([PY, "-m", "pip", "-q", "install", "faster-whisper", "speechmos", "onnxruntime", "librosa", "speechbrain", "nvidia-cublas-cu12", "nvidia-cudnn-cu12==9.*"])
    assert q.wait() == 0; open("/content/vozvenv/listo_tomas", "w").close(); print("entorno listo", flush=True)
libs = ":".join(glob.glob("/content/vozvenv/lib/python3*/site-packages/nvidia/cu*/lib"))
subprocess.check_call([PY, __file__, "escuchar"], cwd="/content", env={**os.environ, "LD_LIBRARY_PATH": libs + ":" + os.environ.get("LD_LIBRARY_PATH", "")})
exec(open(AQUI + "/estudio.py").read().split("textos = json.load")[0].replace("__file__", repr(__file__)))
R = json.load(open(AQUI + "/entrada/tomas.json"))
for c in ("refs_tomas", "clones_tomas"): os.makedirs(f"{AQUI}/{c}", exist_ok=True)
for i, r in R.items():
    x, sr = sf.read(f"{AQUI}/entrada/{i.lower()}.wav")
    sf.write(f"{AQUI}/refs_tomas/{i}_ref.wav", rematar(igualar(sidon(x, sr)[int(r["a"] * 48000):int(r["b"] * 48000)], 48000)), 24000, subtype="PCM_24")
del fe, dec; torch.cuda.empty_cache()
TEXTO = open(AQUI + "/clonar.py").read().split('TEXTO = "')[1].split('"\n')[0]
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cuda:0", dtype=torch.float16, attn_implementation="sdpa"); P = []
for i in R:
    x, sr = sf.read(f"{AQUI}/refs_tomas/{i}_ref.wav", dtype="float32"); P += m.create_voice_clone_prompt(ref_audio=(x, sr), ref_text=R[i]["texto"], x_vector_only_mode=False)
torch.manual_seed(7); torch.cuda.manual_seed_all(7)
ids = list(R)
for v in range(3):
    ws, sr = m.generate_voice_clone(text=[TEXTO] * 4, language=["Spanish"] * 4, voice_clone_prompt=P)
    for k, z in enumerate(ws): sf.write(f"{AQUI}/clones_tomas/{ids[k]}_clon_{v + 1}.wav", np.asarray(z, "float32").reshape(-1), sr)
del m; torch.cuda.empty_cache(); print("clones listos", flush=True)
subprocess.call([sys.executable, AQUI + "/verificar.py", "refs_tomas"]); subprocess.call([sys.executable, AQUI + "/verificar.py", "clones_tomas"])
sys.exit(subprocess.call([sys.executable, AQUI + "/narrativa.py", "solo", "comparar/stupy/*.wav", *[f"refs_tomas/{i}_*.wav" for i in ids], *[f"clones_tomas/{i}_clon_*.wav" for i in ids]]))
