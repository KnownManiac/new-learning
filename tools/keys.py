"""Read API keys at runtime from local env files. Never print them."""
from pathlib import Path
import os
ROOT = Path(__file__).resolve().parents[1]

def _envfile(p):
    out = {}
    p = Path(p)
    if p.exists():
        for line in p.read_text().splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                k, v = line.split("=", 1)
                out[k.strip()] = v.strip().strip('"').strip("'")
    return out

def key(name):
    if os.environ.get(name):
        return os.environ[name]
    local = _envfile(ROOT / ".env.local")
    if local.get(name):
        return local[name]
    other = local.get("OPENSTUDY_ENV") or str(Path.home() / "Desktop/stealth/code/openstudy/.env")
    v = _envfile(other).get(name)
    if not v:
        raise RuntimeError(f"{name} not found")
    return v
