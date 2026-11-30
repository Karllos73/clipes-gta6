"""Multi-style short renderer (lote 43+). Styles studied from ref-shorts (see prontos/estilos-referencia.md).
usage: estilos.py spec.json            (spec = one clip dict, or a list of dicts; optional extra args = only these n)

Clip dict:
  n, src, ss, to, name, login, site(twitch.tv), cam[x,y,w,h], game[x,y,w,h], style: split|neon|story|goofy|drop
  hook: "L1|L2"            CTA/hook, only the first ~2.8 s
  title: "*TEXTO*"         story only: persistent green context title in the top band
  caps: [{"w":[[t,"WORD"],...], "e":end, "c":"white|green|yellow|pink|cyan|red|orange", "hl":{"2":"red"}}]
        split/drop: one word on screen at a time; neon/story: the phrase builds word by word; goofy: whole text pops
  zoom: [[t,dur,scale,"game"|"cam"]]     punch-in (eased in 0.15 s, no shake)
  flash: [t,...]                          white flash
  react: {"t":T,"fx":0.5}                 from T: streamer cam full screen with slow push-in
  dark: {"t":T,"text":"...","c":"green"}  from T: darken + editor comment (+ green arrow)
  emoji: [[t,e,"skull",x,y,size]]         PNG from ghost-editor emoji library
  circle: [[t,e,cx,cy,rx,ry]]             red hand-drawn ellipse
  music: {"file":"murder.m4a","drop":17.0,"at":1.3,"mode":"bed|drop","db":-14,"cut":T}
  sfx: [[t,"vineboom.m4a",db],...]        files in clipes-gta6/sfx
  vdb: voice gain dB (0)
"""
import json, subprocess, sys, os

# No PC usa os caminhos de sempre; na nuvem (GitHub Actions) as variáveis EST_* apontam para outras pastas.
ROOT = os.environ.get("EST_ROOT", r"C:/Users/Pichau/Downloads/clipes-gta6")
FONTS = os.environ.get("EST_FONTS", r"C:/Users/Pichau/AppData/Local/Microsoft/Windows/Fonts")
OUT = os.environ.get("EST_OUT", ROOT + "/prontos")
SFX = ROOT + "/sfx"
MUS = ROOT + "/musicas"
EMOJI = os.environ.get("EST_EMOJI", os.path.expanduser("~/.claude/skills/ghost-editor/library/emoji").replace("\\", "/"))
TMP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "estilos-tmp")
os.makedirs(TMP, exist_ok=True)
FPS = 30

COL = {"white": "FFFFFF", "green": "39FF14", "yellow": "FFE600", "pink": "FF3DBE", "cyan": "00F0FF",
       "red": "FF2A2A", "orange": "FF9500", "purple": "B44DFF", "lime": "A6FF00"}


def ac(name):  # #RRGGBB -> ASS &HBBGGRR&
    h = COL.get(name, name)
    return f"&H{h[4:6]}{h[2:4]}{h[0:2]}&"


HEAD = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Credit,Montserrat SemiBold,30,&H40FFFFFF,&H40FFFFFF,&H80000000,&H00000000,0,0,0,0,100,100,0,0,1,2,0,5,0,0,0,1
Style: CreditBar,Montserrat,31,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1
Style: HookBox,Montserrat ExtraBold,66,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,3,16,0,5,40,40,0,1
Style: HookY,Montserrat ExtraBold,70,&H0000D6FF,&H0000D6FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,3,16,0,5,40,40,0,1
Style: Split,Impact,104,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,1,0,1,8,0,5,30,30,0,1
Style: Neon,Montserrat ExtraBold,70,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,-1,0,0,100,100,0,0,1,5,0,5,40,40,0,1
Style: Glow,Montserrat ExtraBold,70,&H00FFFFFF,&H00FFFFFF,&H00FFFFFF,&H00000000,0,-1,0,0,100,100,0,0,1,10,0,5,40,40,0,1
Style: Story,Montserrat ExtraBold,68,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,5,0,5,40,40,0,1
Style: Title,Montserrat ExtraBold,66,&H0014FF39,&H0014FF39,&H00000000,&H00000000,0,-1,0,0,100,100,0,0,1,4,0,5,30,30,0,1
Style: Cap,Montserrat Black,84,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,7,4,5,40,40,0,1
Style: Big,Montserrat Black,130,&H0000E1FF,&H0000E1FF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,9,5,5,40,40,0,1
Style: Drop,Bebas Neue,150,&H0000E6FF,&H0000E6FF,&H00000000,&H00000000,0,0,0,0,100,100,2,0,1,9,0,5,30,30,0,1
Style: Shape,Arial,20,&HFF000000,&HFF000000,&H002A2AFF,&H00000000,0,0,0,0,100,100,0,0,1,9,0,7,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

