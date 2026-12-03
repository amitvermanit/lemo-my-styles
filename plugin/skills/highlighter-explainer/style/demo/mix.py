"""Highlighter Explainer demo · synthesized score + foley -> out/mix.wav (48 kHz stereo; mux.sh brings it to -14 LUFS)
Bed: 116 BPM light pop in C major (C - Am - F - G): soft kick on 1 and 3, clap on 2 and 4, muted plucks in eighths,
warm Rhodes-like pad. One bar of near-silence before the STILL ONE CLOCK stamp; the navy ending keeps pad + plucks only.
All sound synthesized: no samples to download. Run: $LIB/.venv/bin/python mix.py"""
import json, os, sys
import numpy as np
from scipy.io import wavfile

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ['LIB']
OUT = os.environ.get('OUT', os.path.join(HERE, '..', 'out'))
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx as X

SR = X.SR
EVD = json.load(open(os.path.join(OUT, 'events.json')))
DUR, EV = EVD['dur'], EVD['ev']
N = int((DUR + 1) * SR)
music = np.zeros((N, 2), np.float32); fx = np.zeros((N, 2), np.float32)
rng = np.random.default_rng(3)

BPM = 116; B = 60 / BPM; BAR = 4 * B
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
CH = {'C': [48, 52, 55, 60, 64], 'Am': [45, 52, 57, 60, 64], 'F': [41, 53, 57, 60, 65], 'G': [43, 55, 59, 62, 67]}
PROG = ['C', 'Am', 'F', 'G']
ev = {e['type']: e for e in EV}
STAMP = next(e['t'] for e in EV if e['type'] == 'stamp')
NAVY = next(e['t'] for e in EV if e['type'] == 'navy')
SIL = (STAMP - 0.6, STAMP)

def t_(d): return np.arange(int(d * SR)) / SR
def kick(v=1):
    tt = t_(.3); f = 55 + 90 * np.exp(-tt * 30)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) * v).astype(np.float32)
def clap(v=1):
    d = .18; tt = t_(d); n = X.bp(rng.standard_normal(len(tt)), 900, 3500)
    e = np.exp(-tt * 28) + .6 * np.exp(-np.maximum(tt - .012, 0) * 40) * (tt > .012)
    return (X.norm(n * e) * v).astype(np.float32)
def hat(v=1):
    tt = t_(.05); return (X.norm(X.hp(rng.standard_normal(len(tt)), 7000) * np.exp(-tt * 90)) * v).astype(np.float32)
def pluck(m, v=1, d=.28):
    tt = t_(d); f = mtof(m)
    x = sum(a * np.sin(2 * np.pi * f * k * tt) for k, a in [(1, 1), (2, .45), (3, .2), (4, .1)])
    return (x * np.exp(-tt * 14) * v).astype(np.float32)
def pad(notes, d, v=1):
    tt = t_(d); x = np.zeros_like(tt)
    for m in notes:
        f = mtof(m); x += np.sin(2 * np.pi * f * tt) + .3 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 2)
    trem = 1 + .12 * np.sin(2 * np.pi * 4.5 * tt)
    env = np.minimum(1, tt / .08) * np.minimum(1, (d - tt) / .15)
    return (X.lp(x * trem * env, 2400) / len(notes) * v).astype(np.float32)
def bass(m, d, v=1):
    tt = t_(d); f = mtof(m)
    return (np.tanh(1.6 * np.sin(2 * np.pi * f * tt)) * np.exp(-tt * 3) * np.minimum(1, (d - tt) / .03) * v).astype(np.float32)

def mode(t):
    if SIL[0] <= t < SIL[1]: return 'off'
    if t < .5: return 'intro'
    if t >= NAVY + .4: return 'end'
    return 'full'

