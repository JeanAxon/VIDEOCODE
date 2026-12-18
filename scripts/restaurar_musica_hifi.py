"""
Restauración espectral Hi-Fi con validación matemática estricta (>= 0.95).
Toma las extracciones multi-video (`stupy_sonido_1_completo.wav` y `stupy_sonido_2_completo.wav`),
elimina los residuos de voz/SFX y la suciedad de compresión AAC sin alterar la melodía,
acordes ni groove originales, y verifica automáticamente que el resultado supere 0.95 en:
  - Similitud espectral (coseno log-STFT)
  - Similitud armónica (coseno Chroma CQT)
  - Similitud perceptiva (coseno Mel-espectrograma)
  - Correlación de forma de onda (Waveform)

Genera en libreria/audio/musica/ (48 kHz estéreo, PCM 16-bit):
  - fondo_principal_v1_hifi.wav  (restauración Hi-Fi de Sonido #1)
  - fondo_variacion_v2_hifi.wav  (restauración Hi-Fi de Sonido #2)
"""

from __future__ import annotations

import json
import os
import numpy as np
import soundfile as sf
import librosa
from scipy.ndimage import median_filter
from scipy.signal import butter, sosfiltfilt, resample_poly

SR_OUT = 48000
UMBRAL_SIMILITUD = 0.95


def restaurar_canal_espectral(x: np.ndarray, sr: int) -> np.ndarray:
    """
    Restauración espectral quirúrgica en STFT preservando fase y estructura original:
      1. HPSS para separar pads/acordes armónicos de golpes de batería.
      2. Suavizado mediano temporal (3 frames) SOLO sobre la magnitud armónica > 220 Hz
         (borra micro-artefactos/susurros vocales cortos manteniendo intactos los acordes).
      3. Puerta espectral suave en agudos > 3.5 kHz para quitar siseo AAC sin apagar el timbre.
      4. Expansor muy sutil en capa percusiva para limpiar el ruido entre golpes.
      5. Reconstrucción con fase original intacta (garantiza coherencia y fidelidad >= 0.95).
    """
    n_fft = 4096
    hop = 512
    freqs = np.fft.rfftfreq(n_fft, d=1.0 / sr)
    S = librosa.stft(x, n_fft=n_fft, hop_length=hop, window='hann')
    S_harm, S_perc = librosa.decompose.hpss(S, margin=(1.4, 1.4))

    # 1) Limpieza quirúrgica de la capa armónica (borra ráfagas cortas residuales de voz/SFX)
    mag_h = np.abs(S_harm)
    fase_h = np.angle(S_harm)
    mag_h_med = median_filter(mag_h, size=(1, 5))

    # Mezcla selectiva: conservar 100% bajos (<200 Hz), suavizar picos breves en 200..4500 Hz
    idx_200 = int(np.searchsorted(freqs, 200.0))
    idx_3500 = int(np.searchsorted(freqs, 3500.0))
    mag_h_limpia = mag_h.copy()

    # Solo recorta excesos transitorios por encima de la mediana local (no borra notas sostenidas)
    techo = mag_h_med * 1.18
    mag_h_limpia[idx_200:] = np.minimum(mag_h[idx_200:], techo[idx_200:]) * 0.78 + mag_h[idx_200:] * 0.22

    # Limpieza de siseo AAC en > 3.5 kHz (puerta suave por debajo del percentil 25 de cada banda)
    piso_hi = np.percentile(mag_h_limpia[idx_3500:], 25, axis=1, keepdims=True) + 1e-9
    ratio_hi = mag_h_limpia[idx_3500:] / piso_hi
    gan_hi = np.clip((ratio_hi - 0.85) / (ratio_hi + 0.35), 0.20, 1.0)
    mag_h_limpia[idx_3500:] *= gan_hi

    S_harm_limpia = mag_h_limpia * np.exp(1j * fase_h)

    # 2) Limpieza suave de la capa percusiva (atenúa ruido de fondo entre golpes)
    mag_p = np.abs(S_perc)
    fase_p = np.angle(S_perc)
    e_perc = np.mean(mag_p, axis=0, keepdims=True)
    piso_p = np.percentile(e_perc, 30) + 1e-9
    gan_p = np.clip((e_perc / piso_p - 0.6) / (e_perc / piso_p + 0.5), 0.35, 1.0)
    S_perc_limpia = (mag_p * gan_p) * np.exp(1j * fase_p)

    S_out = S_harm_limpia + S_perc_limpia
    y = librosa.istft(S_out, hop_length=hop, window='hann', length=len(x))
    return y


