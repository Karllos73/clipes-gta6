"""Edição na nuvem (GitHub Actions), sem o PC ligado.

  python nuvem.py preparar    baixa as fontes da fila, transcreve e tira quadros -> dados/nuvem/<n>/
  python nuvem.py renderizar  renderiza todo dados/nuvem/<n>/spec.json novo ou mudado e sobe para a Revisão

O roteiro de edição (spec.json) é escrito pelo Claude numa tarefa agendada (ver EDITOR.md).
Variáveis: PC_TOKEN (segredo do repositório), SITE (opcional), DADOS (pasta com o branch "nuvem").
"""
import base64, glob, hashlib, json, os, re, shutil, subprocess, sys, time, urllib.parse, urllib.request, zipfile

SITE = os.environ.get("SITE", "https://analogvice-painel.vercel.app").rstrip("/")
TOKEN = os.environ["PC_TOKEN"]
AQUI = os.path.dirname(os.path.abspath(__file__))
SCRIPTS = os.path.dirname(AQUI)
DADOS = os.path.join(os.environ.get("DADOS", "dados"), "nuvem")
TRAB = os.environ.get("TRAB", "/tmp/trab")
EST = os.path.join(TRAB, "pacote")
MAX_FONTE = 150  # segundos baixados por clipe


def log(*a):
    print(time.strftime("%H:%M:%S"), *a, flush=True)


def api(metodo, caminho, corpo=None):
    dados = json.dumps(corpo).encode() if corpo is not None else None
    req = urllib.request.Request(SITE + caminho, data=dados, method=metodo, headers={
        "x-pc-token": TOKEN, "content-type": "application/json", "user-agent": "nuvem-github"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.loads(r.read() or b"{}")


def atualizar(n, **campos):
    api("POST", "/api/pc", {"tipo": "atualizar", "n": n, "campos": campos})


def erro(n, msg):
    log(f"#{n} ERRO:", msg)
    try:
        api("POST", "/api/pc", {"tipo": "erro", "n": n, "mensagem": "nuvem: " + msg})
    except Exception as e:
        log("não consegui avisar o site:", e)


def sonda(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                   "stream=width,height:format=duration", "-of", "json", path])
    d = json.loads(out)
    return int(d["streams"][0]["width"]), int(d["streams"][0]["height"]), float(d["format"]["duration"])


def trecho(url):
    """[inicio, fim] para VODs longos (usa o ?t= do link); None = baixa inteiro (clipes)."""
    if "/videos/" not in url:
        return None
    m = re.search(r"[?&]t=(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?", url)
    if not m or not any(m.groups()):
        raise RuntimeError("link de VOD sem o tempo (?t=1h2m3s); use um clipe ou um link com o tempo")
    t = int(m.group(1) or 0) * 3600 + int(m.group(2) or 0) * 60 + int(m.group(3) or 0)
    return [max(0, t - 15), t + MAX_FONTE - 15]


def baixar(url, destino, secao):
    if os.path.exists(destino):
        return
    if "youtube.com" in url or "youtu.be" in url:
        raise RuntimeError("o YouTube bloqueia downloads da nuvem; use o modo PC para essa fonte")
    cmd = ["yt-dlp", "-q", "-f", "bv*[height>=1080]+ba/b[height>=1080]/bv*+ba/b", "--merge-output-format", "mp4", "-o", destino]
    if secao:
        cmd += ["--download-sections", f"*{secao[0]}-{secao[1]}"]
    r = subprocess.run(cmd + [url], capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError("yt-dlp falhou: " + (r.stderr or r.stdout)[-300:])


# ---------- preparar ----------

def quadros(src, pasta, dur):
    """um quadro a cada ~4 s em 1920x1080 (as coordenadas do spec são nesses pixels)."""
    os.makedirs(pasta, exist_ok=True)
    passo = max(3.0, dur / 14)
    t = 1.0
    while t < dur - 0.5:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.1f}", "-i", src, "-frames:v", "1", "-vf", "scale=1920:1080",
                        "-q:v", "5", os.path.join(pasta, f"t{t:05.1f}.jpg")], check=True)
        t += passo


def pedido_ajuste(nota):
    """nota escrita pelo Ruann na Revisão (as automáticas começam com "PC:" ou "Nuvem:")"""
    nota = (nota or "").strip()
    return bool(nota) and not nota.startswith(("PC:", "Nuvem:"))


