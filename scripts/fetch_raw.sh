#!/usr/bin/env bash
# 環境省 1/50,000現存植生図（埼玉県）を FeatureServer から横瀬町+3km の範囲（矩形）で取得する
set -euo pipefail
cd "$(dirname "$0")/.."
B="https://svr-moej.gisservice.jp/arcgis/rest/services/Hosted/veg50000_11saitama/FeatureServer/0/query"
G='{"xmin":139.0598,"ymin":35.9054,"xmax":139.2056,"ymax":36.0306,"spatialReference":{"wkid":4326}}'
tmp=$(mktemp -d)
for o in 0 2000 4000; do
  curl -s -G "$B" --data-urlencode "geometry=$G" -d geometryType=esriGeometryEnvelope -d inSR=4326 \
    -d spatialRel=esriSpatialRelIntersects -d outFields='*' -d outSR=4326 \
    -d resultOffset=$o -d resultRecordCount=2000 -d orderByFields=objectid -d f=geojson -o "$tmp/p$o.geojson"
done
python3 - "$tmp" <<'PY'
import json, sys, glob
fs = []
for f in sorted(glob.glob(sys.argv[1] + "/p*.geojson")):
    fs += json.load(open(f)).get("features", [])
json.dump({"type": "FeatureCollection", "features": fs},
          open("data/raw/veg50000_11saitama_yokoze_bbox_raw.geojson", "w"), ensure_ascii=False)
print(len(fs), "features")
PY
