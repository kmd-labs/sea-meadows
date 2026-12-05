"""Pobiera z GBIF obserwacje Zostera marina z rejonu Bałtyku na licencjach pozwalających na ponowne użycie.

Do walidacji: punkty niezależne od zdjęć satelitarnych i od modelu HELCOM.
  * takson: Zostera marina L. (GBIF taxonKey 2863967), lata 2010–2026 (zapytania rok po roku, żeby nie stronicować głęboko), z współrzędnymi, bez problemów geoprzestrzennych,
  * tylko licencje CC0 1.0 i CC BY 4.0 (rekordy CC BY-NC są pomijane: zasada "tylko licencje bez ograniczeń"),
  * prostokąt 9–31°E, 53–66°N (obszar HELCOM z Kattegatem); przycięcie do podbasenów robi walidacja,
  * między zapytaniami pauza (API GBIF ogranicza liczbę zapytań).

Użycie:  py tools/pipeline/gbif_fetch.py
Wynik:   data/raw/gbif/zostera.json  (punkty) i data/raw/gbif/datasets.json (tytuły, wydawcy i licencje zbiorów do przypisania)
"""
import json
import os
import time
import urllib.parse
import urllib.request

from common import RAW

API = "https://api.gbif.org/v1"
TAXON = 2863967
LICENCES = ("CC0_1_0", "CC_BY_4_0")
BBOX = "POLYGON((9 53,31 53,31 66,9 66,9 53))"
OUT = os.path.join(RAW, "gbif")
HEADERS = {"User-Agent": "sea-meadows-pipeline/1.0 (open-source research app)"}


def get(path, params=None, tries=6):
    url = f"{API}/{path}" + ("?" + urllib.parse.urlencode(params, doseq=True) if params else "")
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=60) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503) and i < tries - 1:
                time.sleep(10 * (i + 1))
                continue
            raise
        except (TimeoutError, OSError):
            if i < tries - 1:
                time.sleep(10 * (i + 1))
                continue
            raise


def main():
    os.makedirs(OUT, exist_ok=True)
    pts, datasets = [], {}
    for lic in LICENCES:
        for year in range(2010, 2027):
            offset = 0
            while True:
                q = dict(taxonKey=TAXON, geometry=BBOX, hasCoordinate="true", hasGeospatialIssue="false",
                         license=lic, year=year, limit=300, offset=offset)
                page = get("occurrence/search", q)
                for r in page["results"]:
                    pts.append(dict(key=r["key"], dataset=r.get("datasetKey"), lon=r["decimalLongitude"], lat=r["decimalLatitude"],
                                    year=r.get("year"), unc=r.get("coordinateUncertaintyInMeters"),
                                    basis=r.get("basisOfRecord"), licence=lic))
                offset += len(page["results"])
                print(lic, year, offset, "/", page["count"], flush=True)
                if page["endOfRecords"] or not page["results"]:
                    break
                time.sleep(1.5)
    for k in sorted({p["dataset"] for p in pts if p["dataset"]}):
        d = get(f"dataset/{k}")
        datasets[k] = dict(title=d.get("title"), publisher=d.get("publishingOrganizationKey"), licence=d.get("license"),
                           doi=d.get("doi"), n=sum(1 for p in pts if p["dataset"] == k))
        org = d.get("publishingOrganizationKey")
        if org:
            datasets[k]["publisher"] = get(f"organization/{org}").get("title")
        time.sleep(1.0)
    json.dump(pts, open(os.path.join(OUT, "zostera.json"), "w", encoding="utf-8"))
    json.dump(datasets, open(os.path.join(OUT, "datasets.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("punkty", len(pts), "zbiory", len(datasets))


if __name__ == "__main__":
    main()
