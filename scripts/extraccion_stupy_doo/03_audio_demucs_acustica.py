"""Fase 3: Separación neuronal de audio (Demucs htdemucs en GPU) + análisis acústico STFT/HPSS
SOLO sobre el grupo TOP_40. Guarda métricas en JSON y únicamente los stems de voz limpia de
los 15 mejores para referencia de voz, borrando todos los .wav temporales automáticamente."""
from __future__ import annotations

import json
import re
import subprocess
import tempfile
import time
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf
import torch
from demucs.apply import apply_model
from demucs.pretrained import get_model

SHORTS_DIR = Path(r"c:\Users\Jean\Desktop\VIDEOCODE\referencias\Stupy_Doo_shorts")
BASE_OUT = Path(r"c:\Users\Jean\Desktop\VIDEOCODE\referencias\Stupy_Doo_dataset")
GRUPOS_JSON = BASE_OUT / "raw_metadata" / "grupos_rendimiento.json"
OUT_DIR = BASE_OUT / "audio_analysis"
VOICE_STEMS_DIR = BASE_OUT / "audio_samples" / "voice_top15"

for d in (OUT_DIR, VOICE_STEMS_DIR):
    d.mkdir(parents=True, exist_ok=True)

ID_RE = re.compile(r"^(\d{8}) - (.+) \[([A-Za-z0-9_-]{11})\]\.mp4$")
SR_DEMUCS = 44100
SR_ANALYZE = 22050


def rms_db(x: np.ndarray) -> float:
    r = float(np.sqrt(np.mean(np.square(x)) + 1e-12))
    return round(20.0 * np.log10(r + 1e-12), 2)


def save_mp3_clip(audio: np.ndarray, sr: int, dest: Path) -> None:
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp_wav = Path(tf.name)
    try:
        sf.write(str(tmp_wav), audio, sr)
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(tmp_wav), "-b:a", "192k", str(dest)],
            check=True,
        )
    finally:
        tmp_wav.unlink(missing_ok=True)


def extract_wav_stereo(mp4_path: Path, wav_path: Path) -> None:
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(mp4_path),
            "-vn", "-acodec", "pcm_s16le", "-ar", str(SR_DEMUCS), "-ac", "2",
            str(wav_path),
        ],
        check=True,
    )


def analyze_video_audio(
    vid: str,
    rank: int,
    udate: str,
    title: str,
    mp4_path: Path,
    model,
    device: torch.device,
    save_voice_stem: bool,
) -> dict:
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp_wav = Path(tf.name)
    try:
        extract_wav_stereo(mp4_path, tmp_wav)
        wav_np, sr = sf.read(str(tmp_wav), dtype="float32", always_2d=True)
    finally:
        tmp_wav.unlink(missing_ok=True)

    wav_t = torch.from_numpy(wav_np.T).unsqueeze(0).to(device)
    with torch.no_grad():
        sources = apply_model(model, wav_t, device=device, shifts=1, split=True, overlap=0.25, progress=False)[0]

    src_names = list(model.sources)
    v_idx = src_names.index("vocals")
    vocals_st = sources[v_idx].cpu().numpy()  # (2, samples)
    bg_st = sum(sources[i].cpu().numpy() for i in range(len(src_names)) if i != v_idx)

    # Save clean voice stem ONLY for top 15 winners
    voice_stem_rel = None
    if save_voice_stem:
        stem_path = VOICE_STEMS_DIR / f"rank{rank:02d}_{vid}_vocals.mp3"
        save_mp3_clip(vocals_st.T, SR_DEMUCS, stem_path)
        voice_stem_rel = f"audio_samples/voice_top15/{stem_path.name}"

    vocals_m = librosa.resample(vocals_st.mean(axis=0), orig_sr=sr, target_sr=SR_ANALYZE)
    bg_m = librosa.resample(bg_st.mean(axis=0), orig_sr=sr, target_sr=SR_ANALYZE)
    duration_s = round(len(vocals_m) / SR_ANALYZE, 3)

    # 1. Voice metrics
    v_rms_db = rms_db(vocals_m)
    bg_rms_db = rms_db(bg_m)
    snr_db = round(v_rms_db - bg_rms_db, 2)

    hop = 512
    v_rms_frames = librosa.feature.rms(y=vocals_m, hop_length=hop)[0]
    v_active = v_rms_frames > (np.max(v_rms_frames) * 0.08 + 1e-5)
    voice_active_ratio = round(float(np.mean(v_active)), 3)

    f0 = librosa.yin(vocals_m, fmin=65, fmax=380, sr=SR_ANALYZE, hop_length=hop)
    valid_f0 = f0[v_active & (f0 > 70) & (f0 < 360)]
    if len(valid_f0) > 10:
        f0_mean = round(float(np.mean(valid_f0)), 1)
        f0_median = round(float(np.median(valid_f0)), 1)
        f0_std = round(float(np.std(valid_f0)), 1)
        f0_p10 = round(float(np.percentile(valid_f0, 10)), 1)
        f0_p90 = round(float(np.percentile(valid_f0, 90)), 1)
        f0_range_st = round(float(12.0 * np.log2(f0_p90 / max(f0_p10, 1.0))), 2)
    else:
        f0_mean = f0_median = f0_std = f0_p10 = f0_p90 = f0_range_st = 0.0

    # Per-second voice & background energy curve
    sec_count = max(1, int(np.ceil(duration_s)))
    timeline_1s = []
    for s in range(sec_count):
        a = int(s * SR_ANALYZE)
        b = min(len(vocals_m), int((s + 1) * SR_ANALYZE))
        if b <= a:
            break
        timeline_1s.append({
            "s": s,
            "v_db": rms_db(vocals_m[a:b]),
            "bg_db": rms_db(bg_m[a:b]),
        })

    # 2. STFT + HPSS on background (music bed vs percussive SFX)
    bg_harm, bg_perc = librosa.effects.hpss(bg_m, margin=2.0)
    harm_db = rms_db(bg_harm)
    perc_db = rms_db(bg_perc)

    try:
        tempo_arr, _ = librosa.beat.beat_track(y=bg_m, sr=SR_ANALYZE)
        bpm = round(float(np.atleast_1d(tempo_arr)[0]), 1)
    except Exception:
        bpm = 0.0

    harm_centroid = round(float(np.mean(librosa.feature.spectral_centroid(y=bg_harm, sr=SR_ANALYZE))), 1)

    onset_env = librosa.onset.onset_strength(y=bg_perc, sr=SR_ANALYZE, hop_length=hop)
    onset_frames = librosa.onset.onset_detect(
        onset_envelope=onset_env, sr=SR_ANALYZE, hop_length=hop,
        backtrack=False, delta=0.25, wait=int(0.35 * SR_ANALYZE / hop),
    )
    onset_times = librosa.frames_to_time(onset_frames, sr=SR_ANALYZE, hop_length=hop)
    perc_centroid_frames = librosa.feature.spectral_centroid(y=bg_perc, sr=SR_ANALYZE, hop_length=hop)[0]

    sfx_events = []
    for fr, t_s in zip(onset_frames, onset_times):
        strength = float(onset_env[min(fr, len(onset_env) - 1)])
        cent = float(perc_centroid_frames[min(fr, len(perc_centroid_frames) - 1)])
        sfx_type = "impact_low" if cent < 900 else ("pop_whoosh_mid" if cent < 2800 else "chime_high")
        sfx_events.append({
            "t_s": round(float(t_s), 3),
            "strength": round(strength, 2),
            "centroid_hz": round(cent, 1),
            "type": sfx_type,
        })
    sfx_events.sort(key=lambda x: x["t_s"])
    sfx_per_min = round((len(sfx_events) / duration_s) * 60, 1) if duration_s > 0 else 0.0

    return {
        "id": vid,
        "rank": rank,
        "grupo": "TOP_40",
        "upload_date": udate,
        "title": title,
        "duration_s": duration_s,
        "voice_stem_mp3": voice_stem_rel,
        "voice": {
            "rms_db": v_rms_db,
            "active_ratio": voice_active_ratio,
            "snr_vs_bg_db": snr_db,
            "f0_mean_hz": f0_mean,
            "f0_median_hz": f0_median,
            "f0_std_hz": f0_std,
            "f0_p10_hz": f0_p10,
            "f0_p90_hz": f0_p90,
            "f0_range_semitones": f0_range_st,
        },
        "background": {
            "rms_db": bg_rms_db,
            "harmonic_music_db": harm_db,
            "percussive_sfx_db": perc_db,
            "music_centroid_hz": harm_centroid,
            "estimated_bpm": bpm,
        },
        "sfx": {
            "count": len(sfx_events),
            "per_minute": sfx_per_min,
            "events": sfx_events,
        },
        "timeline_1s": timeline_1s,
    }


