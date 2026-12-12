import json, sys, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from img import gen
C = json.load(open(Path(__file__).parent / "cast.json"))
WB = ("Drawn as a loose whiteboard marker sketch: confident black ink outline of uneven weight, minimal interior lines, light transparent watercolour washes in two or three flat colours that stay slightly inside the lines, visible white paper, no shading gradients, no background, no text, simple readable shapes, friendly proportions, consistent with an educational explainer video. The whole figure fits inside the frame with white margin all round, perfectly flat pure white background.")
jobs = []
for k, v in C.items():
    pose = v["neutral"] if k in ("quill", "you") else v["hand"]
    jobs.append((f"cast/wb-{k}.png", f'{v["base"]} {pose}, plain white background. {WB}'))
with ThreadPoolExecutor(4) as ex:
    list(ex.map(lambda j: gen(str(Path(__file__).parent / j[0]), j[1], "1024x1024", "high"), jobs))
