#!/usr/bin/env python3
# Hand-modelled squads for the 8 invented teams: detailed attributes, height, weight, foot.
# See PLAN.md "The ability scale" and "Player attributes v2". Each team follows a real club's strength and
# style; no real names anywhere. Run: python3 tools/squads.py  ->  tools/squads.js (paste SQUADS into index.html)
import json, os, random

BODY = ['spd', 'acc', 'sta', 'str', 'bal', 'jmp']
BALL = ['ctl', 'dri', 'lps', 'hps', 'crs', 'hdr', 'fin', 'pow', 'cur', 'fk', 'pen', 'mov']
DEF = ['rd', 'int', 'tck', 'agg']   # rd = Ανάγνωση (defensive prowess), int = Κοψίματα (intercepts)
GK = ['gref', 'dive', 'hand', 'gpos', 'out', 'kick']
ATTR = BODY + BALL + DEF + GK

# overall weights per role (ΤΦ, centre/side for ΑΜ ΜΕ ΕΠ)
OVW = {
  'ΤΦ':  {'gref': .25, 'dive': .2, 'hand': .15, 'gpos': .2, 'out': .1, 'kick': .05, 'jmp': .05},
  'ΚΑΜ': {'rd': .2, 'int': .05, 'tck': .2, 'str': .15, 'hdr': .1, 'jmp': .1, 'spd': .08, 'lps': .07, 'agg': .05},
  'ΠΑΜ': {'tck': .18, 'rd': .17, 'spd': .17, 'sta': .15, 'crs': .13, 'acc': .1, 'lps': .1},
  'ΚΜΕ': {'lps': .2, 'hps': .12, 'ctl': .12, 'sta': .12, 'rd': .05, 'int': .05, 'dri': .1, 'tck': .08, 'pow': .08, 'mov': .08},
  'ΠΜΕ': {'spd': .16, 'acc': .14, 'dri': .16, 'crs': .16, 'ctl': .1, 'lps': .1, 'sta': .1, 'mov': .08},
  'ΚΕΠ': {'fin': .25, 'mov': .15, 'pow': .12, 'hdr': .1, 'ctl': .1, 'acc': .1, 'spd': .08, 'str': .1},
  'ΠΕΠ': {'spd': .18, 'acc': .16, 'dri': .18, 'fin': .16, 'ctl': .1, 'crs': .1, 'mov': .12},
}

# archetypes: zone, strengths (+offset from his level), weaknesses (-offset), height range (cm)
SHOOT = {'fin', 'mov', 'cur'}   # attacking instincts
ATTACKERS = {'playmkr', 'winger', 'wingfw', 'target', 'poacher'}   # their defending may be 44-60, as in the PES table
STYLE = {'gk': 'Τερματοφύλακας γραμμής', 'gkfeet': 'Τερματοφύλακας-λίμπερο', 'stopper': 'Σκληρός στόπερ', 'cbpass': 'Στόπερ με πάσα',
         'fbatt': 'Επιθετικό μπακ', 'fbdef': 'Αμυντικό μπακ', 'anchor': 'Κόφτης', 'b2b': 'Παντού', 'playmkr': 'Δημιουργός',
         'winger': 'Εξτρέμ', 'wingfw': 'Επιθετικό εξτρέμ', 'target': 'Φορ-κολόνα', 'poacher': 'Φορ της περιοχής'}
