// 横瀬川流域 四季の山いろマップ
// 植生図の群落を「季節の色タイプ」に分け、月ごとの推定色を補間して塗り分ける。
// 色は一般的な季節変化（新緑・紅葉・落葉・田植え・稲刈りなど）をもとにした目安で、観測値ではない。

const PHENO = {
  deciduous_broadleaf: { label: "落葉広葉樹林", note: "コナラ・クリ・ミズナラなど",
    months: ["#8b7b6b","#8d7c6a","#9a8a6c","#bcd97e","#8cc63f","#539d32","#438d2c","#408729","#5c8f2e","#c49a36","#cf5a2a","#8f6e55"] },
  evergreen_conifer: { label: "常緑針葉樹林", note: "スギ・ヒノキ植林、アカマツ、モミなど",
    months: ["#33513a","#34523a","#37583c","#3c653f","#3f6d41","#2f6a3b","#2c6739","#2c6539","#2f633a","#30603a","#325b3a","#33553a"] },
  deciduous_conifer: { label: "落葉針葉樹林", note: "カラマツなどの植林",
    months: ["#8c7d6e","#8c7d6e","#958670","#c6de8c","#a2d06c","#609f47","#5a9944","#5c9844","#7aa149","#d8b643","#c4862e","#8c7d6e"] },
  evergreen_broadleaf: { label: "常緑広葉樹林", note: "アラカシなど",
    months: ["#2d5f42","#2d5f42","#2f6343","#3f7a48","#4f8a4a","#2f6d45","#2d6a44","#2d6a44","#2d6844","#2d6643","#2d6343","#2d6042"] },
  bamboo: { label: "竹林", note: "春に葉が黄ばむ「竹の秋」",
    months: ["#7da552","#7da552","#8aa550","#b1a64e","#b8a44c","#7fae55","#78ab52","#78ab52","#7aa953","#7ca853","#7da753","#7da552"] },
  grassland: { label: "草地・伐採跡地", note: "ススキ・ササ・伐跡群落など",
    months: ["#c8b48a","#c7b388","#c0af7e","#a9cf6f","#8fc65a","#77b54a","#6aad45","#72ad48","#a3b75a","#d6c07a","#d0b67c","#c9b48c"] },
  paddy: { label: "水田", note: "田植え・稲刈りで大きく変わる",
    months: ["#b39a7a","#b39a7a","#b0977a","#a68f70","#7fb8d8","#a1cf6a","#6aaa3a","#83ad3c","#e0c24a","#c7a85c","#b39a7a","#b39a7a"] },
  field: { label: "畑", note: "畑地雑草群落",
    months: ["#a8916f","#a8916f","#ab9572","#b9cf80","#9cc764","#86bd58","#7db654","#86b656","#a3bd5c","#b5ae68","#ab9670","#a8916f"] },
  orchard: { label: "桑園・果樹園", note: "落葉する樹園地",
    months: ["#9e8a72","#9e8a72","#a39070","#c8dc8f","#9ccb68","#7cb85a","#74b356","#77b157","#8fb85a","#cfbf5a","#b49a6a","#9e8a72"] },
  limestone: { label: "石灰岩地", note: "武甲山の石灰岩地植物群落など",
    months: Array(12).fill("#d3cec4") },
  green_residential: { label: "緑の多い住宅地", note: "",
    months: ["#b2b4a2","#b2b4a2","#b4b8a0","#a9c48e","#9dbf84","#93b87c","#90b67a","#90b67a","#98b87e","#b4b88a","#b8b49a","#b2b4a2"] },
  urban: { label: "市街地・造成地・工場", note: "",
    months: Array(12).fill("#bdb7b0") },
  water: { label: "開放水域", note: "",
    months: ["#6fa3c2","#6fa3c2","#69a6c9","#5aa9d6","#5aa9d6","#55a7d6","#55a7d6","#55a7d6","#5aa9d6","#5fa8d2","#66a5c9","#6fa3c2"] },
  bare: { label: "自然裸地", note: "", months: Array(12).fill("#d9cdb0") },
};
const ORDER = Object.keys(PHENO);

