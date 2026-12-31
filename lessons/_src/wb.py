"""Whiteboard lecture engine: Manim + Deepgram Aura-2 narration.

Each lecture is a list of beats; a beat is a list of (text, visual_fn) segments.
One TTS request per beat; each segment gets a time slot proportional to its
length, so visuals appear while the voice is saying that phrase.
"""
import hashlib, json, re, struct, types, urllib.request, wave
from pathlib import Path
import numpy as np
from manim import *

ROOT = Path(__file__).resolve().parent
AUDIO = ROOT / "audio"
AUDIO.mkdir(exist_ok=True)
(ROOT.parent / "out").mkdir(exist_ok=True)   # manifests and captions land here

BG = "#FBF9F3"; INK = "#1F2A44"; RED_M = "#D2453B"; BLUE_M = "#2F6DB5"
GREEN_M = "#2E8B57"; ORANGE_M = "#E08A1E"; GREY_M = "#8A8F99"; HL = "#FFE45C"
import os as _os
# macOS fonts by default; set WB_HAND_FONT / WB_TITLE_FONT elsewhere (e.g. "Patrick Hand", "Kalam")
HAND = _os.environ.get("WB_HAND_FONT", "Noteworthy"); TITLE = _os.environ.get("WB_TITLE_FONT", "Marker Felt")
VOICE = "aura-2-draco-en"   # Old Quill narrates
VOICES = {"quill": "aura-2-draco-en", "pip": "aura-2-aries-en", "lyra": "aura-2-pandora-en",
          "brom": "aura-2-hyperion-en", "kestrel": "aura-2-helena-en", "barnaby": "aura-2-atlas-en"}
NAMES = {"quill": "Old Quill", "pip": "Pip", "lyra": "Lyra", "brom": "Brom", "kestrel": "Kestrel", "barnaby": "Barnaby"}
COLORS = {"pip": "#5E9B4F", "lyra": "#7E5FB8", "brom": "#B5643A", "kestrel": "#3F6B5C", "barnaby": "#D6445C", "quill": "#2F6DB5"}
SR = 24000

SAY = {  # spoken forms for TTS only (captions keep the written form)
    "RL": "R L", "RLHF": "R L H F", "AI": "A I", "GPT": "G P T", "ReLU": "rel-you",
    "3D": "three D", "2D": "two D", "QKᵀ": "Q K transpose", "√d": "root d", "LLM": "L L M",
    "LLMs": "L L Ms", "SGD": "S G D", "e.g.": "for example", "i.e.": "that is", "vs": "versus",
}

import sys as _sys
_sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools"))
def _key():
    from keys import key
    return key("DEEPGRAM_API_KEY")

def spoken(text):
    for k, v in SAY.items():
        text = re.sub(r"(?<![\w])" + re.escape(k) + r"(?![\w])", v, text)
    return text

# Some networks have broken IPv6, which makes each request hang: try IPv4 addresses first.
import socket as _socket
_gai = _socket.getaddrinfo
_socket.getaddrinfo = lambda *a, **k: sorted(_gai(*a, **k), key=lambda r: r[0] != _socket.AF_INET)

def tts(text, pad=0.35, voice=None):
    voice = voice or VOICE
    text = spoken(text)
    h = hashlib.sha1((voice + text).encode()).hexdigest()[:16]
    p = AUDIO / f"{h}.wav"
    if not p.exists():
        url = f"https://api.deepgram.com/v1/speak?model={voice}&encoding=linear16&container=none&sample_rate={SR}"
        req = urllib.request.Request(url, data=json.dumps({"text": text}).encode(),
                                     headers={"Authorization": "Token " + _key(),
                                              "Content-Type": "application/json"})
        for attempt in range(6):
            try:
                with urllib.request.urlopen(req, timeout=40) as r:
                    pcm = r.read()
                break
            except Exception:
                if attempt == 5:
                    raise
                import time; time.sleep(2 * (attempt + 1))
        pcm += b"\x00\x00" * int(pad * SR)
        with wave.open(str(p), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm)
    return p

def wav_dur(p):
    with wave.open(str(p)) as w:
        return w.getnframes() / w.getframerate()

# ---------- hand-drawn primitives ----------
_rng = np.random.default_rng(11)

