# Hackathon_Dec_MiwaYonekubo 季節の色マップ

## 横瀬川流域 四季の山いろマップ

**YOKOZE Atlas 2026 / MORIGAWA 流域 Maps ハッカソン（2026年12月・ソロ）作品**

環境省の「1/50,000現存植生図」をもとに、埼玉県秩父郡横瀬町を流れる **横瀬川流域** の山が一年でどんな色に移り変わるかを推定し、3D地形の上で再現するウェブマップです。

👉 **ウェブマップ**：https://furuhashilab.github.io/Hackathon_Dec_MiwaYonekubo/
📝 **発表ブログ**：[docs/blog.md](docs/blog.md)

![11月の横瀬川流域](docs/images/autumn-11.png)

## 機能

| 機能 | 内容 |
|---|---|
| 🍁 四季の山いろ | 月スライダーを動かすと、新緑・田植え・稲刈り・紅葉・冬枯れなど流域の色が変わる。スライダーは日単位で動き、「3月10日ごろ（上旬）」のように表示 |
| ▶ 一年を再生 | 再生スピードを5段階から選べる：超スロー（1年2分）、ゆっくり（1分）、ふつう（30秒、初期値）、はやい（15秒）、早送り（6秒） |
| 💧 流域を強調 | 横瀬川流域界で植生を切り分け、流域の中を強調。流域内の色タイプ別の面積比を帯グラフと凡例で表示 |
| ⛰ 3D地形 | AWS Terrain Tiles による3D表示（オン・オフ可） |
| 🌼 その月の見どころ | 地図をクリックすると、その群落でその月によく見られる花や木の見どころを、自作SVGイラスト付きで表示 |
| 🤧 花粉警報モード | 春（スギ・ヒノキ）と秋（ブタクサ・ヨモギなど）の花粉を4段階（ムズムズ → くしゃみ → 大くしゃみ＆涙目 → 花粉の嵐）で警報。「3月へ」「9月へ」ボタンですぐ飛べる |

## わかったこと

横瀬川流域（約5,994ha）のうち、**秋に色づく森は約35%、一年中緑の常緑樹林は約43%**（ほとんどがスギ・ヒノキ植林）。流域の山の色は、人が植えた森がかなり決めています。

## しくみ

### 季節の色

1. 植生図の32群落を、季節の色の変わり方で13の「季節の色タイプ」に分類（`scripts/process.py` の `PHENO`）
   - 落葉広葉樹林、常緑針葉樹林、落葉針葉樹林、常緑広葉樹林、竹林、草地・伐採跡地、水田、畑、桑園・果樹園、石灰岩地、緑の多い住宅地、市街地・造成地・工場、開放水域、自然裸地
2. タイプごとに1〜12月の代表色を決め、月の途中は色を補間（`app.js` の `PHENO`）

### その月の見どころ（`highlights.js` / `icons.js`）

32群落それぞれに、月ごとの見どころを用意しました（例：コナラ－クリ群落なら4月は新緑とヤマザクラ、9月はクリの実やどんぐり。武甲山の石灰岩地なら4月のブコウマメザクラ）。イラストはこのリポジトリで描いたSVG（54種）です。写真は、ライセンス確認の手間と、CC BY 4.0 との相性（CC BY-SA の素材が多い）を考えて使っていません。

### 花粉警報

- 春：スギ（2月中旬〜4月中旬、3月がピーク）とヒノキ（3月下旬〜5月上旬、4月がピーク）。花粉が多いほど粒が舞い、スギ・ヒノキ植林が黄色く染まり、「ハックション！」で画面がゆれる
- 秋：ブタクサ・ヨモギ・カナムグラなどの雑草（8〜10月、9月がピーク）。畑地雑草群落・路傍雑草群落・伐跡群落・造成地（流域の約11%）を雑草ゾーンとみなして光らせる
- 関東のおおよその飛散時期をもとにした台形カーブ（参考：[環境省 花粉症環境保健マニュアル](https://www.env.go.jp/chemi/anzen/kafun/manual/2_chpt2.pdf)）

> ⚠️ **注意**：季節の色・見どころ・花粉警報は、一般的な季節変化や飛散時期をもとにした**目安**です。衛星画像などの観測値や実際の花粉予報ではなく、その場所で必ず見られることを示すものでもありません。植生図の調査年は1979〜1998年なので、現在の土地利用と異なる場所があります。

## データ

| 段階 | ファイル | 形式 |
|---|---|---|
| RAW | `data/raw/veg50000_11saitama_yokoze_bbox_raw.geojson` ほか（[data/raw/README.md](data/raw/README.md)） | GeoJSON（取得したまま） |
| 変換 | `data/processed/yokoze_vegetation.pmtiles` | PMTiles（地図表示用ベクトルタイル） |
| 変換 | `data/processed/yokoze_vegetation.geojson` / `.fgb` | GeoJSON / FlatGeobuf（横瀬町＋3kmで切り出し、季節タイプ・流域内外フラグ付き） |
| 変換 | `data/processed/yokoze_watershed.geojson` / `yokoze_town.geojson` | GeoJSON（流域界・町界） |
| 集計 | `data/processed/communities.json` / `watershed_pheno_ha.json` | JSON（群落別・季節タイプ別の面積） |

## ディレクトリ構成

```
├── index.html / style.css / app.js   ウェブマップ本体（MapLibre GL JS + PMTiles）
├── highlights.js                     群落×月の見どころデータ
├── icons.js                          見どころ用の自作SVGイラスト
├── data/
│   ├── raw/          RAWデータと出典
│   └── processed/    変換・集計済みデータ
├── scripts/
│   ├── fetch_raw.sh       RAWデータ取得（環境省 FeatureServer）
│   ├── process.py         切り出し・分類・流域判定・集計（geopandas）
│   └── build_pmtiles.sh   PMTiles 生成（tippecanoe）
└── docs/
    ├── blog.md        発表用ブログ（1分発表メモ・グラレコ用キーワード付き）
    └── images/        スクリーンショット
```

## 再現手順

```bash
./scripts/fetch_raw.sh
pip install geopandas pyogrio
python scripts/process.py .
./scripts/build_pmtiles.sh        # tippecanoe 2.x が必要
python -m http.server             # http://localhost:8000
```

## 出典

- 植生：環境省 生物多様性センター「自然環境保全基礎調査 1/50,000現存植生図（埼玉県）」© 環境省（[環境ジオポータル](https://geoportal.env.go.jp/datasets/f54e8a7fe71d46e990751a743b412d9a)）を加工して作成
- 流域界：国土数値情報（流域界・非集水域）を加工した [YOKOZE Atlas 2026](https://github.com/furuhashilab/YOKOZEatlas2026) のデータ
- 町界：© OpenStreetMap contributors（YOKOZE Atlas 2026 より）
- 背景地図：[地理院タイル（淡色地図）](https://maps.gsi.go.jp/development/ichiran.html)
- 地形：AWS Terrain Tiles（Terrarium）
- 花粉の飛散時期の参考：[環境省 花粉症環境保健マニュアル](https://www.env.go.jp/chemi/anzen/kafun/manual/2_chpt2.pdf)
- ライブラリ：[MapLibre GL JS](https://maplibre.org/)、[PMTiles](https://github.com/protomaps/PMTiles)

## ライセンス

このリポジトリの成果物（コード、変換データ、イラスト、文章）は [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja)（[LICENSE.md](LICENSE.md)）で公開します。利用するときは、上記の出典もあわせて表示してください。OpenStreetMap 由来の町界データは ODbL に従います。
