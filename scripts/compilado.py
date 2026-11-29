"""Horizontal YouTube compilation (1920x1080 30fps), no captions.
usage: compilado.py spec.json out.mp4
spec: {"title": "LINE1|LINE2", "clips": [{"src":..., "ss":0, "to":30, "login":"cellbit", "name":"Cellbit", "chapter":"..."}]}
Each part gets a small credit tag (top-left) for its first 4s. Writes chapters next to the output (.chapters.txt).
"""
import json, subprocess, sys, os

FONT = "C\\:/Users/Pichau/AppData/Local/Microsoft/Windows/Fonts/Montserrat-ExtraBold.otf"
FONT2 = "C\\:/Users/Pichau/AppData/Local/Microsoft/Windows/Fonts/Montserrat-Bold.otf"
ENC = ["-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-r", "30",
       "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2"]


def dt(s):
    return s.replace("\\", "\\\\").replace(":", "\\:").replace("'", "’")


def run(cmd):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *cmd], check=True)


spec = json.load(open(sys.argv[1], encoding="utf8"))
out = sys.argv[2]
work = os.path.splitext(out)[0] + "-partes"
os.makedirs(work, exist_ok=True)
parts, chapters, t = [], [], 0.0

# intro card
l1, l2 = spec["title"].split("|")
intro = os.path.join(work, "p000.mp4")
first = spec["clips"][0]
run(["-ss", str(first["ss"]), "-t", "4", "-i", first["src"], "-filter_complex",
     "[0:v]scale=1920:1080,boxblur=25:3,eq=brightness=-0.35,setsar=1,"
     f"drawtext=fontfile='{FONT}':text='{dt(l1)}':fontsize=110:fontcolor=0x00C8FF@1:x=(w-tw)/2:y=h/2-140,"
     f"drawtext=fontfile='{FONT}':text='{dt(l2)}':fontsize=110:fontcolor=white:x=(w-tw)/2:y=h/2+10[v];"
     "[0:a]volume=0.4[a]", "-map", "[v]", "-map", "[a]", "-t", "4", *ENC, intro])
parts.append(intro)
chapters.append((0.0, "Abertura"))
t = 4.0

for i, c in enumerate(spec["clips"], 1):
    p = os.path.join(work, f"p{i:03d}.mp4")
    tag = f"twitch.tv/{c['login']}"
    vf = ("scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1,"
          f"drawbox=x=30:y=30:w={len(tag) * 26 + 40}:h=64:color=black@0.7:t=fill:enable='lt(t,4)',"
          f"drawtext=fontfile='{FONT2}':text='{dt(tag)}':fontsize=40:fontcolor=white:x=50:y=42:enable='lt(t,4)',"
          "fade=t=in:st=0:d=0.25")
    run(["-ss", str(c["ss"]), "-to", str(c["to"]), "-i", c["src"], "-vf", vf,
         "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:st=0:d=0.25", *ENC, p])
    parts.append(p)
    chapters.append((t, c["chapter"]))
    t += float(c["to"]) - float(c["ss"])

lst = os.path.join(work, "lista.txt")
open(lst, "w", encoding="utf8").write("".join(f"file '{os.path.abspath(p).replace(os.sep, '/')}'\n" for p in parts))
run(["-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", "-movflags", "+faststart", out])
with open(os.path.splitext(out)[0] + ".chapters.txt", "w", encoding="utf8") as f:
    for s, name in chapters:
        f.write(f"{int(s // 60)}:{int(s % 60):02d} {name}\n")
print("ok", out, round(t, 1), "s")