def _wobble(pts, amp):
    noise = _rng.normal(0, amp, (len(pts), 2))
    n = min(7, len(pts))
    if n >= 3:
        k = np.ones(n) / n
        for i in range(2):
            noise[:, i] = np.convolve(noise[:, i], k, mode="same")
    else:
        noise *= 0.4
    out = pts.copy(); out[:, :2] += noise * 2.2
    return out

def rough_path(pts, color=INK, sw=4, amp=0.02, closed=False, step=0.12):
    pts = [np.array([p[0], p[1], 0.0]) for p in pts]
    seq = pts + ([pts[0]] if closed else [])
    dense = []
    for a, b in zip(seq[:-1], seq[1:]):
        n = max(3, int(np.linalg.norm(b - a) / step))
        dense += [a + (b - a) * t for t in np.linspace(0, 1, n, endpoint=False)]
    end = seq[-1].copy()
    if closed:  # marker overshoot past the start point
        end = end + (seq[1] - seq[0]) * 0.06
    dense.append(end)
    dense = _wobble(np.array(dense), amp)
    m = VMobject(stroke_color=color, stroke_width=sw)
    m.set_points_as_corners(dense).make_smooth()
    return m

def rline(a, b, **kw):
    return rough_path([a, b], **kw)

def rrect(w, h, center=ORIGIN, **kw):
    x, y = center[0], center[1]
    c = [(x - w/2, y + h/2), (x + w/2, y + h/2), (x + w/2, y - h/2), (x - w/2, y - h/2)]
    return rough_path(c, closed=True, **kw)

def rcircle(r, center=ORIGIN, color=INK, sw=4, amp=0.012, fill=None, fill_opacity=1):
    th = np.linspace(0, 2 * np.pi * 1.06, max(24, int(r * 60)))
    rr = r * (1 + _rng.normal(0, 0.015, len(th)))
    pts = [(center[0] + a * np.cos(t), center[1] + a * np.sin(t)) for a, t in zip(rr, th)]
    m = rough_path(pts, color=color, sw=sw, amp=amp, step=10)
    if fill:
        m.set_fill(fill, fill_opacity)
    return m

def rarrow(a, b, color=INK, sw=4, head=0.22, **kw):
    a, b = np.array([*a[:2], 0.0]), np.array([*b[:2], 0.0])
    d = (b - a) / np.linalg.norm(b - a)
    n = np.array([-d[1], d[0], 0])
    line = rline(a, b, color=color, sw=sw, **kw)
    h1 = rline(b, b - d * head + n * head * 0.6, color=color, sw=sw, amp=0.005)
    h2 = rline(b, b - d * head - n * head * 0.6, color=color, sw=sw, amp=0.005)
    return VGroup(line, h1, h2)

def hand(s, size=30, color=INK, font=HAND, **kw):
    return Text(s, font=font, font_size=size, color=color, line_spacing=0.9, **kw)

def highlight(m, color=HL, opacity=0.5, pad=0.12):
    r = Rectangle(width=m.width + 2 * pad, height=m.height + pad, fill_color=color,
                  fill_opacity=opacity, stroke_width=0).move_to(m)
    r.set_z_index(-1)
    return GrowFromEdge(r, LEFT)

def box(label, w, h, center, color=INK, size=28, lcolor=None):
    r = rrect(w, h, center, color=color)
    t = hand(label, size, lcolor or color).move_to(center)
    return VGroup(r, t)

def draw(m):
    """Animation that sketches a group: strokes then text."""
    vecs = [x for x in m.family_members_with_points() if not isinstance(x, Text)]
    texts = [x for x in m if isinstance(x, Text)] if isinstance(m, VGroup) else ([m] if isinstance(m, Text) else [])
    if isinstance(m, Text):
        return Write(m)
    anims = []
    for sub in m:
        anims.append(Write(sub) if isinstance(sub, Text) else Create(sub))
    return AnimationGroup(*anims, lag_ratio=0.35)

# ---------- motion ----------
class Move:
    """A step that keeps going after the sketch is drawn: it stretches its
    animations to fill the rest of the narration slot (minus `hold` seconds),
    or a `share` of what is left, so motion stays locked to the voice."""
    def __init__(self, *anims, share=1.0, hold=0.2, rate_func=smooth):
        self.anims, self.share, self.hold, self.rate_func = anims, share, hold, rate_func

