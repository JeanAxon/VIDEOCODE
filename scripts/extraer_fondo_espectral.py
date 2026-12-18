"""
Extractor espectral avanzado multi-cluster (FFT sub-muestra + consenso STFT híbrido anti-voz).
Escanea el corpus completo de `referencias/Stupy_Doo_shorts/` en paralelo, descubre
automáticamente las 2 pistas musicales principales (Cluster 1 y Cluster 2) con correlación >= 0.82
y reconstruye cada una con máxima limpieza:
  1. Decodificación paralela FFmpeg (hasta 140 videos).
  2. Clustering automático por correlación en banda sub-vocal (35–130 Hz) -> separa cada canción.
  3. Alineación sub-muestra exacta mediante rotación de fase exp(-j 2π f δ) en STFT.
  4. Detector de silencio vocal/SFX por frame (banda 250–3500 Hz) + selección estricta de
     las pistas más limpias en cada bin (f, t).
  5. Fusión espectral híbrida sin artefactos metálicos:
       - 0..4.0 kHz: consenso complejo coherente (preserva graves, armonía y estéreo).
       - >4.0 kHz  : magnitud limpia de las pistas sin voz + fase de la pista más limpia del frame
                     (evita cancelación de agudos por compresión AAC de YouTube).
  6. Detección automática de loop exacto por autocorrelación FFT con crossfade de 45 ms.
"""

from __future__ import annotations

import glob
import json
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import soundfile as sf
import librosa
from scipy.signal import butter, sosfiltfilt

SR = 44100
DUR_EXTRACCION = 65.0
MAX_CANDIDATOS = 140
MAX_PISTAS_POR_CLUSTER = 55  # Cap de memoria/velocidad manteniendo limpieza de estudio


