# RAWデータ

| ファイル | 内容 | 出典・ライセンス |
|---|---|---|
| `veg50000_11saitama_yokoze_bbox_raw.geojson` | 1/50,000現存植生図（埼玉県）のうち、横瀬町＋3kmバッファの外接矩形に掛かる2,179ポリゴン。FeatureServer の応答（GeoJSON, EPSG:4326 で出力）をページ結合しただけの未加工データ | 環境省 生物多様性センター「自然環境保全基礎調査 植生調査」© 環境省。[環境ジオポータル](https://geoportal.env.go.jp/datasets/f54e8a7fe71d46e990751a743b412d9a)。生物多様性センターの利用規約に従う（CC BY 4.0 互換）。調査年 1979〜1998年、原典の測地系 JGD2000 |
| `YOKOZEriverWatershed.geojson` | 横瀬川流域界 | 国土数値情報（流域界・非集水域 W12, 1977年）を加工した [YOKOZE Atlas 2026](https://github.com/furuhashilab/YOKOZEatlas2026/tree/main/data/morigawa/watershed) のデータ。政府標準利用規約（第2.0版、CC BY 4.0 互換） |
| `YokozeTownBoundary_OSM.geojson` / `YokozeTownBoundary_OSM_3kmBuffer.geojson` | 横瀬町界と3kmバッファ | © OpenStreetMap contributors（ODbL）。[YOKOZE Atlas 2026](https://github.com/furuhashilab/YOKOZEatlas2026/tree/main/data/ysdi/Boudary) より |

取得日：2026-12-21。再取得は `scripts/fetch_raw.sh`。

主な属性（植生図）

- `com_02` 群落名 / `com_04` 集約群落名 / `com_05` 英語名
- `sz_01` 植生自然度（1〜10, 98=自然裸地, 99=開放水域）
- `veg_01` / `veg_02` 植生区分