ARCH = {
  'gk':      ('ΤΦ', {'gref': 8, 'dive': 8, 'gpos': 3, 'hand': 3}, {'kick': -8, 'out': -6}, (186, 197)),
  'gkfeet':  ('ΤΦ', {'gref': 6, 'out': 9, 'kick': 10, 'gpos': 2}, {'hand': -6, 'dive': -4}, (184, 194)),
  'stopper': ('ΑΜ', {'tck': 7, 'str': 8, 'hdr': 7, 'jmp': 6, 'agg': 5, 'rd': 4, 'int': 2}, {'dri': -10, 'acc': -6, 'crs': -6}, (186, 196)),
  'cbpass':  ('ΑΜ', {'rd': 8, 'int': 7, 'lps': 6, 'hps': 5, 'tck': 4, 'ctl': 3}, {'agg': -4, 'dri': -6}, (182, 192)),
  'fbatt':   ('ΑΜ', {'spd': 7, 'sta': 8, 'crs': 7, 'acc': 5}, {'hdr': -6, 'str': -4}, (172, 183)),
  'fbdef':   ('ΑΜ', {'tck': 6, 'rd': 6, 'sta': 6, 'spd': 3}, {'crs': -4, 'dri': -6}, (175, 185)),
  'anchor':  ('ΜΕ', {'rd': 8, 'int': 8, 'tck': 7, 'sta': 6, 'lps': 5, 'str': 4}, {'dri': -6, 'acc': -4, 'fin': -6}, (180, 190)),
  'b2b':     ('ΜΕ', {'sta': 9, 'lps': 4, 'pow': 5, 'tck': 3, 'mov': 4}, {'cur': -4}, (176, 187)),
  'playmkr': ('ΜΕ', {'lps': 8, 'hps': 8, 'ctl': 7, 'cur': 7, 'fk': 4, 'dri': 4}, {'tck': -10, 'str': -6, 'agg': -6}, (170, 182)),
  'winger':  ('ΜΕ', {'spd': 8, 'acc': 9, 'dri': 8, 'crs': 7, 'bal': 5}, {'hdr': -10, 'tck': -10, 'str': -8}, (166, 178)),
  'wingfw':  ('ΕΠ', {'spd': 8, 'acc': 8, 'dri': 8, 'fin': 4, 'bal': 5}, {'hdr': -8, 'str': -6}, (168, 180)),
  'target':  ('ΕΠ', {'str': 9, 'hdr': 9, 'jmp': 7, 'fin': 5, 'pow': 5}, {'acc': -8, 'spd': -5, 'dri': -6}, (187, 197)),
  'poacher': ('ΕΠ', {'fin': 9, 'mov': 9, 'acc': 6, 'ctl': 4}, {'str': -6, 'hdr': -3, 'sta': -4}, (172, 184)),
}

def role(zone, side):
    return 'ΤΦ' if zone == 'ΤΦ' else ('Κ' if side == 'Κ' else 'Π') + zone

def build(arch, L, side, r):
    zone, good, bad, (h0, h1) = ARCH[arch]
    a = {}
    for k in ATTR:
        if k in GK:
            v = L - 2 if zone == 'ΤΦ' else 40   # an outfield man in goal: 40 flat, as in PES (he concedes easily)
        elif zone == 'ΤΦ':
            v = {'lps': L - 14, 'hps': L - 12, 'jmp': L - 6, 'str': L - 8, 'bal': L - 8}.get(k, 45 + r.randint(0, 18))
        else:
            if k in DEF and arch in ATTACKERS: v = L - 18 + r.randint(-4, 4)   # a forward's defending: 44-60, as in PES
            elif k in SHOOT and zone == 'ΑΜ': v = L - 15 + r.randint(-4, 4)   # a defender's finishing: 50s-low 60s (PES CB: finishing 54)
            else: v = max(58, L - 5 + r.randint(-4, 3))   # around his level, a little under
        if k in good: v = L + good[k]
        if k in bad: v = L + bad[k]
        v += r.randint(-2, 2)
        lo = 30 if (k in GK) != (zone == 'ΤΦ') else 50 if zone == 'ΤΦ' else 44 if k in DEF and arch in ATTACKERS else 50 if (k in bad or (k in SHOOT and zone == 'ΑΜ')) else 58
        a[k] = max(lo, min(90, round(v)))   # our league: nothing above 90 (90-96 is world class, later leagues)
    if zone != 'ΤΦ':   # set pieces follow technique unless he is a specialist (SPEC below)
        a['fk'] = max(56, min(90, round((a['cur'] + a['fin']) / 2 - 3 + r.randint(-3, 3))))
        a['pen'] = max(56, min(90, round((a['fin'] + a['pow']) / 2 - 2 + r.randint(-3, 3))))
    h = r.randint(h0, h1)
    w = round((h - 100) * (.88 if zone != 'ΤΦ' else .92) + r.randint(-4, 4))
    foot = 'Α' if (side == 'Α' and r.random() < .7) or r.random() < .2 else 'Δ'
    wfu = r.choice([1, 2, 2, 2, 3, 3, 4])   # weak foot usage and accuracy, 1-4 as in PES
    wfa = max(1, min(4, wfu + r.choice([-1, 0, 0, 1])))
    age = r.randint(19, 33) if zone != 'ΤΦ' else r.randint(21, 36)
    return {'zone': zone, 'role': role(zone, side), 'pos': 'ΤΦ' if zone == 'ΤΦ' else side + zone, 'a': a, 'h': h, 'w': w, 'foot': foot,
            'style': STYLE[arch], 'age': age, 'wfu': wfu, 'wfa': wfa}

def ov(m):
    return sum(m['a'][k] * w for k, w in OVW[m['role']].items())

def fit(arch, target, side, r):
    seed = r.random(); L = target
    for _ in range(40):
        m = build(arch, L, side, random.Random(seed))
        d = target - ov(m)
        if abs(d) < .5: break
        L += d
    return m