def alive(m, fn):
    """Keep `m` moving forever after it is drawn: fn(m, t) is called every
    frame with t = seconds since it came alive. Returns a step for a beat."""
    def start(scene):
        # draw() puts a group's parts on the scene one by one; swap them for
        # the group itself so its updater actually runs
        scene.remove(*m.get_family()); scene.add(m)
        m._t = 0.0
        def upd(mob, dt):
            mob._t += dt
            fn(mob, mob._t)
        m.add_updater(upd)
    return start

def still(m):
    """Step that stops a mobject's motion (clears its updaters)."""
    return lambda scene: m.clear_updaters()

# ---------- engine ----------
def _chunks(text, maxlen=92):
    out = []
    for s in re.split(r"(?<=[.!?])\s+", text.strip()):
        while len(s) > maxlen:
            cut = max(s.rfind(", ", 0, maxlen), s.rfind(" ", 0, maxlen))
            out.append(s[:cut + 1].strip()); s = s[cut + 1:].strip()
        if s:
            out.append(s)
    return out

PORTRAITS = ROOT / "portraits"

class Ask:
    """A classmate question embedded in the lesson: Ask(id, who, question, [answer beats])."""
    def __init__(self, id, who, question, answer):
        self.id, self.who, self.question, self.answer = id, who, question, answer

