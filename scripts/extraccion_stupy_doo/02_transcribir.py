"""Fase 2: Transcripción con timestamps palabra por palabra usando faster-whisper en GPU."""
from __future__ import annotations

import json
import os
import re
import time
from pathlib import Path

# Registrar DLLs CUDA de PyTorch para que ctranslate2/faster-whisper encuentre cublas64_12.dll
import torch
_torch_lib = Path(torch.__file__).parent / "lib"
if _torch_lib.exists():
    os.environ["PATH"] = str(_torch_lib) + os.pathsep + os.environ.get("PATH", "")
    # add_dll_directory solo existe en Windows; en Linux/macOS no hace falta.
    if hasattr(os, "add_dll_directory"):
        os.add_dll_directory(str(_torch_lib))

from faster_whisper import WhisperModel

RAIZ = Path(__file__).resolve().parents[2]
SHORTS_DIR = RAIZ / "referencias" / "Stupy_Doo_shorts"
OUT_DIR = RAIZ / "referencias" / "Stupy_Doo_dataset" / "transcripts"
OUT_DIR.mkdir(parents=True, exist_ok=True)

ID_RE = re.compile(r"^(\d{8}) - (.+) \[([A-Za-z0-9_-]{11})\]\.mp4$")


def main() -> None:
    files = []
    for p in sorted(SHORTS_DIR.glob("*.mp4")):
        if re.search(r"\.f\d+\.mp4$", p.name):
            continue
        m = ID_RE.match(p.name)
        if m:
            files.append((m.group(3), m.group(1), m.group(2), p))

    pending = [f for f in files if not (OUT_DIR / f"{f[0]}.json").exists()]
    print(f"[02_transcribir] Total: {len(files)} | Pendientes: {len(pending)}", flush=True)
    if not pending:
        return

    print("[02_transcribir] Cargando WhisperModel('medium', cuda, int8_float16)...", flush=True)
    model = WhisperModel("medium", device="cuda", compute_type="int8_float16")
    t0 = time.perf_counter()

    for idx, (vid, udate, title, path) in enumerate(pending, 1):
        try:
            segs_iter, info = model.transcribe(
                str(path),
                language="es",
                word_timestamps=True,
                vad_filter=True,
                vad_parameters={"min_silence_duration_ms": 250},
                beam_size=3,
            )
            segments = []
            words = []
            full_parts = []
            for seg in segs_iter:
                seg_text = seg.text.strip()
                full_parts.append(seg_text)
                seg_words = []
                if seg.words:
                    for w in seg.words:
                        wd = {
                            "w": w.word.strip(),
                            "s": round(w.start, 3),
                            "e": round(w.end, 3),
                            "p": round(w.probability, 3),
                        }
                        seg_words.append(wd)
                        words.append(wd)
                segments.append({
                    "s": round(seg.start, 3),
                    "e": round(seg.end, 3),
                    "text": seg_text,
                })

            full_text = " ".join(full_parts).strip()
            duration = round(info.duration, 3) if info.duration else 0.0
            word_count = len(words)
            wpm = round((word_count / duration) * 60, 1) if duration > 0 else 0.0

            hook_3s = " ".join(w["w"] for w in words if w["s"] <= 3.0).strip()
            hook_5s = " ".join(w["w"] for w in words if w["s"] <= 5.0).strip()

            pauses = []
            speech_time = 0.0
            for i, w in enumerate(words):
                speech_time += max(0.0, w["e"] - w["s"])
                if i > 0:
                    gap = w["s"] - words[i - 1]["e"]
                    if gap >= 0.30:
                        pauses.append({
                            "at_s": round(words[i - 1]["e"], 3),
                            "dur_s": round(gap, 3),
                        })

            sentences = [s.strip() for s in re.split(r"[.!?¿¡]+", full_text) if s.strip()]
            avg_words_per_sentence = round(word_count / len(sentences), 1) if sentences else 0.0

            out = {
                "id": vid,
                "upload_date": udate,
                "title": title,
                "duration_s": duration,
                "language_prob": round(info.language_probability, 3),
                "full_text": full_text,
                "hook_3s": hook_3s,
                "hook_5s": hook_5s,
                "metrics": {
                    "word_count": word_count,
                    "wpm": wpm,
                    "speech_ratio": round(speech_time / duration, 3) if duration > 0 else 0.0,
                    "sentence_count": len(sentences),
                    "avg_words_per_sentence": avg_words_per_sentence,
                    "pause_count_ge_300ms": len(pauses),
                    "avg_pause_s": round(sum(p["dur_s"] for p in pauses) / len(pauses), 3) if pauses else 0.0,
                    "max_pause_s": round(max((p["dur_s"] for p in pauses), default=0.0), 3),
                },
                "pauses": pauses,
                "segments": segments,
                "words": words,
            }
            (OUT_DIR / f"{vid}.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
            if idx % 10 == 0 or idx == len(pending):
                elapsed = time.perf_counter() - t0
                rate = idx / elapsed if elapsed > 0 else 0
                eta = (len(pending) - idx) / rate if rate > 0 else 0
                print(f"[02_transcribir] {idx}/{len(pending)} ({vid}) | WPM={wpm} | ETA={eta/60:.1f} min", flush=True)
        except Exception as e:
            print(f"[02_transcribir] ERROR en {vid}: {e}", flush=True)


if __name__ == "__main__":
    main()
