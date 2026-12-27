"""Clona el mismo texto con cada referencia (se ejecuta en Colab): python3 clonar.py [semillas]"""
import json, os, subprocess, sys, time
AQUI = os.path.dirname(os.path.abspath(__file__))
v = subprocess.Popen([sys.executable, AQUI + "/verificar.py", "refs"])
try: import qwen_tts
except ImportError: subprocess.check_call([sys.executable, "-m", "pip", "-q", "install", "-U", "qwen-tts", "soundfile"])
import numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
TEXTO = "Eres un cavernícola y te duele una muela. No hay dentista, no hay pastillas, y falta mucho para que alguien los invente. ¿Qué haces? Pues lo mismo que haría cualquiera: aguantarte. Hasta que un día, alguien de tu grupo mastica una corteza amarga... y deja de quejarse. Nadie sabe por qué. Pero funciona."
textos = json.load(open(AQUI + "/refs/textos.json"))
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cuda:0", dtype=torch.float16, attn_implementation="sdpa")
ids = sorted(textos); prompts = []
for i in ids:
    x, sr = sf.read(f"{AQUI}/refs/{i}.wav", dtype="float32")
    prompts += m.create_voice_clone_prompt(ref_audio=(x, sr), ref_text=textos[i], x_vector_only_mode=False)
os.makedirs(AQUI + "/clones", exist_ok=True)
for s in range(1, int(sys.argv[1] if len(sys.argv) > 1 else 2) + 1):
    t0 = time.time(); torch.manual_seed(s); torch.cuda.manual_seed_all(s)
    ws, sr = m.generate_voice_clone(text=[TEXTO] * len(ids), language=["Spanish"] * len(ids), voice_clone_prompt=prompts)
    for i, w in zip(ids, ws): sf.write(f"{AQUI}/clones/{i}_{s}.wav", np.asarray(w, dtype="float32").reshape(-1), sr)
    print("toma", s, round(time.time() - t0), "s", flush=True)
v.wait(); del m; torch.cuda.empty_cache()
sys.exit(subprocess.call([sys.executable, AQUI + "/verificar.py", "clones"]))
