"""Música generada con IA (MusicGen Stereo en GPU T4) + silencios, remates y bolsillo vocal de VIDEOCODE.

La llama scripts/musica_historia.mjs cuando proyectos/<id>/musica.json tiene `"motor": "ia"` (o `--musica=ia`).
También puede ejecutarse directo con `npm run musica:ia` (enviado a Google Colab T4 automáticamente).

Uso: python scripts/musica_ia.py <mapa.json> <salida.f32>   (estéreo intercalado, 48 kHz)
"""
from __future__ import annotations

import hashlib
import json
import os
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, resample_poly, sosfiltfilt

AQUI = os.path.dirname(os.path.abspath(__file__))
if AQUI not in sys.path:
    sys.path.insert(0, AQUI)
import musica_historia as H  # noqa: E402  (remates, filtros y nivelado del canal)

SR = 48000
MODELO_DEFECTO = os.environ.get('VIDEOCODE_MODELO_MUSICA', 'facebook/musicgen-stereo-small')
BLOQUE_MAX_SEG = 26.0   # ventana cómoda de MusicGen Stereo (máx ~30 s por pasada)
CRUCE_SEG = 1.8         # crossfade equal-power entre bloques

EMOCION_EN = {
    'travesura': 'playful, cheeky, witty, lighthearted',
    'ridiculo': 'quirky, comedic, ironic, light',
    'curiosidad': 'curious, inquisitive, modern documentary, engaging',
    'intriga': 'mysterious, intriguing, subtle suspense, investigative',
    'tension': 'tense, rising suspense, dark cinematic thriller',
    'miedo': 'eerie, dark atmospheric suspense, ominous',
    'prisa': 'urgent, driving rhythm, fast-paced momentum',
    'enojo': 'intense, gritty, dramatic tension',
    'esfuerzo': 'determined, steady momentum, focused energy',
    'orgullo': 'confident, noble, warm cinematic',
    'grandeza': 'epic, sweeping cinematic orchestral, grand',
    'solemne': 'solemn, respectful, deep emotional stillness',
    'tristeza': 'melancholic, tender, emotional, intimate',
    'nostalgia': 'nostalgic, warm, bittersweet memories',
    'ternura': 'gentle, warm, heartfelt, intimate',
    'calma': 'calm, peaceful, airy, relaxing',
    'asombro': 'wonder, awe-inspiring, luminous, expansive',
    'alivio': 'relieved, warm resolution, uplifting calm',
    'alegria': 'joyful, bright, upbeat, warm',
    'triunfo': 'triumphant, victorious, uplifting resolution',
    'silencio': 'minimal ambient pad, very quiet',
}

INSTRUMENTO_EN = {
    'piano': 'warm felt piano', 'cuerdas': 'lush string ensemble', 'cello': 'expressive cello',
    'contrabajo': 'upright double bass', 'pizzicato': 'pizzicato strings', 'arpa': 'acoustic harp',
    'marimba': 'warm marimba', 'flauta': 'wooden flute', 'clarinete': 'warm clarinet',
    'fagot': 'bassoon', 'trompa': 'french horn', 'trompeta': 'muted trumpet', 'violin': 'solo violin',
    'guitarra': 'fingerpicked acoustic guitar', 'laud': 'medieval acoustic lute', 'ukelele': 'acoustic ukulele',
    'banjo': 'acoustic banjo', 'acordeon': 'french accordion', 'vibrafono': 'warm vibraphone',
    'kalimba': 'soft kalimba', 'piano_electrico': 'warm Rhodes electric piano', 'guitarra_electrica': 'clean electric guitar',
    'bajo_electrico': 'warm electric bass', 'bajo_sint': 'deep analog synth bass', 'subgrave': 'deep sub bass',
    'nube': 'warm analog synth pad', 'colchon_sint': 'atmospheric synth pad', 'pulso': 'subtle arpeggiated synth pulse',
    'punteo_sint': 'plucked analog synth', 'coro': 'soft ethereal wordless choir', 'organo': 'church pipe organ',
    'moderna': 'crisp modern downtempo drums', 'electronica': 'tight electronic percussion', 'casera': 'light organic percussion',
    'orquesta': 'cinematic orchestral percussion', 'tambores': 'tribal cinematic drums', 'timbales': 'timpani drums',
    'bateria': 'soft acoustic brush drums', 'reloj': 'subtle ticking clock percussion', 'corazon': 'deep heartbeat pulse',
}


