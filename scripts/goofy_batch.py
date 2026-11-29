"""usage: goofy_batch.py specNN.json [n ...]  -> runs goofy.py for each item (or only the listed numbers)."""
import json, subprocess, sys, os
here = os.path.dirname(os.path.abspath(__file__))
only = set(int(x) for x in sys.argv[2:])
for c in json.load(open(sys.argv[1], encoding="utf8")):
    if only and c["n"] not in only:
        continue
    p = os.path.join(here, "goofy-tmp", f"spec{c['n']}.json")
    json.dump(c, open(p, "w", encoding="utf8"), ensure_ascii=False)
    subprocess.run([sys.executable, os.path.join(here, "goofy.py"), p], check=True)