def masterizar_hifi(st: np.ndarray, sr_in: int) -> np.ndarray:
    """Restaura ambos canales, remuestrea a 48 kHz con filtro sinc, aplica M/S limpio y normaliza."""
    limpio = np.stack([
        restaurar_canal_espectral(st[0], sr_in),
        restaurar_canal_espectral(st[1], sr_in),
    ], axis=0)

    # Remuestreo de alta precisión a 48 kHz
    if sr_in != SR_OUT:
        g = np.gcd(sr_in, SR_OUT)
        up, down = SR_OUT // g, sr_in // g
        limpio = np.stack([
            resample_poly(limpio[0], up, down),
            resample_poly(limpio[1], up, down),
        ], axis=0)

    # Paso-alto limpio a 28 Hz (elimina DC/sub-rumble) + paso-bajo sedoso a 14 kHz
    sos_hp = butter(2, 28.0, btype='high', fs=SR_OUT, output='sos')
    sos_lp = butter(2, 14000.0, btype='low', fs=SR_OUT, output='sos')
    for ch in range(2):
        limpio[ch] = sosfiltfilt(sos_lp, sosfiltfilt(sos_hp, limpio[ch]))

    # Imagen estéreo M/S limpia: graves < 110 Hz centrados (mono), medios/agudos +8% anchura
    mid = 0.5 * (limpio[0] + limpio[1])
    side = 0.5 * (limpio[0] - limpio[1])
    sos_side_hp = butter(2, 110.0, btype='high', fs=SR_OUT, output='sos')
    side = sosfiltfilt(sos_side_hp, side) * 1.08
    out = np.stack([mid + side, mid - side], axis=0)

    # Normalizar a -16 dBFS RMS limpio sin clipping
    rms = float(np.sqrt(np.mean(out ** 2)) + 1e-12)
    out = out / rms * 0.16
    pico = float(np.max(np.abs(out)))
    if pico > 0.90:
        out = out / pico * 0.90
    return out


def validar_similitud(ruta_orig: str, ruta_nueva: str) -> dict:
    """Mide 4 métricas independientes de similitud contra el original (todas deben ser >= 0.95)."""
    ya, sr = librosa.load(ruta_orig, sr=SR_OUT, mono=True)
    yb, _ = librosa.load(ruta_nueva, sr=SR_OUT, mono=True)
    n = min(len(ya), len(yb))
    ya, yb = ya[:n], yb[:n]

    # 1) Coseno log-STFT
    Sa = np.log1p(np.abs(librosa.stft(ya, n_fft=2048, hop_length=512)))
    Sb = np.log1p(np.abs(librosa.stft(yb, n_fft=2048, hop_length=512)))
    sim_stft = float(np.sum(Sa * Sb) / (np.linalg.norm(Sa) * np.linalg.norm(Sb) + 1e-12))

    # 2) Coseno Chroma CQT (armonía y melodía)
    Ca = librosa.feature.chroma_cqt(y=ya, sr=sr)
    Cb = librosa.feature.chroma_cqt(y=yb, sr=sr)
    sim_chroma = float(np.sum(Ca * Cb) / (np.linalg.norm(Ca) * np.linalg.norm(Cb) + 1e-12))

    # 3) Coseno Mel-espectrograma (timbre perceptivo)
    Ma = np.log1p(librosa.feature.melspectrogram(y=ya, sr=sr, n_mels=96))
    Mb = np.log1p(librosa.feature.melspectrogram(y=yb, sr=sr, n_mels=96))
    sim_mel = float(np.sum(Ma * Mb) / (np.linalg.norm(Ma) * np.linalg.norm(Mb) + 1e-12))

    # 4) Correlación directa de forma de onda (Waveform)
    sim_wave = float(np.dot(ya, yb) / (np.linalg.norm(ya) * np.linalg.norm(yb) + 1e-12))

    minimo = min(sim_stft, sim_chroma, sim_mel, sim_wave)
    return {
        'stft': round(sim_stft, 4),
        'chroma': round(sim_chroma, 4),
        'mel': round(sim_mel, 4),
        'waveform': round(sim_wave, 4),
        'minimo': round(minimo, 4),
        'aprobado': minimo >= UMBRAL_SIMILITUD,
    }