def prompt_para_bloque(mapa: dict, tramos_bloque: list[dict]) -> str:
    """Construye un prompt instrumental limpio y específico para MusicGen."""
    base = str(mapa.get('prompt') or '').strip()
    pulso = int(round(float(mapa.get('pulso', 100))))
    emociones = [t['emocion'] for t in tramos_bloque if t.get('emocion') != 'silencio']
    dom = max(set(emociones), key=emociones.count) if emociones else 'curiosidad'
    humor = EMOCION_EN.get(dom, 'cinematic documentary')
    crece = any(t.get('crece') for t in tramos_bloque)

    if base:
        extra = f", {humor}" + (", gradually building tension" if crece else "")
        return f"Instrumental background soundtrack, strictly no vocals, no singing, no speech, {base}{extra}, {pulso} BPM, high fidelity studio mix"

    inst_map = dict(mapa.get('instrumentos') or {})
    for t in tramos_bloque:
        inst_map.update(t.get('instrumentos') or {})
    insts = []
    for k in ('manto', 'acordes', 'arpegio', 'bajo', 'comentario', 'percusion'):
        v = inst_map.get(k)
        if v and v != 'nada':
            en = INSTRUMENTO_EN.get(v, v)
            if en not in insts:
                insts.append(en)
    paleta = ', '.join(insts[:5]) or 'warm piano, subtle strings, deep bass'
    tension_txt = ', gradually building intensity' if crece else ''
    return (
        f"Instrumental background score for storytelling video, strictly no vocals, no singing, no speech, "
        f"{humor}{tension_txt}, featuring {paleta}, {pulso} BPM, warm clean studio production, wide stereo"
    )


def agrupar_bloques(tramos: list[dict], total: float) -> list[tuple[float, float, list[dict]]]:
    """Agrupa tramos contiguos en bloques de hasta BLOQUE_MAX_SEG para evitar cortes bruscos."""
    bloques: list[tuple[float, float, list[dict]]] = []
    i = 0
    while i < len(tramos):
        ini = float(tramos[i]['ini'])
        grupo = [tramos[i]]
        fin = float(tramos[i]['fin'])
        j = i + 1
        while j < len(tramos):
            cand_fin = float(tramos[j]['fin'])
            if cand_fin - ini > BLOQUE_MAX_SEG:
                break
            # Si hay un cambio emocional fuerte con remate y el bloque ya tiene >= 8 s, abre bloque nuevo
            if tramos[j].get('remate') and tramos[j]['remate'] != 'nada' and (fin - ini) >= 7.5:
                break
            grupo.append(tramos[j])
            fin = cand_fin
            j += 1
        bloques.append((ini, fin, grupo))
        i = j
    if not bloques:
        bloques.append((0.0, total, [{'emocion': 'curiosidad', 'ini': 0.0, 'suena': total, 'fin': total}]))
    # Si el último bloque termina antes de `total`, estíralo hasta `total`
    ini_u, fin_u, grp_u = bloques[-1]
    if fin_u < total:
        bloques[-1] = (ini_u, total, grp_u)
    # Parte cualquier bloque que exceda BLOQUE_MAX_SEG en sub-bloques iguales
    salida: list[tuple[float, float, list[dict]]] = []
    for ini, fin, grp in bloques:
        dur = fin - ini
        if dur <= BLOQUE_MAX_SEG:
            salida.append((ini, fin, grp))
        else:
            n = int(np.ceil(dur / (BLOQUE_MAX_SEG - CRUCE_SEG)))
            paso = dur / n
            for k in range(n):
                a = ini + k * paso
                z = fin if k == n - 1 else ini + (k + 1) * paso
                salida.append((a, z, grp))
    return salida