# layout: regions on the 1080x1920 canvas
LAYOUT = {
    "split": {"cam": (0, 0, 1080, 960), "game": (0, 960, 1080, 960), "seam": 960},
    "neon": {"cam": (0, 0, 1080, 880), "game": (0, 880, 1080, 1040), "seam": 880},
    "story": {"cam": (0, 250, 1080, 720), "game": (0, 970, 1080, 760), "seam": 970},
    "goofy": {"cam": (0, 80, 1080, 720), "game": (0, 806, 1080, 722), "seam": 1180},
    "drop": {"game": (0, 0, 1080, 1060), "cam": (0, 1060, 1080, 860), "seam": 1060},
}
POP = "\\fscx70\\fscy70\\t(0,80,\\fscx112\\fscy112)\\t(80,150,\\fscx100\\fscy100)"


def ts(t):
    t = max(t, 0)
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def esc(p):
    return p.replace("\\", "/").replace(":", "\\:")


def fit(box, W, H, fx=0.5, fy=0.5):
    """largest sub-box of box with aspect W/H (anchored by fx/fy)."""
    x, y, w, h = box
    if w / h > W / H:
        nw = int(h * W / H) // 2 * 2
        return x + int((w - nw) * fx), y, nw, h
    nh = int(w * H / W) // 2 * 2
    return x, y + int((h - nh) * fy), w, nh


def zexpr(zs):
    """zoom factor expression of frame number n."""
    if not zs:
        return None
    parts = []
    for t0, d, s in zs:
        parts.append(f"{s - 1:.3f}*clip((n/{FPS}-{t0})/0.15\\,0\\,1)*between(n/{FPS}\\,{t0}\\,{t0 + d})")
    return "1+" + "+".join(parts)


def region(label_in, label_out, src_box, W, H, zs, fx=0.5, fy=0.5):
    x, y, w, h = fit(src_box, W, H, fx, fy)
    f = f"[{label_in}]crop={w}:{h}:{x}:{y},scale={W}:{H}:flags=lanczos,setsar=1"
    z = zexpr(zs)
    if z:
        f += (f",scale=w='trunc({W}*({z})/2)*2':h='trunc({H}*({z})/2)*2':eval=frame:flags=bicubic,"
              f"crop={W}:{H}:'(iw-{W})/2':'(ih-{H})/2'")
    return f + f"[{label_out}]"


VENV_PY = os.environ.get("EST_PY", r"C:/Users/Pichau/.venvs/media/Scripts/python.exe")


def get_track(c):
    """raw face samples [[t,cx,cy,size]] at 10 fps inside the cam box (cached)."""
    out = os.path.join(TMP, f"trk{c['n']}.json")
    key = f"v2|{c['src']}|{c['cam']}|{c['ss']}|{c['to']}"
    if os.path.exists(out) and os.path.exists(out + ".key") and open(out + ".key").read() == key:
        return json.load(open(out))["samples"]
    subprocess.run([VENV_PY, "-X", "utf8", os.path.join(os.path.dirname(os.path.abspath(__file__)), "facetrack.py"),
                    c["src"], ",".join(str(v) for v in c["cam"]), str(c["ss"]), str(c["to"]), out], check=True)
    open(out + ".key", "w").write(key)
    return json.load(open(out))["samples"]


