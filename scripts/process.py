"""RAW植生図 -> 横瀬町+3km範囲で切り出し -> GeoJSON / FlatGeobuf / 統計JSON
usage: python scripts/process.py <repo_root>"""
import sys, json, pathlib
import geopandas as gpd, pandas as pd

root = pathlib.Path(sys.argv[1])
raw = root / "data/raw/veg50000_11saitama_yokoze_bbox_raw.geojson"
bnd = root / "data/raw/YokozeTownBoundary_OSM_3kmBuffer.geojson"
town = root / "data/raw/YokozeTownBoundary_OSM.geojson"
ws = root / "data/raw/YOKOZEriverWatershed.geojson"
out = root / "data/processed"; out.mkdir(parents=True, exist_ok=True)

# 群落 -> 季節の色タイプ（フェノロジー型）
PHENO = {
 "スギ・ヒノキ・サワラ植林":"evergreen_conifer", "モミ－シキミ群集":"evergreen_conifer",
 "ツガ－コカンスゲ群集":"evergreen_conifer", "ヤマツツジ－アカマツ群集":"evergreen_conifer",
 "落葉針葉樹植林":"deciduous_conifer",
 "コナラ－クリ群落":"deciduous_broadleaf", "クリ－ミズナラ群落":"deciduous_broadleaf",
 "クヌギ－コナラ群集":"deciduous_broadleaf", "フサザクラ群団":"deciduous_broadleaf",
 "ケヤキ群落":"deciduous_broadleaf", "イヌブナ群落":"deciduous_broadleaf",
 "スズタケ－ブナ群団":"deciduous_broadleaf", "ミヤマクマワラビ－シオジ群集":"deciduous_broadleaf",
 "アラカシ群落":"evergreen_broadleaf", "シラカシ群集":"evergreen_broadleaf", "サカキ－ウラジロガシ群集":"evergreen_broadleaf",
 "竹林":"bamboo",
 "伐跡群落":"grassland", "ススキ群団":"grassland", "ササ草原":"grassland", "オギ群集":"grassland",
 "路傍雑草群落":"grassland", "牧草地":"grassland",
 "水田雑草群落":"paddy", "畑地雑草群落":"field", "桑園":"orchard", "落葉果樹園":"orchard",
 "石灰岩地植物群落":"limestone", "自然裸地":"bare", "開放水域":"water",
 "市街地":"urban", "造成地":"urban", "工場地帯":"urban", "緑の多い住宅地":"green_residential",
}
KEEP = ["id","com_01","com_02","com_03","com_04","com_05","sz_01","sz_02","veg_01","veg_02"]
veg = gpd.read_file(raw)[KEEP + ["geometry"]].set_crs(4326, allow_override=True)
veg["geometry"] = veg.geometry.make_valid()
aoi = gpd.read_file(bnd).to_crs(4326).union_all()
wsg = gpd.read_file(ws).to_crs(4326).union_all()
townp = gpd.read_file(town).to_crs(4326)
townp = townp[townp.geom_type.isin(["Polygon","MultiPolygon"])].union_all()

clip = gpd.clip(veg, aoi)
clip = clip[clip.geom_type.isin(["Polygon","MultiPolygon"])].copy()
# 流域界で切り分けて、流域内外を正確に判定できるようにする
wsdf = gpd.GeoDataFrame({"in_ws": [True]}, geometry=[wsg], crs=4326)
clip = gpd.overlay(clip, wsdf, how="identity", keep_geom_type=True)
clip["in_ws"] = clip["in_ws"].fillna(False).astype(bool)
clip = clip.explode(index_parts=False)
clip = clip[clip.geom_type == "Polygon"]
m = clip.to_crs(6677)                       # JGD2011 平面直角座標系 第IX系
clip["area_m2"] = m.area.round(0)
clip = clip[clip.area_m2 > 1].reset_index(drop=True)
clip["in_town"] = clip.geometry.representative_point().within(townp)
clip["fid"] = range(len(clip))
clip["pheno"] = clip.com_04.map(PHENO).fillna("other")
missing = set(clip.com_04) - set(PHENO)
assert not missing, missing
clip.to_file(out / "yokoze_vegetation.geojson", driver="GeoJSON", COORDINATE_PRECISION=6)
clip.to_file(out / "yokoze_vegetation.fgb", driver="FlatGeobuf")

# 流域・町・周辺 それぞれの群落別面積
def stats(geom):
    g = gpd.clip(veg, geom); g = g.to_crs(6677); g["a"] = g.area
    s = g.groupby("com_04")["a"].sum()
    return (s / 1e4).round(2)   # ha
ws_ha, town_ha, aoi_ha = stats(wsg), stats(townp), stats(aoi)
first = clip.drop_duplicates("com_04").set_index("com_04")
rank = aoi_ha.sort_values()
comms = []
for name in aoi_ha.index:
    r = first.loc[name]
    share = aoi_ha[name] / aoi_ha.sum()
    tier = "SSR" if share < 0.002 else "SR" if share < 0.01 else "R" if share < 0.05 else "N"
    comms.append(dict(name=name, pheno=PHENO[name], en=r.com_05, code=int(r.com_03), sz=int(r.sz_01), sz_label=r.sz_02.split("：")[0],
                      veg=int(r.veg_01), veg_label=r.veg_02, ha_aoi=float(aoi_ha[name]),
                      ha_ws=float(ws_ha.get(name, 0)), ha_town=float(town_ha.get(name, 0)),
                      share_aoi=round(float(share), 5), tier=tier))
comms.sort(key=lambda c: -c["ha_aoi"])
json.dump(dict(source="環境省 自然環境保全基礎調査 1/50,000現存植生図（埼玉県）", communities=comms,
               total_ha=dict(aoi=float(aoi_ha.sum()), ws=float(ws_ha.sum()), town=float(town_ha.sum()))),
          open(out / "communities.json", "w"), ensure_ascii=False, indent=1)
# 流域・町界は表示用にそのまま書き出し
gpd.GeoDataFrame(geometry=[wsg], crs=4326).assign(name="横瀬川流域").to_file(out / "yokoze_watershed.geojson", driver="GeoJSON")
gpd.GeoDataFrame(geometry=[townp], crs=4326).assign(name="横瀬町").to_file(out / "yokoze_town.geojson", driver="GeoJSON")
ws_clip = gpd.clip(veg, wsg).to_crs(6677); ws_clip["pheno"] = ws_clip.com_04.map(PHENO); ws_clip["a"] = ws_clip.area
ph = (ws_clip.groupby("pheno")["a"].sum() / 1e4).round(1).sort_values(ascending=False)
json.dump({k: float(v) for k, v in ph.items()}, open(out / "watershed_pheno_ha.json", "w"), indent=1)
print(ph)
print(len(clip), "polygons;", len(comms), "communities")
print(pd.DataFrame(comms)[["name","tier","sz","ha_aoi","ha_ws","ha_town"]].to_string())
