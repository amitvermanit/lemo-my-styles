"""Pastel Lab Explainer mix: soft marimba/glockenspiel bed + foley from events.json + optional narration.
usage:  LIB=<lib> python tools/mix.py <project> [--voice narration.wav|mp3] [--out <dir>] [--events events.json] [--bpm 96]
writes  <out>/mix.wav (full mix) and <out>/mix_music.wav (bed + foley, no voice)
Rules from STYLE.md §7: narration first; the bed sits ~10 dB under the voice in gaps and >=16 dB under it while
someone speaks (ducked, 40 ms attack / 450 ms release); light foley; mux.sh then masters to -14 LUFS.
Music: original, on VCSL samples (CC0): marimba, glockenspiel, shaker. C major, I-vi-IV-V.
"""
import sys, os, json, argparse, subprocess
import numpy as np, soundfile as sf
from scipy.signal import lfilter
LIB = os.environ.get('LIB', os.getcwd()); sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add, whoosh, pop, click, ding, limit, lp, hp

ap = argparse.ArgumentParser()
ap.add_argument('project'); ap.add_argument('--voice'); ap.add_argument('--out'); ap.add_argument('--events')
ap.add_argument('--bpm', type=float, default=96)
A = ap.parse_args()
P = A.project; OUT = A.out or os.path.join(P, 'out'); os.makedirs(OUT, exist_ok=True)
ev = json.load(open(A.events or os.path.join(P, 'events.json')))
DUR = ev['dur']; N = int(DUR * SR) + SR
S.seed(4)

# ---------- narration (optional) ----------
VR = .18                                        # speech RMS reference ≈ -15 dBFS
voice = np.zeros(N, np.float32); duck = np.zeros(N, np.float32)
if A.voice:
    tmp = os.path.join(OUT, 'voice48.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', A.voice, '-ar', str(SR), '-ac', '1', tmp], check=True)
    nar, _ = sf.read(tmp, dtype='float32'); voice[:min(N, len(nar))] = nar[:N]
    fr = int(.05 * SR); rms = np.sqrt(np.convolve(voice ** 2, np.ones(fr) / fr, 'same'))
    speech = rms > .1 * rms.max()
    voice *= VR / max(1e-9, np.sqrt(np.mean(voice[speech] ** 2)))
    on = speech.astype(np.float32)
    a, r = np.exp(-1 / (.04 * SR)), np.exp(-1 / (.45 * SR))
    duck = np.clip(np.maximum(lfilter([1 - a], [1, -a], on), lfilter([1 - r], [1, -r], on)) * 1.4, 0, 1).astype(np.float32)

# ---------- music bed ----------
b = 60 / A.bpm; bar = 4 * b
OCT = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
m = lambda n, o: 12 * (o + 1) + OCT[n]
PROG = [('C', 'CEG'), ('A', 'ACE'), ('F', 'FAC'), ('G', 'GBD')]
MEL = [[(0, 'G5', 1.5), (2, 'E5', 2)], [(0, 'C6', 1.5), (2, 'A5', 2)], [(0, 'A5', 1), (1, 'C6', 1), (2, 'F5', 2)], [(0, 'D6', 1.5), (2, 'B5', 2)]]
notes = []; tend = DUR - 1.8
for k in range(int(DUR / bar) + 1):
    t0 = k * bar
    if t0 >= tend - .2: break
    root, ch = PROG[k % 4]
    for bt, v in [(0, .7), (2.5, .45)]:                       # low marimba bass, gentle syncopation
        notes.append((t0 + bt * b, 'marimba', m(root, 3 if root in 'CDE' else 2), b * 2, v, -.1))
    for i, pi in enumerate([0, 1, 2, 1, 0, 1, 2, 1]):         # soft 8th-note arpeggio
        n = ch[pi]; o = 4 if OCT[n] >= OCT[ch[0]] else 5
        notes.append((t0 + i * b / 2, 'marimba', m(n, o), b * .5, .34 + .08 * (i % 4 == 0), .25 if i % 2 else -.25))
    if k % 8 >= 4:                                            # glockenspiel line every other phrase
        for bt, nn, d in MEL[k % 4]: notes.append((t0 + bt * b, 'glockenspiel', nn, d * b, .28, .35))
    for i in range(8): notes.append((t0 + i * b / 2, 'shaker', 'down' if i % 2 == 0 else 'up', None, .16 if i % 2 else .22, .3))
for n, o in [('C', 3), ('C', 4), ('E', 4), ('G', 4), ('C', 5)]: notes.append((tend, 'marimba', m(n, o), 1.6, .55, 0))
notes.append((tend, 'glockenspiel', 'C6', 1.6, .32, .3)); notes.append((tend + .12, 'glockenspiel', 'G6', 1.5, .24, -.3))
music = S.room(S.render(notes, dur=DUR + 1), size=.35, mix=.15)
music = music[:N] if len(music) >= N else np.pad(music, ((0, N - len(music)), (0, 0)))
e1 = int((DUR - .1) * SR); fe = int(.9 * SR); music[e1 - fe:e1] *= np.linspace(1, 0, fe)[:, None]; music[e1:] = 0
music *= (VR * 10 ** (-10 / 20)) / max(1e-9, np.sqrt(np.mean(music[:int(tend * SR)] ** 2)))   # 10 dB under the voice
music *= (1 - duck * (1 - 10 ** (-6 / 20)))[:, None]                                         # +6 dB under speech

# ---------- foley (light) ----------
def sparkle():
    parts = [S.note('glockenspiel', nn, .6, vel=.45) for nn in ['G6', 'C7', 'E7']]
    x = np.zeros(max(len(p) for p in parts) + int(.2 * SR), np.float32)
    for i, p in enumerate(parts): x[int(i * .07 * SR):int(i * .07 * SR) + len(p)] += p
    return x
FX = {'whoosh': (lambda: lp(whoosh(.45), 5000), .45), 'whoosh_s': (lambda: lp(whoosh(.28), 3000), .18),
      'zoom': (lambda: hp(whoosh(.3), 600), .25), 'pop': (pop, .2), 'tap': (lambda: click(1.3), .2),
      'key': (lambda: click(1.6), .15), 'tick': (lambda: click(2.2), .12), 'ding': (ding, .26), 'sparkle': (sparkle, .2)}
fx = np.zeros((N, 2), np.float32)
for e in ev['ev']:
    f = FX.get(e['type'])
    if not f or e['t'] >= DUR: continue
    x = np.asarray(f[0](), np.float32); x /= max(1e-9, np.abs(x).max())
    add(fx, x, e['t'], gain=e.get('g', 1) * f[1] * VR * 2.2, pan=0)
fx *= (1 - duck * (1 - 10 ** (-4 / 20)))[:, None]

bed = music + fx; mix = bed + voice[:, None]
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
L = int(DUR * SR)
sf.write(os.path.join(OUT, 'mix.wav'), mix[:L], SR); sf.write(os.path.join(OUT, 'mix_music.wav'), bed[:L], SR)
print('mix.wav', round(DUR, 2), 's ·', len(notes), 'notes ·', len(ev['ev']), 'cues ·', 'voice' if A.voice else 'no voice')