# rosters: (archetype, side, overall). First 11 = the likely starters, then the bench.
# Strength order and styles follow the real league (see PLAN.md); the numbers are mine.
T = {
 0: [('gk','',80),('fbdef','Δ',75),('stopper','Κ',78),('cbpass','Κ',77),('fbatt','Α',74),('anchor','Κ',77),('b2b','Κ',76),('playmkr','Κ',78),
     ('wingfw','Δ',77),('target','Κ',79),('wingfw','Α',75),
     ('gk','',70),('stopper','Κ',71),('fbatt','Δ',68),('cbpass','Κ',69),('b2b','Κ',70),('winger','Α',70),('anchor','Κ',68),('poacher','Κ',72),('wingfw','Δ',69)],
 1: [('gk','',78),('fbatt','Δ',75),('stopper','Κ',77),('stopper','Κ',76),('fbatt','Α',75),('anchor','Κ',78),('b2b','Κ',77),('playmkr','Κ',81),
     ('wingfw','Δ',77),('target','Κ',82),('wingfw','Α',76),
     ('gk','',70),('cbpass','Κ',71),('fbdef','Α',69),('stopper','Κ',69),('b2b','Κ',71),('playmkr','Κ',70),('winger','Δ',70),('poacher','Κ',73),('wingfw','Α',69)],
 2: [('gk','',79),('fbatt','Δ',77),('stopper','Κ',79),('cbpass','Κ',78),('fbatt','Α',76),('anchor','Κ',78),('b2b','Κ',78),('playmkr','Κ',80),
     ('wingfw','Δ',84),('poacher','Κ',85),('wingfw','Α',79),
     ('gkfeet','',72),('stopper','Κ',72),('fbdef','Δ',70),('cbpass','Κ',71),('b2b','Κ',72),('playmkr','Κ',72),('winger','Α',72),('target','Κ',74),('wingfw','Δ',71)],
 3: [('gkfeet','',78),('fbatt','Δ',76),('cbpass','Κ',77),('stopper','Κ',77),('fbatt','Α',77),('anchor','Κ',76),('b2b','Κ',77),('playmkr','Κ',83),
     ('wingfw','Δ',80),('poacher','Κ',78),('wingfw','Α',80),
     ('gk','',70),('stopper','Κ',71),('fbatt','Α',69),('cbpass','Κ',70),('anchor','Κ',70),('b2b','Κ',71),('winger','Δ',71),('target','Κ',72),('wingfw','Α',70)],
 4: [('gk','',75),('fbdef','Δ',71),('stopper','Κ',74),('stopper','Κ',73),('fbdef','Α',71),('anchor','Κ',74),('b2b','Κ',73),('playmkr','Κ',74),
     ('wingfw','Δ',73),('target','Κ',76),('wingfw','Α',72),
     ('gk','',67),('stopper','Κ',67),('fbatt','Α',65),('cbpass','Κ',66),('b2b','Κ',67),('winger','Δ',66),('anchor','Κ',65),('poacher','Κ',68),('wingfw','Α',66)],
 5: [('gk','',72),('fbatt','Δ',69),('cbpass','Κ',71),('stopper','Κ',70),('fbdef','Α',68),('anchor','Κ',70),('b2b','Κ',70),('playmkr','Κ',72),
     ('winger','Δ',70),('poacher','Κ',72),('wingfw','Α',69),
     ('gk','',65),('stopper','Κ',65),('fbdef','Δ',63),('cbpass','Κ',64),('b2b','Κ',65),('winger','Α',64),('anchor','Κ',63),('target','Κ',66),('wingfw','Δ',64)],
 6: [('gk','',73),('fbdef','Δ',68),('stopper','Κ',71),('stopper','Κ',70),('fbdef','Α',67),('anchor','Κ',70),('b2b','Κ',68),('playmkr','Κ',69),
     ('winger','Δ',68),('target','Κ',71),('wingfw','Α',67),
     ('gk','',64),('stopper','Κ',64),('fbatt','Α',62),('cbpass','Κ',63),('b2b','Κ',64),('winger','Δ',63),('anchor','Κ',62),('poacher','Κ',65),('wingfw','Α',62)],
 7: [('gk','',71),('fbatt','Δ',70),('cbpass','Κ',70),('stopper','Κ',69),('fbatt','Α',70),('b2b','Κ',70),('playmkr','Κ',74),('playmkr','Κ',72),
     ('wingfw','Δ',73),('poacher','Κ',74),('wingfw','Α',71),
     ('gk','',64),('stopper','Κ',64),('fbdef','Δ',63),('cbpass','Κ',64),('anchor','Κ',65),('b2b','Κ',65),('winger','Α',65),('target','Κ',66),('wingfw','Δ',64)],
}
# calibrated on the PES 2021 database (pesmaster.com): Greek big clubs' team ratings 71-76, starters 65-80;
# a Scottish mid-table side 69 (starters 64-72). Mean of the first 11 per team:
XI = {2: 77, 3: 75, 1: 74, 0: 74, 4: 70, 7: 68.5, 5: 67, 6: 65.5}
for ti, roster in T.items():
    d = XI[ti] - sum(o for _, _, o in roster[:11]) / 11
    T[ti] = [(a, sd, round(o + d)) for a, sd, o in roster]

