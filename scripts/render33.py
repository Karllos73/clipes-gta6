"""Render v3 (lote 33+): v2 plus blurred game fill below 1528.
Render v2 layout: credit bar (0-80), cam (80-800), yellow line (800-806), game (806-1528), black below.
Hook (CTA) only in the first ~3s, yellow text on black boxes, centred on the game area.
usage: render.py spec.json   (list of clips)
spec item: {"n":95,"src":"...mp4","ss":0,"to":30,"name":"Cellbit","login":"cellbit",
            "cam":[x,y,w,h], "game":[x,y,w,h] (optional), "hook":"LINE1\\NLINE2"}
"""
import json, subprocess, sys, os

FONTS = r"C:/Users/Pichau/AppData/Local/Microsoft/Windows/Fonts"
OUT = r"C:/Users/Pichau/Downloads/clipes-gta6/prontos"
TMP = os.path.dirname(os.path.abspath(__file__))

ASS = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Hook,Montserrat ExtraBold,70,&H0000D6FF,&H0000D6FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,3,16,0,5,40,40,0,1
Style: Credit,Montserrat,31,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.00,9:00:00.00,Credit,,0,0,0,,{{\\pos(540,40)}}Clipe: {name} ({site}/{login})
Dialogue: 1,0:00:00.00,0:00:03.30,Hook,,0,0,0,,{{\\pos(540,1180)\\fad(0,300)}}{hook}
"""


def esc(p):
    return p.replace("\\", "/").replace(":", "\\:")


def render(c):
    ass_path = os.path.join(TMP, f"hook{c['n']}.ass")
    c = dict(c, hook=c["hook"].replace("|", "\\N"), site=c.get("site", "twitch.tv"))
    open(ass_path, "w", encoding="utf8").write(ASS.format(**c))
    cx, cy, cw, ch = c["cam"]
    gx, gy, gw, gh = c.get("game", [152, 0, 1615, 1080])
    fc = (
        f"[0:v]split=3[a][b][c];"
        f"[a]crop={cw}:{ch}:{cx}:{cy},scale=1080:720:flags=lanczos,setsar=1[cam];"
        f"[b]crop={gw}:{gh}:{gx}:{gy},scale=1080:722:flags=lanczos,setsar=1[game];"
        f"[c]crop={gw}:{gh}:{gx}:{gy},scale=1080:392:force_original_aspect_ratio=increase,crop=1080:392,boxblur=20:2,eq=brightness=-0.15,setsar=1[blur];"
        f"color=c=black:s=1080x1920:r=30[bg0];[bg0][blur]overlay=0:1528:shortest=1[bg];"
        f"[bg]drawbox=x=0:y=0:w=1080:h=80:color=0x111111:t=fill,drawbox=x=0:y=800:w=1080:h=6:color=0xFFC800:t=fill[bg2];"
        f"[bg2][cam]overlay=0:80:shortest=1[v1];[v1][game]overlay=0:806[v2];"
        f"[v2]subtitles='{esc(ass_path)}':fontsdir='{esc(FONTS)}'[v]"
    )
    out = os.path.join(OUT, f"clipe-{c['n']}.mp4")
    cmd = ["ffmpeg", "-v", "error", "-y", "-ss", str(c["ss"]), "-to", str(c["to"]), "-i", c["src"],
           "-filter_complex", fc, "-map", "[v]", "-map", "0:a", "-r", "30",
           "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-movflags", "+faststart", out]
    subprocess.run(cmd, check=True)
    print("ok", out, flush=True)


if __name__ == "__main__":
    spec = json.load(open(sys.argv[1], encoding="utf8"))
    only = set(int(x) for x in sys.argv[2:])
    for c in spec:
        if not only or c["n"] in only:
            render(c)
