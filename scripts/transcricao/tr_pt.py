import json, sys
from faster_whisper import WhisperModel
m = WhisperModel(r"C:\Users\Pichau\Downloads\clipes-gta6\modelo-pt", device="cpu", compute_type="int8")
out = {}
for k in ["br1","br2","br3","br4","br5","br6","br7","br8","br9","dj1","dj2","dj3","dj4","dj5","dj6"]:
    segs, _ = m.transcribe(rf"C:\Users\Pichau\Downloads\clipes-gta6\fonte-br\{k}.mp4", language="pt", word_timestamps=True, vad_filter=True)
    out[k] = [{"s": s.start, "e": s.end, "t": s.text, "w": [(w.start, w.end, w.word) for w in s.words]} for s in segs]
    print(k, len(out[k]), flush=True)
    json.dump(out, open(r"C:\Users\Pichau\Downloads\clipes-gta6\fonte-br\trans_pt.json", "w", encoding="utf-8"), ensure_ascii=False)