class Lecture(Scene):
    def setup(self):
        self.camera.background_color = BG
        self.sched = []
        self.cap = VGroup(); self.cap.cur = None
        def upd(m, dt=0):  # taking dt keeps Manim drawing frames during still waits, so captions keep changing
            t = self.renderer.time
            txt = next((c for s, e, c in self.sched if s <= t < e), "")
            if txt != m.cur:
                m.cur = txt
                if txt:
                    tx = Text(txt, font="Helvetica Neue", font_size=22, color="#3B3F48")
                    if tx.width > 13: tx.scale_to_fit_width(13)
                    bgr = Rectangle(width=tx.width + 0.4, height=tx.height + 0.22, fill_color=BG,
                                    fill_opacity=0.85, stroke_width=0).move_to(tx)
                    new = VGroup(bgr, tx).move_to([0, -3.62, 0])
                else:
                    new = VGroup()
                m.become(new)
        self.cap.add_updater(upd)
        self.cap.set_z_index(50)
        self.add(self.cap)
        self.keep = [self.cap]
        self.segs, self.events, self.chapters, self.section = [], [], [], ""

    def wipe(self, *except_):
        fam = set()
        for k in list(self.keep) + list(except_):
            fam.update(k.get_family())
        return [FadeOut(m) for m in self.mobjects if m not in fam]

    # ---------- sections, classmates, manifest ----------
    def sec(self, title):
        """Step: mark a new section (chapter) at the current time."""
        def f(scene):
            scene.section = title
            scene.chapters.append({"t": round(scene.renderer.time, 2), "title": title})
        return f

    def _beat(self, beat, speaker="quill"):
        voice = VOICES.get(speaker, VOICE)
        text = " ".join(t for t, *_ in beat)
        p = tts(text, voice=voice); dur = wav_dur(p)
        t0 = self.renderer.time
        self.add_sound(str(p))
        total = sum(len(t) for t, *_ in beat)
        cursor = t0
        for seg in beat:
            seg_text, fn = seg[0], (seg[1] if len(seg) > 1 else None)
            slot = dur * len(seg_text) / total
            ch = _chunks(seg_text); ct = sum(len(c) for c in ch); c0 = cursor
            for c in ch:
                cl = slot * len(c) / ct
                cap = (NAMES[speaker] + ": " + c) if speaker != "quill" else c
                self.sched.append((c0, c0 + cl, cap)); c0 += cl
            self.segs.append({"t0": round(cursor, 2), "t1": round(cursor + slot, 2), "speaker": speaker,
                              "text": seg_text, "section": getattr(self, "section", "")})
            end = cursor + slot
            steps = fn() if fn else []
            if steps is None: steps = []
            if not isinstance(steps, list): steps = [steps]
            if steps:
                timed = [s for s in steps if not callable(s) or isinstance(s, Animation)]
                n_draw = max(1, sum(1 for s in timed if not isinstance(s, Move)))
                has_move = any(isinstance(s, Move) for s in steps)
                per = max(0.3, min(slot * (0.5 if has_move else 0.85) / n_draw, 2.2))
                for i, st in enumerate(steps):
                    if isinstance(st, Move):
                        later = sum(1 for s in steps[i + 1:] if (not callable(s) or isinstance(s, Animation)) and not isinstance(s, Move))
                        left = end - self.renderer.time - later * per - st.hold
                        rt = max(0.4, left * st.share)
                        anims = st.anims
                        if len(anims) == 1 and isinstance(anims[0], types.FunctionType):
                            anims = anims[0]()
                            anims = anims if isinstance(anims, (list, tuple)) else [anims]
                        self.play(*anims, run_time=rt, rate_func=st.rate_func)
                        continue
                    if callable(st) and not isinstance(st, Animation):
                        st(self); continue
                    anims = st if isinstance(st, (list, tuple)) else [st]
                    if anims:
                        self.play(*anims, run_time=per)
            rem = end - self.renderer.time
            if rem > 1 / 60:
                self.wait(rem)
            cursor = end

    def _asker(self, who, question):
        """The classmate card: portrait with a raised hand, name tag and the question."""
        img = PORTRAITS / f"{who}.png"
        pic = ImageMobject(str(img)).set_height(2.3) if img.exists() else rcircle(0.9, fill=COLORS[who], fill_opacity=0.4)
        q = hand(question, 24, INK)
        if q.width > 5.4: q = Text(question, font=HAND, font_size=24, color=INK, line_spacing=0.9)
        # wrap long questions
        words, lines, cur = question.split(), [], ""
        for w in words:
            if len(cur) + len(w) > 42: lines.append(cur); cur = w
            else: cur = (cur + " " + w).strip()
        lines.append(cur)
        q = hand("\n".join(lines), 24, INK)
        bub_w, bub_h = q.width + 0.6, q.height + 0.5
        tag = hand(NAMES[who] + " raises a hand", 20, COLORS[who])
        bub = RoundedRectangle(corner_radius=0.25, width=bub_w, height=bub_h, fill_color="#FFFFFF", fill_opacity=0.97,
                               stroke_color=COLORS[who], stroke_width=3)
        pic.move_to([-5.3, -1.75, 0])
        bub.next_to(pic, RIGHT, buff=0.15).align_to(pic, UP).shift(DOWN * 0.15); q.move_to(bub)
        tag.next_to(bub, DOWN, buff=0.1, aligned_edge=LEFT)
        inner = Group(pic, bub, tag)
        back = RoundedRectangle(corner_radius=0.3, width=inner.width + 0.4, height=inner.height + 0.3, fill_color=BG,
                                fill_opacity=0.93, stroke_width=0).move_to(inner)
        card = Group(back, pic, Group(bub, q), tag)
        card.set_z_index(40)
        return card, pic

    def ask(self, ev_id, who, question, answer):
        """A classmate asks; Old Quill answers. `answer` is a list of beats."""
        t0 = self.renderer.time
        card, pic = self._asker(who, question)
        self.play(FadeIn(card, shift=UP * 0.4), run_time=0.5)
        self._beat([(question, None)], speaker=who)
        # shrink to a small badge while the Guide answers
        badge = Group(pic.copy().set_height(1.1).move_to([6.35, 2.6, 0]))
        badge.set_z_index(40)
        self.play(FadeOut(card, shift=DOWN * 0.3), FadeIn(badge), run_time=0.45)
        self.keep.append(badge)
        for b in answer:
            self._beat(b)
        self.keep.remove(badge)
        self.play(FadeOut(badge), run_time=0.35)
        self.events.append({"id": ev_id, "speaker": who, "question": question,
                            "t0": round(t0, 2), "t1": round(self.renderer.time, 2)})

    def run(self, beats):
        self.segs = getattr(self, "segs", []); self.events = getattr(self, "events", [])
        self.chapters = getattr(self, "chapters", [])
        for beat in beats:
            if isinstance(beat, Ask):
                self.ask(beat.id, beat.who, beat.question, beat.answer)
            else:
                self._beat(beat)
        self.wait(0.8)

    def manifest(self, path, **meta):
        data = dict(meta, duration=round(self.renderer.time, 2), chapters=self.chapters,
                    script=self.segs, classmates=self.events)
        Path(path).write_text(json.dumps(data, indent=1))

    def srt(self, path):
        def ts(t):
            h, r = divmod(t, 3600); m, s = divmod(r, 60)
            return f"{int(h):02}:{int(m):02}:{int(s):02},{int((s % 1) * 1000):03}"
        with open(path, "w") as f:
            for i, (s, e, c) in enumerate(self.sched, 1):
                f.write(f"{i}\n{ts(s)} --> {ts(e)}\n{c}\n\n")
