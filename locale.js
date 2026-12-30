(() => {
  'use strict';
  const dictionary = {...(window.CAMINO_EN || {}), ...(window.CAMINO_DAY5?.translations || {})};
  const normalize = s => s.replace(/\s+/g, ' ').trim();
  const originals = new WeakMap();
  const attributes = new WeakMap();
  const attrs = ['alt','title','placeholder','aria-label'];
  const chinese = /[\u3400-\u9fff]/;
  const reflectionTranslations = {"九天的路，遇见了风雪、善意、孤独与牵挂。有些问题还没有答案，就让我们带着它们继续走。":"Nine days on the road brought snow, kindness, solitude and attachment. Some questions remain unanswered. Let us carry them as we walk on.","Day 1 · 风雪中遇见援手":"Day 1 · Help in the snow","狼狈却幸运":"Stranded, yet fortunate","当一切不如意时，你还看得见幸运吗？":"When everything goes wrong, can you still see the good fortune?","Day 5 · 旅伴分享热食":"Day 5 · A shared meal","接受与给予":"Receiving and giving","你更擅长帮助别人，还是接受别人的帮助？":"Are you better at offering help or accepting it?","Day 5 · 不在意朝圣证书":"Day 5 · Beyond the certificate","走过的痕迹":"The traces of the walk","如果没有掌声和证书，你还愿意走这条路吗？":"Would you still walk this path without applause or a certificate?","Day 5 · 老歌与妈妈的叮嘱":"Day 5 · Old songs and Mum’s advice","牵挂与自由":"Attachment and freedom","那些让你放不下的牵挂，也给了你什么？":"What have the attachments you find hard to release given you?","Day 7 · 与 Jin 道别":"Day 7 · Saying goodbye to Jin","相遇与告别":"Meeting and parting","有些相遇很短暂，为什么仍值得珍惜？":"Why are even brief encounters worth cherishing?","Day 4、7 · 节日与独行":"Days 4, 7 · Holidays and solitude","孤独与善意":"Solitude and kindness","当你感到孤独时，是否愿意向陌生人敞开心扉？":"When you feel lonely, are you willing to open your heart to a stranger?","Day 8 · 背着行李独行":"Day 8 · Walking with a heavy pack","一心一步":"One step at a time","当生活负重前行，你能否专注眼前的一步？":"When life feels heavy, can you focus on the step in front of you?","Day 9 · 独自拍照与相遇":"Day 9 · Self-portraits and encounters","重新认识自己":"Rediscovering yourself","独处时，你发现了自己哪些新的可能？":"What new possibilities do you discover about yourself when alone?"};
  const overrides = {
    '冬日朝圣，':'Winter pilgrimage,',
    '走向自己。':'a journey within.',
    '每日旅程':'Daily journeys',
    '全程地图':'Full route map',
    '实际地图':'Geographic map',
    '法国之路':'Camino Francés',
    '查看路线':'Explore the route',
    '全程示意':'Entire journey',
    '阅读当日旅记 →':'Read the journal →',
    '閱讀當天旅記 →':'Read the journal →',
    '当日天气':'Weather',
    '當日天氣':'Weather',
    '旅途照片集':'Travel photo archive',
    '待补充':'To be added',
    '待補':'To be added',
    '徒步':'Walking',
    '休息':'Rest',
    '交通':'Transport',
    '照片':'Photo',
    '上一张':'Previous',
    '下一张':'Next'
    ,'路線與交通':'Route and transport'
    ,'出發與遇人':'Departure and encounters'
    ,'平原插曲':'An encounter on the plain'
    ,'平安夜與心境':'Christmas Eve reflections'
    ,'路線':'Route'
    ,'住宿':'Accommodation'
    ,'感悟':'Reflection'
    ,'道別':'Farewell'
    ,'心境':'State of mind'
    ,'朝食與交流':'Breakfast and conversation'
    ,'地形阴影由 Mapzen Terrain Tiles 高程数据生成。欧洲地形使用欧盟资助的 Copernicus 数据及信息（EU-DEM）。边界与河流来自 Natural Earth。地标为原创示意插画。':'Terrain shading uses elevation data from Mapzen Terrain Tiles. European terrain uses EU-funded Copernicus data and information (EU-DEM). Boundaries and rivers are from Natural Earth. Landmark illustrations are original interpretations.'
    ,'约 20 km':'Approx. 20 km'
    ,'约 10 km':'Approx. 10 km'
  };
  Object.assign(overrides, {"地图与路线": "Maps and routes", "路线数据": "Route data", "海拔数据": "Elevation data", "网站说明": "Website information", "关于本站": "About this site", "数据来源与授权": "Sources and licenses", "隐私政策": "Privacy policy", "《冬日朝圣，走向自己》是 Kelvin 的 Camino Francés 冬季旅行手记，记录路上的风景、相遇与思考。": "Winter Pilgrimage, a Journey Within is Kelvin’s winter Camino Francés journal, recording landscapes, encounters and reflections.", "地图使用 OpenStreetMap，数据按 ODbL 许可提供。公开参考路线来自 Open Pilgrimages v1.13.0，并非作者的 GPS 轨迹。": "Maps use OpenStreetMap data under the ODbL. The public reference route from Open Pilgrimages v1.13.0 is not the author’s GPS track.", "下载路线与采样数据": "Download route and sample data", "海拔来自欧盟资助的 Copernicus EU-DEM，经 Open Topo Data 查询，约每 2 公里采样一次，数值仅供参考。地标与路线插画为艺术示意。": "Elevation is sampled approximately every 2 km from EU-funded Copernicus EU-DEM via Open Topo Data and is provided for reference. Landmark and route illustrations are artistic interpretations.", "Leaflet 许可证": "Leaflet license", "提交祝福时，昵称、文字和自愿上传的图片会保存并公开展示。点赞使用访客标识记录。网站使用必要的访客 Cookie，并在本地保存语言偏好和访问统计标识。": "Submitted nicknames, messages and optional images are saved and displayed publicly. Likes use a visitor identifier. The site uses a visitor cookie and stores language preferences and a visit statistics identifier locally.", "为限制滥用，提交时会处理 IP 地址的哈希值。网站由 Cloudflare 提供服务，地图瓦片请求也可能向地图服务方传送网络信息。你可以通过浏览器设置清除 Cookie 和本地存储。": "To limit abuse, a hash of the IP address is processed on submission. Cloudflare hosts the site, and map tile requests may send network information to the map provider. You can clear cookies and local storage in your browser settings."});
  const translations = {...dictionary, ...overrides, ...reflectionTranslations};
  function translate(value) {
    const key = normalize(value);
    if (!chinese.test(key)) return value;
    let result = translations[key];
    if (!result) {
      // Labels assembled by the journal after a day or photo is selected.
      result = key.replace(/[\u3400-\u9fff]+/g,
        part => translations[part] || part);
    }
    const leading = value.match(/^\s*/)[0], trailing = value.match(/\s*$/)[0];
    return leading + result + trailing;
  }
  let lang = 'zh-Hant';
  const observer = new MutationObserver(records => {
    if (lang !== 'en') return;
    observer.disconnect();
    for (const record of records) {
      if (record.type === 'childList') record.addedNodes.forEach(process);
      else if (record.type === 'characterData') process(record.target);
      else if (record.type === 'attributes') process(record.target);
    }
    observe();
  });
  function observe() {
    observer.observe(document.body, {subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
  }
  function process(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.parentElement?.closest('script,style,textarea,select[data-no-translate],[contenteditable],.language-switch')) return;
      if (node.parentElement?.closest('#wish-list') && !node.parentElement.closest('button') && !node.parentElement.matches('#wish-list > p')) return;
      const old = originals.get(node);
      if (!old || node.nodeValue !== old.output) {
        const source = node.nodeValue;
        const output = lang === 'en' ? translate(source) : source;
        originals.set(node, {source, output});
        node.nodeValue = output;
      } else {
        node.nodeValue = lang === 'en' ? translate(old.source) : old.source;
        old.output = node.nodeValue;
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches('script,style,textarea,.language-switch')) return;
    let saved = attributes.get(node);
    if (!saved) { saved = {}; attributes.set(node, saved); }
    for (const attr of attrs) {
      if (!node.hasAttribute(attr)) continue;
      const value = node.getAttribute(attr);
      if (!(attr in saved) || value !== saved[attr].output) saved[attr] = {source:value, output:value};
      const entry = saved[attr];
      entry.output = lang === 'en' ? translate(entry.source) : entry.source;
      if (value !== entry.output) node.setAttribute(attr, entry.output);
    }
    [...node.childNodes].forEach(process);
  }
  function apply(next, persist) {
    observer.disconnect();
    lang = next;
    document.documentElement.lang = lang;
    process(document.body);
    document.title = lang === 'en' ? 'Winter Pilgrimage: 25 Days, A Journey Within · WINTER CAMINO' : '冬日朝圣：25天，走向自己 · WINTER CAMINO';
    document.querySelectorAll('.language-switch button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    if (persist) {
      try { localStorage.setItem('camino-language', lang); } catch {}
      const url = new URL(location.href);
      url.searchParams.set('lang', lang === 'en' ? 'en' : 'zh');
      history.replaceState(null, '', url);
    }
    observe();
  }
  const switcher = document.createElement('div');
  switcher.className = 'language-switch';
  switcher.setAttribute('role','group');
  switcher.setAttribute('aria-label','Language / 語言');
  for (const [code,label] of [['zh-Hant','中文'],['en','English']]) {
    const button = document.createElement('button');
    button.type = 'button'; button.lang = code; button.dataset.lang = code; button.textContent = label;
    button.addEventListener('click', () => apply(code, true)); switcher.append(button);
  }
  document.querySelector('.film-nav-inner')?.append(switcher);
  let preference;
  try { preference = localStorage.getItem('camino-language'); } catch {}
  const query = new URL(location.href).searchParams.get('lang');
  apply(query === 'en' ? 'en' : query === 'zh' ? 'zh-Hant' : preference === 'en' ? 'en' : 'zh-Hant', false);
})();
