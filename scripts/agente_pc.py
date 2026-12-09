"""Agente do PC: liga o PC ao painel (analogvice-painel.vercel.app).

Fica rodando enquanto o PC estiver ligado. A cada minuto pergunta ao site o que tem na fila e:
  1. baixa a fonte (yt-dlp para Twitch/Kick/YouTube, download direto para Google Drive)
  2. confere se é 1080p ou mais
  3. transcreve (words.py), monta um spec automático e renderiza (estilos.py)
  4. sobe o vídeo pronto para o site, que coloca o clipe em "em revisão"

Uso (no PC):  C:/Users/Pichau/.venvs/media/Scripts/python.exe agente_pc.py
Configuração: arquivo agente.json ao lado deste script (fora do git):
  {"site": "https://analogvice-painel.vercel.app", "pc_token": "..."}
  opcionais: "pasta", "python_midia" (venv com faster-whisper/opencv), "python_ytdlp"

Vídeos editados fora do site: todo clipe-<n>.mp4 novo que aparecer em "prontos" (e que não foi o
próprio agente que renderizou) sobe sozinho para a aba Revisão, com a legenda do legendas-lote*.md.
Por padrão só entram vídeos criados depois que o agente foi ligado pela primeira vez; para puxar
os mais antigos, ponha "importar_desde": "2026-11-29" no agente.json.

Pedido de "Refazer" na revisão: edite site/<n>/spec.json e salve; o agente renderiza de novo
quando o spec ficar mais novo que o vídeo pronto.
"""
import json, os, random, re, subprocess, sys, time, traceback, urllib.error, urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(AQUI, "agente.json"), encoding="utf8"))
ROOT = cfg.get("pasta", r"C:/Users/Pichau/Downloads/clipes-gta6")
VENV_PY = cfg.get("python_midia", r"C:/Users/Pichau/.venvs/media/Scripts/python.exe")
YTDLP_PY = cfg.get("python_ytdlp")  # vazio = procura sozinho
PASTA = os.path.join(ROOT, "site")  # site/<n>/ com fonte, words.json e spec.json
PRONTOS = os.path.join(ROOT, "prontos")
INTERVALO = 60
PAUSA_ERRO = 30 * 60  # depois de um erro, espera 30 min antes de tentar o mesmo clipe de novo

SITE = cfg["site"].rstrip("/")
TOKEN = cfg["pc_token"]
falhas = {}  # n -> horário do último erro


def log(*a):
    print(time.strftime("%H:%M:%S"), *a, flush=True)


def api(metodo, caminho, corpo=None):
    dados = json.dumps(corpo).encode() if corpo is not None else None
    req = urllib.request.Request(SITE + caminho, data=dados, method=metodo,
                                 headers={"x-pc-token": TOKEN, "content-type": "application/json", "user-agent": "agente-pc"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"site respondeu {e.code}: {e.read()[:200]!r}")


def atualizar(n, **campos):
    api("POST", "/api/pc", {"tipo": "atualizar", "n": n, "campos": campos})


def erro(n, msg):
    log(f"#{n} ERRO:", msg)
    falhas[n] = time.time()
    try:
        api("POST", "/api/pc", {"tipo": "erro", "n": n, "mensagem": msg})
    except Exception as e:
        log("não consegui avisar o site:", e)


def sonda(path):
    """(largura, altura, duração) do vídeo."""
    out = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                   "stream=width,height:format=duration", "-of", "json", path])
    d = json.loads(out)
    s = d["streams"][0]
    return int(s["width"]), int(s["height"]), float(d["format"]["duration"])


# ---------- 1. download ----------

def id_drive(url):
    m = re.search(r"/d/([\w-]{10,})", url) or re.search(r"[?&]id=([\w-]{10,})", url)
    return m.group(1) if m else None


