"""Pobiera warstwy HELCOM Map and Data Service (MADS) używane przez model potencjału.

Każdy zbiór przychodzi jako zip z danymi i rekordem metadanych (ISO 19139); warunki użycia i atrybucję
czytamy z tego rekordu (HELCOM: "Restrictions specified in the metadata record must be followed;
data sources must be acknowledged as described in metadata record").

Użycie: py tools/pipeline/helcom_fetch.py
Wynik:  data/raw/helcom/<klucz>/ (rozpakowane) + data/raw/helcom/catalog.json
"""
import glob
import json
import os
import re
import time
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor

from common import RAW

GP = "https://maps.helcom.fi/arcgis/rest/services/MADS/tools/GPServer/getAndCompressDataSource/execute?id={}&f=json"
LAYERS = {
    "subbasins_l2": "d4b6296c-fd19-462c-94d2-4c81b9313d77",   # HELCOM subbasins 2022 (level 2, 17 akwenów)
    "depth": "background28",                                  # Seafloor depth
    "secchi_mean": "background57",                            # Secchi depth Mean
    "bottom_salinity_mean": "background48",
    "surface_salinity_mean": "background50",
    "sand": "background51",
    "soft": "background59",
    "coarse": "background27",
    "hard": "background32",
    "exposure": "background29",                               # Depth attenuated exposure at the seafloor
    "zostera_holas3": "biodiversity130",                      # Zostera marina distribution 2016-2021 HOLAS 3
    "charophytes_holas3": "biodiversity126",                  # Charophyte distribution 2016-2021 HOLAS 3
    "bht_infra_sand": "biodiversity146",
    "bht_infra_mud": "biodiversity143",
    "bht_infra_mud_or_sand": "biodiversity144",
    "bht_infra_coarse": "biodiversity141",
    "bht_infra_mixed": "biodiversity142",
    "bht_infra_rock": "biodiversity145",
    "photic_euseamap": "biodiversity68",
}
OUT = os.path.join(RAW, "helcom")


def fetch(item):
    key, lid = item
    d = os.path.join(OUT, key)
    if os.path.isdir(d) and os.listdir(d):
        return key, json.load(open(os.path.join(d, "_mads.json")))
    for attempt in range(4):
        try:
            resp = json.load(urllib.request.urlopen(GP.format(lid), timeout=600))
            res = {r["paramName"]: r["value"] for r in resp["results"]}
            if res.get("error"):
                raise RuntimeError(res["error"])
            url = res["output_zip"]["url"]
            z = os.path.join(OUT, key + ".zip")
            urllib.request.urlretrieve(url, z)
            os.makedirs(d, exist_ok=True)
            zipfile.ZipFile(z).extractall(d)
            os.remove(z)
            meta = {"mads_id": lid, "metadata_id": res.get("metadata_id"), "zip": url.rsplit("/", 1)[-1]}
            json.dump(meta, open(os.path.join(d, "_mads.json"), "w"), indent=1)
            return key, meta
        except Exception as e:
            print("retry", key, e, flush=True)
            time.sleep(10 * (attempt + 1))
    return key, {"mads_id": lid, "error": "download failed"}


def licence_of(key):
    """Wyciąga z rekordu metadanych tytuł, ograniczenia użycia i atrybucję."""
    xmls = glob.glob(os.path.join(OUT, key, "**", "*.xml"), recursive=True)
    out = {}
    for x in xmls:
        t = open(x, encoding="utf-8", errors="ignore").read()
        if "MD_Metadata" not in t and "metadata" not in t.lower():
            continue
        txt = lambda tag: [re.sub(r"\s+", " ", m).strip() for m in re.findall(rf"<{tag}>\s*<gco:CharacterString>(.*?)</gco:CharacterString>", t, re.S)]
        out = {"file": os.path.relpath(x, OUT), "title": (txt("gmd:title") or [None])[0],
               "use_limitation": txt("gmd:useLimitation"), "other_constraints": txt("gmd:otherConstraints"),
               "credit": txt("gmd:credit"), "date": re.findall(r"<gco:Date(?:Time)?>(.*?)</gco:Date", t)[:3]}
        if out["title"]:
            break
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    with ThreadPoolExecutor(4) as ex:
        res = dict(ex.map(fetch, LAYERS.items()))
    for key in res:
        res[key]["metadata"] = licence_of(key)
        files = [os.path.relpath(f, os.path.join(OUT, key)) for f in glob.glob(os.path.join(OUT, key, "**", "*"), recursive=True)
                 if f.lower().endswith((".tif", ".shp", ".gdb", ".gpkg", ".img"))]
        res[key]["data_files"] = files
        print(key, res[key].get("zip"), files[:3], "|", res[key]["metadata"].get("title"), flush=True)
    json.dump(res, open(os.path.join(OUT, "catalog.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)


if __name__ == "__main__":
    main()
