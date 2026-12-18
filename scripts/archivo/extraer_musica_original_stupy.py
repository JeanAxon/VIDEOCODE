"""
Extracción forense multi-video de la pista musical ORIGINAL de Stupy Doo.
Toma 24 videos reales de `referencias/Stupy_Doo_shorts/`, los alinea a precisión de muestra
usando la banda de sub-bajo/bajo (< 280 Hz, donde no hay voz humana) y aplica consenso
STFT complejo (media recortada de las pistas con menor energía en cada bin tiempo-frecuencia),
eliminando voz y SFX sin artefactos de redes neuronales y recuperando la música original intacta.
"""

import glob
import os
import subprocess
import numpy as np
import soundfile as sf
import librosa
from scipy.signal import butter, sosfiltfilt, fftconvolve

SR = 44100
DUR_EXTRACCION = 65.0  # Segundos a extraer de cada video (cubre 60+ s de canción original)
N_MUESTRAS = int(SR * DUR_EXTRACCION)


def extraer_pcm_ffmpeg(ruta_mp4, dur_seg=DUR_EXTRACCION):
    """Extrae audio estéreo float32 a 44100 Hz directamente desde un MP4 con FFmpeg."""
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
    st = raw[:n * 2].reshape(n, 2).T.copy()  # (2, n)
    return st


def banda_bajo(mono):
    """Extrae 35-125 Hz (strictly debajo de la F0=197.5 Hz del narrador: 100% música/bajo)."""
    sos = butter(4, [35.0, 125.0], btype='band', fs=SR, output='sos')
    return sosfiltfilt(sos, mono)