def achar_ytdlp():
    """Acha um jeito de rodar o yt-dlp. Se nenhum Python tiver, instala no venv de mídia."""
    candidatos = []
    if YTDLP_PY:
        candidatos.append([YTDLP_PY, "-m", "yt_dlp"])
    candidatos += [[VENV_PY, "-m", "yt_dlp"], ["py", "-m", "yt_dlp"], ["python", "-m", "yt_dlp"], ["yt-dlp"]]
    for c in candidatos:
        try:
            if subprocess.run(c + ["--version"], capture_output=True, text=True, timeout=60).returncode == 0:
                return c
        except (OSError, subprocess.TimeoutExpired):
            pass
    log("yt-dlp não encontrado: instalando no venv de mídia")
    r = subprocess.run([VENV_PY, "-m", "pip", "install", "-U", "yt-dlp"], capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError("não achei o yt-dlp e não consegui instalar: " + (r.stderr or r.stdout)[-200:])
    return [VENV_PY, "-m", "yt_dlp"]


_YTDLP = None

# módulo -> pacote do pip, para o venv de mídia (transcrição e rastreio do rosto)
DEPENDENCIAS = {"faster_whisper": "faster-whisper", "cv2": "opencv-python", "numpy": "numpy"}


def garantir_midia():
    """Confere se o venv de mídia tem o que words.py e estilos.py usam; instala o que faltar."""
    faltam = []
    for mod, pacote in DEPENDENCIAS.items():
        r = subprocess.run([VENV_PY, "-c", f"import {mod}"], capture_output=True, text=True)
        if r.returncode != 0:
            faltam.append(pacote)
    if not faltam:
        return
    log("instalando no venv de mídia: " + ", ".join(faltam) + " (só na primeira vez, pode levar uns minutos)")
    r = subprocess.run([VENV_PY, "-m", "pip", "install"] + faltam, capture_output=True, text=True)
    if r.returncode != 0:
        log("não consegui instalar: " + (r.stderr or r.stdout)[-400:])
    else:
        log("pronto")


def ytdlp():
    global _YTDLP
    if _YTDLP is None:
        _YTDLP = achar_ytdlp()
        log("yt-dlp: " + " ".join(_YTDLP))
    return _YTDLP


def baixar(item):
    n, url = item["n"], item.get("url")
    if not url:
        raise RuntimeError("item sem link da fonte")
    os.makedirs(os.path.join(PASTA, str(n)), exist_ok=True)
    destino = os.path.join(PASTA, str(n), f"{n}.mp4")
    if os.path.exists(destino):
        return destino
    log(f"#{n} baixando {url}")
    if "drive.google" in url or "usercontent.google" in url:
        fid = id_drive(url)
        if not fid:
            raise RuntimeError("não achei o id do arquivo no link do Drive")
        link = f"https://drive.usercontent.google.com/download?id={fid}&export=download&confirm=t"
        tmp = destino + ".part"
        urllib.request.urlretrieve(link, tmp)
        os.replace(tmp, destino)
    else:
        base = ytdlp()
        cmd = base + ["-f", "bv*[height>=1080]+ba/b[height>=1080]/bv*+ba/b",
               "--merge-output-format", "mp4", "-o", destino, url]
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode != 0 and "youtube" in url:  # YouTube às vezes pede login: tenta com o Firefox
            r = subprocess.run(base + ["--cookies-from-browser", "firefox"] + cmd[len(base):], capture_output=True, text=True)
        if r.returncode != 0:
            raise RuntimeError("yt-dlp falhou: " + (r.stderr or r.stdout)[-300:])
    return destino


# ---------- 2. spec automático ----------

def caixas(texto):
    return [[int(v) for v in m] for m in re.findall(r"\((\d+),\s*(\d+),\s*(\d+),\s*(\d+)\)", texto or "")]


def pico_de_volume(path, dur):
    """segundo mais alto do áudio (onde costuma estar o grito/impacto)."""
    try:
        import numpy as np
        raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "8000", "-f", "f32le", "-"])
        a = np.frombuffer(raw, dtype=np.float32)
        janela = 8000 // 2
        rms = [float(np.sqrt(np.mean(a[i:i + janela] ** 2))) for i in range(0, max(1, len(a) - janela), janela)]
        inicio = 6  # ignora os 3 primeiros segundos (gancho)
        k = max(range(inicio, len(rms)), key=lambda i: rms[i]) if len(rms) > inicio else 0
        return min(round(k * 0.5, 2), max(0.0, dur - 2))
    except Exception:
        return round(dur * 0.6, 2)


def escolher(pasta, padroes):
    try:
        arqs = [f for f in os.listdir(pasta) if any(p in f.lower() for p in padroes)]
        return random.choice(arqs) if arqs else None
    except FileNotFoundError:
        return None