const MONTH_TEXT = [
  ["❄️","冬","落葉樹は葉を落とし、スギ・ヒノキの濃い緑だけが山に残ります。"],
  ["❄️","冬","冬枯れの山。田畑も土の色。常緑樹のまだら模様がよく見えます。"],
  ["🌱","早春","まだ茶色い山に、少しずつ芽吹きの気配。"],
  ["🌸","春","新緑スタート。落葉広葉樹が明るい黄緑に。竹林は逆に「竹の秋」で黄ばみます。"],
  ["💧","初夏","田んぼに水が入り、流域の谷がきらきら水色に。"],
  ["🌿","梅雨","苗が育ち、山は濃い緑へ。"],
  ["☀️","夏","流域全体がいちばん緑の季節。"],
  ["☀️","夏","深い緑。森が水をたくわえる季節です。"],
  ["🌾","初秋","田んぼが黄金色に。ススキの穂も出はじめます。"],
  ["🍂","秋","稲刈りが終わり、山の上から色づきはじめ。"],
  ["🍁","晩秋","紅葉の見ごろ。落葉広葉樹の森が赤や橙に。"],
  ["🍂","初冬","葉が落ちて山が茶色に。また冬へ。"],
];

// ---- color utils ----
const hex2rgb = h => [1,3,5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgb2hex = c => "#" + c.map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
function colorAt(type, m) {          // m: 0〜12 (0 = 1月中旬)
  const arr = PHENO[type].months;
  const i = Math.floor(m) % 12, j = (i + 1) % 12, t = m - Math.floor(m);
  const a = hex2rgb(arr[i]), b = hex2rgb(arr[j]);
  return rgb2hex(a.map((v, k) => v + (b[k] - v) * t));
}

// ---- 日付 ----
const DAYS = [31,28,31,30,31,30,31,31,30,31,30,31];
function dateOf(m) {                 // スライダー値 -> {month, day, doy}
  const mi = Math.floor(m) % 12, d = Math.min(DAYS[mi], 1 + Math.floor((m - Math.floor(m)) * DAYS[mi]));
  return { month: mi + 1, day: d, doy: DAYS.slice(0, mi).reduce((a, b) => a + b, 0) + d };
}
const junOf = d => d <= 10 ? "上旬" : d <= 20 ? "中旬" : "下旬";

// ---- 花粉警報（ネタの目安） ----
// 関東のおおよその飛散時期：スギ 2月中旬〜4月中旬（3月がピーク）、ヒノキ 3月下旬〜5月上旬（4月がピーク）
// 台形カーブ [開始, ピーク開始, ピーク終了, 終了]（通日）× 強さ
const POLLEN = [
  { name: "スギ",   curve: [45, 60, 82, 106], max: 100 },
  { name: "ヒノキ", curve: [80, 95, 112, 126], max: 70 },
  // 秋：ブタクサ・ヨモギ・カナムグラなどの雑草花粉（8〜10月、9月がピーク）。飛ぶ距離が短いので控えめ
  { name: "ブタクサ・ヨモギなど", curve: [213, 244, 268, 304], max: 60 },
];
// 秋の雑草花粉の出どころとみなす群落（流域の約11%）
const WEED_COMMS = ["畑地雑草群落", "路傍雑草群落", "伐跡群落", "造成地"];
function trap(x, [a, b, c, d]) {
  if (x <= a || x >= d) return 0;
  if (x < b) return (x - a) / (b - a);
  if (x <= c) return 1;
  return (d - x) / (d - c);
}
function pollenParts(m) { const { doy } = dateOf(m); return POLLEN.map(p => p.max * trap(doy, p.curve)); }
function pollenIndex(m) { return Math.min(100, pollenParts(m).reduce((a, b) => a + b, 0)); }
const POLLEN_LEVELS = [
  { min: 0,  face: "😊", title: "花粉なし", text: "すっきり。深呼吸どうぞ。" },
  { min: 0.01, face: "🙂", title: "レベル1：ムズムズ", text: "鼻がちょっとムズムズ…気のせい？" },
  { min: 20, face: "🤧", title: "レベル2：くしゃみ", text: "くしゃみが出はじめました。マスク推奨。" },
  { min: 45, face: "😭", title: "レベル3：大くしゃみ＆涙目", text: "目がかゆい！ティッシュが手放せません。" },
  { min: 75, face: "🆘", title: "レベル4：花粉の嵐", text: "流域の43%がスギ・ヒノキ。山が黄色く煙っています。" },
];
const AUTUMN_TEXT = [
  "", "道ばたや畑のすみがムズムズ…秋の雑草花粉です。",
  "くしゃみが出はじめました。草むらに近づくときは注意。",
  "雑草ゾーンに近づくと涙目に。花粉は遠くまで飛ばないので、草むらから離れるのが一番。",
];
const PHENO_OF = { "畑地雑草群落": "field", "路傍雑草群落": "grassland", "伐跡群落": "grassland", "造成地": "urban" };
const pollenOn = () => document.getElementById("pollen").checked;
function pollenLevel(v) { let l = POLLEN_LEVELS[0]; for (const x of POLLEN_LEVELS) if (v >= x.min) l = x; return l; }

// ---- map ----
const protocol = new pmtiles.Protocol();
maplibregl.addProtocol("pmtiles", protocol.tile);

const map = new maplibregl.Map({
  container: "map",
  center: [139.128, 35.975], zoom: 11.6, pitch: 55, bearing: -20, maxPitch: 80,
  hash: true,
  style: {
    version: 8,
    glyphs: "https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf",
    sources: {
      pale: { type: "raster", tileSize: 256, maxzoom: 18,
        tiles: ["https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png"],
        attribution: '<a href="https://maps.gsi.go.jp/development/ichiran.html">地理院タイル</a>' },
      dem: { type: "raster-dem", tileSize: 256, maxzoom: 15, encoding: "terrarium",
        tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
        attribution: "AWS Terrain Tiles" },
      demhs: { type: "raster-dem", tileSize: 256, maxzoom: 15, encoding: "terrarium",
        tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"] },
      veg: { type: "vector", url: "pmtiles://data/processed/yokoze_vegetation.pmtiles",
        attribution: "© 環境省 自然環境保全基礎調査（加工）" },
      ws: { type: "geojson", data: "data/processed/yokoze_watershed.geojson",
        attribution: "国土数値情報（流域界）" },
      town: { type: "geojson", data: "data/processed/yokoze_town.geojson",
        attribution: "© OpenStreetMap contributors" },
    },
    layers: [
      { id: "pale", type: "raster", source: "pale", paint: { "raster-saturation": -0.6 } },
      { id: "veg-fill", type: "fill", source: "veg", "source-layer": "vegetation",
        paint: { "fill-color": "#888", "fill-opacity": 0.9 } },
      { id: "hillshade", type: "hillshade", source: "demhs",
        paint: { "hillshade-exaggeration": 0.4, "hillshade-shadow-color": "rgba(0,0,0,0.5)", "hillshade-highlight-color": "rgba(255,255,255,0.12)", "hillshade-accent-color": "rgba(0,0,0,0.2)" } },
      { id: "town-line", type: "line", source: "town",
        paint: { "line-color": "#ffffff", "line-width": 1.5, "line-dasharray": [2, 2] } },
      { id: "ws-glow", type: "line", source: "ws",
        paint: { "line-color": "#ffffff", "line-width": 6, "line-opacity": 0.7 } },
      { id: "ws-line", type: "line", source: "ws",
        paint: { "line-color": "#1565c0", "line-width": 2.5 } },
      { id: "ws-label", type: "symbol", source: "ws",
        layout: { "symbol-placement": "line", "text-field": "横瀬川流域", "text-font": ["Open Sans Semibold"],
                  "text-size": 13, "symbol-spacing": 400 },
        paint: { "text-color": "#1565c0", "text-halo-color": "#fff", "text-halo-width": 2 } },
    ],
  },
});
map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-left");
map.addControl(new maplibregl.ScaleControl(), "bottom-left");

const $ = id => document.getElementById(id);
let month = parseFloat($("month").value);
let wsStats = {};

function fillExpr(m) {
  const e = ["match", ["get", "pheno"]];
  for (const k of ORDER) e.push(k, colorAt(k, m));
  e.push("#999");
  if (!pollenOn()) return e;
  const [sg, hn, wd] = pollenParts(m);
  const spring = Math.min(1, (sg + hn) / 100), autumn = wd / 60;
  if (spring <= 0 && autumn <= 0) return e;
  const blend = (from, to, t) => { const a = hex2rgb(from), b = hex2rgb(to); return rgb2hex(a.map((v, i) => v + (b[i] - v) * t)); };
  const out = ["case"];
  // 春：花粉が多いほどスギ・ヒノキ植林が黄色く（花粉まみれ）なる
  if (spring > 0) out.push(["==", ["get", "com_04"], "スギ・ヒノキ・サワラ植林"], blend(colorAt("evergreen_conifer", m), "#e8c547", 0.75 * spring));
  // 秋：雑草ゾーンが黄緑〜からし色に光る
  if (autumn > 0) for (const c of WEED_COMMS) out.push(["==", ["get", "com_04"], c], blend(colorAt(PHENO_OF[c], m), "#f2d230", 0.85 * autumn));
  out.push(e);
  return out;
}
function opacityExpr() {
  return $("focus").checked ? ["case", ["==", ["get", "in_ws"], true], 0.95, 0.45] : 0.9;
}

function render() {
  if (map.getLayer("veg-fill")) map.setPaintProperty("veg-fill", "fill-color", fillExpr(month));
  const mi = Math.floor(month) % 12;
  const [emoji, name, text] = MONTH_TEXT[mi];
  const dt = dateOf(month);
  $("season-emoji").textContent = emoji;
  $("season-month").textContent = `${mi + 1}月`;
  $("season-day").textContent = `${dt.day}日ごろ（${junOf(dt.day)}）`;
  updatePollen();
  $("season-name").textContent = name;
  $("season-comment").textContent = text;

  const total = Object.values(wsStats).reduce((a, b) => a + b, 0) || 1;
  const keys = ORDER.filter(k => wsStats[k]);
  $("bar").innerHTML = keys.map(k =>
    `<div title="${PHENO[k].label} ${(100 * wsStats[k] / total).toFixed(1)}%" style="width:${100 * wsStats[k] / total}%;background:${colorAt(k, month)}"></div>`).join("");
  $("legend").innerHTML = ORDER.map(k =>
    `<li><i style="background:${colorAt(k, month)}"></i>${PHENO[k].label}<span class="pct">${wsStats[k] ? (100 * wsStats[k] / total).toFixed(1) + "%" : "流域外"}</span></li>`).join("");
}

fetch("data/processed/watershed_pheno_ha.json").then(r => r.json()).then(s => {
  wsStats = s;
  const total = Object.values(s).reduce((a, b) => a + b, 0);
  const autumn = (s.deciduous_broadleaf || 0) + (s.deciduous_conifer || 0);
  const ever = (s.evergreen_conifer || 0) + (s.evergreen_broadleaf || 0);
  $("fact").innerHTML = `流域 約${Math.round(total)}ha のうち、秋に色づく森は <b>${(100 * autumn / total).toFixed(0)}%</b>、一年中緑の常緑樹林は <b>${(100 * ever / total).toFixed(0)}%</b>（多くはスギ・ヒノキ植林）。`;
  render();
});

// ---- 花粉 UI ----
let pollenNow = 0;
function updatePollen() {
  pollenNow = pollenOn() ? pollenIndex(month) : 0;
  const show = pollenOn() && pollenNow > 0;
  $("pollen-alert").classList.toggle("hidden", !show);
  if (!show) return;
  const lv = pollenLevel(pollenNow), [sugi, hinoki, weed] = pollenParts(month);
  if (weed > sugi + hinoki) {
    const li = POLLEN_LEVELS.indexOf(lv);
    $("pollen-face").textContent = lv.face;
    $("pollen-title").textContent = `秋の花粉警報 ${lv.title}`;
    $("pollen-meter-bar").style.width = pollenNow + "%";
    $("pollen-text").textContent = `${AUTUMN_TEXT[Math.min(li, 3)]}（主にブタクサ・ヨモギ／黄色く光るのが雑草ゾーン）`;
    return;
  }
  $("pollen-face").textContent = lv.face;
  $("pollen-title").textContent = `花粉警報 ${lv.title}`;
  $("pollen-meter-bar").style.width = pollenNow + "%";
  const who = sugi >= hinoki ? (hinoki > 5 ? "スギ＋ヒノキ" : "スギ") : (sugi > 5 ? "ヒノキ＋スギ" : "ヒノキ");
  $("pollen-text").textContent = `${lv.text}（主に${who}）`;
}

// 花粉の粒（canvas）
const cv = $("pollen-canvas"), ctx = cv.getContext("2d");
let grains = [];
function resizeCanvas() { cv.width = cv.clientWidth * devicePixelRatio; cv.height = cv.clientHeight * devicePixelRatio; }
addEventListener("resize", resizeCanvas); resizeCanvas();
function pollenFrame() {
  const target = Math.round(pollenNow * 4);            // 最大400粒
  while (grains.length < target) grains.push({ x: Math.random() * cv.width, y: Math.random() * cv.height,
    r: (1.5 + Math.random() * 3) * devicePixelRatio, vx: (0.4 + Math.random()) * devicePixelRatio, vy: (Math.random() - 0.3) * devicePixelRatio, ph: Math.random() * 6 });
  if (grains.length > target) grains.length = target;
  ctx.clearRect(0, 0, cv.width, cv.height);
  for (const g of grains) {
    g.ph += 0.05; g.x += g.vx; g.y += g.vy + Math.sin(g.ph) * 0.6;
    if (g.x > cv.width) g.x = 0; if (g.y > cv.height) g.y = 0; if (g.y < 0) g.y = cv.height;
    ctx.fillStyle = "rgba(240, 200, 40, 0.75)";
    ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, 7); ctx.fill();
  }
  requestAnimationFrame(pollenFrame);
}
requestAnimationFrame(pollenFrame);

// くしゃみ（レベル2以上でときどき画面がゆれる）
setInterval(() => {
  if (pollenNow < 20 || Math.random() > (pollenNow / 100) * 0.8) return;
  const big = pollenNow >= 45;
  $("sneeze").textContent = big ? "ハ…ハ…ハックショーン！！" : "ハックション！";
  $("sneeze").style.fontSize = big ? "64px" : "44px";
  $("sneeze").classList.remove("hidden"); $("sneeze").style.animation = "none"; void $("sneeze").offsetWidth; $("sneeze").style.animation = "";
  if (big) { $("map").classList.remove("shake"); void $("map").offsetWidth; $("map").classList.add("shake"); }
  setTimeout(() => $("sneeze").classList.add("hidden"), 900);
}, 2500);

$("pollen").addEventListener("change", render);
$("jump-pollen").addEventListener("click", () => { month = 2.15; $("month").value = month; render(); });
$("jump-autumn").addEventListener("click", () => { month = 8.4; $("month").value = month; render(); });

map.on("load", () => {
  map.setTerrain({ source: "dem", exaggeration: 1.3 });
  map.setPaintProperty("veg-fill", "fill-opacity", opacityExpr());
  render();
});

$("month").addEventListener("input", e => { month = parseFloat(e.target.value); render(); });
$("focus").addEventListener("change", () => map.setPaintProperty("veg-fill", "fill-opacity", opacityExpr()));
$("terrain").addEventListener("change", e => {
  if (e.target.checked) { map.setTerrain({ source: "dem", exaggeration: 1.3 }); map.easeTo({ pitch: 55 }); }
  else { map.setTerrain(null); map.easeTo({ pitch: 0 }); }
});

// 一年を再生（スピードはセレクトで「1年あたり何秒」かを選ぶ。初期値30秒）
let playing = false, last = 0;
function tick(t) {
  if (!playing) return;
  const secPerYear = parseFloat($("speed").value);
  if (last) { month = (month + 12 * (t - last) / 1000 / secPerYear) % 12; $("month").value = month; render(); }
  last = t; requestAnimationFrame(tick);
}
$("play").addEventListener("click", () => {
  playing = !playing; last = 0;
  $("play").textContent = playing ? "⏸" : "▶";
  if (playing) requestAnimationFrame(tick);
});

// クリックで植生情報
map.on("click", "veg-fill", e => {
  const p = e.features[0].properties;
  const ph = PHENO[p.pheno] || { label: p.pheno, note: "" };
  const mi = Math.floor(month) % 12;
  new maplibregl.Popup({ maxWidth: "280px" }).setLngLat(e.lngLat).setHTML(
    `<b>${p.com_04}</b><br><small>${p.com_05}</small><br>
     季節の色タイプ：<span style="display:inline-block;width:12px;height:12px;background:${colorAt(p.pheno, month)};border:1px solid #999"></span> ${ph.label}<br>
     ${mi + 1}月のようす：${MONTH_TEXT[mi][2]}<br>
     植生自然度：${p.sz_01 <= 10 ? p.sz_01 + " / 10" : "-"}（${String(p.sz_02).split("：")[0]}）<br>
     ${pollenOn() && ((p.com_04 === "スギ・ヒノキ・サワラ植林" && pollenParts(month)[0] + pollenParts(month)[1] > 0) || (WEED_COMMS.includes(p.com_04) && pollenParts(month)[2] > 0)) ? `🤧 いま花粉を飛ばし中（${pollenLevel(pollenNow).title}）<br>` : ""}
     ${p.in_ws ? "💧 横瀬川流域の中" : "流域の外"}
     ${(() => { const h = highlightsFor(p.com_04, mi + 1); return h.length ? `<div class="hl"><b>🌼 ${mi + 1}月の見どころ</b>${h.map(x => `<div class="hl-item">${ICONS[x.i] || ""}<span>${x.t}</span></div>`).join("")}<small>※一般的な目安です（イラストはイメージ）</small></div>` : ""; })()}`).addTo(map);
});
map.on("mouseenter", "veg-fill", () => map.getCanvas().style.cursor = "pointer");
map.on("mouseleave", "veg-fill", () => map.getCanvas().style.cursor = "");
