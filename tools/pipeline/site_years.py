"""Ile lat w każdym miejscu ramki dno było porośnięte (widok "Lata z łąką" w analizach rocznych).

Dla każdego piksela strefy analizy: liczba lat wiarygodnych (bez scen mętnych i nietypowych, jak w trendzie
i okresach), w których piksel był sklasyfikowany jako roślinność (M < 0,6). Skala jest własna dla ramki: od 1 do
liczby jej lat wiarygodnych (np. 9 w Zatoce Puckiej, 4 w Horsens Fjord). Tam, gdzie chmury zasłoniły dno w którymś
z tych lat, liczba jest dolną granicą (rok bez widocznego dna nie liczy się ani za, ani przeciw).
Kolory: 0 lat = kolor piasku, jak "dno bez roślinności" w innych warstwach; 1..N = rampa sekwencyjna od jasnej limonki
przez szmaragd do głębokiego granatu (jasność maleje monotonicznie; interpolacja w OKLab). Czysto zielona rampa zlewała
się z zielonkawą wodą na zdjęciu pod spodem.

Czyta produkty site_analysis.py z data/work/<site>/ (cls.npy, zone.npy) i jego site.json (lata trendu).
Użycie:  py tools/pipeline/site_years.py [site ...]     (bez argumentów: wszystkie ramki)
Wynik:   src/assets/data/sites/<site>/years.png i pole "years_seen" w site.json:
         {"n": N, "years": [...], "colors": ["#..." dla 1..N], "bare": "#...", "ha": [ha z k latami, k = 0..N],
          "every_ha": ha porośnięte co roku, "half_ha": ha porośnięte w co najmniej połowie lat, "full_obs_pct": % strefy
          widocznej we wszystkich N latach}
"""
import json
import os
import sys

import numpy as np
from PIL import Image

from common import PUB, WORK, YEARS

PIX_HA = 0.01
# dno bez laki w zadnym roku: neutralna, polprzezroczysta szarosc, zeby laki sie wyroznialy (decyzja z 2026-12-07)
BARE = (185, 192, 199)
BARE_ALPHA = 120
# the ramp's stops: a pale sage for one year to the vegetation green for every year, and the opacity rising with them, so
# the permanent meadows are the most vivid (decision of 2026-12-07; it was lime to deep blue, and the permanent ones were lost)
STOPS = [(238, 226, 140), (170, 210, 80), (60, 185, 105), (0, 160, 150)]  # pale yellow, yellow-green, green, teal: the classes part by hue too (2026-12-07)
ALPHA = (90, 255)


def _lin(c):
    c = c / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def _srgb(c):
    c = np.clip(c, 0, 1)
    return np.round(255 * np.where(c <= 0.0031308, 12.92 * c, 1.055 * c ** (1 / 2.4) - 0.055)).astype(int)


def _to_oklab(rgb):
    r, g, b = _lin(np.array(rgb, float))
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = np.cbrt([l, m, s])
    return np.array([0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
                     1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
                     0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s])


def _from_oklab(lab):
    L, a, b = lab
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    rgb = np.array([4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
                    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
                    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s])
    return tuple(int(v) for v in _srgb(rgb))


def ramp(n):
    """n colours along STOPS (1 year to n years), evenly spaced in OKLab."""
    labs = [_to_oklab(c) for c in STOPS]
    if n == 1:
        return [tuple(STOPS[-1])]
    out = []
    for i in range(n):
        t = i / (n - 1) * (len(labs) - 1)
        j = min(int(t), len(labs) - 2)
        out.append(_from_oklab(labs[j] + (labs[j + 1] - labs[j]) * (t - j)))
    return out


def hexc(c):
    return "#" + "".join("%02x" % v for v in c)


def alphas(n):
    """Opacity for 1..n years, rising evenly."""
    return [ALPHA[1]] if n == 1 else [round(ALPHA[0] + (ALPHA[1] - ALPHA[0]) * i / (n - 1)) for i in range(n)]


def make(sid):
    out = os.path.join(PUB, "sites", sid)
    work = os.path.join(WORK, sid)
    path = os.path.join(out, "site.json")
    js = json.load(open(path, encoding="utf-8"))
    years = js["trend"]["years"]
    cls = np.load(os.path.join(work, "cls.npy"))
    zone = np.load(os.path.join(work, "zone.npy"))
    st = cls[[YEARS.index(y) for y in years]]
    n = len(years)
    seen = (st >= 0) & zone
    obs = seen.sum(0)
    k = ((st == 1) & seen).sum(0)
    shown = zone & (obs > 0)

    cols = [c + (a,) for c, a in zip(ramp(n), alphas(n))]
    img = np.zeros(zone.shape + (4,), np.uint8)
    img[shown & (k == 0)] = BARE + (BARE_ALPHA,)
    for i in range(1, n + 1):
        img[shown & (k == i)] = cols[i - 1]
    Image.fromarray(img, "RGBA").quantize(colors=16, method=Image.Quantize.FASTOCTREE).save(
        os.path.join(out, "years.png"), optimize=True)

    ha = [round(float((shown & (k == i)).sum()) * PIX_HA, 1) for i in range(n + 1)]
    js["years_seen"] = dict(
        n=n, years=years, colors=[hexc(c) for c in cols], bare=hexc(BARE), ha=ha,
        every_ha=ha[n], half_ha=round(sum(ha[(n + 1) // 2:]), 1),
        full_obs_pct=round(100 * float((zone & (obs == n)).sum()) / max(int(zone.sum()), 1), 1))
    js["assets"]["years"] = "years.png"
    with open(path, "w", encoding="utf-8") as f:
        json.dump(js, f, indent=1, ensure_ascii=False)
    print(f"{sid:<11} N={n}  co roku {ha[n]:>8} ha  w ≥ połowie lat {js['years_seen']['half_ha']:>8} ha  "
          f"nigdy {ha[0]:>8} ha  wszystkie lata widoczne {js['years_seen']['full_obs_pct']}%")


def main():
    sites = sys.argv[1:] or [s["id"] for s in json.load(open(os.path.join(os.path.dirname(__file__), "sites.json"), encoding="utf-8"))["sites"]]
    for sid in sites:
        make(sid)


if __name__ == "__main__":
    main()
