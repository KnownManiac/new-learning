"""Record every fixed spoken line of the Agent AI world with Deepgram, once.
Usage: python3 tools/voices.py            records only lines whose text or voice changed
Reads content/agents/voices.ts and world.ts. Writes public/audio/agents/<who>/<key>-<n>.mp3 and
public/audio/agents/gate/<lessonId>-{q,h1,h2,answer}.mp3, and remembers what it made in art/agents/voices.lock.json."""
import hashlib, json, re, subprocess, sys, urllib.request, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from keys import key, ROOT

OUT = ROOT / "public/audio/agents"; LOCK = ROOT / "art/agents/voices.lock.json"
SAY = {"AI": "A I", "JSON": "Jason", "LLM": "L L M"}

def dump():
    js = 'import{VOICES}from"./content/agents/voices.ts";import{LOCATIONS,PROLOGUE}from"./content/agents/world.ts";console.log(JSON.stringify({VOICES,LOCATIONS,PROLOGUE}))'
    return json.loads(subprocess.run(["node", "--experimental-strip-types", "--no-warnings", "--input-type=module", "-e", js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)

def jobs(d):
    V = d["VOICES"]
    for who, v in V.items():
        for k, lines in v["lines"].items():
            for i, t in enumerate(lines): yield f"{who}/{k}-{i + 1}", v["voice"], t
    for loc in d["LOCATIONS"]:
        for l in loc["lessons"]:
            voice = V[loc["keeper"]["id"]]["voice"]; g = l["gate"]
            for k, t in (("q", g["q"]), ("h1", g["hint1"]), ("h2", g["hint2"]), ("answer", g["answer"])): yield f"gate/{l['id']}-{k}", voice, t
    cast = {"quill": "aura-2-draco-en", "pip": "aura-2-aries-en"}
    for i, p in enumerate(d["PROLOGUE"]): yield f"prologue/{i + 1}", cast[p["who"]], p["text"]

def record(job):
    name, voice, text = job
    for k, v in SAY.items(): text = re.sub(rf"\b{k}\b", v, text)
    req = urllib.request.Request(f"https://api.deepgram.com/v1/speak?model={voice}&encoding=mp3", data=json.dumps({"text": text}).encode(),
        headers={"Authorization": "Token " + key("DEEPGRAM_API_KEY"), "Content-Type": "application/json"})
    for a in range(5):
        try:
            data = urllib.request.urlopen(req, timeout=60).read(); break
        except Exception as e:
            if a == 4: raise RuntimeError(f"{name}: {e}")
            time.sleep(2 * (a + 1))
    f = OUT / f"{name}.mp3"; f.parent.mkdir(parents=True, exist_ok=True); f.write_bytes(data)
    return name

if __name__ == "__main__":
    lock = json.loads(LOCK.read_text()) if LOCK.exists() else {}
    all_ = list(jobs(dump())); h = lambda j: hashlib.sha1(f"{j[1]}|{j[2]}".encode()).hexdigest()[:12]
    todo = [j for j in all_ if lock.get(j[0]) != h(j) or not (OUT / f"{j[0]}.mp3").exists()]
    print(f"{len(all_)} lines, {len(todo)} to record, {sum(len(j[2]) for j in todo)} characters")
    with ThreadPoolExecutor(4) as ex:
        for j, _ in zip(todo, ex.map(record, todo)): lock[j[0]] = h(j)
    LOCK.parent.mkdir(parents=True, exist_ok=True); LOCK.write_text(json.dumps(lock, indent=0, sort_keys=True)); print("done")
