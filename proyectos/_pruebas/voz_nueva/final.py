"""Decide qué referencia de la toma 3 actúa mejor de forma constante (se ejecuta en Colab)."""
import json, os, subprocess, sys, numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
AQUI = os.path.dirname(os.path.abspath(__file__)); os.makedirs(AQUI + "/clones_final", exist_ok=True)
A = "¿Sabes qué es lo peor de tu almohada? Que no estás durmiendo solo. Ahí adentro hay miles de bichos y están cenando. ¿Y sabes qué cenan? A ti, tu piel, todas las noches."
C = "Eres un cavernícola y te duele una muela. No hay dentista, no hay pastillas, y falta mucho para que alguien los invente. ¿Qué haces? Pues lo mismo que haría cualquiera: aguantarte."
REFS = {"toma": A, "tomaR": A, "clonR": C}
TX = ["Tu refrigerador nunca se apaga del todo. Lleva años trabajando de noche, mientras tú duermes. ¿Y sabes quién paga ese turno? Tú. Cada mes, sin darte cuenta.",
      "Llegas a tu casa, metes la llave y la puerta no abre. Pruebas otra vez. Nada. Entonces oyes algo del otro lado: alguien está girando el seguro."]
if "generar" in sys.argv:
    for mod, n in (("0.6B", 3),):
        m = Qwen3TTSModel.from_pretrained(f"Qwen/Qwen3-TTS-12Hz-{mod}-Base", device_map="cuda:0", dtype=torch.bfloat16, attn_implementation="sdpa")
        P = []
        for r, t in REFS.items():
            x, sr = sf.read(f"{AQUI}/refs_final/{r}.wav", dtype="float32"); P += m.create_voice_clone_prompt(ref_audio=(x, sr), ref_text=t, x_vector_only_mode=False)
        torch.manual_seed(11); torch.cuda.manual_seed_all(11)
        for v in range(n):
            for j, t in enumerate(TX):
                ws, sr = m.generate_voice_clone(text=[t] * 3, language=["Spanish"] * 3, voice_clone_prompt=P)
                for k, w in enumerate(ws): sf.write(f"{AQUI}/clones_final/{list(REFS)[k]}_{mod[0]}{mod[2]}_t{j + 1}_{v + 1}.wav", np.asarray(w, "float32").reshape(-1), sr)
                torch.cuda.empty_cache()
        del m; torch.cuda.empty_cache(); print(mod, "listo", flush=True)
    sys.exit()
print("generar", subprocess.call([sys.executable, __file__, "generar"]), flush=True)
subprocess.call([sys.executable, AQUI + "/verificar.py", "clones_final"])
sys.exit(subprocess.call([sys.executable, AQUI + "/narrativa.py", "solo", *[f"clones_final/{r}_{q}_*.wav" for q in ("17", "06") for r in REFS]]))
