# 地图数据

地形底图根据 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 的 Terrarium 高程瓦片生成，采用西北方向光照和柔和的纸张色彩。欧洲地形使用欧盟资助的 Copernicus 数据及信息（EU-DEM）。数据署名详见 [Tilezen attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。

边界和河流使用公共领域的 [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) 1:50m 数据。底图以静态 SVG 保存，无需地图密钥或在线瓦片服务。

站点坐标为地点中心附近的近似坐标。默认连线表示记录中的地点顺序，第一天的搭车路段单独标示。连线不用于导航。导入 GPX / GeoJSON 后，位于底图范围内的轨迹会叠加在地形图上，范围外的轨迹保留通用轨迹视图。

## 地标插画

地标为原创 SVG 示意插画。使用 `python tools/draw-landmarks.py assets` 可重新生成。

地标参考 [Saint-Jean-Pied-de-Port](https://www.en-pays-basque.fr/en/territory-and-destination/saint-jean-pied-de-port-and-its-valleys/saint-jean-pied-de-port/)、[Roncesvalles](https://www.spain.info/en/places-of-interest/royal-collegiate-church-of-roncesvalles/)、[Burguete](https://www.visitaltanavarra.com/en/where-to-go/pyrenees/burguete/auritz-burguete)、[Pamplona](https://www.catedraldepamplona.com/en/el-museo/estancias/01-fachada/)、[Alto del Perdón 与 Puente la Reina](https://www.visitnavarra.es/es/camino-santiago-frances)、[Lorca](https://turismotierraestella.com/poblaciones/lorca/)、[Estella](https://visittierraestella.es/es/descubre/cultura/patrimonio-y-monumentos/iglesia-de-san-pedro-de-la-rua)、[Santiago](https://www.santiagoturismo.com/videoguias/fachada-de-la-catedral)。


## 全程旅行手記示意圖

`assets/camino-journey-illustrated.svg` 為原創水彩風格示意，由 `python tools/draw-journey-overview.py assets/camino-journey-illustrated.svg` 重新生成。

圖中城鎮依旅記與西班牙文化部的[法國之路概覽](https://www.cultura.gob.es/consejo-jacobeo/camino-de-santiago/camino-frances/recorrido.html)排列。圖像為敘事示意，地標與山川經藝術化處理，不表示精確地理位置或 GPS 軌跡。已記錄的步行與巴士分開標示，Logroño 之後為計劃路線。

## 全程地理地图与海拔

全程地图使用 [Open-pilgrimages v1.13.0](https://github.com/walktalkmeditate/open-pilgrimages/tree/v1.13.0/routes/camino-frances) 的主线几何，源自 © OpenStreetMap contributors，按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。可下载站内 `camino-frances-data.json` 获取所用路线与采样数据。主线为公开参考路线，并非作者个人 GPS 记录；冬季封路及实际交通以旅记和当地信息为准。

海拔每约 2 km 采样一次，来自 [Copernicus EU-DEM](https://www.opentopodata.org/datasets/eudem/) 经 Open Topo Data 查询。曲线为地形模型估计，不用于导航。地标位置为近似坐标。底图由浏览器按需请求 [OpenStreetMap](https://www.openstreetmap.org/copyright) 瓦片。地图组件为 Leaflet 1.9.4，许可证见 `leaflet-LICENSE`。