def _median(v, k=2):
    return [sorted(v[max(0, i - k): i + k + 1])[len(v[max(0, i - k): i + k + 1]) // 2] for i in range(len(v))]


def _gauss(v, sigma):
    import math
    r = int(sigma * 3) + 1
    wts = [math.exp(-0.5 * (j / sigma) ** 2) for j in range(-r, r + 1)]
    out = []
    for i in range(len(v)):
        acc = ws = 0
        for j in range(-r, r + 1):
            if 0 <= i + j < len(v):
                acc += v[i + j] * wts[j + r]; ws += wts[j + r]
        out.append(acc / ws)
    return out


def _deadzone(v, dz):
    cam, out = v[0], []
    for x in v:
        if x - cam > dz:
            cam = x - dz
        elif cam - x > dz:
            cam = x + dz
        out.append(cam)
    return out


def camera_path(sm, segs, w, h, box, face_y=0.42):
    """face samples -> smooth camera (crop x,y) per sample, like a camera operator:
    outlier median, deadzone hold, zero-phase gaussian ease; reset at every cut."""
    bx, by, bw, bh = box
    xs, ys = [], []
    for a, b in segs:
        part = [s for s in sm if a - 1e-6 <= s[0] < b - 1e-6]
        if not part:
            continue
        cx = _median([s[1] for s in part]); cy = _median([s[2] for s in part])
        cx = _gauss(_deadzone(_gauss(cx, 1.5), w * 0.06), 3.0)
        cy = _gauss(_deadzone(_gauss(cy, 1.5), h * 0.06), 3.0)
        for s, x, y in zip(part, cx, cy):
            xs.append((s[0], min(max(x - w / 2, bx), bx + bw - w)))
            ys.append((s[0], min(max(y - h * face_y, by), by + bh - h)))
    return xs, ys


def tracked(label_in, label_out, c, W, H, fz, zs=None, push=None, dur=0):
    """crop a W:H window that follows the streamer's face. fz="auto": zoom so the face fills ~30%
    of the panel height (constant per clip, no pumping); a number = fitted cam box / fz."""
    bx, by, bw, bh = c["cam"]
    _, _, fw, fh = fit(c["cam"], W, H)
    sm = get_track(c)
    if fz == "auto" and sm:
        sizes = sorted(s[3] for s in sm)
        med = sizes[len(sizes) // 2]
        frac = 0.30 if H <= 1100 else 0.20
        h = min(fh, max(fh / 2.6, med / frac))
    else:
        h = fh / (fz if isinstance(fz, (int, float)) else 1.3)
    h = int(h) // 2 * 2
    w = int(h * W / H) // 2 * 2
    if w > bw:
        w = bw // 2 * 2; h = int(w * H / W) // 2 * 2
    lens = [b - a for a, b in c.get("_cuts", [[0, c["to"] - c["ss"]]])]
    segs, off = [], 0
    for L in lens:
        segs.append((off, off + L)); off += L
    if sm:
        xs, ys = camera_path(sm, segs, w, h, c["cam"])
        cmdf = os.path.join(TMP, f"cmd{c['n']}{label_out}.txt")
        lines, j = [], 0
        nfr = int(dur * FPS) + 2 if dur else int((c["to"] - c["ss"]) * FPS) + 2
        for fr in range(nfr):
            t = fr / FPS
            while j + 1 < len(xs) and xs[j + 1][0] <= t:
                j += 1
            if j + 1 < len(xs) and xs[j + 1][0] > xs[j][0] and xs[j + 1][0] - xs[j][0] < 0.5:
                k = (t - xs[j][0]) / (xs[j + 1][0] - xs[j][0])
                k = min(max(k, 0), 1)
                x = xs[j][1] + (xs[j + 1][1] - xs[j][1]) * k
                y = ys[j][1] + (ys[j + 1][1] - ys[j][1]) * k
            else:
                x, y = xs[j][1], ys[j][1]
            lines.append(f"{t:.3f} crop@{label_out} x {int(x)}, crop@{label_out} y {int(y)};")
        open(cmdf, "w").write("\n".join(lines) + "\n")
        x0, y0 = int(xs[0][1]), int(ys[0][1])
        f = (f"[{label_in}]sendcmd=f='{esc(cmdf)}',crop@{label_out}=w={w}:h={h}:x={x0}:y={y0},"
             f"scale={W}:{H}:flags=lanczos,setsar=1")
    else:
        f = f"[{label_in}]crop={w}:{h}:{bx + (bw - w) // 2}:{by + (bh - h) // 2},scale={W}:{H}:flags=lanczos,setsar=1"
    z = zexpr(zs)
    if push is not None:
        T = push
        pz = f"1+0.08*clip((n/{FPS}-{T})/{max(dur - T, 0.5)}\\,0\\,1)"
        z = f"({z})*({pz})" if z else pz
    if z:
        f += (f",scale=w='trunc({W}*({z})/2)*2':h='trunc({H}*({z})/2)*2':eval=frame:flags=bicubic,"
              f"crop={W}:{H}:'(iw-{W})/2':'(ih-{H})/2'")
    return f + f"[{label_out}]"


def precut(c):
    """"cuts": [[a,b],...] -> one temp source with the dead time removed; returns (src, ss, to)."""
    out = os.path.join(TMP, f"cut{c['n']}.mp4")
    parts = c["cuts"]
    fc = ""
    for i, (a, b) in enumerate(parts):
        fc += f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS[a{i}];"
    fc += "".join(f"[v{i}][a{i}]" for i in range(len(parts))) + f"concat=n={len(parts)}:v=1:a=1[v][a]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", c["src"], "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
                    "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-c:a", "aac", "-b:a", "256k", out], check=True)
    return out, 0, round(sum(b - a for a, b in parts), 3)


CENSOR = {"porra": "P*RRA", "caralho": "C*RALHO", "cu": "C*", "merda": "M*RDA", "foder": "F*DER", "fuder": "F*DER", "puta": "P*TA"}


def autocaps(c):
    """captions from whisper words (words.json) inside c["auto"] source windows, mapped through cuts/ss."""
    words = json.load(open(c["wordsfile"], encoding="utf8"))[c["wid"]]
    cuts = c.get("cuts") or [[c["ss"], c["to"]]]
    fix = {k.lower(): v for k, v in c.get("fix", {}).items()}
    hlw = {k.lower(): v for k, v in c.get("hlw", {}).items()}
    def mapt(t):
        off = 0
        for a, b in cuts:
            if a <= t < b:
                return off + t - a
            off += b - a
        return None
    st = c["style"]
    maxw = {"split": 3, "drop": 3, "neon": 4, "story": 4, "goofy": 4}[st]
    out, cur, last_e = [], [], -9
    for s, e, w in words:
        if not any(a <= s < b for a, b in c["auto"]):
            continue
        ms = mapt(s)
        if ms is None:
            continue
        key = w.lower().strip(".,!?;:")
        txt = fix.get(key, w)
        if txt == "":
            continue
        k2 = txt.lower().strip(".,!?;:*")
        clean = txt.strip(",;:.").replace("...", "")
        if clean.endswith("."):
            clean = clean[:-1]
        clean = CENSOR.get(k2, clean).upper()
        if cur and (s - last_e > 0.6 or len(cur) >= maxw or cur[-1][2]):
            out.append(cur); cur = []
        cur.append([ms, clean, w.rstrip().endswith((".", "!", "?")), hlw.get(k2), mapt(e) or ms + 0.3])
        last_e = e
    if cur:
        out.append(cur)
    caps = []
    for i, ch in enumerate(out):
        nxt = out[i + 1][0][0] if i + 1 < len(out) else 1e9
        end = min(nxt, ch[-1][4] + 0.7)
        cap = {"w": [[round(x[0], 2), x[1]] for x in ch], "e": round(end, 2)}
        hl = {str(j): x[3] for j, x in enumerate(ch) if x[3]}
        if hl:
            cap["hl"] = hl
        caps.append(cap)
    return caps


def captions(c, L):
    st = c["style"]
    seam = L["seam"]
    ev = []
    site = c.get("site", "twitch.tv")
    credit = f"{site}/{c['login']}"
    if st == "goofy":
        ev.append(f"Dialogue: 0,0:00:00.00,9:00:00.00,CreditBar,,0,0,0,,{{\\pos(540,40)}}Clipe: {c['name']} ({credit})")
    elif st == "story":
        ev.append(f"Dialogue: 0,0:00:00.00,9:00:00.00,Credit,,0,0,0,,{{\\pos(540,1860)}}Clipe: {c['name']} ({credit})")
    elif st == "drop":
        ev.append(f"Dialogue: 0,0:00:00.00,9:00:00.00,Credit,,0,0,0,,{{\\pos(540,1880)}}{credit}")
    else:
        ev.append(f"Dialogue: 0,0:00:00.00,9:00:00.00,Credit,,0,0,0,,{{\\an7\\pos(24,{seam + 18})}}{credit}")
    # hook / CTA, first 2.8 s only
    if c.get("hook"):
        hk = c["hook"].replace("|", "\\N")
        if st == "goofy":
            ev.append(f"Dialogue: 5,0:00:00.00,0:00:03.00,HookY,,0,0,0,,{{\\pos(540,1180)\\fad(0,250)}}{hk}")
        elif st == "neon":
            ev.append(f"Dialogue: 5,0:00:00.00,0:00:02.80,Glow,,0,0,0,,{{\\pos(540,170)\\blur10\\3c{ac('pink')}\\1c{ac('pink')}\\fad(0,250)}}{hk}")
            ev.append(f"Dialogue: 6,0:00:00.00,0:00:02.80,Neon,,0,0,0,,{{\\pos(540,170)\\fad(0,250)}}{hk}")
        elif st == "story":
            pass  # the green title is the hook
        else:
            ev.append(f"Dialogue: 5,0:00:00.00,0:00:02.80,HookBox,,0,0,0,,{{\\pos(540,{170 if st in ('split', 'drop') else 1300})\\fad(0,250)}}{hk}")
    if st == "story" and c.get("title"):
        ev.append(f"Dialogue: 5,0:00:00.00,9:00:00.00,Title,,0,0,0,,{{\\pos(540,130)\\blur1}}{c['title'].replace('|', chr(92) + 'N')}")
    # captions
    for cap in c.get("caps", []):
        words = cap["w"]
        end = cap["e"]
        col = cap.get("c", "white")
        hl = {int(k): v for k, v in cap.get("hl", {}).items()}
        for i, (t, wd) in enumerate(words):
            nxt = words[i + 1][0] if i + 1 < len(words) else end
            if st in ("split", "drop"):
                sty = "Split" if st == "split" else "Drop"
                cc = hl.get(i, col)
                y = seam
                ev.append(f"Dialogue: 3,{ts(t)},{ts(nxt)},{sty},,0,0,0,,{{\\pos(540,{y})\\1c{ac(cc)}{POP}}}{wd}")
            elif st in ("neon", "story"):
                shown = []
                for j in range(i + 1):
                    cc = hl.get(j, col)
                    shown.append(f"{{\\1c{ac(cc)}}}{words[j][1]}")
                txt = " ".join(shown)
                y = seam
                if st == "neon":
                    plain = " ".join(w[1] for w in words[:i + 1])
                    gc = ac(col)
                    ev.append(f"Dialogue: 2,{ts(t)},{ts(nxt)},Glow,,0,0,0,,{{\\pos(540,{y})\\blur12\\1c{gc}\\3c{gc}\\alpha&H60&}}{plain}")
                    ev.append(f"Dialogue: 3,{ts(t)},{ts(nxt)},Neon,,0,0,0,,{{\\pos(540,{y})}}{txt}")
                else:
                    ev.append(f"Dialogue: 2,{ts(t)},{ts(nxt)},Story,,0,0,0,,{{\\pos(540,{y})\\blur10\\3c&HFFFFFF&\\1a&HFF&\\alpha&HA0&}}{' '.join(w[1] for w in words[:i + 1])}")
                    ev.append(f"Dialogue: 3,{ts(t)},{ts(nxt)},Story,,0,0,0,,{{\\pos(540,{y})}}{txt}")
            else:  # goofy: whole text, one pop
                if i == 0:
                    big = cap.get("big", 0)
                    sty = "Big" if big else "Cap"
                    y = 1180 if big else 1420
                    ev.append(f"Dialogue: 3,{ts(t)},{ts(end)},{sty},,0,0,0,,{{\\pos(540,{y}){POP}}}{' '.join(w[1] for w in words)}")
    # red circle
    k = 0.5523
    for t, e, cx, cy, rx, ry in c.get("circle", []):
        shp = (f"m 0 {ry} b 0 {ry - k * ry:.0f} {rx - k * rx:.0f} 0 {rx} 0 b {rx + k * rx:.0f} 0 {2 * rx} {ry - k * ry:.0f} {2 * rx} {ry} "
               f"b {2 * rx} {ry + k * ry:.0f} {rx + k * rx:.0f} {2 * ry} {rx} {2 * ry} b {rx - k * rx:.0f} {2 * ry} 0 {ry + k * ry:.0f} 0 {ry}")
        ev.append(f"Dialogue: 4,{ts(t)},{ts(e)},Shape,,0,0,0,,{{\\an7\\pos({cx - rx},{cy - ry})\\p1\\fad(80,0)}}{shp}{{\\p0}}")
    # darkened ending commentary
    d = c.get("dark")
    if d:
        col = ac(d.get("c", "green"))
        y = d.get("y", 1350)
        ev.append(f"Dialogue: 6,{ts(d['t'] + 0.15)},9:00:00.00,Glow,,0,0,0,,{{\\pos(540,{y})\\blur12\\1c{col}\\3c{col}\\alpha&H50&\\fs86}}{d['text']}")
        ev.append(f"Dialogue: 7,{ts(d['t'] + 0.15)},9:00:00.00,Neon,,0,0,0,,{{\\pos(540,{y})\\1c{col}\\fs86{POP}}}{d['text']}")
        if d.get("arrow", True):
            ev.append(f"Dialogue: 7,{ts(d['t'] + 0.4)},9:00:00.00,Neon,,0,0,0,,{{\\pos({d.get('ax', 760)},{y - 190})\\1c{col}\\fs150\\frz-30\\fad(120,0)}}↑")
    return HEAD + "\n".join(ev) + "\n"


def render(c):
    n = c["n"]
    c = dict(c)
    if c.get("auto"):
        c["caps"] = autocaps(c) + c.get("caps", [])
        json.dump(c["caps"], open(os.path.join(TMP, f"caps{n}.json"), "w", encoding="utf8"), ensure_ascii=False)
    if c.get("cuts"):
        c["_cuts"] = c["cuts"]
        c["src"], c["ss"], c["to"] = precut(c)
    st = c["style"]
    L = LAYOUT[st]
    dur = round(c["to"] - c["ss"], 3)
    ass = os.path.join(TMP, f"e{n}.ass")
    open(ass, "w", encoding="utf8").write(captions(c, L))

    inputs = ["-ss", str(c["ss"]), "-to", str(c["to"]), "-i", c["src"]]
    zg = [(t, d, s) for t, d, s, *w in c.get("zoom", []) if (w[0] if w else "game") == "game"]
    zc = [(t, d, s) for t, d, s, *w in c.get("zoom", []) if w and w[0] == "cam"]
    react = c.get("react")
    camcuts = c.get("camcuts", [])
    nsplit = 3 + (1 if (react or camcuts) else 0)
    names = ["vc", "vg", "vb", "vr"][:nsplit]
    fc = [f"[0:v]fps={FPS},split={nsplit}" + "".join(f"[{x}]" for x in names)]
    cx, cy, cw, ch = L["cam"]
    gx, gy, gw, gh = L["game"]
    if c.get("track"):
        fc.append(tracked("vc", "cam", c, cw, ch, c.get("fz", "auto"), zc, dur=dur))
    else:
        fc.append(region("vc", "cam", c["cam"], cw, ch, zc, c.get("camfx", 0.5)))
    fc.append(region("vg", "game", c["game"], gw, gh, zg))
    if c.get("gamefx"):
        fc[-1] = fc[-1].replace("[game]", f",{c['gamefx']}[game]")
    # background
    if st == "goofy":
        fc.append(f"[vb]crop={c['game'][2]}:{c['game'][3]}:{c['game'][0]}:{c['game'][1]},scale=1080:392:force_original_aspect_ratio=increase,crop=1080:392,boxblur=20:2,eq=brightness=-0.15,setsar=1[blur]")
        fc.append(f"color=c=black:s=1080x1920:r={FPS}[bg0];[bg0][blur]overlay=0:1528:shortest=1,"
                  f"drawbox=x=0:y=0:w=1080:h=80:color=0x111111:t=fill,drawbox=x=0:y=800:w=1080:h=6:color=0xFFC800:t=fill[bg]")
    else:
        fc.append(f"[vb]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30:3,eq=brightness=-0.55,setsar=1[bg]"
                  if st not in ("story",) else f"[vb]scale=16:16,scale=1080:1920,eq=brightness=-1,setsar=1[bg]")
    fc.append(f"[bg][cam]overlay={cx}:{cy}[v1];[v1][game]overlay={gx}:{gy}[v2]")
    last = "v2"
    if st == "split":
        fc.append(f"[{last}]drawbox=x=0:y=957:w=1080:h=6:color=black:t=fill[v2b]"); last = "v2b"
    if react or camcuts:
        T = react["t"] if react else None
        punches = [(a, d, cz) for a, d, *z in camcuts for cz in [z[0] if z else 1.12]]
        if c.get("track"):
            fc.append(tracked("vr", "full", c, 1080, 1920, (react or {}).get("fz", "auto"), punches, push=T, dur=dur))
        else:
            x, y, w, h = fit(c["cam"], 1080, 1920, (react or {}).get("fx", 0.5))
            pt = f"0.10*clip((n/{FPS}-{T})/{max(dur - T, 0.5)}\\,0\\,1)" if T is not None else "0"
            fc.append(f"[vr]crop={w}:{h}:{x}:{y},scale=1080:1920:flags=lanczos,"
                      f"scale=w='trunc(1080*(1+{pt})/2)*2':h=-2:eval=frame,"
                      f"crop=1080:1920:'(iw-1080)/2':'(ih-1920)/2',setsar=1[full]")
        en = [f"gte(t,{T})"] if T is not None else []
        en += [f"between(t,{a},{a + d})" for a, d, *_ in camcuts]
        fc.append(f"[{last}][full]overlay=0:0:enable='{'+'.join(en)}'[v3]"); last = "v3"
    d = c.get("dark")
    if d:
        fc.append(f"[{last}]eq=brightness=-0.13:saturation=0.6:enable='gte(t,{d['t']})'[v4]"); last = "v4"
    # emoji overlays
    k = 1
    for i, (t, e, name, x, y, size) in enumerate(c.get("emoji", [])):
        pop = f"{size}*(0.5+0.65*clip((t-{t})/0.12\\,0\\,1)-0.15*clip((t-{t}-0.12)/0.1\\,0\\,1))"
        if os.path.exists(f"{EMOJI}/{name}.webm"):  # animated, VP9 with alpha
            inputs += ["-c:v", "libvpx-vp9", "-stream_loop", "-1", "-t", str(e - t + 0.1), "-i", f"{EMOJI}/{name}.webm"]
        else:
            inputs += ["-loop", "1", "-t", str(e - t + 0.1), "-i", f"{EMOJI}/{name}.png"]
        fc.append(f"[{k}:v]format=rgba,fps={FPS},setpts=PTS-STARTPTS+{t}/TB,"
                  f"scale=w='trunc({pop}/2)*2':h=-2:eval=frame[em{i}];"
                  f"[{last}][em{i}]overlay=x='{x}-overlay_w/2':y='{y}-overlay_h/2':eof_action=pass:enable='between(t,{t},{e})'[ve{i}]")
        last = f"ve{i}"; k += 1
    # flashes
    for i, fl in enumerate(c.get("flash", [])):
        t, fcol = (fl, "white") if isinstance(fl, (int, float)) else (fl[0], fl[1])
        hx = COL.get(fcol, fcol)
        r_, g_, b_ = int(hx[0:2], 16), int(hx[2:4], 16), int(hx[4:6], 16)
        fc.append(f"color=c=white:s=1080x1920:r={FPS}:d={dur},format=rgba,"
                  f"geq=r={r_}:g={g_}:b={b_}:a='235*if(lt(T,{t}),0,max(0,1-(T-{t})/0.22))'[fl{i}];"
                  f"[{last}][fl{i}]overlay=0:0:enable='between(t,{t},{t + 0.25})'[vf{i}]")
        last = f"vf{i}"
    fc.append(f"[{last}]subtitles='{esc(ass)}':fontsdir='{esc(FONTS)}',format=yuv420p[v]")

    # audio
    vdb = c.get("vdb", 0)
    amix = [f"[0:a]aresample=48000,volume={vdb}dB[a0]"]
    alab = ["[a0]"]
    ms = c.get("music") or []
    for mi, m in enumerate(ms if isinstance(ms, list) else [ms]):
        mode = m.get("mode", "bed")
        if mode == "bed":
            off = m.get("drop", 0) - m.get("at", 0)
            delay = max(0, -off); off = max(0, off)
        else:
            off = m.get("drop", 0); delay = m.get("at", 0)
        end = m.get("cut", dur)
        mlen = max(0.1, end - delay)
        inputs += ["-ss", str(off), "-i", f"{MUS}/{m['file']}"]
        fade = 0.08 if "cut" in m else 0.6
        amix.append(f"[{k}:a]aresample=48000,atrim=0:{mlen:.3f},afade=t=in:d=0.05,afade=t=out:st={max(0, mlen - fade):.3f}:d={fade},"
                    f"volume={m.get('db', -14)}dB,adelay={int(delay * 1000)}:all=1[am{mi}]")
        alab.append(f"[am{mi}]"); k += 1
    for i, (t, name, db) in enumerate(c.get("sfx", [])):
        inputs += ["-i", f"{SFX}/{name}"]
        amix.append(f"[{k}:a]aresample=48000,volume={db}dB,adelay={int(t * 1000)}:all=1[s{i}]")
        alab.append(f"[s{i}]"); k += 1
    amix.append("".join(alab) + f"amix=inputs={len(alab)}:normalize=0:duration=first,alimiter=limit=0.93,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,aformat=channel_layouts=stereo[a]")
    fc += amix
    out = os.path.join(OUT, f"clipe-{n}.mp4")
    cmd = ["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]",
           "-t", str(dur), "-r", str(FPS), "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", out]
    open(os.path.join(TMP, f"cmd{n}.txt"), "w", encoding="utf8").write(" ".join(cmd))
    tz = c.get("teaser")
    if tz:
        main = os.path.join(TMP, f"main{n}.mp4")
        cmd[cmd.index(out)] = main
    subprocess.run(cmd, check=True)
    if tz:
        teaser(main, out, tz["a"], tz["b"], n)
    print("ok", out, flush=True)


def teaser(main, out, a, b, n):
    """cold open: the key moment from a to b (b = end of the streamer's sentence), a dry cut,
    then the full clip starting on a white flash. No rewind."""
    enc = ["-r", str(FPS), "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2"]
    d = b - a
    fc = (f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[t1];[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=out:st={d - 0.06:.3f}:d=0.06[ta];"
          f"[0:v]setpts=PTS-STARTPTS,fade=t=in:st=0:d=0.3:color=white[mv];[0:a]asetpts=PTS-STARTPTS,afade=t=in:d=0.05[ma];"
          f"[t1][ta][mv][ma]concat=n=2:v=1:a=1[v][a0];[a0]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", main, "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
                    *enc, "-movflags", "+faststart", out], check=True)


if __name__ == "__main__":
    spec = json.load(open(sys.argv[1], encoding="utf8"))
    only = set(int(x) for x in sys.argv[2:])
    for c in (spec if isinstance(spec, list) else [spec]):
        if not only or c["n"] in only:
            render(c)
