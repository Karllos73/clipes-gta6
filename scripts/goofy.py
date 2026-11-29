"""Goofy-style short (layout v3 + pop captions + keyword pop captions + zoomed reaction cam (Ruann: no shake, no freeze, few words)).
usage: goofy.py spec.json
spec: {"n":144,"src":..,"ss":0,"to":18,"name":..,"login":..,"site":"twitch.tv","cam":[..],"game":[..],
       "hook":"L1|L2",
       "caps":[[start,end,"TEXT",big(0/1)],...],          # times relative to ss
       "freeze":{"t":12.6,"dur":1.0,"text":"IRONIA"},        # freeze frame with zoom+shake, silent
       "react":{"t":15.0,"text":"..."}}                       # from t to end: reaction cam full screen
"""
import json, subprocess, sys, os

FONTS = r"C:/Users/Pichau/AppData/Local/Microsoft/Windows/Fonts"
OUT = r"C:/Users/Pichau/Downloads/clipes-gta6/prontos"
TMP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "goofy-tmp")
os.makedirs(TMP, exist_ok=True)
ENC = ["-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
       "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2"]

HEAD = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Hook,Montserrat ExtraBold,70,&H0000D6FF,&H0000D6FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,3,16,0,5,40,40,0,1
Style: Credit,Montserrat,31,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1
Style: Cap,Montserrat Black,84,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,7,4,5,40,40,0,1
Style: Big,Montserrat Black,130,&H0000E1FF,&H0000E1FF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,9,5,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def ts(t):
    t = max(t, 0)
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def esc(p):
    return p.replace("\\", "/").replace(":", "\\:")


def ff(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


c = json.load(open(sys.argv[1], encoding="utf8"))
n = c["n"]
site = c.get("site", "twitch.tv")
dur = c["to"] - c["ss"]

# 1) base layout with credit, hook and pop captions
ev = [f"Dialogue: 0,0:00:00.00,9:00:00.00,Credit,,0,0,0,,{{\\pos(540,40)}}Clipe: {c['name']} ({site}/{c['login']})",
      f"Dialogue: 1,0:00:00.00,0:00:03.30,Hook,,0,0,0,,{{\\pos(540,1180)\\fad(0,300)}}{c['hook'].replace('|', chr(92) + 'N')}"]
for s, e, txt, big in c["caps"]:
    st = "Big" if big else "Cap"
    pop = "\\fscx60\\fscy60\\t(0,90,\\fscx118\\fscy118)\\t(90,170,\\fscx100\\fscy100)"
    y = 1180 if big else 1420
    ev.append(f"Dialogue: 2,{ts(s)},{ts(e)},{st},,0,0,0,,{{\\pos(540,{y}){pop}}}{txt}")
ass = os.path.join(TMP, f"g{n}.ass")
open(ass, "w", encoding="utf8").write(HEAD + "\n".join(ev) + "\n")
cx, cy, cw, ch = c["cam"]
gx, gy, gw, gh = c["game"]
base = os.path.join(TMP, f"base{n}.mp4")
fc = (f"[0:v]split=3[a][b][c];"
      f"[a]crop={cw}:{ch}:{cx}:{cy},scale=1080:720:flags=lanczos,setsar=1[cam];"
      f"[b]crop={gw}:{gh}:{gx}:{gy},scale=1080:722:flags=lanczos,setsar=1[game];"
      f"[c]crop={gw}:{gh}:{gx}:{gy},scale=1080:392:force_original_aspect_ratio=increase,crop=1080:392,boxblur=20:2,eq=brightness=-0.15,setsar=1[blur];"
      f"color=c=black:s=1080x1920:r=30[bg0];[bg0][blur]overlay=0:1528:shortest=1[bg];"
      f"[bg]drawbox=x=0:y=0:w=1080:h=80:color=0x111111:t=fill,drawbox=x=0:y=800:w=1080:h=6:color=0xFFC800:t=fill[bg2];"
      f"[bg2][cam]overlay=0:80:shortest=1[v1];[v1][game]overlay=0:806[v2];"
      f"[v2]subtitles='{esc(ass)}':fontsdir='{esc(FONTS)}'[v]")
ff("-ss", str(c["ss"]), "-to", str(c["to"]), "-i", c["src"], "-filter_complex", fc,
   "-map", "[v]", "-map", "0:a", *ENC, base)

parts = []
rt = c["react"]["t"]
# A) layout part until the reaction
pa = os.path.join(TMP, f"a{n}.mp4")
ff("-i", base, "-t", str(rt), *ENC, pa); parts.append(pa)
# D) reaction cam full screen, slow push-in (no shake, no freeze)
rtext = c["react"].get("text", "")
rass = os.path.join(TMP, f"r{n}.ass")
open(rass, "w", encoding="utf8").write(HEAD + (f"Dialogue: 0,0:00:00.00,0:00:09.00,Big,,0,0,0,,{{\\pos(540,1560)\\fscx60\\fscy60\\t(0,90,\\fscx118\\fscy118)\\t(90,170,\\fscx100\\fscy100)}}{rtext}\n" if rtext else ""))
pd = os.path.join(TMP, f"d{n}.mp4")
ff("-ss", str(rt), "-i", base, "-filter_complex",
   f"[0:v]crop=1080:720:0:80,scale=2880:1920,crop=1080:1920:{c['react'].get('x', 900)}:0,"
   f"scale='trunc(1080*(1+0.0015*n)/2)*2':-2:eval=frame,crop=1080:1920:'(iw-1080)/2':'(ih-1920)/2',"
   f"subtitles='{esc(rass)}':fontsdir='{esc(FONTS)}',setsar=1[v]",
   "-map", "[v]", "-map", "0:a", *ENC, pd); parts.append(pd)
lst = os.path.join(TMP, f"l{n}.txt")
open(lst, "w").write("".join(f"file '{p.replace(os.sep, '/')}'\n" for p in parts))
out = os.path.join(OUT, f"clipe-{n}.mp4")
ff("-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", "-movflags", "+faststart", out)
print("ok", out)
