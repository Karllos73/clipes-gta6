"""usage: words.py out.json clip1.mp4 clip2.mp4 ...  -> word-level timestamps (faster-whisper, pt)."""
import sys, os, subprocess, json
import numpy as np
from faster_whisper import WhisperModel

out = sys.argv[1]
model = WhisperModel(os.environ.get("WHISPER_MODELO", r"C:/Users/Pichau/Downloads/clipes-gta6/modelo-pt"), device="cpu", compute_type="int8", cpu_threads=int(os.environ.get("WHISPER_THREADS", "10")))
res = json.load(open(out, encoding="utf8")) if os.path.exists(out) else {}
for path in sys.argv[2:]:
    cid = os.path.basename(path)[:-4]
    if cid in res:
        continue
    aud = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-']), dtype=np.float32)
    try:
        segs, _ = model.transcribe(aud, language="pt", word_timestamps=True)
        res[cid] = [[round(w.start, 2), round(w.end, 2), w.word.strip()] for s in segs for w in s.words]
    except Exception as ex:  # faster-whisper alignment bug on some clips: retry with VAD
        try:
            segs, _ = model.transcribe(aud, language="pt", word_timestamps=True, vad_filter=True)
            res[cid] = [[round(w.start, 2), round(w.end, 2), w.word.strip()] for s in segs for w in s.words]
        except Exception:
            print("fail", cid, ex, flush=True); res[cid] = []
    json.dump(res, open(out, "w", encoding="utf8"), ensure_ascii=False, indent=0)
    print(cid, " ".join(w[2] for w in res[cid]), flush=True)
print("done")