def preparar():
    r = api("GET", "/api/pc?quem=nuvem")
    tarefas = r.get("tarefas", [])
    os.makedirs(DADOS, exist_ok=True)
    json.dump({"atualizado": time.strftime("%Y-%m-%d %H:%M UTC", time.gmtime()), "tarefas": tarefas,
               "streamers": r.get("streamers", []), "naFila": r.get("naFila", [])},
              open(os.path.join(DADOS, "fila.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
    # retrato do painel (fontes novas, posts com views, fila, semana) para o time semanal ler (scripts/nuvem/SEMANA.md)
    if r.get("painel"):
        json.dump(r["painel"], open(os.path.join(DADOS, "painel.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
    # limpa pastas de clipes que já saíram do site
    if r.get("naFila") is not None:
        for d in glob.glob(os.path.join(DADOS, "[0-9]*")):
            if int(os.path.basename(d)) not in r["naFila"]:
                shutil.rmtree(d)
    def falhou_agora(t):  # erro recente: tenta de novo só depois de 6 h
        if not (t.get("nota") or "").startswith("PC: nuvem:"):
            return False
        quando = time.mktime(time.strptime(t["atualizadoEm"][:19], "%Y-%m-%dT%H:%M:%S")) - time.timezone
        return time.time() - quando < 6 * 3600
    tarefas_ok = [t for t in tarefas if not falhou_agora(t)]
    sem_dados = lambda t: not os.path.exists(os.path.join(DADOS, str(t["n"]), "info.json"))
    # pedido de ajuste num clipe que foi editado no PC: a nuvem não tem os dados, então baixa e transcreve
    # do zero e guarda o pedido em info.json para o Claude refazer a edição levando ele em conta
    ajuste_sem_dados = lambda t: t["etapa"] == "renderizando" and sem_dados(t) and pedido_ajuste(t.get("nota"))
    novos = [t for t in tarefas_ok if t["etapa"] == "baixando" or (t["etapa"] == "baixado" and sem_dados(t)) or ajuste_sem_dados(t)]
    if not novos:
        log("nada novo na fila")
        return
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "faster-whisper"], check=True)
    os.makedirs(os.path.join(TRAB, "src"), exist_ok=True)
    for t in novos:
        n = t["n"]
        try:
            pasta = os.path.join(DADOS, str(n))
            ajuste = t.get("nota") if ajuste_sem_dados(t) else None
            if not t.get("url"):
                erro(n, "esse clipe não tem link da fonte (foi editado fora do site); o ajuste só dá pra fazer no PC")
                continue
            secao = trecho(t.get("url") or "")
            src = os.path.join(TRAB, "src", f"{n}.mp4")
            log(f"#{n} baixando {t.get('url')}")
            baixar(t["url"], src, secao)
            w, h, dur = sonda(src)
            if h < 1080:
                erro(n, f"a fonte é {h}p; o canal só usa 1080p ou mais")
                continue
            os.makedirs(pasta, exist_ok=True)
            log(f"#{n} transcrevendo")
            env = dict(os.environ, WHISPER_MODELO="small", WHISPER_THREADS="4")
            subprocess.run([sys.executable, "-X", "utf8", os.path.join(SCRIPTS, "words.py"), os.path.join(pasta, "words.json"), src], check=True, env=env)
            quadros(src, os.path.join(pasta, "quadros"), dur)
            json.dump({"n": n, "url": t["url"], "secao": secao, "largura": w, "altura": h, "duracao": round(dur, 2),
                       "streamer": t.get("streamer"), "gancho": t.get("gancho"), "estilo": t.get("estilo"), "ajuste": ajuste},
                      open(os.path.join(pasta, "info.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
            espera = "Nuvem: esperando o roteiro de edição do Claude" + (f" (ajuste pedido: {ajuste})" if ajuste else "")
            atualizar(n, etapa="baixado", progresso=30, duracao=round(dur), nota=espera[:300])
            log(f"#{n} pronto para o roteiro")
        except Exception as e:
            erro(n, str(e))


# ---------- renderizar ----------

def pacote():
    if os.path.isdir(EST):
        return
    alvo = api("POST", "/api/pc", {"tipo": "pacote", "n": 0, "operacao": "get"})
    zipado = os.path.join(TRAB, "pacote.zip")
    os.makedirs(TRAB, exist_ok=True)
    urllib.request.urlretrieve(alvo["url"], zipado)
    with zipfile.ZipFile(zipado) as z:
        z.extractall(EST)
    log("pacote:", ", ".join(sorted(os.listdir(EST))))


def subir(n, arquivo):
    """envia o vídeo pronto; a conexão com o Blob às vezes cai no meio (broken pipe/reset), então tenta de novo."""
    log(f"#{n} enviando {os.path.getsize(arquivo) // 1_000_000} MB")
    for tentativa in range(1, 5):
        try:
            return _subir(n, arquivo)
        except Exception as e:
            if tentativa == 4:
                raise
            log(f"#{n} envio falhou ({e}); tentando de novo")
            time.sleep(15 * tentativa)


def _subir(n, arquivo):
    alvo = api("POST", "/api/pc", {"tipo": "upload", "n": n})
    deleg = urllib.parse.parse_qs(urllib.parse.urlparse(alvo["url"]).query)["vercel-blob-delegation"][0].split(".")[0]
    loja = json.loads(base64.urlsafe_b64decode(deleg + "=" * (-len(deleg) % 4)))["storeId"]
    req = urllib.request.Request(alvo["url"], data=open(arquivo, "rb").read(), method="PUT", headers={
        "x-api-version": "13", "x-vercel-blob-access": "private", "x-content-type": "video/mp4",
        "x-vercel-blob-store-id": loja, "content-type": "video/mp4"})
    with urllib.request.urlopen(req, timeout=600) as r:
        r.read()
    return alvo["pathname"]


def _marca(caminho):
    return hashlib.sha1(open(caminho, "rb").read()).hexdigest()


def extras():
    """Manda ao site o que o time escreveu sem precisar renderizar:
    nuvem/semana.json (ideias do pesquisador + análise) e nuvem/<n>/social.json (legendas por rede)."""
    enviados = os.path.join(DADOS, "enviados.json")
    feito = json.load(open(enviados)) if os.path.exists(enviados) else {}
    alvos = [("semana", os.path.join(DADOS, "semana.json"))] + [
        (os.path.basename(os.path.dirname(c)), c) for c in sorted(glob.glob(os.path.join(DADOS, "*", "social.json")))]
    for chave, caminho in alvos:
        if not os.path.exists(caminho) or feito.get(chave) == _marca(caminho):
            continue
        try:
            d = json.load(open(caminho, encoding="utf8"))
            if chave == "semana":
                api("POST", "/api/pc", {"tipo": "semana", "n": 0, "semana": d})
            else:
                api("POST", "/api/pc", {"tipo": "social", "n": int(chave), "legendas": d.get("legendas"), "tituloShorts": d.get("tituloShorts")})
            feito[chave] = _marca(caminho)
            log(f"{chave}: enviado ao site")
        except Exception as e:
            log(f"{chave}: não consegui enviar:", e)
    if os.path.isdir(DADOS):
        json.dump(feito, open(enviados, "w"), indent=1)


def renderizar():
    extras()
    feitos = 0
    for spec_path in sorted(glob.glob(os.path.join(DADOS, "*", "spec.json"))):
        pasta = os.path.dirname(spec_path)
        n = int(os.path.basename(pasta))
        texto = open(spec_path, encoding="utf8").read()
        marca = hashlib.sha1(texto.encode()).hexdigest()
        feito = os.path.join(pasta, "feito.json")
        if os.path.exists(feito) and json.load(open(feito)).get("hash") == marca:
            continue
        try:
            info = json.load(open(os.path.join(pasta, "info.json"), encoding="utf8"))
            pacote()
            src = os.path.join(TRAB, "src", f"{n}.mp4")
            os.makedirs(os.path.dirname(src), exist_ok=True)
            baixar(info["url"], src, info.get("secao"))
            spec = json.loads(texto)
            clipes = spec if isinstance(spec, list) else [spec]
            for c in clipes:
                c.update({"n": n, "src": src, "wordsfile": os.path.abspath(os.path.join(pasta, "words.json")), "wid": str(n)})
            tmp_spec = os.path.join(TRAB, f"spec{n}.json")
            json.dump(clipes[0] if len(clipes) == 1 else clipes, open(tmp_spec, "w", encoding="utf8"), ensure_ascii=False)
            atualizar(n, etapa="renderizando", progresso=60)
            saida = os.path.join(TRAB, "prontos")
            os.makedirs(saida, exist_ok=True)
            env = dict(os.environ, EST_ROOT=EST, EST_OUT=saida, EST_FONTS=os.path.join(EST, "fonts"), EST_EMOJI=os.path.join(EST, "emoji"),
                       EST_PY=sys.executable, EST_YUNET=os.path.join(EST, "models", "face_detection_yunet_2023mar.onnx"))
            log(f"#{n} renderizando")
            r = subprocess.run([sys.executable, "-X", "utf8", os.path.join(SCRIPTS, "estilos.py"), tmp_spec], capture_output=True, text=True, env=env)
            print(r.stdout[-2000:], r.stderr[-2000:])
            pronto = os.path.join(saida, f"clipe-{n}.mp4")
            if r.returncode != 0 or not os.path.exists(pronto):
                raise RuntimeError("estilos.py falhou: " + (r.stderr or r.stdout)[-300:])
            caminho = subir(n, pronto)
            atualizar(n, etapa="em revisão", progresso=100, arquivo=caminho, nota="", duracao=round(sonda(pronto)[2]))
            json.dump({"hash": marca, "em": time.strftime("%Y-%m-%d %H:%M UTC", time.gmtime())}, open(feito, "w"))
            feitos += 1
            log(f"#{n} na Revisão")
        except Exception as e:
            erro(n, str(e))
    log(f"{feitos} clipe(s) renderizado(s)")


if __name__ == "__main__":
    {"preparar": preparar, "renderizar": renderizar}[sys.argv[1]]()