def main() -> None:
    if not GRUPOS_JSON.exists():
        raise FileNotFoundError(f"Ejecuta primero 02b_filtrar_top.py ({GRUPOS_JSON})")

    grupos = json.loads(GRUPOS_JSON.read_text(encoding="utf-8"))
    top40_ids = grupos["TOP_40_ids"]
    rank_map = {vid: idx for idx, vid in enumerate(top40_ids, 1)}

    mp4_map: dict[str, tuple[str, str, Path]] = {}
    for p in SHORTS_DIR.glob("*.mp4"):
        if re.search(r"\.f\d+\.mp4$", p.name):
            continue
        m = ID_RE.match(p.name)
        if m:
            mp4_map[m.group(3)] = (m.group(1), m.group(2), p)

    targets = []
    for vid in top40_ids:
        if vid not in mp4_map:
            continue
        rank = rank_map[vid]
        need_stem = rank <= 15
        stem_path = VOICE_STEMS_DIR / f"rank{rank:02d}_{vid}_vocals.mp3"
        json_path = OUT_DIR / f"{vid}.json"
        if not json_path.exists() or (need_stem and not stem_path.exists()):
            udate, title, path = mp4_map[vid]
            targets.append((vid, rank, udate, title, path, need_stem))

    print(f"[03_audio_TOP40] Objetivo TOP_40: {len(top40_ids)} | Pendientes: {len(targets)}", flush=True)
    if not targets:
        return

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"[03_audio_TOP40] Cargando Demucs htdemucs en {device}...", flush=True)
    model = get_model("htdemucs")
    model.to(device)
    model.eval()

    t0 = time.perf_counter()
    for idx, (vid, rank, udate, title, path, need_stem) in enumerate(targets, 1):
        try:
            res = analyze_video_audio(vid, rank, udate, title, path, model, device, need_stem)
            (OUT_DIR / f"{vid}.json").write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
            if idx % 5 == 0 or idx == len(targets):
                elapsed = time.perf_counter() - t0
                rate = idx / elapsed if elapsed > 0 else 0
                eta = (len(targets) - idx) / rate if rate > 0 else 0
                print(
                    f"[03_audio_TOP40] {idx}/{len(targets)} (#{rank:02d} {vid}) | "
                    f"F0={res['voice']['f0_mean_hz']}Hz | SNR={res['voice']['snr_vs_bg_db']}dB | "
                    f"SFX={res['sfx']['count']} | stem={'SI' if need_stem else 'NO'} | ETA={eta/60:.1f} min",
                    flush=True,
                )
        except Exception as e:
            print(f"[03_audio_TOP40] ERROR en {vid}: {e}", flush=True)


if __name__ == "__main__":
    main()
