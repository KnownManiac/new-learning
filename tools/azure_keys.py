"""Give the hosted game its keys and print its address. Run it yourself: it sends your keys to your Azure app.
usage: python3 tools/azure_keys.py <app-name> [--guest-link]

Reads ANTHROPIC_API_KEY and DEEPGRAM_API_KEY from this project's local env files and stores them as settings on the
app, where only the server can read them. The first run also makes a sign-in secret.
--guest-link also makes a new private link that lets people play with just a name, no Google account. Making another
one stops the old link. Keys are never printed."""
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
code = None
if "--guest-link" in sys.argv: code = new["INVITE_CODE"] = secrets.token_urlsafe(9)
# Pass values in a private temporary file, so they don't show up in the process list.
fd, tmp = tempfile.mkstemp(suffix=".json")
try:
    with os.fdopen(fd, "w") as f: json.dump([{"name": k, "value": v, "slotSetting": False} for k, v in new.items()], f)
    az("webapp", "config", "appsettings", "set", "-g", group, "-n", app, "--settings", "@" + tmp, "-o", "none")
finally:
    os.unlink(tmp)
print("Set: " + ", ".join(new))
print(f"\nShare this address: https://{app}.azurewebsites.net")
if code: print(f"Guest link: https://{app}.azurewebsites.net/join#{code}")