nbars = int(DUR / BAR) + 1
T0 = .5  # bed starts with the headline
for b in range(nbars):
    tb = T0 + b * BAR; ch = CH[PROG[b % 4]]
    if tb >= DUR: break
    # pad every bar (also in the ending), skipped in the silence
    if mode(tb + .01) != 'off':
        p = pad(ch[1:4], BAR, .14 if mode(tb) != 'end' else .17)
        cut = min(len(p), int((SIL[0] - tb) * SR)) if tb < SIL[0] < tb + BAR else len(p)
        X.add(music, p[:max(cut, 0)], tb, 1.0)
    for i in range(8):
        t = tb + i * B / 2; m = mode(t)
        if m == 'off' or t >= DUR - .2: continue
        # plucks: chord tones up and down
        note = ch[[2, 3, 4, 3, 2, 3, 4, 3][i]] + 12
        X.add(music, pluck(note, .16 if m == 'full' else .12), t, 1.0, pan=(-.3 if i % 2 else .3))
        if m != 'full': continue
        if i % 4 == 0: X.add(music, kick(.55), t, 1.0)
        if i % 4 == 2: X.add(music, clap(.22), t, 1.0, pan=.05)
        if i % 2 == 1: X.add(music, hat(.07), t, 1.0, pan=.25)
        if i % 2 == 0: X.add(music, bass(ch[0] - 12, B * .9, .22), t, 1.0)
# soft final chord on the end
X.add(music, pad(CH['C'][1:5], 2.2, .2), DUR - 2.2, 1.0)

# ---- foley ----
def squeak(d):
    tt = t_(d); f = 1800 + 500 * np.sin(2 * np.pi * 3 * tt)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 9 * tt)))
    n = X.bp(rng.standard_normal(len(tt)), 2500, 6000) * .6
    return (X.norm((s * .25 + n) * np.minimum(1, tt / .03) * np.minimum(1, (d - tt) / .05)) * .7).astype(np.float32)
def paper(v=1):
    d = .32; tt = t_(d); n = X.bp(rng.standard_normal(len(tt)), 1500, 7000)
    return (X.norm(n * np.sin(np.pi * tt / d) ** 3) * v).astype(np.float32)
def slide(v=1):
    d = .22; tt = t_(d); n = X.bp(rng.standard_normal(len(tt)), 2500, 8000)
    return (X.norm(n * np.sin(np.pi * tt / d) ** 2) * v).astype(np.float32)

for e in EV:
    t, k = e['t'], e['type']
    if k == 'whoosh': X.add(fx, X.whoosh(.55, .55), t - .05)
    elif k == 'wipeSmall': X.add(fx, slide(.18), t, pan=-.2)
    elif k == 'slide': X.add(fx, slide(.12), t, pan=-.5)
    elif k == 'pop': X.add(fx, X.pop(.22), t)
    elif k == 'squeak': X.add(fx, squeak(e.get('dur', .8)), t, pan=.2)
    elif k == 'paper': X.add(fx, paper(.35), t, pan=-.1); X.add(fx, X.thump(.18, 110), t + .3)
    elif k == 'tick': X.add(fx, X.step(.25), t)
    elif k == 'fill': X.add(fx, X.whoosh(.4, .18), t); X.add(fx, X.click(1.2, .25), t + .45)
    elif k == 'stamp':
        X.add(fx, X.thump(.95, 60), t); X.add(fx, X.lp(X.clack(.7, .6), 3000).astype(np.float32), t + .01)
    elif k == 'node': X.add(fx, X.pop(.18), t, pan=-.4 + .27 * e.get('i', 0)); X.add(fx, X.ding(.05), t)
    elif k == 'navy': X.add(fx, X.lp(X.whoosh(.7, .4), 900).astype(np.float32), t)

mix = music * .9 + fx * .8
for c in range(2): mix[:, c] = X.limit(mix[:, c], .9)
mix = mix[:int(DUR * SR)]
os.makedirs(OUT, exist_ok=True)
wavfile.write(os.path.join(OUT, 'mix.wav'), SR, (mix * 32767).astype(np.int16))
print('mix', os.path.join(OUT, 'mix.wav'), round(DUR, 2), 's')
