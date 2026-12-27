"""Restaura las referencias A y D a sonido de estudio (Sidon + ecualización) y vuelve a clonar (se ejecuta en Colab)."""
import json, os, subprocess, sys, time
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(AQUI + "/../../..")
try: import qwen_tts
except ImportError: subprocess.check_call([sys.executable, "-m", "pip", "-q", "install", "-U", "qwen-tts", "soundfile"])
import numpy as np, soundfile as sf, torch, torchaudio, transformers
from huggingface_hub import hf_hub_download
from scipy.signal import firwin2, fftconvolve, resample_poly
from qwen_tts import Qwen3TTSModel
for c in ("refs_estudio", "clones_estudio"): os.makedirs(f"{AQUI}/{c}", exist_ok=True)
fe, dec = (torch.jit.load(hf_hub_download("sarulab-speech/sidon-v0.1", f + "_cuda.pt"), map_location="cuda") for f in ("feature_extractor", "decoder"))
pre = transformers.SeamlessM4TFeatureExtractor.from_pretrained("facebook/w2v-bert-2.0")
@torch.inference_mode()
def sidon(x, sr):
    t = torch.tensor(.9 * x / abs(x).max(), dtype=torch.float32)[None]
    t = torchaudio.functional.resample(torchaudio.functional.highpass_biquad(t, sr, 50), sr, 16000)
    t = torch.nn.functional.pad(t, (160, 24160))
    h = fe(pre(t[0].numpy(), sampling_rate=16000, return_tensors="pt")["input_features"].cuda())["last_hidden_state"]
    return dec(h.transpose(1, 2)).reshape(-1).float().cpu().numpy()[:int(len(x) * 48000 / sr)]
FR = np.geomspace(80, 11000, 40)
def espectro(x, sr):
    N = sr // 20; M = np.array([x[i:i + N] for i in range(0, len(x) - N, N // 2)]); e = M.std(1); M = M[e > np.percentile(e, 50)]
    P = (abs(np.fft.rfft(M * np.hanning(N), 8192, axis=1)) ** 2).mean(0); f = np.fft.rfftfreq(8192, 1 / sr)
    d = np.array([10 * np.log10(P[(f > c / 1.2) & (f < c * 1.2)].mean() + 1e-15) for c in FR])
    return d - d[(FR > 200) & (FR < 1000)].mean()
metas = [espectro(*sf.read(f"{RAIZ}/libreria/audio/voces/{v}.wav")) for v in ("narrador_principal", "lexluthor")]
meta = np.mean(metas, 0)
def igualar(x, sr):
    g = np.convolve(np.pad(meta - espectro(x, sr), 3, mode="edge"), np.ones(7) / 7, "valid") * .7
    g = np.where(FR < 250, np.clip(g, -4, 1), np.clip(g, -5, 7)); print("  eq", dict(zip(FR.astype(int)[::4].tolist(), g.round(1)[::4].tolist())), flush=True)
    h = firwin2(4095, [0, *FR, sr / 2], 10 ** (np.array([g[0], *g, g[-1]]) / 20), fs=sr); return fftconvolve(x, h, "same")
def rematar(x):
    x = resample_poly(x, 1, 2); n = 24000 // 50
    x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    e = np.array([x[i:i + 9600].std() for i in range(0, len(x) - 9600, 4800)]); x = x * (.1 / e[e > e.max() * .1].mean())
    x = np.where(abs(x) > .6, np.sign(x) * (.6 + .1 * np.tanh((abs(x) - .6) / .1)), x); return np.append(x, np.zeros(6000))
textos = json.load(open(AQUI + "/refs/textos.json")); T = {}
for i, nota, a, b in (("A", "n9", 3.38, 11.87), ("D", "n7", 10.70, 21.60)):
    x, sr = sf.read(f"{AQUI}/entrada/{nota}.wav"); y = sidon(x, sr)[int(a * 48000):int(b * 48000)]
    for v, z in (("estudio", y), ("estudio_brillo", igualar(y, 48000))):
        sf.write(f"{AQUI}/refs_estudio/{i}_{v}.wav", rematar(z), 24000, subtype="PCM_24"); T[f"{i}_{v}"] = next(t for k, t in textos.items() if k[0] == i)
json.dump(T, open(AQUI + "/refs_estudio/textos.json", "w"), ensure_ascii=False, indent=1)
del fe, dec; torch.cuda.empty_cache(); print("referencias listas", flush=True)
v = subprocess.Popen([sys.executable, AQUI + "/verificar.py", "refs_estudio"])
TEXTO = open(AQUI + "/clonar.py").read().split('TEXTO = "')[1].split('"\n')[0]
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cuda:0", dtype=torch.float16, attn_implementation="sdpa")
ids = sorted(T); P = []
for i in ids:
    x, sr = sf.read(f"{AQUI}/refs_estudio/{i}.wav", dtype="float32"); P += m.create_voice_clone_prompt(ref_audio=(x, sr), ref_text=T[i], x_vector_only_mode=False)
torch.manual_seed(7); torch.cuda.manual_seed_all(7); t0 = time.time()
ws, sr = m.generate_voice_clone(text=[TEXTO] * 8, language=["Spanish"] * 8, voice_clone_prompt=P * 2)
for k, w in enumerate(ws): sf.write(f"{AQUI}/clones_estudio/{ids[k % 4]}_{k // 4 + 1}.wav", np.asarray(w, dtype="float32").reshape(-1), sr)
print("8 clones en", round(time.time() - t0), "s", flush=True); v.wait(); del m; torch.cuda.empty_cache()
sys.exit(subprocess.call([sys.executable, AQUI + "/verificar.py", "clones_estudio"]))
