"""Compara la forma de narrar de Stupy Doo y la voz nueva (se ejecuta en Colab)."""
import glob, json, os, subprocess, sys, re
AQUI = os.path.dirname(os.path.abspath(__file__)); C = AQUI + "/comparar"; PY = "/content/vozvenv/bin/python"; RAIZ = os.path.abspath(AQUI + "/../../..")
if len(sys.argv) < 2 or sys.argv[1] == "solo":
    libs = ":".join(glob.glob("/content/vozvenv/lib/python3*/site-packages/nvidia/cu*/lib")); env = {**os.environ, "LD_LIBRARY_PATH": libs + ":" + os.environ.get("LD_LIBRARY_PATH", "")}
    if len(sys.argv) > 1: sys.exit(subprocess.call([PY, __file__, "medir", *sys.argv[2:]], cwd="/content", env=env))
    sep = subprocess.Popen([PY, __file__, "separar"], cwd="/content")
    c = subprocess.call([sys.executable, __file__, "clonar"]); s = sep.wait()
    sys.exit(c or s or subprocess.call([PY, __file__, "medir"], cwd="/content", env=env))
import numpy as np, soundfile as sf
if sys.argv[1] == "separar":
    import torch
    from demucs.pretrained import get_model
    from demucs.apply import apply_model
    m = get_model("htdemucs").cuda().eval(); os.makedirs(C + "/stupy", exist_ok=True)
    for f in glob.glob(C + "/crudo/*.wav"):
        x, sr = sf.read(f, dtype="float32"); g = .1 / x.std()
        with torch.no_grad(): v = apply_model(m, torch.tensor(x.T * g)[None].cuda(), shifts=1)[0, m.sources.index("vocals")].mean(0).cpu().numpy() / g
        sf.write(C + "/stupy/" + os.path.basename(f), v, sr)
elif sys.argv[1] == "clonar":
    import torch
    from qwen_tts import Qwen3TTSModel
    TEXTO = open(AQUI + "/clonar.py").read().split('TEXTO = "')[1].split('"\n')[0]
    v = RAIZ + "/libreria/audio/voces/narrador_principal"; x, sr = sf.read(v + ".wav", dtype="float32")
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cuda:0", dtype=torch.float16, attn_implementation="sdpa")
    p = m.create_voice_clone_prompt(ref_audio=(x, sr), ref_text=json.load(open(v + ".json"))["texto_referencia"], x_vector_only_mode=False)
    torch.manual_seed(7); ws, sr = m.generate_voice_clone(text=[TEXTO] * 3, language=["Spanish"] * 3, voice_clone_prompt=p * 3)
    os.makedirs(C + "/clon_stupy", exist_ok=True)
    for k, w in enumerate(ws): sf.write(f"{C}/clon_stupy/clon_{k + 1}.wav", np.asarray(w, "float32").reshape(-1), sr)
else:
    import librosa
    from faster_whisper import WhisperModel
    w = WhisperModel("large-v3", device="cuda", compute_type="float16"); todo = {}
    def medir(f, a=0, b=None):
        x, sr = librosa.load(f, sr=16000); x = x[int(a * sr):int(b * sr) if b else None]; x = x / abs(x).max() * .8
        pal = [p for s in w.transcribe(x, language="es", word_timestamps=True)[0] for p in s.words]
        f0, vz, _ = librosa.pyin(x, fmin=70, fmax=450, sr=sr, frame_length=1024, hop_length=160)
        st = 12 * np.log2(np.where(vz, f0, np.nan) / np.nanmedian(np.where(vz, f0, np.nan)))
        E = 20 * np.log10(np.maximum(librosa.feature.rms(y=x, frame_length=400, hop_length=160)[0], 1e-5)); n = min(len(E), len(st)); E, st = E[:n], st[:n]
        tope = np.percentile(E, 95); i0, i1 = int(pal[0].start * 100), min(n, int(pal[-1].end * 100)); cal = E[i0:i1] < tope - 26
        P, s = [], None
        for i, q in enumerate(np.append(cal, False)):
            if q and s is None: s = i
            if not q and s is not None:
                if i - s >= 12: P.append((s + i0, i + i0))
                s = None
        dur = (i1 - i0) / 100; tp = sum(b - a for a, b in P) / 100
        sil = sum(len(re.findall(r"[aeiouáéíóúü]+", p.word.lower())) for p in pal)
        fr = []; ini = i0
        for a_, b_ in P + [(i1, i1)]:
            v = st[ini:a_]; v = v[~np.isnan(v)]
            if len(v) > 25: fr.append((v.mean(), np.percentile(v, 95) - np.percentile(v, 5), v[-12:].mean() - v.mean(), v[:15].mean()))
            ini = b_
        fr = np.array(fr); pe = [np.percentile(E[int(p.start * 100):max(int(p.end * 100), int(p.start * 100) + 3)], 90) for p in pal if int(p.end * 100) < n]
        v = st[~np.isnan(st)]; d = abs(np.diff(st)); d = d[~np.isnan(d)]; d = d[d < 2]
        r = dict(hz=float(np.nanmedian(f0[vz])), rango_st=np.percentile(v, 95) - np.percentile(v, 5), desv_st=v.std(), mov_st_seg=d.mean() * 100, ppm=len(pal) / dur * 60, silabas_seg=sil / (dur - tp), pausas_min=len(P) / dur * 60, pausa_ms=(tp / max(len(P), 1)) * 1000, pausa_pct=tp / dur * 100, salto_entre_frases=fr[:, 0].std() if len(fr) > 1 else np.nan, rango_por_frase=fr[:, 1].mean(), final_frase=fr[:, 2].mean(), enfasis_db=float(np.std(pe)), gancho_ppm=sum(p.start < pal[0].start + 5 for p in pal) * 12)
        return {k: round(float(z), 2) for k, z in r.items()}, " ".join(p.word.strip() for p in pal)
    G = {"stupy_real": sorted(glob.glob(C + "/stupy/*.wav")), "stupy_clon": sorted(glob.glob(C + "/clon_stupy/*.wav")), "tu_A_brillo": sorted(glob.glob(C + "/tu/A_estudio_brillo*.wav")), "tu_A_estudio": sorted(glob.glob(C + "/tu/A_estudio_[12].wav"))}
    if len(sys.argv) > 2: G = {os.path.basename(p).split("*")[0]: sorted(glob.glob(f"{AQUI}/{p}")) for p in sys.argv[2:]}
    for g, fs in G.items():
        rs = []
        for f in fs: r, t = medir(f); rs.append(r); print(g, os.path.basename(f), json.dumps(r), "|", t[:110], flush=True)
        todo[g] = {k: round(float(np.nanmedian([r[k] for r in rs])), 2) for k in rs[0]}
    for n, a, b in () if len(sys.argv) > 2 else (("tu_real_1minuto", 0, None), ("tu_ref_A", 3.38, 11.87)): todo[n] = medir(f"{AQUI}/entrada/n9.wav", a, b)[0]
    print("MEDIANAS"); [print(f"{k:20}", *[f"{todo[g][k]:>9}" for g in todo]) for k in next(iter(todo.values()))]; print(list(todo))
