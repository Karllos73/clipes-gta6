import sys, os, subprocess, json
from faster_whisper import WhisperModel

folder = sys.argv[1]
outdir = sys.argv[2]
os.makedirs(outdir, exist_ok=True)
model = WhisperModel(r"C:/Users/Pichau/Downloads/clipes-gta6/modelo-pt", device="cpu", compute_type="int8", cpu_threads=10)
res = {}
outp = os.path.join(outdir, "transcripts.json")
if os.path.exists(outp):
    res = json.load(open(outp, encoding="utf8"))
for f in sorted(os.listdir(folder)):
    if not f.endswith(".mp4"):
        continue
    cid = f[:-4]
    path = os.path.join(folder, f)
    sheet = os.path.join(outdir, cid + ".jpg")
    if not os.path.exists(sheet):
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).decode().strip())
        n = 8
        fps = n / dur
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-vf",
                        f"fps={fps:.4f},scale=480:-1,drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='%{{pts\\:hms}}':x=5:y=5:fontsize=22:fontcolor=yellow:box=1:boxcolor=black,tile=4x2",
                        "-frames:v", "1", sheet])
    if cid in res:
        continue
    import numpy as np
    aud = np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',path,'-ac','1','-ar','16000','-f','f32le','-']), dtype=np.float32)
    segs, _ = model.transcribe(aud, language="pt", vad_filter=True)
    res[cid] = [[round(s.start, 1), round(s.end, 1), s.text.strip()] for s in segs]
    json.dump(res, open(outp, "w", encoding="utf8"), ensure_ascii=False, indent=0)
    print(cid, flush=True)
print("done")