def extraer_pcm_ffmpeg(ruta_mp4: str, dur_seg: float = DUR_EXTRACCION) -> np.ndarray | None:
    """Extrae audio estéreo float32 a 44100 Hz directamente desde MP4 vía FFmpeg."""
    cmd = [
        'ffmpeg', '-v', 'error',
        '-i', ruta_mp4,
        '-t', str(dur_seg),
        '-vn', '-ac', '2', '-ar', str(SR),
        '-f', 'f32le', 'pipe:1',
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    raw = np.frombuffer(res.stdout, dtype=np.float32)
    n = len(raw) // 2
    if n < SR * 20:
        return None
    return raw[:n * 2].reshape(n, 2).T.copy()  # (2, n)


def banda_subvocal(mono: np.ndarray) -> np.ndarray:
    """Banda 35–130 Hz (debajo de la F0 vocal ~197 Hz): 100% línea de bajo/bombo."""
    sos = butter(4, [35.0, 130.0], btype='band', fs=SR, output='sos')
    return sosfiltfilt(sos, mono).astype(np.float32)


def cargar_video(ruta: str):
    try:
        st = extraer_pcm_ffmpeg(ruta)
        if st is None:
            return None
        mono = 0.5 * (st[0] + st[1])
        bajo = banda_subvocal(mono)
        return (os.path.basename(ruta), st, bajo)
    except Exception:
        return None


def buscar_lag_submuestra(ref_bajo: np.ndarray, cand_bajo: np.ndarray, max_lag_seg: float = 40.0):
    """Estima lag entero + fracción sub-muestra + correlación + escala en banda sub-vocal."""
    dec = 16
    a_d = ref_bajo[::dec] - np.mean(ref_bajo[::dec])
    b_d = cand_bajo[::dec] - np.mean(cand_bajo[::dec])

    n_fft = 1 << (len(a_d) + len(b_d) - 1).bit_length()
    corr = np.fft.irfft(np.fft.rfft(a_d, n_fft) * np.conj(np.fft.rfft(b_d, n_fft)), n_fft)

    max_lag_d = min(int(max_lag_seg * SR / dec), len(a_d) - 1, len(b_d) - 1)
    pos_vals = corr[:max_lag_d + 1]
    neg_vals = corr[n_fft - max_lag_d:]

    idx_pos = int(np.argmax(np.abs(pos_vals)))
    idx_neg = int(np.argmax(np.abs(neg_vals)))

    if abs(pos_vals[idx_pos]) >= abs(neg_vals[idx_neg]):
        lag_grueso = idx_pos * dec
    else:
        lag_grueso = (idx_neg - max_lag_d) * dec

    lag_d = lag_grueso // dec
    if lag_d >= 0:
        cd = min(len(a_d) - lag_d, len(b_d))
        if cd < (SR // dec) * 15:
            return 0, 0.0, 0.0, 1.0
        va, vb = a_d[lag_d:lag_d + cd], b_d[:cd]
    else:
        sd = -lag_d
        cd = min(len(a_d), len(b_d) - sd)
        if cd < (SR // dec) * 15:
            return 0, 0.0, 0.0, 1.0
        va, vb = a_d[:cd], b_d[sd:sd + cd]

    r_grueso = abs(float(np.dot(va, vb)) / (np.linalg.norm(va) * np.linalg.norm(vb) + 1e-12))
    if r_grueso < 0.35:
        return lag_grueso, 0.0, r_grueso, 1.0

    n_ref, n_cand = len(ref_bajo), len(cand_bajo)
    win = SR * 14

    def eval_lag(lag: int) -> tuple[float, float]:
        if lag >= 0:
            c = min(win, n_ref - lag, n_cand)
            if c < SR * 5:
                return 0.0, 1.0
            ov_a, ov_b = ref_bajo[lag:lag + c], cand_bajo[:c]
        else:
            s = -lag
            c = min(win, n_ref, n_cand - s)
            if c < SR * 5:
                return 0.0, 1.0
            ov_a, ov_b = ref_bajo[:c], cand_bajo[s:s + c]
        na = float(np.linalg.norm(ov_a))
        nb = float(np.linalg.norm(ov_b))
        r = float(np.dot(ov_a, ov_b)) / (na * nb + 1e-12)
        gan = na / (nb + 1e-12)
        return r, gan

    mejor_lag = lag_grueso
    mejor_r = 0.0
    mejor_signo = 1.0
    mejor_gan = 1.0

    for delta in range(-32, 33, 2):
        r, gan = eval_lag(lag_grueso + delta)
        if abs(r) > mejor_r:
            mejor_r, mejor_lag, mejor_signo, mejor_gan = abs(r), lag_grueso + delta, (1.0 if r >= 0 else -1.0), gan

    for lag in (mejor_lag - 1, mejor_lag + 1):
        r, gan = eval_lag(lag)
        if abs(r) > mejor_r:
            mejor_r, mejor_lag, mejor_signo, mejor_gan = abs(r), lag, (1.0 if r >= 0 else -1.0), gan

    r_m1, _ = eval_lag(mejor_lag - 1)
    r_0, _ = eval_lag(mejor_lag)
    r_p1, _ = eval_lag(mejor_lag + 1)
    y1, y2, y3 = abs(r_m1), abs(r_0), abs(r_p1)
    denom = (y1 - 2.0 * y2 + y3)
    delta_sub = float(np.clip(0.5 * (y1 - y3) / denom, -0.5, 0.5)) if abs(denom) > 1e-12 else 0.0

    return mejor_lag, delta_sub, mejor_r, mejor_signo * mejor_gan


def alinear_pista_entera(st: np.ndarray, lag_int: int, escala: float, longitud: int):
    out = np.zeros((2, longitud), dtype=np.float32)
    mask = np.zeros(longitud, dtype=bool)
    n = st.shape[1]
    if lag_int >= 0:
        c = min(longitud - lag_int, n)
        if c > 0:
            out[:, lag_int:lag_int + c] = st[:, :c] * escala
            mask[lag_int:lag_int + c] = True
    else:
        s = -lag_int
        c = min(longitud, n - s)
        if c > 0:
            out[:, :c] = st[:, s:s + c] * escala
            mask[:c] = True
    return out, mask


def reconstruir_stft_hibrido_limpio(
    pistas_alineadas: list[np.ndarray],
    deltas_sub: list[float],
    mascaras: list[np.ndarray],
) -> tuple[np.ndarray, dict]:
    """
    Fusión espectral híbrida de alta fidelidad:
      1. Calcula energía vocal por frame (250–3500 Hz) para cada pista y penaliza frames con voz.
      2. En 0..4.0 kHz: promedia complejos de las pistas con menor energía combinada (bin + frame vocal),
         preservando fase y estéreo reales sin filtro Wiener agresivo (cero sonido metálico).
      3. En >4.0 kHz: toma la magnitud mediana de las pistas más limpias y la fase de la pista con
         menor actividad vocal en ese frame (elimina cancelación de agudos por AAC).
    """
    K = len(pistas_alineadas)
    L = pistas_alineadas[0].shape[1]
    n_fft = 4096
    hop = 1024
    freqs_hz = np.fft.rfftfreq(n_fft, d=1.0 / SR)
    freqs_norm = np.fft.rfftfreq(n_fft)
    idx_voz_ini = int(np.searchsorted(freqs_hz, 250.0))
    idx_voz_fin = int(np.searchsorted(freqs_hz, 3500.0))
    idx_corte_agudos = int(np.searchsorted(freqs_hz, 4000.0))

    salida = np.zeros((2, L), dtype=np.float64)
    coherencias = []

    for ch in range(2):
        stfts = []
        for k in range(K):
            S = librosa.stft(pistas_alineadas[k][ch], n_fft=n_fft, hop_length=hop, window='hann').astype(np.complex64)
            if abs(deltas_sub[k]) >= 1e-4:
                fase = np.exp(-2j * np.pi * freqs_norm * deltas_sub[k]).astype(np.complex64)[:, None]
                S *= fase
            stfts.append(S)
        Z = np.stack(stfts, axis=0)  # (K, F, T) complex64 (~450 MB máx)
        del stfts
        F, T = Z.shape[1], Z.shape[2]

        val_frames = np.zeros((K, T), dtype=bool)
        centros = np.minimum(L - 1, np.arange(T) * hop)
        for k in range(K):
            val_frames[k] = mascaras[k][centros]

        n_val = np.sum(val_frames, axis=0)
        Z_rec = np.zeros((F, T), dtype=np.complex64)
        coh_frame = np.zeros(T, dtype=np.float64)

        # Procesar frame a frame: usa < 2 MB de RAM temporal en lugar de 4+ GB
        for t_idx in range(T):
            nv = int(n_val[t_idx])
            if nv == 0:
                continue
            v_mask = val_frames[:, t_idx]
            z_t = Z[v_mask, :, t_idx]  # (nv, F)
            m_t = np.abs(z_t)          # (nv, F)

            # Actividad vocal por pista en este frame (banda 250–3500 Hz)
            e_voz = np.mean(m_t[:, idx_voz_ini:idx_voz_fin], axis=1)  # (nv,)
            piso_voz = float(np.min(e_voz)) + 1e-9
            ratio_voz = e_voz / piso_voz
            penal = (1.0 + 0.35 * np.maximum(0.0, ratio_voz - 1.25)).astype(np.float32)

            score_t = m_t * penal[:, None]
            orden_t = np.argsort(score_t, axis=0)  # (nv, F)
            z_ord = np.take_along_axis(z_t, orden_t, axis=0)
            m_ord = np.take_along_axis(m_t, orden_t, axis=0)

            if nv <= 3:
                ini, fin = 0, nv
            else:
                ini = 1 if nv >= 10 else 0
                fin = max(ini + 4, int(round(nv * 0.26)))
                fin = min(nv, ini + 14, fin)

            # 1) Graves y medios (0..4.0 kHz): promedio complejo coherente
            sub_low = z_ord[ini:fin, :idx_corte_agudos]
            z_low = np.mean(sub_low, axis=0)
            unit = sub_low / (np.abs(sub_low) + 1e-9)
            R = np.abs(np.mean(unit, axis=0))
            coh_frame[t_idx] = float(np.mean(R))
            gan = np.clip((R + 0.15) / (R + 0.22), 0.55, 1.0)
            Z_rec[:idx_corte_agudos, t_idx] = (z_low * gan).astype(np.complex64)

            # 2) Agudos (>4.0 kHz): magnitud mediana limpia + fase de la pista con menos voz en este frame
            mag_hi = np.median(m_ord[ini:fin, idx_corte_agudos:], axis=0)
            k_best = int(np.argmin(e_voz))
            fase_hi = np.angle(z_t[k_best, idx_corte_agudos:])
            Z_rec[idx_corte_agudos:, t_idx] = (mag_hi * np.exp(1j * fase_hi)).astype(np.complex64)

        coherencias.append(float(np.mean(coh_frame[n_val >= max(4, K // 2)])))
        salida[ch] = librosa.istft(Z_rec, hop_length=hop, window='hann', length=L)
        del Z, Z_rec

    return salida, {'coherencia_media_0_4khz': round(float(np.mean(coherencias)), 4)}


def detectar_y_recortar_loop(audio_st: np.ndarray, min_seg: float = 12.0, max_seg: float = 52.0):
    mono = 0.5 * (audio_st[0] + audio_st[1])
    L = len(mono)
    dur = L / SR
    max_s = min(max_seg, dur - 2.0)
    if max_s <= min_seg + 2.0:
        return audio_st.copy(), dur, 0.0

    sos = butter(4, [35.0, 800.0], btype='band', fs=SR, output='sos')
    x = sosfiltfilt(sos, mono)[::8]
    x = x - np.mean(x)
    sr_d = SR / 8.0

    n_fft = 1 << (2 * len(x) - 1).bit_length()
    X = np.fft.rfft(x, n=n_fft)
    ac = np.fft.irfft(X * np.conj(X), n=n_fft)[:len(x)]
    conteo = np.arange(len(x), 0, -1, dtype=np.float64)
    ac_norm = ac / (conteo * (ac[0] / len(x) + 1e-12))

    i_min = int(min_seg * sr_d)
    i_max = min(int(max_s * sr_d), len(x) - int(2.0 * sr_d))
    if i_max <= i_min:
        return audio_st.copy(), dur, 0.0

    ventana_ac = ac_norm[i_min:i_max]
    mejor_idx = i_min + int(np.argmax(ventana_ac))
    mejor_corr = float(ventana_ac[mejor_idx - i_min])
    periodo_muestras = int(round(mejor_idx * 8))

    best_p = periodo_muestras
    best_r = -1.0
    win_eval = min(SR * 8, L - best_p - 64)
    if win_eval > SR * 3:
        for dp in range(-48, 49):
            p = periodo_muestras + dp
            if p <= 0 or p + win_eval >= L:
                continue
            a = mono[:win_eval]
            b = mono[p:p + win_eval]
            r = float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-12))
            if r > best_r:
                best_r = r
                best_p = p

    xf = int(0.045 * SR)
    loop = audio_st[:, :best_p].copy()
    if best_p + xf <= L:
        cola = audio_st[:, best_p:best_p + xf]
        w = np.linspace(0.0, 1.0, xf)
        loop[:, :xf] = loop[:, :xf] * w + cola * (1.0 - w)

    return loop, best_p / SR, max(mejor_corr, best_r)


def normalizar_audio(audio_st: np.ndarray, rms_objetivo: float = 0.16) -> np.ndarray:
    rms = float(np.sqrt(np.mean(audio_st ** 2)) + 1e-12)
    out = audio_st / rms * rms_objetivo
    pico = float(np.max(np.abs(out)))
    if pico > 0.92:
        out = out / pico * 0.92
    return out


def descubrir_clusters(crudos: list, umbral_corr: float = 0.82, max_clusters: int = 2):
    """Descubre iterativamente los clusters más grandes de videos que comparten exactamente la misma música."""
    disponibles = list(range(len(crudos)))
    clusters = []

    for c_num in range(1, max_clusters + 1):
        if len(disponibles) < 5:
            break
        # Probar hasta 8 semillas distribuidas entre los disponibles
        paso = max(1, len(disponibles) // 8)
        semillas = disponibles[::paso][:8]
        mejor_ref = None
        mejor_matches = []

        for r_idx in semillas:
            _, _, ref_bajo = crudos[r_idx]
            matches = []
            for idx in disponibles:
                if idx == r_idx:
                    matches.append((idx, crudos[idx][0], 0, 0.0, 1.0, 1.0))
                    continue
                lag_i, d_sub, corr, esc = buscar_lag_submuestra(ref_bajo, crudos[idx][2], max_lag_seg=40.0)
                if corr >= umbral_corr:
                    matches.append((idx, crudos[idx][0], lag_i, d_sub, corr, esc))
            if len(matches) > len(mejor_matches):
                mejor_ref = r_idx
                mejor_matches = matches

        if not mejor_matches or len(mejor_matches) < 5:
            print(f'[dsp] Cluster #{c_num}: sin grupo suficientemente grande (< 5 pistas).')
            break

        # Quitar los miembros de este cluster de los disponibles para buscar el siguiente sonido
        usados = {m[0] for m in mejor_matches}
        disponibles = [i for i in disponibles if i not in usados]
        clusters.append((c_num, mejor_ref, mejor_matches))
        print(f'[dsp] Cluster #{c_num} encontrado: {len(mejor_matches)} pistas (ref: {crudos[mejor_ref][0][:45]}...)')

    return clusters


def actualizar_catalogo_musica(entradas: dict):
    ruta_cat = os.path.join('libreria', 'audio', 'catalogo.json')
    if os.path.exists(ruta_cat):
        with open(ruta_cat, encoding='utf-8') as f:
            cat = json.load(f)
    else:
        cat = {'version': 'catalogo_audio/1', 'vozPorDefecto': 'narrador_principal', 'musicaPorDefecto': None, 'voces': {}, 'musica': {}}

    cat['musica'] = entradas
    with open(ruta_cat, 'w', encoding='utf-8') as f:
        json.dump(cat, f, indent=2, ensure_ascii=False)
        f.write('\n')


def main():
    carpeta = os.path.join('referencias', 'Stupy_Doo_shorts')
    todos = sorted(glob.glob(os.path.join(carpeta, '*.mp4')), reverse=True)
    seleccion = todos[:MAX_CANDIDATOS]
    print(f'[dsp] Decodificando en paralelo {len(seleccion)} videos de {carpeta}...')

    with ThreadPoolExecutor(max_workers=6) as pool:
        resultados = list(pool.map(cargar_video, seleccion))
    crudos = [r for r in resultados if r is not None]
    print(f'[dsp] Audios válidos cargados: {len(crudos)} / {len(seleccion)}')

    clusters = descubrir_clusters(crudos, umbral_corr=0.82, max_clusters=2)
    if not clusters:
        raise RuntimeError('No se encontró ningún cluster de música común.')

    dir_out = os.path.join('libreria', 'audio', 'musica')
    os.makedirs(dir_out, exist_ok=True)
    catalogo_nuevo = {}

    for c_num, ref_idx, matches in clusters:
        ref_nom, ref_st, _ = crudos[ref_idx]
        L_ref = ref_st.shape[1]
        # Tomar hasta MAX_PISTAS_POR_CLUSTER ordenadas por mayor correlación
        top_matches = sorted(matches, key=lambda x: -x[4])[:MAX_PISTAS_POR_CLUSTER]
        print(f'\n=== PROCESANDO SONIDO #{c_num} ({len(top_matches)} de {len(matches)} pistas) ===')

        pistas_al, deltas_sub, mascaras = [], [], []
        for idx, nom, lag_i, d_sub, corr, esc in top_matches:
            al, mask = alinear_pista_entera(crudos[idx][1], lag_i, esc, L_ref)
            pistas_al.append(al)
            deltas_sub.append(d_sub)
            mascaras.append(mask)

        rec, info_dsp = reconstruir_stft_hibrido_limpio(pistas_al, deltas_sub, mascaras)

        cobertura = np.sum(np.stack(mascaras, axis=0), axis=0)
        umbral_cov = max(4, int(len(pistas_al) * 0.60))
        validos = np.where(cobertura >= umbral_cov)[0]
        i0 = min(int(validos[-1]) - SR * 12, int(validos[0]) + int(0.4 * SR))
        i1 = max(i0 + SR * 12, int(validos[-1]) - int(0.4 * SR))
        rec_limpia = normalizar_audio(rec[:, i0:i1].copy())

        nf = int(0.03 * SR)
        rampa = np.linspace(0.0, 1.0, nf)
        rec_limpia[:, :nf] *= rampa
        rec_limpia[:, -nf:] *= rampa[::-1]

        loop_st, dur_loop, corr_loop = detectar_y_recortar_loop(rec_limpia)
        loop_st = normalizar_audio(loop_st)

        pref = f'stupy_sonido_{c_num}'
        ruta_comp = os.path.join(dir_out, f'{pref}_completo.wav')
        ruta_loop = os.path.join(dir_out, f'{pref}_loop.wav')
        sf.write(ruta_comp, rec_limpia.T, SR, subtype='PCM_16')
        sf.write(ruta_loop, loop_st.T, SR, subtype='PCM_16')

        mono_out = 0.5 * (rec_limpia[0] + rec_limpia[1])
        tempo, _ = librosa.beat.beat_track(y=mono_out, sr=SR)
        bpm = round(float(np.atleast_1d(tempo)[0]), 1)
        cent = round(float(np.mean(librosa.feature.spectral_centroid(y=mono_out, sr=SR))), 1)
        rms_db = round(20.0 * np.log10(float(np.sqrt(np.mean(mono_out ** 2)) + 1e-9)), 1)

        catalogo_nuevo[f'{pref}_completo'] = {
            'nombre': f'Fondo Stupy Doo #{c_num} (completo, {len(pistas_al)} pistas)',
            'archivo': f'libreria/audio/musica/{pref}_completo.wav',
            'bpm': bpm,
            'loop': True,
            'volumenDb': -20,
            'notas': f'Consenso STFT híbrido anti-voz ({len(pistas_al)} pistas, corr>=0.82, coherencia={info_dsp["coherencia_media_0_4khz"]}). Ref: {ref_nom[:40]}.',
        }
        catalogo_nuevo[f'{pref}_loop'] = {
            'nombre': f'Fondo Stupy Doo #{c_num} (loop {dur_loop:.1f}s)',
            'archivo': f'libreria/audio/musica/{pref}_loop.wav',
            'bpm': bpm,
            'loop': True,
            'volumenDb': -20,
            'notas': f'Loop de {dur_loop:.2f} s (corr_loop={corr_loop:.3f}).',
        }

        print(f'  Coherencia fase : {info_dsp["coherencia_media_0_4khz"]} (0–4.0 kHz)')
        print(f'  Completo        : {ruta_comp} ({len(mono_out)/SR:.2f} s)')
        print(f'  Loop exacto     : {ruta_loop} ({dur_loop:.2f} s, corr_loop={corr_loop:.3f})')
        print(f'  BPM / Centroide : {bpm} BPM | {cent} Hz | RMS {rms_db} dBFS')

    # Limpiar archivos anteriores de la prueba anterior si quedaron
    for viejo in ['stupy_fondo_extraido_completo.wav', 'stupy_fondo_extraido_loop.wav']:
        rv = os.path.join(dir_out, viejo)
        if os.path.exists(rv):
            os.remove(rv)

    actualizar_catalogo_musica(catalogo_nuevo)
    print('\n[dsp] Catálogo libreria/audio/catalogo.json actualizado.')


if __name__ == '__main__':
    main()