# set-piece specialists (team, roster index): every team has a dead-ball man and a penalty taker;
# team 7's first keeper strikes free kicks and penalties (there have always been keepers who did)
SPEC = {(0, 7): {'fk': 84, 'crs': 82}, (0, 9): {'pen': 83},
        (1, 7): {'fk': 85, 'crs': 83}, (1, 9): {'pen': 84},
        (2, 8): {'fk': 86, 'crs': 85}, (2, 9): {'pen': 86},
        (3, 7): {'fk': 87, 'crs': 84}, (3, 9): {'pen': 82},
        (4, 7): {'fk': 80, 'crs': 79}, (4, 9): {'pen': 80},
        (5, 7): {'fk': 79, 'crs': 77}, (5, 9): {'pen': 78},
        (6, 7): {'fk': 78, 'crs': 76}, (6, 9): {'pen': 79},
        (7, 0): {'fk': 84, 'pen': 85, 'pow': 82, 'cur': 80}, (7, 6): {'crs': 80, 'fk': 78}}

ORDER = {'ΤΦ': 0, 'ΑΜ': 1, 'ΜΕ': 2, 'ΕΠ': 3}
out, report = [], []
for ti in range(8):
    r = random.Random(2000 + ti)
    sq = []
    for i, (arch, side, o) in enumerate(T[ti]):
        m = fit(arch, o, side or 'Κ', r)
        if m['zone'] != 'ΤΦ' and r.random() < .25:   # one real weakness: 50-57
            pool = [k for k in BODY + BALL + DEF if m['a'][k] < o and k not in OVW[m['role']]]
            if pool: m['a'][r.choice(pool)] = r.randint(50, 57)
        m['a'].update({k: min(v, max(o for _, _, o in T[ti][:11]) + 4) for k, v in SPEC.get((ti, i), {}).items()})
        own = GK if m['zone'] == 'ΤΦ' else BODY + BALL + DEF
        for _ in range(4):   # nobody is flat: his two best things stand out (re-check, they move the overall too)
            for k in sorted(own, key=lambda k: -m['a'][k])[:2]:
                m['a'][k] = min(90, max(m['a'][k], round(ov(m)) + 5 + r.randint(0, 2)))
        m['ov'] = round(ov(m)); m['star'] = i < 11 and o >= 80
        sq.append(m)
    sq.sort(key=lambda m: ORDER[m['zone']])
    # checks: nobody flat (2+ of his own attributes >= his overall + 4), the floor and the cap
    for m in sq:
        own = GK if m['zone'] == 'ΤΦ' else BODY + BALL + DEF
        assert sum(m['a'][k] >= m['ov'] + 4 for k in own) >= 2, (ti, m)
        assert all((44 if k in DEF else 50) <= m['a'][k] <= 90 for k in own), (ti, m)
    out.append([[m['pos'], ' '.join(str(m['a'][k]) for k in ATTR), m['h'], m['w'], m['foot'], int(m['star']), m['style'], m['age'], m['wfu'], m['wfa']] for m in sq])
    top = sorted((m['ov'] for m in sq), reverse=True)
    weak = sum(1 for m in sq if m['zone'] != 'ΤΦ' and min(m['a'][k] for k in BODY + BALL + DEF) < 58)
    fk = max(sq, key=lambda m: m['a']['fk'])
    report.append(f"team {ti}: XI≈{sum(top[:11])/11:.1f}  best {top[0]}  bench {min(top)}  a real weakness {weak}/18  "
                  f"free kicks {fk['pos']} {fk['a']['fk']}  heights {min(m['h'] for m in sq)}–{max(m['h'] for m in sq)}")

here = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(here, 'squads.js'), 'w', encoding='utf-8') as f:
    f.write('// made by tools/squads.py. SQUADS[team] = 20 × [pos, "' + ' '.join(ATTR) + '", height cm, weight kg, foot, star, style, age, weak foot usage 1-4, weak foot accuracy 1-4]\n')
    f.write('const ATTR=' + json.dumps(ATTR) + ';\nconst SQUADS=' + json.dumps(out, ensure_ascii=False) + ';\n')
print('\n'.join(report))
