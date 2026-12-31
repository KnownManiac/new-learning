"""Give the hosted game its keys and print the share link. Run it yourself: it sends your keys to your Azure app.
usage: python3 tools/azure_keys.py <app-name> [--new-link]

Reads ANTHROPIC_API_KEY and DEEPGRAM_API_KEY from this project's local env files and stores them as settings on the
app, where only the server can read them. The first run also makes a sign-in secret and an invite code.
--new-link replaces the invite code, so the old link stops letting new people in. Keys are never printed."""
import json, os, secrets, subprocess, sys, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from keys import key

def az(*a):
    r = subprocess.run(["az", *a], capture_output=True, text=True)
    if r.returncode: sys.exit("Azure said: " + r.stderr.strip()[:600])
    return r.stdout

args = [a for a in sys.argv[1:] if not a.startswith("--")]
if len(args) != 1: sys.exit(__doc__)
app, group = args[0], os.environ.get("AZ_GROUP", "errand-road-rg")
now = {s["name"]: s["value"] for s in json.loads(az("webapp", "config", "appsettings", "list", "-g", group, "-n", app, "-o", "json"))}
new = {"ANTHROPIC_API_KEY": key("ANTHROPIC_API_KEY"), "DEEPGRAM_API_KEY": key("DEEPGRAM_API_KEY")}
if not now.get("SESSION_SECRET"): new["SESSION_SECRET"] = secrets.token_urlsafe(48)
code = now.get("INVITE_CODE")
if not code or "--new-link" in sys.argv: code = new["INVITE_CODE"] = secrets.token_urlsafe(9)
# Pass values in a private temporary file, so they don't show up in the process list.
fd, tmp = tempfile.mkstemp(suffix=".json")
try:
    with os.fdopen(fd, "w") as f: json.dump([{"name": k, "value": v, "slotSetting": False} for k, v in new.items()], f)
    az("webapp", "config", "appsettings", "set", "-g", group, "-n", app, "--settings", "@" + tmp, "-o", "none")
finally:
    os.unlink(tmp)
print("Set: " + ", ".join(new))
print(f"\nShare this link:\nhttps://{app}.azurewebsites.net/join#{code}")
