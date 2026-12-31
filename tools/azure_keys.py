"""Give the hosted game its keys and print its address. Run it yourself: it sends your keys to your Azure app.
usage: python3 tools/azure_keys.py <app-name> [--guest-link] [--check]

Reads ANTHROPIC_API_KEY and DEEPGRAM_API_KEY from this project's local env files and stores them as settings on the
app, where only the server can read them. The first run also makes a sign-in secret.
--guest-link also makes a new private link that lets people play with just a name, no Google account. Making another
one stops the old link.
--check only lists which settings the site has, by name. Keys are never printed."""
import json, os, secrets, socket, subprocess, sys, urllib.error, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from keys import key

# Talk to Azure directly, trying IPv4 first: on networks with broken IPv6 the az command can hang for minutes.
_gai = socket.getaddrinfo
socket.getaddrinfo = lambda *a, **k: sorted(_gai(*a, **k), key=lambda r: r[0] != socket.AF_INET)

def az(*a):
    r = subprocess.run(["az", *a, "-o", "tsv"], capture_output=True, text=True)
    if r.returncode: sys.exit("Azure said: " + r.stderr.strip()[:600] + "\nIf you're signed out, run: az login")
    return r.stdout.strip()

def call(method, path, body=None):
    req = urllib.request.Request(BASE + path + "?api-version=2023-12-01", method=method, data=json.dumps(body or {}).encode(),
                                 headers={"Authorization": "Bearer " + token, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return json.load(r)
    except urllib.error.HTTPError as e: sys.exit(f"Azure said {e.code}: {e.read().decode()[:400]}")

args = [a for a in sys.argv[1:] if not a.startswith("--")]
if len(args) != 1: sys.exit(__doc__)
app, group = args[0], os.environ.get("AZ_GROUP", "errand-road-rg")
token = az("account", "get-access-token", "--query", "accessToken")
BASE = f"https://management.azure.com/subscriptions/{az('account', 'show', '--query', 'id')}/resourceGroups/{group}/providers/Microsoft.Web/sites/{app}"
now = call("POST", "/config/appsettings/list")["properties"]
if "--check" in sys.argv:
    sys.exit("Settings on the site: " + ", ".join(sorted(now)))
new = {"ANTHROPIC_API_KEY": key("ANTHROPIC_API_KEY"), "DEEPGRAM_API_KEY": key("DEEPGRAM_API_KEY")}
if not now.get("SESSION_SECRET"): new["SESSION_SECRET"] = secrets.token_urlsafe(48)
code = None
if "--guest-link" in sys.argv: code = new["INVITE_CODE"] = secrets.token_urlsafe(9)
call("PUT", "/config/appsettings", {"properties": {**now, **new}})  # keeps the settings already there; the site restarts by itself
print("Set: " + ", ".join(new))
print(f"\nShare this address: https://{app}.azurewebsites.net")
if code: print(f"Guest link: https://{app}.azurewebsites.net/join#{code}")
