# 地图数据

地形底图根据 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 的 Terrarium 高程瓦片生成，采用西北方向光照和柔和的纸张色彩。欧洲地形使用欧盟资助的 Copernicus 数据及信息（EU-DEM）。数据署名详见 [Tilezen attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。

边界和河流使用公共领域的 [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) 1:50m 数据。底图以静态 SVG 保存，无需地图密钥或在线瓦片服务。

站点坐标为地点中心附近的近似坐标。默认连线表示记录中的地点顺序，第一天的搭车路段单独标示。连线不用于导航。导入 GPX / GeoJSON 后，位于底图范围内的轨迹会叠加在地形图上，范围外的轨迹保留通用轨迹视图。
