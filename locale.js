(() => {
  'use strict';
  const dictionary = {...(window.CAMINO_EN || {}), ...(window.CAMINO_DAY5?.translations || {})};
  const normalize = s => s.replace(/\s+/g, ' ').trim();
  const originals = new WeakMap();
  const attributes = new WeakMap();
  const attrs = ['alt','title','placeholder','aria-label'];
  const chinese = /[\u3400-\u9fff]/;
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
  const translations = {...dictionary, ...overrides};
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