def generar_crudo_musicgen(mapa: dict, total: float) -> np.ndarray:
    """Genera audio estéreo a 48 kHz con MusicGen Stereo en GPU CUDA (con caché por huella)."""
    modelo_id = str(mapa.get('modelo_ia') or MODELO_DEFECTO)
    bloques = agrupar_bloques(mapa.get('tramos') or [], total)
    prompts = [(round(a, 2), round(z, 2), prompt_para_bloque(mapa, g)) for a, z, g in bloques]
    semilla = int(mapa.get('semilla', 7))
    cache_dir = mapa.get('cache_dir')

    huella = hashlib.sha256(json.dumps({
        'modelo': modelo_id, 'semilla': semilla, 'total': round(total, 2), 'prompts': prompts
    }, sort_keys=True).encode('utf8')).hexdigest()[:16]
    ruta_cache = os.path.join(cache_dir, f'musica_ia_{huella}.wav') if cache_dir else None

    if ruta_cache and os.path.exists(ruta_cache):
        sr_c, x = wavfile.read(ruta_cache)
        audio = x.astype(np.float64) / 32768.0
        if audio.ndim == 1:
            audio = np.stack([audio, audio], 1)
        if sr_c != SR:
            g = np.gcd(sr_c, SR)
            audio = np.stack([resample_poly(audio[:, c], SR // g, sr_c // g) for c in (0, 1)], 1)
        print(json.dumps({'motor': 'ia', 'cache': True, 'modelo': modelo_id, 'huella': huella}))
        return audio

    import torch
    if not torch.cuda.is_available():
        raise RuntimeError(
            '[musica_ia] Se requiere GPU CUDA (Google Colab T4). '
            'Ejecuta con `npm run mezcla:pro` o `npm run musica:ia` para enviarlo automáticamente a Colab.'
        )

    from transformers import AutoProcessor, MusicgenForConditionalGeneration

    disp = 'cuda:0'
    dtype = torch.float16
    print(f'[musica_ia] Cargando {modelo_id} en {torch.cuda.get_device_name(0)}...', file=sys.stderr, flush=True)
    proc = AutoProcessor.from_pretrained(modelo_id)
    modelo = MusicgenForConditionalGeneration.from_pretrained(modelo_id, torch_dtype=dtype).to(disp)
    modelo.eval()
    sr_mod = int(modelo.config.audio_encoder.sampling_rate)   # 32000 Hz en MusicGen
    tasa_tokens = int(getattr(modelo.config.audio_encoder, 'frame_rate', 50))   # 50 tokens/seg

    N = int(np.ceil((total + 1.5) * SR))
    lienzo = np.zeros((N, 2), dtype=np.float64)

    for idx, (ini, fin, prompt) in enumerate(prompts):
        dur_req = (fin - ini) + (CRUCE_SEG if idx < len(prompts) - 1 else 0.8)
        dur_req = float(np.clip(dur_req, 3.0, 29.0))
        max_tokens = int(round(dur_req * tasa_tokens))
        print(f'[musica_ia] Bloque {idx + 1}/{len(prompts)} ({ini:.1f}–{fin:.1f}s): {prompt[:95]}...', file=sys.stderr, flush=True)

        torch.manual_seed(semilla + idx * 101)
        torch.cuda.manual_seed_all(semilla + idx * 101)
        entradas = proc(text=[prompt], padding=True, return_tensors='pt').to(disp)
        with torch.no_grad():
            crudo = modelo.generate(
                **entradas,
                do_sample=True,
                guidance_scale=3.2,
                max_new_tokens=max_tokens,
            )
        arr = crudo[0].detach().float().cpu().numpy()   # (2, M) en stereo o (1, M) en mono
        if arr.ndim == 1:
            st = np.stack([arr, arr], 1)
        elif arr.shape[0] == 2:
            st = arr.T
        else:
            st = np.stack([arr[0], arr[0]], 1)
        if sr_mod != SR:
            g = np.gcd(sr_mod, SR)
            st = np.stack([resample_poly(st[:, c], SR // g, sr_mod // g) for c in (0, 1)], 1)

        # Normaliza el nivel de cada bloque para que el crossfade sea parejo
        rms_b = float(np.sqrt(np.mean(st ** 2)) + 1e-9)
        st = st / rms_b * 0.22

        i0 = int(round(ini * SR))
        n_m = min(len(st), N - i0)
        if n_m <= 0:
            continue
        tr = st[:n_m].copy()
        n_cruce = int(CRUCE_SEG * SR)
        if idx > 0 and n_cruce > 0:
            k = min(n_cruce, n_m)
            w = np.sin(np.linspace(0.0, np.pi / 2.0, k))[:, None]
            tr[:k] *= w
        if idx < len(prompts) - 1 and n_cruce > 0:
            k = min(n_cruce, n_m)
            w = np.cos(np.linspace(0.0, np.pi / 2.0, k))[:, None]
            tr[-k:] *= w
        lienzo[i0:i0 + n_m] += tr

    del modelo
    torch.cuda.empty_cache()

    lienzo = lienzo[:int(total * SR)]
    if ruta_cache:
        os.makedirs(os.path.dirname(ruta_cache), exist_ok=True)
        pico = float(np.abs(lienzo).max())
        esc = lienzo / max(1.0, pico * 1.05)
        wavfile.write(ruta_cache, SR, (np.clip(esc, -1.0, 1.0) * 32767).astype(np.int16))
    print(json.dumps({'motor': 'ia', 'cache': False, 'modelo': modelo_id, 'huella': huella, 'bloques': len(prompts)}))
    return lienzo


def componer(mapa: dict) -> np.ndarray:
    total = float(mapa['total'])
    final = float(mapa.get('final', max(0.5, total - 0.5)))
    tramos = mapa.get('tramos') or [{'emocion': 'curiosidad', 'ini': 0.0, 'suena': total, 'fin': total}]
    fin_m = int(total * SR)

    musica = generar_crudo_musicgen(mapa, total)
    if len(musica) < fin_m:
        musica = np.pad(musica, ((0, fin_m - len(musica)), (0, 0)))
    else:
        musica = musica[:fin_m].copy()

    # Remates sincronizados de VIDEOCODE (boom, brillo, seco, torpe, gong, campana, triunfo, platillos)
    firma = np.zeros((fin_m, 2), dtype=np.float64)
    booms: list[tuple[float, float]] = []
    tonica = int(mapa.get('tonica') or 62)
    casa = 48 + (tonica - 48) % 12

    def poner(b, t_s, s, vol=1.0, pan=0.0):
        i = int(round(t_s * SR))
        n = min(len(s), fin_m - i)
        if n <= 0 or i < 0:
            return
        a = (pan + 1.0) * np.pi / 4.0
        b[i:i + n, 0] += s[:n] * vol * np.cos(a)
        b[i:i + n, 1] += s[:n] * vol * np.sin(a)

    def boom(t_s, v):
        poner(firma, t_s, H.bombo(), v * 0.85)
        x = H.eje(1.1)
        booms.append((t_s, v))
        poner(firma, t_s, H.borde(np.sin(2 * np.pi * (41 * x + 3.2 * (1 - np.exp(-x * 14)))) * np.exp(-x * 3.2), .002, .1), .38 * v)

    for t in tramos:
        r, h = t.get('remate'), float(t['ini'])
        v = float(t.get('fuerza', 1.0))
        if not r or r == 'nada':
            continue
        if r in ('boom', 'campana', 'triunfo'):
            boom(h, 1.05 * v if h else .75)
        if r == 'seco':
            poner(firma, h, H.nivelar(H.grabaciones('percusion').get('madera', H.madera(520))), .55 * v)
        if r == 'brillo':
            for i, m in enumerate((0, 7, 12, 16, 19, 24)):
                poner(firma, h + i * .055, H.nota('arpa', casa + 12 + m, 1.4), .38 * v, -.4 + i * .16)
        if r in ('gong', 'platillos'):
            g = H.grabaciones('percusion').get('gong' if r == 'gong' else 'choque')
            if g is not None:
                poner(firma, h, H.nivelar(g), (1.25 if r == 'gong' else .95) * v)
            boom(h, .55 * v)
        if r == 'campana':
            for m in (casa, casa + 12):
                poner(firma, h, H.nota('campanas', m, 2.8), .45 * v, 0.0)
    if mapa.get('cierre', 'boom') == 'boom':
        boom(final, .75)

    # Silencios exactos antes de remates o en tramos de silencio
    puerta = np.ones(fin_m, dtype=np.float64)
    for t in tramos:
        a, z = int(float(t['suena']) * SR), min(fin_m, int(float(t['fin']) * SR))
        if z - a > int(.01 * SR):
            puerta[a:z] = np.maximum(.01, np.exp(-np.arange(z - a) / SR * 12))
        if t.get('emocion') == 'silencio':
            a0 = max(0, int(float(t['ini']) * SR))
            puerta[a0:z] = np.maximum(.01, np.exp(-np.arange(z - a0) / SR * 5))

    agacha = np.ones(fin_m, dtype=np.float64)
    for t_b, v_b in booms:
        i = int(t_b * SR)
        y = H.eje(.35)
        g = 1.0 - min(.65, .50 * v_b) * np.exp(-y * 9) * np.minimum(1.0, y / .004)
        n = min(len(y), fin_m - i)
        if n > 0 and i >= 0:
            agacha[i:i + n] = np.minimum(agacha[i:i + n], g[:n])

    musica = H.filtro(musica, 'highpass', 32)
    musica = (musica * agacha[:, None] + firma) * puerta[:, None]

    # Fade final y normalización al nivel estándar del canal (-11.5 dB RMS)
    q = min(fin_m, int(.35 * SR))
    musica[fin_m - q:fin_m] *= np.linspace(1.0, 0.0, q)[:, None]
    p99 = float(np.percentile(np.abs(musica), 99.8)) + 1e-9
    musica = np.tanh(musica / p99 * 1.1)
    activo = musica[puerta > .9]
    rms_act = float(np.sqrt(np.mean(activo ** 2)) + 1e-9) if len(activo) else 1e-9
    musica *= 10 ** (H.NIVEL_RMS_DB / 20.0) / rms_act

    # Bolsillo vocal Mid/Side cuando habla el locutor
    habla = []
    for a, z in mapa.get('habla') or []:
        if habla and a - habla[-1][1] < .7:
            habla[-1][1] = z
        else:
            habla.append([a, z])
    dice = np.zeros(fin_m, dtype=np.float64)
    for a, z in habla:
        dice[max(0, int(a * SR)):min(fin_m, int(z * SR))] = 1.0
    if dice.any():
        env = sosfiltfilt(butter(1, 1.6, fs=SR, output='sos'), dice).clip(0, 1)
        mid = .5 * (musica[:, 0] + musica[:, 1])
        side = .5 * (musica[:, 0] - musica[:, 1])
        mid_voz = sosfiltfilt(butter(1, [260, 4000], 'bandpass', fs=SR, output='sos'), mid)
        side_voz = sosfiltfilt(butter(1, [400, 3400], 'bandpass', fs=SR, output='sos'), side)
        mid = (mid - .70 * mid_voz * env) * (1.0 - .30 * env)
        side = (side - .30 * side_voz * env) * (1.0 - .16 * env)
        musica = np.stack([mid + side, mid - side], 1)

    pico = float(np.abs(musica).max())
    if pico > .95:
        musica = .95 * np.tanh(musica / .95)
    return musica


if __name__ == '__main__':
    with open(sys.argv[1], encoding='utf8') as f:
        datos = json.load(f)
    componer(datos).astype('<f4').tofile(sys.argv[2])