def montar_spec(item, streamers, src):
    n = item["n"]
    st = next((s for s in streamers if s["nome"].lower() == item["streamer"].lower() or s["login"] == item["streamer"].lower()), None)
    if not st:
        raise RuntimeError(f"streamer '{item['streamer']}' não está cadastrado nos Ajustes do site")
    cx = caixas(st.get("cam", ""))
    if not cx:
        raise RuntimeError(f"cadastre a posição da cam do {st['nome']} nos Ajustes, no formato (x,y,w,h)")
    w, h, dur = sonda(src)
    k = h / 1080  # posições cadastradas são para 1080p
    cam = [round(v * k) for v in cx[0]]
    jogo_txt = st.get("cam", "").split("jogo")
    jogo = [round(v * k) for v in caixas(jogo_txt[1])[0]] if len(jogo_txt) > 1 and caixas(jogo_txt[1]) else [0, 0, w, h]
    to = round(min(dur, 75), 2)
    pico = pico_de_volume(src, to)
    cor = random.choice(["white", "yellow", "cyan", "pink", "green"])
    spec = {
        "n": n, "style": item["estilo"], "src": src.replace("\\", "/"), "ss": 0, "to": to,
        "name": st["nome"], "login": st["login"], "site": {"kick": "kick.com", "youtube": "youtube.com"}.get(st["plataforma"], "twitch.tv"),
        "cam": cam, "game": jogo, "track": True, "fz": "auto",
        "hook": item["gancho"],
        "wordsfile": os.path.join(PASTA, str(n), "words.json").replace("\\", "/"), "wid": str(n), "auto": [[0, to]],
        "flash": [[pico, cor]],
        "zoom": [[pico, 0.6, 1.25, "game"], [round(pico + 0.7, 2), 0.8, 1.3, "cam"]],
        "sfx": [],
    }
    som = escolher(os.path.join(ROOT, "sfx"), ["boom", "bruh", "oof", "boing"])
    if som:
        spec["sfx"].append([pico, som, -6])
    musica = escolher(os.path.join(ROOT, "musicas"), [".m4a", ".mp3"])
    if musica:
        spec["music"] = {"file": musica, "mode": "bed", "drop": 0, "at": 0, "db": -20}
    return spec


# ---------- 3. transcrever, renderizar, subir ----------

