"""Generate an image with OpenAI's image API. Usage: img.py out.png "prompt" [size] [quality] [background]"""
import base64, json, sys, time, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from keys import key

def gen(out, prompt, size="1536x1024", quality="high", background=None, model="gpt-image-2"):
    body = {"model": model, "prompt": prompt, "size": size, "quality": quality, "n": 1}
    if background: body["background"] = background
    req = urllib.request.Request("https://api.openai.com/v1/images/generations", data=json.dumps(body).encode(),
        headers={"Authorization": "Bearer " + key("OPENAI_API_KEY"), "Content-Type": "application/json"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                d = json.load(r)
            break
        except urllib.error.HTTPError as e:
            msg = e.read().decode()[:400]
            if attempt == 3 or e.code in (400, 401, 403): raise RuntimeError(f"{e.code} {msg}")
            time.sleep(6 * (attempt + 1))
        except Exception:
            if attempt == 3: raise
            time.sleep(6 * (attempt + 1))
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    Path(out).write_bytes(base64.b64decode(d["data"][0]["b64_json"]))
    print("saved", out, d.get("usage", {}))

if __name__ == "__main__":
    a = sys.argv[1:]
    gen(a[0], a[1], *(a[2:]))
