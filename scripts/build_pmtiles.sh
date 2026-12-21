#!/usr/bin/env bash
# GeoJSON -> PMTiles（tippecanoe 2.x）
set -euo pipefail
cd "$(dirname "$0")/.."
tippecanoe -q -o data/processed/yokoze_vegetation.pmtiles -l vegetation -Z8 -z15 \
  --no-tile-size-limit --detect-shared-borders --force \
  -n "横瀬 現存植生図" -A "© 環境省 自然環境保全基礎調査" data/processed/yokoze_vegetation.geojson