def transcrever(n, src):
    out = os.path.join(PASTA, str(n), "words.json")
    r = subprocess.run([VENV_PY, "-X", "utf8", os.path.join(AQUI, "words.py"), out, src], capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError("transcrição falhou: " + (r.stderr or r.stdout)[-300:])


def renderizar(spec_path):
    r = subprocess.run([VENV_PY, "-X", "utf8", os.path.join(AQUI, "estilos.py"), spec_path], capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError("estilos.py falhou: " + (r.stderr or r.stdout)[-400:])


def subir(n, arquivo):
    return subir_para(api("POST", "/api/pc", {"tipo": "upload", "n": n}), arquivo)


def subir_para(alvo, arquivo, tipo="video/mp4"):
    dados = open(arquivo, "rb").read()
    import base64, urllib.parse
    q = urllib.parse.parse_qs(urllib.parse.urlparse(alvo["url"]).query)
    if "vercel-blob-delegation" in q:
        # Vercel Blob (antigo): a loja vem dentro do token de delegação da URL
        deleg = q["vercel-blob-delegation"][0].split(".")[0]
        loja = json.loads(base64.urlsafe_b64decode(deleg + "=" * (-len(deleg) % 4)))["storeId"]
        cab = {"x-api-version": "13", "x-vercel-blob-access": "private", "x-content-type": tipo,
               "x-vercel-blob-store-id": loja, "content-type": tipo}
    else:
        cab = {"content-type": tipo}  # URL assinada do R2/S3: PUT simples
    req = urllib.request.Request(alvo["url"], data=dados, method="PUT", headers=cab)
    with urllib.request.urlopen(req, timeout=600) as r:
        r.read()
    return alvo["pathname"]


def processar(item, streamers, so_render=False):
    n = item["n"]
    src = os.path.join(PASTA, str(n), f"{n}.mp4")
    spec_path = os.path.join(PASTA, str(n), "spec.json")
    if not so_render:
        atualizar(n, etapa="transcrevendo", progresso=10)
        transcrever(n, src)
        if not os.path.exists(spec_path):
            json.dump(montar_spec(item, streamers, src), open(spec_path, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    atualizar(n, etapa="renderizando", progresso=40)
    log(f"#{n} renderizando ({item['estilo']})")
    renderizar(spec_path)
    pronto = os.path.join(PRONTOS, f"clipe-{n}.mp4")
    atualizar(n, etapa="renderizando", progresso=85)
    log(f"#{n} subindo para o site")
    caminho = subir(n, pronto)
    atualizar(n, etapa="em revisão", progresso=100, arquivo=caminho, nota="", duracao=round(sonda(pronto)[2]))
    log(f"#{n} pronto para revisão")


def tratar(item, streamers):
    n, etapa, nota = item["n"], item["etapa"], item.get("nota") or ""
    if n in falhas and time.time() - falhas[n] < PAUSA_ERRO:
        return
    try:
        if etapa == "baixando":
            src = baixar(item)
            w, h, dur = sonda(src)
            if h < 1080:
                return erro(n, f"a fonte é {h}p; o canal só usa 1080p ou mais")
            atualizar(n, etapa="baixado", progresso=0, duracao=round(dur), nota="")
            item["etapa"] = "baixado"
            etapa = "baixado"
        if etapa == "baixado" or (etapa in ("transcrevendo", "renderizando") and (not nota or nota.startswith("PC:"))):
            # sem nota = o agente caiu no meio; nota "PC:" = erro anterior. Recomeça.
            processar(item, streamers)
        elif etapa == "renderizando" and not nota.startswith("PC:"):
            # pedido de Refazer: só renderiza de novo quando o spec for editado
            spec_path = os.path.join(PASTA, str(n), "spec.json")
            pronto = os.path.join(PRONTOS, f"clipe-{n}.mp4")
            if os.path.exists(spec_path) and (not os.path.exists(pronto) or os.path.getmtime(spec_path) > os.path.getmtime(pronto)):
                processar(item, streamers, so_render=True)
        falhas.pop(n, None)
    except Exception as e:
        traceback.print_exc()
        erro(n, str(e))


# ---------- 4. vídeos editados fora do site (pasta "prontos") ----------

REGISTRO = os.path.join(AQUI, "importados.json")
NOME_PRONTO = re.compile(r"^clipe-(\d+)(-[\w-]+)?\.mp4$", re.I)
LINHA_LEGENDA = re.compile(r"^\*\*(\d+)\*\*\s*\((\w+)[^)]*\)\s*[—–-]\s*(.+)$")
tamanhos = {}  # arquivo -> tamanho na última olhada (só sobe quando parar de crescer)


def ler_registro():
    try:
        return json.load(open(REGISTRO, encoding="utf8"))
    except (FileNotFoundError, ValueError):
        desde = cfg.get("importar_desde")
        inicio = time.mktime(time.strptime(desde, "%Y-%m-%d")) if desde else time.time()
        reg = {"desde": inicio, "feitos": {}}
        salvar_registro(reg)
        return reg


def salvar_registro(reg):
    json.dump(reg, open(REGISTRO, "w", encoding="utf8"), ensure_ascii=False, indent=1)


def legendas_prontos():
    """n -> (estilo, legenda) lidos dos legendas*.md da pasta prontos."""
    achou = {}
    try:
        nomes = sorted(f for f in os.listdir(PRONTOS) if f.lower().startswith("legendas") and f.endswith(".md"))
    except FileNotFoundError:
        return achou
    for nome in nomes:
        for linha in open(os.path.join(PRONTOS, nome), encoding="utf8", errors="ignore"):
            m = LINHA_LEGENDA.match(linha.strip())
            if m:
                achou[int(m.group(1))] = (m.group(2).lower(), m.group(3).strip())
    return achou


def vigiar_prontos():
    reg = ler_registro()
    try:
        nomes = os.listdir(PRONTOS)
    except FileNotFoundError:
        return
    legendas = None
    for nome in sorted(nomes):
        m = NOME_PRONTO.match(nome)
        if not m or nome in reg["feitos"]:
            continue
        num = int(m.group(1))
        caminho = os.path.join(PRONTOS, nome)
        st = os.stat(caminho)
        if st.st_mtime < reg["desde"] or os.path.isdir(os.path.join(PASTA, str(num))):
            continue  # antigo, ou renderizado pelo próprio agente
        if tamanhos.get(nome) != st.st_size or time.time() - st.st_mtime < 30:
            tamanhos[nome] = st.st_size  # ainda sendo gravado
            continue
        if legendas is None:
            legendas = legendas_prontos()
        estilo, legenda = legendas.get(num, (None, None))
        if not legenda and time.time() - st.st_mtime < 15 * 60:
            continue  # espera um pouco a legenda aparecer no legendas-lote*.md
        try:
            streamer = None
            if legenda:
                c = re.search(r"Créditos:\s*([^(#]+)", legenda)
                streamer = c.group(1).strip() if c else None
            alvo = api("POST", "/api/pc", {"tipo": "reservar", "n": num})
            n = alvo["n"]
            log(f"{nome}: subindo para a Revisão como #{n}")
            subir_para(alvo, caminho)
            api("POST", "/api/pc", {"tipo": "importar", "n": n, "arquivo": nome, "legenda": legenda, "streamer": streamer,
                                    "estilo": estilo, "duracao": round(sonda(caminho)[2])})
            reg["feitos"][nome] = {"n": n, "em": time.strftime("%Y-%m-%d %H:%M")}
            salvar_registro(reg)
            log(f"{nome}: pronto na Revisão (#{n})")
        except Exception as e:
            log(f"{nome}: não consegui subir agora ({e}); tento de novo depois")


# ---------- 5. pacote para a nuvem (sfx, músicas, emojis, fontes) ----------

FONTES_USADAS = ("montserrat", "bebas", "impact", "arial")
ultimo_pacote = 0


def arquivos_pacote():
    """(caminho no PC, nome dentro do zip) de tudo que o estilos.py usa além do vídeo."""
    itens = []
    for pasta, dentro in ((os.path.join(ROOT, "sfx"), "sfx"), (os.path.join(ROOT, "musicas"), "musicas"),
                          (os.path.expanduser("~/.claude/skills/ghost-editor/library/emoji"), "emoji"),
                          (os.path.expanduser("~/.claude/skills/ghost-editor/library/models"), "models")):
        for raiz, _, nomes in os.walk(pasta):
            for nome in nomes:
                if nome.lower().endswith((".txt", ".md")):
                    continue
                cam = os.path.join(raiz, nome)
                itens.append((cam, dentro + "/" + os.path.relpath(cam, pasta).replace("\\", "/")))
    for pasta in (os.path.expanduser(r"~/AppData/Local/Microsoft/Windows/Fonts"), r"C:/Windows/Fonts"):
        try:
            for nome in os.listdir(pasta):
                if nome.lower().startswith(FONTES_USADAS) and nome.lower().endswith((".ttf", ".otf")):
                    itens.append((os.path.join(pasta, nome), "fonts/" + nome))
        except FileNotFoundError:
            pass
    return itens


def sincronizar_pacote():
    """Sobe o pacote quando algo mudou (no máximo uma conferência por hora)."""
    global ultimo_pacote
    if time.time() - ultimo_pacote < 3600:
        return
    ultimo_pacote = time.time()
    import hashlib, zipfile
    itens = arquivos_pacote()
    marca = hashlib.sha1(json.dumps(sorted((z, os.path.getsize(c), int(os.path.getmtime(c))) for c, z in itens)).encode()).hexdigest()
    reg = ler_registro()
    if reg.get("pacote") == marca:
        return
    zipado = os.path.join(AQUI, "pacote-nuvem.zip")
    with zipfile.ZipFile(zipado, "w", zipfile.ZIP_STORED) as z:
        vistos = set()
        for cam, nome in itens:
            if nome not in vistos:
                vistos.add(nome)
                z.write(cam, nome)
    log(f"subindo pacote da nuvem ({len(itens)} arquivos, {os.path.getsize(zipado) // 1_000_000} MB)")
    alvo = api("POST", "/api/pc", {"tipo": "pacote", "n": 0, "operacao": "put"})
    subir_para(alvo, zipado, "application/zip")
    reg["pacote"] = marca
    salvar_registro(reg)
    log("pacote da nuvem atualizado")


def mover_rejeitados(nomes):
    """Clipes rejeitados no site saem da pasta prontos (vão para prontos/rejeitados, dá para recuperar)."""
    for nome in nomes:
        if not NOME_PRONTO.match(nome):
            continue
        try:
            origem = os.path.join(PRONTOS, nome)
            if os.path.exists(origem):
                destino = os.path.join(PRONTOS, "rejeitados")
                os.makedirs(destino, exist_ok=True)
                os.replace(origem, os.path.join(destino, nome))
                log(f"{nome}: rejeitado no site, movido para prontos/rejeitados")
            api("POST", "/api/pc", {"tipo": "movido", "n": 0, "arquivo": nome})
        except Exception as e:
            log(f"{nome}: não consegui mover ({e})")


def main():
    log(f"agente ligado em {SITE}. Ctrl+C para parar.")
    os.makedirs(PASTA, exist_ok=True)
    garantir_midia()
    while True:
        try:
            r = api("GET", "/api/pc")
            for item in sorted(r["tarefas"], key=lambda x: x["n"]):
                tratar(item, r["streamers"])
            mover_rejeitados(r.get("rejeitados", []))
            vigiar_prontos()
            try:
                sincronizar_pacote()
            except Exception as e:
                log("não consegui subir o pacote da nuvem:", e)
        except Exception as e:
            log("sem contato com o site:", e)
        time.sleep(INTERVALO)


if __name__ == "__main__":
    main()