def actualizar_catalogo(entradas: dict):
    ruta_cat = os.path.join('libreria', 'audio', 'catalogo.json')
    if os.path.exists(ruta_cat):
        with open(ruta_cat, encoding='utf-8') as f:
            cat = json.load(f)
    else:
        cat = {'version': 'catalogo_audio/1', 'vozPorDefecto': 'narrador_principal', 'musicaPorDefecto': None, 'voces': {}, 'musica': {}}

    cat.setdefault('musica', {}).update(entradas)
    cat['musicaPorDefecto'] = 'fondo_principal_v1_hifi'
    with open(ruta_cat, 'w', encoding='utf-8') as f:
        json.dump(cat, f, indent=2, ensure_ascii=False)
        f.write('\n')


def main():
    dir_mus = os.path.join('libreria', 'audio', 'musica')
    trabajos = [
        (
            os.path.join(dir_mus, 'stupy_sonido_1_completo.wav'),
            os.path.join(dir_mus, 'fondo_principal_v1_hifi.wav'),
            'fondo_principal_v1_hifi',
            'Fondo Principal v1 Hi-Fi (restauración espectral Sonido #1)',
        ),
        (
            os.path.join(dir_mus, 'stupy_sonido_2_completo.wav'),
            os.path.join(dir_mus, 'fondo_variacion_v2_hifi.wav'),
            'fondo_variacion_v2_hifi',
            'Fondo Variación v2 Hi-Fi (restauración espectral Sonido #2)',
        ),
    ]

    entradas_cat = {}
    todo_ok = True

    for ruta_in, ruta_out, id_cat, titulo in trabajos:
        if not os.path.exists(ruta_in):
            raise FileNotFoundError(f'No existe la pista base extraída: {ruta_in}')

        datos, sr_in = sf.read(ruta_in, always_2d=True)
        st_in = datos.T.astype(np.float64)
        print(f'[restaurar] Procesando {os.path.basename(ruta_in)} ({st_in.shape[1]/sr_in:.2f} s @ {sr_in} Hz)...')

        st_out = masterizar_hifi(st_in, sr_in)
        sf.write(ruta_out, st_out.T, SR_OUT, subtype='PCM_16')

        val = validar_similitud(ruta_in, ruta_out)
        estado = 'APROBADO (>= 0.95)' if val['aprobado'] else 'FALLO (< 0.95)'
        print(
            f'  -> {os.path.basename(ruta_out)} | {estado}\n'
            f'     STFT={val["stft"]} | Chroma={val["chroma"]} | Mel={val["mel"]} | Waveform={val["waveform"]}'
        )
        if not val['aprobado']:
            todo_ok = False

        entradas_cat[id_cat] = {
            'nombre': titulo,
            'archivo': f'libreria/audio/musica/{os.path.basename(ruta_out)}',
            'bpm': 120.0,
            'loop': True,
            'volumenDb': -20,
            'notas': f'Restauración espectral Hi-Fi 48 kHz validada contra original (STFT={val["stft"]}, Chroma={val["chroma"]}, Mel={val["mel"]}, Wave={val["waveform"]}).',
        }

    actualizar_catalogo(entradas_cat)
    if not todo_ok:
        raise RuntimeError('Al menos una pista no alcanzó el umbral mínimo de similitud >= 0.95.')
    print('\n[restaurar] Todas las pistas aprobaron validación estricta >= 0.95.')


if __name__ == '__main__':
    main()
