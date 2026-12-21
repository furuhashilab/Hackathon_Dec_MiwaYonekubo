# Hackathon_Dec_MiwaYonekubo 季節の色マップ

## 横瀬川流域 四季の山いろマップ

**YOKOZE Atlas 2026 / MORIGAWA 流域 Maps ハッカソン（2026年12月）作品**

環境省の「1/50,000現存植生図」をもとに、埼玉県秩父郡横瀬町を流れる **横瀬川流域** の山が、一年を通して何色に移り変わるかを推定・再現するウェブマップです。スライダーや ▶ ボタンで月を動かすと、新緑、田植え、稲刈り、紅葉、冬枯れといった流域の色の変化が3D地形の上に表示されます。

👉 **ウェブマップ**：https://furuhashilab.github.io/Hackathon_Dec_MiwaYonekubo/

## しくみ

1. 植生図の群落（32種）を、季節の色の変わり方で13の「季節の色タイプ」に分類（`scripts/process.py` の `PHENO`）
   - 落葉広葉樹林（コナラ－クリ群落ほか）、常緑針葉樹林（スギ・ヒノキ植林ほか）、落葉針葉樹林、常緑広葉樹林、竹林、草地・伐採跡地、水田、畑、桑園・果樹園、石灰岩地、緑の多い住宅地、市街地、開放水域、自然裸地
2. タイプごとに 1〜12月の代表色を決め、月の途中は色を補間（`app.js` の `PHENO`）
3. 横瀬川流域界で植生ポリゴンを切り分け、流域の中だけを強調表示し、流域内の面積比を集計

### 🌼 その月の見どころ

地図をクリックすると、その群落でその月によく見られる花や木の見どころ（例：コナラ－クリ群落なら4月は新緑とヤマザクラ、9月はクリの実やどんぐり）を表示します（`highlights.js`）。見どころには、このリポジトリで自作したシンプルなSVGイラスト（54種、`icons.js`、CC BY 4.0）を添えています。写真はライセンス確認の手間とCC BY 4.0との相性（CC BY-SA 素材が多い）を考えて使っていません。群落名と、関東周辺の低山でよく見られる植物の一般的な季節をもとにした**目安**で、その場所で必ず見られるものではありません。

### 🤧 花粉警報モード

流域の約43%を占めるスギ・ヒノキ植林にちなんだおまけ機能です。スライダーは日単位で動き（「3月10日ごろ（上旬）」と表示）、関東のおおよその飛散時期（スギ：2月中旬〜4月中旬で3月がピーク、ヒノキ：3月下旬〜5月上旬で4月がピーク）をもとにした台形カーブで花粉の強さを出しています。強さに応じて **ムズムズ → くしゃみ → 大くしゃみ＆涙目 → 花粉の嵐** の4段階で警報を出し、花粉の粒を舞わせ、スギ・ヒノキ植林を黄色く染めます。大くしゃみでは画面がゆれます。秋（8〜10月、9月がピーク）には、ブタクサ・ヨモギ・カナムグラなどの雑草花粉の「秋の花粉警報」が出て、植生図の畑地雑草群落・路傍雑草群落・伐跡群落・造成地（流域の約11%）が雑草ゾーンとして黄色く光ります。どちらも**ネタの目安**で、実際の花粉予報ではありません（参考：[環境省 花粉症環境保健マニュアル](https://www.env.go.jp/chemi/anzen/kafun/manual/2_chpt2.pdf)）。

流域（約5,994ha）のうち、**秋に色づく森は約35%、一年中緑の常緑樹林は約43%**（ほとんどがスギ・ヒノキ植林）です。

> ⚠️ 季節の色は、一般的な季節変化をもとにした**目安**で、衛星画像などの観測値ではありません。植生図の調査年は1979〜1998年なので、現在の土地利用と異なる場所があります。

## ディレクトリ構成

```
├── index.html / app.js / style.css   ウェブマップ（MapLibre GL JS + PMTiles）
├── data/
│   ├── raw/          RAWデータ（未加工）と出典
│   └── processed/    変換済みデータ
│       ├── yokoze_vegetation.pmtiles   地図表示用ベクトルタイル
│       ├── yokoze_vegetation.geojson   横瀬町+3kmで切り出した植生（季節タイプ・流域内外フラグ付き）
│       ├── yokoze_vegetation.fgb       同上 FlatGeobuf
│       ├── yokoze_watershed.geojson / yokoze_town.geojson
│       ├── communities.json            群落ごとの面積（周辺・流域・町）
│       └── watershed_pheno_ha.json     流域内の季節タイプ別面積
└── scripts/
    ├── fetch_raw.sh       RAWデータ取得
    ├── process.py         切り出し・分類・集計（geopandas）
    └── build_pmtiles.sh   PMTiles 生成（tippecanoe）
```

再現手順

```bash
./scripts/fetch_raw.sh
pip install geopandas pyogrio
python scripts/process.py .
./scripts/build_pmtiles.sh
python -m http.server   # http://localhost:8000
```

## 出典

- 植生：環境省 生物多様性センター「自然環境保全基礎調査 1/50,000現存植生図（埼玉県）」© 環境省（[環境ジオポータル](https://geoportal.env.go.jp/datasets/f54e8a7fe71d46e990751a743b412d9a)）を加工して作成
- 流域界：国土数値情報（流域界・非集水域）を加工した YOKOZE Atlas 2026 のデータ
- 町界：© OpenStreetMap contributors
- 背景地図：[地理院タイル（淡色地図）](https://maps.gsi.go.jp/development/ichiran.html)
- 地形：AWS Terrain Tiles（Terrarium）
- ライブラリ：[MapLibre GL JS](https://maplibre.org/)、[PMTiles](https://github.com/protomaps/PMTiles)

## ライセンス

このリポジトリの成果物は [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja) で公開します（[LICENSE.md](LICENSE.md)）。利用時は上記の出典もあわせて表示してください。OpenStreetMap 由来の町界データは ODbL に従います。
