"""Track the streamer's face inside the cam box (OpenCV YuNet).
usage: facetrack.py src.mp4 x,y,w,h ss to out.json   (run with C:/Users/Pichau/.venvs/media python)
out: {"samples": [[t, cx, cy, size], ...]}  t relative to ss, source-pixel coords, smoothed, gaps filled.
"""
import sys, json, os
import cv2

MODEL = os.path.expanduser("~/.claude/skills/ghost-editor/library/models/face_detection_yunet_2023mar.onnx")
URL = "https://github.com/opencv/opencv_zoo/raw/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx"
if not os.path.exists(MODEL):
    import urllib.request
    urllib.request.urlretrieve(URL, MODEL)

src, box, ss, to, out = sys.argv[1], [int(v) for v in sys.argv[2].split(",")], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
bx, by, bw, bh = box
S = 2 if bh < 400 else 1  # upscale small cams so the detector sees the face
det = cv2.FaceDetectorYN.create(MODEL, "", (bw * S, bh * S), 0.5)
cap = cv2.VideoCapture(src)
fps = cap.get(cv2.CAP_PROP_FPS)
step = 0.1
raw = []
t = ss
while t < to:
    cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000)
    ok, fr = cap.read()
    if not ok:
        break
    crop = cv2.resize(fr[by:by + bh, bx:bx + bw], (bw * S, bh * S))
    _, faces = det.detect(crop)
    if faces is not None and len(faces):
        f = max(faces, key=lambda r: r[2] * r[3] * r[14])
        x, y, w, h = [v / S for v in f[:4]]
        raw.append([round(t - ss, 2), float(bx + x + w / 2), float(by + y + h / 2), float(max(w, h))])
    else:
        raw.append([round(t - ss, 2), None, None, None])
    t += step
found = [r for r in raw if r[1] is not None]
if not found:
    json.dump({"samples": []}, open(out, "w")); print("no face"); sys.exit()
# fill gaps with nearest known value
last = found[0]
for r in raw:
    if r[1] is None:
        r[1:] = last[1:]
    else:
        last = r
raw = [[r[0], round(r[1], 1), round(r[2], 1), round(r[3], 1)] for r in raw]
json.dump({"v": 2, "samples": raw}, open(out, "w"))
print(f"face in {len(found)}/{len(raw)} samples -> {out}")
