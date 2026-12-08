"""Build the WWW Childcare Cost Explorer: one self-contained HTML page (data, county shapes, and plotly.js inlined)."""
import json, os, urllib.request
from pathlib import Path
import plotly

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "outputs" / "charts" / "dashboard" / "dashboard_data.json"     # written by notebooks/02_chart_build.ipynb
GEO = ROOT / "data" / "geojson-counties-fips.json"                          # Census 2010 county boundaries as GeoJSON
GEO_URL = "https://raw.githubusercontent.com/plotly/datasets/master/geojson-counties-fips.json"
TEMPLATE = ROOT / "src" / "dashboard_template.html"
OUT = ROOT / "outputs" / "WWW_Childcare_Cost_Explorer.html"

if not GEO.exists():
    print("downloading county boundaries ->", GEO)
    urllib.request.urlretrieve(GEO_URL, GEO)

rows = json.load(open(DATA))
years = sorted({r["yr"] for r in rows})
Q = ["County survey", "Statewide figure", "Estimated between years", "Other adjustment", "No price reported"]

# ---- static county list
counties = {}
for r in rows:
    counties.setdefault(r["fips"], (r["st"], r["state"], r["county"]))
fips = sorted(counties)
idx = {f: i for i, f in enumerate(fips)}
n = len(fips)

def blank(): return [None] * n
by_year = {}
for y in years:
    by_year[y] = {k: blank() for k in ["b", "c", "h", "i", "l6", "l17", "fo", "q", "p"]}
for r in rows:
    d, i = by_year[r["yr"]], idx[r["fips"]]
    r1 = lambda v, k=1: None if v is None else round(v, k)
    d["b"][i] = r1(r["burden"], 2); d["c"][i] = r["center"]; d["h"][i] = r["home"]; d["i"][i] = r["inc"]
    d["l6"][i] = r["lf6"]; d["l17"][i] = r["lf617"]; d["fo"][i] = r["fonly"]; d["q"][i] = Q.index(r["q"]); d["p"][i] = r["pop"]

Q_LABEL = ["No adjustment", "Statewide figure", "Estimated between years", "Converted to weekly or other", "No price reported"]
payload = {"years": years, "Q": Q_LABEL,
           "fips": fips, "st": [counties[f][0] for f in fips], "state": [counties[f][1] for f in fips],
           "county": [counties[f][2] for f in fips], "y": {str(k): v for k, v in by_year.items()}}

# ---- county shapes: keep only counties we have, id = FIPS, coords rounded to ~100m
geo = json.load(open(GEO))
def rnd(c):
    return [rnd(x) for x in c] if isinstance(c[0], list) else [round(c[0], 3), round(c[1], 3)]
feats = []
for f in geo["features"]:
    fid = f["properties"]["GEO_ID"][-5:]
    if fid in idx:
        feats.append({"type": "Feature", "id": fid, "properties": {},
                      "geometry": {"type": f["geometry"]["type"], "coordinates": rnd(f["geometry"]["coordinates"])}})
geo_small = {"type": "FeatureCollection", "features": feats}

plotly_js = open(os.path.join(os.path.dirname(plotly.__file__), "package_data", "plotly.min.js")).read()
plotly_js = plotly_js.replace("\ufffd", "\\uFFFD")  # literal U+FFFD in a regex -> escaped form, same meaning
html = open(TEMPLATE).read()
html = (html.replace("/*__PLOTLY__*/", plotly_js)
            .replace("/*__DATA__*/null", json.dumps(payload, separators=(",", ":")))
            .replace("/*__GEO__*/null", json.dumps(geo_small, separators=(",", ":"))))
html_local = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
              '<style>body{margin:0}[hidden]{display:none!important}img{max-width:100%}</style>\n</head>\n<body>\n' + html + '\n</body>\n</html>\n')
open(OUT, "w").write(html_local)
print(f"{len(fips)} counties, {len(feats)} shapes, {os.path.getsize(OUT)/1e6:.1f} MB -> {OUT}")