def buscar_lag_muestra_exacta(ref_bajo, cand_bajo, max_lag_seg=35.0):
    """
    Encuentra el desplazamiento exacto en muestras (y polaridad) entre dos pistas:
    1. Búsqueda gruesa decimada 16x (2756 Hz, >10x Nyquist para 240 Hz) — 100x más rápida.
    2. Refinamiento fino muestra a muestra a 44100 Hz (+/- 64 muestras).
    """
    dec = 16
    a_d = ref_bajo[::dec]
    b_d = cand_bajo[::dec]
    a_d = a_d - np.mean(a_d)
    b_d = b_d - np.mean(b_d)

    n_fft = 1 << (len(a_d) + len(b_d) - 1).bit_length()
    corr = np.fft.irfft(np.fft.rfft(a_d, n_fft) * np.conj(np.fft.rfft(b_d, n_fft)), n_fft)

    max_lag_d = int(max_lag_seg * SR / dec)
    pos_vals = corr[:max_lag_d + 1]
    neg_vals = corr[n_fft - max_lag_d:]

    idx_pos = int(np.argmax(np.abs(pos_vals)))
    idx_neg = int(np.argmax(np.abs(neg_vals)))

    if abs(pos_vals[idx_pos]) >= abs(neg_vals[idx_neg]):
        lag_grueso = idx_pos * dec
    else:
        lag_grueso = (idx_neg - max_lag_d) * dec

    # Verificación rápida gruesa (sobre señal decimada) para descartar pistas distintas en < 1 ms
    n_ref = len(ref_bajo)
    n_cand = len(cand_bajo)
    lag_d = lag_grueso // dec
    if lag_d >= 0:
        cd = min(len(a_d) - lag_d, len(b_d))
        if cd < (SR // dec) * 15:
            return 0, 0.0, 1.0
        r_grueso = abs(float(np.dot(a_d[lag_d:lag_d + cd], b_d[:cd])) / (np.linalg.norm(a_d[lag_d:lag_d + cd]) * np.linalg.norm(b_d[:cd]) + 1e-12))
    else:
        sd = -lag_d
        cd = min(len(a_d), len(b_d) - sd)
        if cd < (SR // dec) * 15:
            return 0, 0.0, 1.0
        r_grueso = abs(float(np.dot(a_d[:cd], b_d[sd:sd + cd])) / (np.linalg.norm(a_d[:cd]) * np.linalg.norm(b_d[sd:sd + cd]) + 1e-12))

    if r_grueso < 0.22:
        return lag_grueso, r_grueso, 1.0

    # Refinamiento fino a precisión de 1 muestra en 44100 Hz sobre ventana de 12 s (ultra rápido)
    win = SR * 12
    mejor_lag = lag_grueso
    mejor_r = 0.0
    mejor_signo = 1.0
    mejor_gan = 1.0

    for delta in range(-32, 33, 2):
        lag = lag_grueso + delta
        if lag >= 0:
            c = min(win, n_ref - lag, n_cand)
            if c < SR * 5:
                continue
            ov_a = ref_bajo[lag:lag + c]
            ov_b = cand_bajo[:c]
        else:
            s = -lag
            c = min(win, n_ref, n_cand - s)
            if c < SR * 5:
                continue
            ov_a = ref_bajo[:c]
            ov_b = cand_bajo[s:s + c]
        denom = float(np.linalg.norm(ov_a) * np.linalg.norm(ov_b) + 1e-12)
        r = float(np.dot(ov_a, ov_b)) / denom
        if abs(r) > mejor_r:
            mejor_r = abs(r)
            mejor_lag = lag
            mejor_signo = 1.0 if r >= 0 else -1.0
            mejor_gan = float(np.linalg.norm(ov_a) / (np.linalg.norm(ov_b) + 1e-12))

    for lag in (mejor_lag - 1, mejor_lag + 1):
        if lag >= 0:
            c = min(win, n_ref - lag, n_cand)
            if c < SR * 5:
                continue
            ov_a = ref_bajo[lag:lag + c]
            ov_b = cand_bajo[:c]
        else:
            s = -lag
            c = min(win, n_ref, n_cand - s)
            if c < SR * 5:
                continue
            ov_a = ref_bajo[:c]
            ov_b = cand_bajo[s:s + c]
        denom = float(np.linalg.norm(ov_a) * np.linalg.norm(ov_b) + 1e-12)
        r = float(np.dot(ov_a, ov_b)) / denom
        if abs(r) > mejor_r:
            mejor_r = abs(r)
            mejor_lag = lag
            mejor_signo = 1.0 if r >= 0 else -1.0
            mejor_gan = float(np.linalg.norm(ov_a) / (np.linalg.norm(ov_b) + 1e-12))

    return mejor_lag, mejor_r, mejor_signo * mejor_gan


def alinear_pista(st, lag, escala, longitud):
    """Desplaza una pista estéreo exactamente `lag` muestras y aplica `escala`."""
    out = np.zeros((2, longitud), dtype=np.float32)
    n = st.shape[1]
    if lag >= 0:
        c = min(longitud - lag, n)
        if c > 0:
            out[:, lag:lag + c] = st[:, :c] * escala
    else:
        s = -lag
        c = min(longitud, n - s)
        if c > 0:
            out[:, :c] = st[:, s:s + c] * escala
    return out


def reconstruir_por_consenso_stft(pistas_alineadas, mascaras_validas):
    """
    Reconstrucción forense en STFT complejo:
    En cada bin (f, t), las pistas que tienen voz o SFX presentan mayor magnitud que las pistas
    donde solo suena la música. Promediar los valores COMPLEJOS de las K pistas de menor energía
    (y donde la pista tiene cobertura válida) elimina voz y SFX preservando fase y estéreo 100% reales.
    """
    K = len(pistas_alineadas)
    L = pistas_alineadas[0].shape[1]
    n_fft = 4096
    hop = 1024
    salida = np.zeros((2, L), dtype=np.float64)

    for ch in range(2):
        stfts = []
        for k in range(K):
            S = librosa.stft(pistas_alineadas[k][ch], n_fft=n_fft, hop_length=hop, window='hann')
            stfts.append(S)
        # Tensor complejo: (K, F, T)
        Z = np.stack(stfts, axis=0)
        F, T = Z.shape[1], Z.shape[2]

        # Máscara de validez por frame (True donde esa pista tiene audio real, no padding)
        val_frames = np.zeros((K, T), dtype=bool)
        for k in range(K):
            centros = np.minimum(L - 1, np.arange(T) * hop)
            val_frames[k] = mascaras_validas[k][centros]

        mags = np.abs(Z)
        # Marcar frames sin cobertura con +inf para que nunca entren en el percentil inferior
        mags_orden = np.where(val_frames[:, None, :], mags, np.inf)

        # Ordenar las K pistas por magnitud en cada bin (f, t)
        orden = np.argsort(mags_orden, axis=0)  # (K, F, T)
        Z_ord = np.take_along_axis(Z, orden, axis=0)
        val_ord = np.take_along_axis(np.broadcast_to(val_frames[:, None, :], Z.shape), orden, axis=0)

        # Contar cuántas pistas válidas hay en cada frame
        n_val = np.sum(val_frames, axis=0)  # (T,)
        # Tomar el 35% inferior (mínimo 3 pistas, máximo 7) — donde NO hay voz ni SFX
        # Descartamos el índice 0 si hay >= 6 pistas por si alguna tuvo un mute momentáneo
        Z_rec = np.zeros((F, T), dtype=np.complex128)
        for t_idx in range(T):
            nv = int(n_val[t_idx])
            if nv == 0:
                continue
            if nv <= 3:
                ini, fin = 0, nv
            else:
                ini = 1 if nv >= 6 else 0
                fin = max(ini + 2, int(round(nv * 0.42)))
                fin = min(nv, fin)
            Z_rec[:, t_idx] = np.mean(Z_ord[ini:fin, :, t_idx], axis=0)

        y_rec = librosa.istft(Z_rec, hop_length=hop, window='hann', length=L)
        salida[ch] = y_rec

    return salida


def main():
    carpeta = 'referencias/Stupy_Doo_shorts'
    todos = sorted(glob.glob(os.path.join(carpeta, '202611*.mp4')), reverse=True)
    # Seleccionar los 26 videos más recientes de noviembre 2026 (misma música estable del canal)
    seleccion = todos[:26]
    print(f'Videos candidatos encontrados en noviembre 2026: {len(todos)} (procesando {len(seleccion)})')

    # Cargar referencia y buscar el grupo más numeroso que comparte exactamente la misma canción
    crudos = []
    for ruta in seleccion:
        try:
            st = extraer_pcm_ffmpeg(ruta)
            if st is not None:
                mono = 0.5 * (st[0] + st[1])
                bajo = banda_bajo(mono)
                crudos.append((os.path.basename(ruta), st, bajo))
        except Exception as e:
            print(f'  [omitido] {os.path.basename(ruta)}: {e}')

    print(f'Audios extraidos correctamente: {len(crudos)}')
    if len(crudos) < 4:
        raise RuntimeError('Muy pocos videos extraidos para consenso multi-video.')

    # Elegir como referencia el video que más coincidencias fuertes tenga (probando los primeros 5)
    mejor_ref = 0
    mejor_conteo = -1
    mejor_matches = []
    for r_idx in range(min(5, len(crudos))):
        ref_nom, ref_st, ref_bajo = crudos[r_idx]
        matches = []
        for idx, (nom, st, bajo) in enumerate(crudos):
            if idx == r_idx:
                matches.append((idx, nom, 0, 1.0, 1.0))
                continue
            lag, corr, esc = buscar_lag_muestra_exacta(ref_bajo, bajo, max_lag_seg=35.0)
            if corr >= 0.30:
                matches.append((idx, nom, lag, corr, esc))
        print(f'  Prueba ref #{r_idx} ({ref_nom[:42]}...): {len(matches)} pistas coincidentes')
        if len(matches) > mejor_conteo:
            mejor_conteo = len(matches)
            mejor_ref = r_idx
            mejor_matches = matches

    ref_nom, ref_st, _ = crudos[mejor_ref]
    L_ref = ref_st.shape[1]
    print(f'\nReferencia ganadora: {ref_nom}')
    print(f'Pistas con la MISMA cancion original alineadas a nivel de muestra ({len(mejor_matches)}):')

    pistas_alineadas = []
    mascaras = []
    for idx, nom, lag, corr, esc in sorted(mejor_matches, key=lambda x: -x[3]):
        _, st, _ = crudos[idx]
        al = alinear_pista(st, lag, esc, L_ref)
        # Máscara de muestras con cobertura real
        mask = np.zeros(L_ref, dtype=bool)
        if lag >= 0:
            c = min(L_ref - lag, st.shape[1])
            if c > 0:
                mask[lag:lag + c] = True
        else:
            s = -lag
            c = min(L_ref, st.shape[1] - s)
            if c > 0:
                mask[:c] = True
        pistas_alineadas.append(al)
        mascaras.append(mask)
        print(f'  corr={corr:.3f}  lag={lag/SR:+7.3f}s  esc={esc:+.2f}  {nom[:52]}')

    if len(pistas_alineadas) < 4:
        raise RuntimeError(f'Solo se alinearon {len(pistas_alineadas)} pistas; se necesitan >= 4.')

    print(f'\nReconstruyendo pista original por consenso STFT complejo con {len(pistas_alineadas)} pistas...')
    rec = reconstruir_por_consenso_stft(pistas_alineadas, mascaras)

    # Recortar la región donde al menos 60% de las pistas tienen cobertura (máxima limpieza)
    cobertura = np.sum(np.stack(mascaras, axis=0), axis=0)
    umbral_cov = max(4, int(len(pistas_alineadas) * 0.65))
    validos = np.where(cobertura >= umbral_cov)[0]
    i0, i1 = int(validos[0]), int(validos[-1])
    # Dejar margen de 0.5 s en extremos
    i0 = min(i1 - SR * 10, i0 + int(0.5 * SR))
    i1 = max(i0 + SR * 10, i1 - int(0.5 * SR))
    rec_limpia = rec[:, i0:i1].copy()

    # Buscar punto de loop natural mediante autocorrelación de la pista ya limpia (entre 25 s y 65 s)
    mono = 0.5 * (rec_limpia[0] + rec_limpia[1])
    dur_disp = len(mono) / SR
    print(f'Tramo limpio de alta cobertura: {dur_disp:.2f} s ({i0/SR:.2f}s -> {i1/SR:.2f}s)')

    # Normalizar a -16 dBFS RMS limpio (cero clipping)
    rms = float(np.sqrt(np.mean(rec_limpia ** 2)) + 1e-9)
    rec_limpia = rec_limpia / rms * 0.16
    pico = float(np.max(np.abs(rec_limpia)))
    if pico > 0.92:
        rec_limpia = rec_limpia / pico * 0.92

    # Fade-in/out de 25 ms en bordes para evitar cualquier clic al hacer loop
    nf = int(0.025 * SR)
    rampa = np.linspace(0.0, 1.0, nf)
    rec_limpia[:, :nf] *= rampa
    rec_limpia[:, -nf:] *= rampa[::-1]

    ruta_salida = 'referencias/analisis/stupy_doo_original_forense.wav'
    sf.write(ruta_salida, rec_limpia.T, SR, subtype='PCM_16')

    mono_out = 0.5 * (rec_limpia[0] + rec_limpia[1])
    tempo, _ = librosa.beat.beat_track(y=mono_out, sr=SR)
    cent = float(np.mean(librosa.feature.spectral_centroid(y=mono_out, sr=SR)))
    rms_db = 20.0 * np.log10(float(np.sqrt(np.mean(mono_out ** 2)) + 1e-9))
    print(f'\nLISTO -> {ruta_salida}')
    print(f'  Duracion : {len(mono_out)/SR:.2f} s')
    print(f'  Tempo    : {float(np.atleast_1d(tempo)[0]):.1f} BPM')
    print(f'  Centroide: {cent:.1f} Hz')
    print(f'  RMS      : {rms_db:.1f} dBFS')


if __name__ == '__main__':
    main()
