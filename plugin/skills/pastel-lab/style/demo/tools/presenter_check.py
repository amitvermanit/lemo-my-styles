"""Check the presenter rule (STYLE.md §1): on screen at most 20 % of the running time, opening first.
usage: python tools/presenter_check.py <events.json> [--max 0.20]
Reads the 'presenter' cues kit.js writes into events.json (t = start, p = seconds on screen). Exit 1 if the rule is broken.
"""
import sys, json
args = sys.argv[1:]; lim = .20
if '--max' in args: i = args.index('--max'); lim = float(args[i + 1]); del args[i:i + 2]
ev = json.load(open(args[0])); dur = ev['dur']
spans = sorted((e['t'], e['t'] + e['p']) for e in ev['ev'] if e['type'] == 'presenter')
on, end = 0.0, -1.0                                   # union of spans, so overlaps count once
for a, b in spans:
    a = max(a, end); on += max(0.0, b - a); end = max(end, b)
share = on / dur if dur else 0
ok = True
print(f'presenter: {len(spans)} appearance(s), {on:.1f} s of {dur:.1f} s = {share * 100:.1f} % (limit {lim * 100:.0f} %)')
if share > lim: print('  ✗ over the limit: shorten an appearance or turn it into a corner bubble'); ok = False
if spans and spans[0][0] > 1.0: print(f'  ! the presenter first appears at {spans[0][0]:.1f} s; the style opens on the presenter')
if not spans: print('  ! no presenter in this film')
for a, b in spans: print(f'  {a:6.2f} – {b:6.2f} s  ({b - a:.1f} s)')
sys.exit(0 if ok else 1)
