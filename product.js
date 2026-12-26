(() => {
  const $ = id => document.getElementById(id);
  const api = '/api/journal/';
  if (location.protocol === 'file:') {
    const notice = document.createElement('aside');
    notice.className = 'file-mode-notice';
    notice.setAttribute('role', 'note');
    const text = document.createElement('span');
    text.textContent = '当前通过本地文件打开。留言需要网站服务。请先复制未寄出的文字，再通过服务地址打开。';
    const link = document.createElement('a');
    link.href = 'http://127.0.0.1:3178/#wishes';
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = '打开本地服务';
    notice.append(text, link);
    document.querySelector('.film-nav').after(notice);
    const style = document.createElement('style');
    style.textContent = '.file-mode-notice{padding:.8rem 1rem;background:#fff1cf;color:#493a27;display:flex;gap:.8rem;align-items:center;flex-wrap:wrap;font-size:.9rem}.file-mode-notice a{color:#43533b;text-decoration:underline;font-weight:700}';
    document.head.append(style);
  }

  const dayLabels = { 'day-1':'12/21 · Day 1', 'day-2':'12/22 · Day 2', 'day-3':'12/23 · Day 3' };
  const dates = [...Array.from({length:11}, (_,i) => '12/' + (21+i)), ...Array.from({length:15}, (_,i) => '1/' + (i+1))];
  const dateKey = date => 'date-' + date.replace('/', '-');
  dates.slice(3).forEach(d => { dayLabels[dateKey(d)] = d + ' · 待补充'; });
  const chapters = [
    ['第一章 · 冬日启程','12/21 — 12/24','告别日常，踏上旅程。',0,4],
    ['第二章 · 穿越岁末','12/25 — 12/31','在圣诞与岁末的静谧中，回顾过去。',4,11],
    ['第三章 · 走进新年','1/1 — 1/15','带着新的感悟，走向圣地与新的开始。',11,26]
  ];
  function openDay(day) {
    const card = document.querySelector('.journey-card[data-day="' + day.replace('-', '') + '"]');
    if (card) card.click();
  }
  function make(tag, text, cls) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }
  chapters.forEach(([title, range, description, start, end]) => {
    const chapter = make('article', undefined, 'chapter');
    chapter.append(make('h3', title), make('p', range), make('p', description));
    const list = make('div', undefined, 'chapter-days');
    dates.slice(start, end).forEach((date, offset) => {
      const n = start + offset;
      const el = make(n < 3 ? 'button' : 'span', date + (n < 3 ? '' : ' · 待补'));
      if (n < 3) { el.type = 'button'; el.addEventListener('click', () => openDay('day-' + (n+1))); }
      else el.dataset.dateKey = dateKey(date);
      list.append(el);
    });
    chapter.append(list); $('chapter-list').append(chapter);
  });
  dates.slice(3).forEach(d => {
    const option = make('option', d + ' · 待补充'); option.value = dateKey(d); $('import-day').append(option);
    const entryOption = make('option', d); entryOption.value = dateKey(d); $('entry-date').append(entryOption);
    const photoOption = make('option', d); photoOption.value = dateKey(d); $('photo-day').append(photoOption);
  });
  const select = $('route-select'), visual = $('route-visual'), note = $('route-note');
  const shared = new Map(), preview = new Map(), entries = new Map();
  let zoom=1, center=[410,115], drag=null;
  function applyView(){
    const svg=visual.querySelector('svg');if(!svg||$('map-zoom').hidden)return;
    visual.classList.toggle('map-pannable',zoom>1);
    const w=820/zoom,h=230/zoom;
    center[0]=Math.max(w/2,Math.min(820-w/2,center[0]));
    center[1]=Math.max(h/2,Math.min(230-h/2,center[1]));
    svg.setAttribute('viewBox',[center[0]-w/2,center[1]-h/2,w,h].join(' '));
  }
  document.querySelectorAll('[data-zoom]').forEach(b=>b.addEventListener('click',()=>{
    if(b.dataset.zoom==='reset'){zoom=1;center=[410,115];}
    else zoom=Math.max(1,Math.min(8,zoom*(b.dataset.zoom==='in'?1.5:1/1.5)));
    applyView();
  }));
  visual.addEventListener('pointerdown',e=>{
    if($('map-zoom').hidden||zoom===1)return;
    drag={x:e.clientX,y:e.clientY,center:[...center]};visual.setPointerCapture(e.pointerId);
  });
  visual.addEventListener('pointermove',e=>{
    if(!drag)return;
    const rect=visual.getBoundingClientRect(),scale=Math.max(820/rect.width,230/rect.height)/zoom;
    center=[drag.center[0]-(e.clientX-drag.x)*scale,drag.center[1]-(e.clientY-drag.y)*scale];applyView();
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>visual.addEventListener(type,()=>{drag=null;}));
  const schematic = {
    all:['Saint-Jean-Pied-de-Port','庇里牛斯山','Burguete','Pamplona','Puente la Reina','Estella','Santiago · 计划终点'],
    'day-1':['Saint-Jean-Pied-de-Port','庇里牛斯山','Roncesvalles','Burguete','Pamplona · 搭车'],
    'day-2':['Pamplona','Alto del Perdón','Puente la Reina'],
    'day-3':['Puente la Reina','Lorca','Estella']
  };
  const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  function drawScheme(key) {
    const names = schematic[key] || [];
    const vertical = matchMedia('(max-width:600px)').matches;
    const width = vertical ? 360 : 820, height = vertical ? Math.max(220,names.length*48+30) : 235;
    const points = names.map((_, i) => vertical ? [34, 28+i*48] : [42+i*(730/Math.max(1,names.length-1)), 108+Math.sin(i*1.8)*25]);
    let svg = '<svg viewBox="0 0 '+width+' '+height+'" role="group" aria-label="路线地点顺序示意">';
    for(let y=-20;y<height+35;y+=13){
      const pts=[];
      for(let x=0;x<=width+20;x+=12)pts.push(x+','+(y+Math.sin(x/78+y/65)*12+Math.sin(x/39+y/44)*5));
      svg+='<polyline class="contour" points="'+pts.join(' ')+'"/>';
    }
    const line = points.map(p=>p.join(',')).join(' ');
    svg += '<polyline class="route-line" points="'+line+'"/>';
    if (key === 'all' && points.length > 2) {
      const a=points[points.length-2], b=points[points.length-1];
      svg += '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="#eae0ca" stroke-width="6"/>';
      svg += '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="#744538" stroke-width="2" stroke-dasharray="5 5"/>';
    }
    names.forEach((name,i) => {
      const [x,y]=points[i];
      const linked = key === 'all' ? (['day-1','day-1','day-1','day-2','day-3','day-3',null][i]) : null;
      if (linked) svg += '<g role="button" tabindex="0" data-open-route="'+linked+'" aria-label="阅读 '+linked+'">';
      svg += '<circle class="route-dot" cx="'+x+'" cy="'+y+'" r="6"/>';
      const tx = vertical ? x+17 : x, ty = vertical ? y+5 : y+(i%2 ? 34 : -23);
      const anchor = vertical ? 'start' : i===0 ? 'start' : i===names.length-1 ? 'end' : 'middle';
      svg += '<text x="'+tx+'" y="'+ty+'" text-anchor="'+anchor+'" font-size="'+(vertical?14:13)+'">'+esc(name)+'</text>';
      if (linked) svg += '</g>';
    });
    visual.innerHTML = svg + '</svg>';
    note.textContent = key === 'all' ? '示意路线，仅表示地点顺序，非 GPS 轨迹。虚线通往计划终点，未记录的路段待补充。' : '示意路线，仅表示地点顺序，非 GPS 轨迹。';
  }
  function linesOf(geo) {
    if (!geo || geo.type !== 'FeatureCollection' || !Array.isArray(geo.features)) throw Error('需要 GeoJSON FeatureCollection');
    let count=0;
    const point=p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90&&++count<=50000;
    const lines=[];
    geo.features.forEach(f => {
      const g=f.geometry;
      if (g?.type==='Point' && point(g.coordinates)) lines.push([g.coordinates]);
      else if (g?.type==='LineString' && Array.isArray(g.coordinates) && g.coordinates.length>=2 && g.coordinates.every(point)) lines.push(g.coordinates);
      else if (g?.type==='MultiLineString' && Array.isArray(g.coordinates) && g.coordinates.every(l=>Array.isArray(l)&&l.length>=2&&l.every(point))) lines.push(...g.coordinates);
      else throw Error('仅支持有效的点和线轨迹');
    });
    if (!lines.length || geo.features.length>1000) throw Error('轨迹为空或数据过大');
    return lines;
  }
  function drawGeo(geo) {
    const lines=linesOf(geo), points=lines.flat();
    let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    points.forEach(([x,y])=>{minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);});
    const cos=Math.max(.1,Math.cos((minY+maxY)/2*Math.PI/180));
    const sx=(maxX-minX)*cos, sy=maxY-minY, scale=Math.min(740/(sx||.00001),190/(sy||.00001));
    const project=([x,y])=>[410+((x-(minX+maxX)/2)*cos)*scale,115-(y-(minY+maxY)/2)*scale];
    let svg='<svg viewBox="0 0 820 230" role="img" aria-label="导入的地理轨迹">';
    for(let x=30;x<820;x+=40) svg+='<path class="map-grid" d="M'+x+' 0 V230"/>';
    for(let y=20;y<230;y+=35) svg+='<path class="map-grid" d="M0 '+y+' H820"/>';
    lines.forEach(l=>{const p=l.map(project); svg+=p.length===1?'<circle class="route-dot" cx="'+p[0][0]+'" cy="'+p[0][1]+'" r="5"/>':'<polyline class="route-line" points="'+p.map(v=>v.join(',')).join(' ')+'"/>';});
    visual.innerHTML=svg+'</svg>';
    note.textContent='导入的地理坐标轨迹 · 经纬度投影示意，无底图。请核对轨迹来源与日期。';
  }
  function renderRoute() {
    const key=select.value, geo=preview.get(key)||shared.get(key);
    zoom=1;center=[410,115];$('map-zoom').hidden=!geo;visual.classList.remove('map-pannable');
    if (geo) drawGeo(geo); else drawScheme(key);
    $('route-open').hidden = !/^day-[123]$/.test(key) && !entries.has(key);
    $('route-export').disabled = !preview.size && !shared.size;
  }
  function ensureOption(key) {
    if (![...select.options].some(o=>o.value===key)) { const o=make('option',dayLabels[key]||key); o.value=key; select.append(o); }
  }
  async function loadRoutes() {
    try {
      const r=await fetch(api+'routes'); if(!r.ok) throw Error();
      (await r.json()).forEach(row=>{ try {linesOf(row.geojson);shared.set(row.day,row.geojson);ensureOption(row.day);} catch {} });
      renderRoute();
    } catch { renderRoute(); }
  }
  select.addEventListener('change',renderRoute);
  visual.addEventListener('click',e=>{const el=e.target.closest('[data-open-route]');if(el)openDay(el.dataset.openRoute);});
  visual.addEventListener('keydown',e=>{const el=e.target.closest('[data-open-route]');if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openDay(el.dataset.openRoute);}});
  document.querySelectorAll('[data-route-day]').forEach(b=>b.addEventListener('click',()=>{select.value=b.dataset.routeDay;renderRoute();}));
  $('route-open').addEventListener('click',()=>entries.has(select.value)?showEntry(select.value):openDay(select.value));
  function gpxToGeo(text) {
    const doc=new DOMParser().parseFromString(text,'application/xml');
    if(doc.querySelector('parsererror')||doc.documentElement.localName!=='gpx') throw Error('GPX 格式错误');
    const tags=(el,t)=>[...el.getElementsByTagNameNS('*',t)];
    const features=[];
    const coords=els=>els.map(e=>[Number(e.getAttribute('lon')),Number(e.getAttribute('lat'))]);
    [...tags(doc,'trkseg'),...tags(doc,'rte')].forEach(seg=>{
      const pts=coords(tags(seg,seg.localName==='trkseg'?'trkpt':'rtept'));
      if(pts.length>=2) features.push({type:'Feature',properties:{},geometry:{type:'LineString',coordinates:pts}});
    });
    tags(doc,'wpt').forEach(w=>features.push({type:'Feature',properties:{},geometry:{type:'Point',coordinates:coords([w])[0]}}));
    return {type:'FeatureCollection',features};
  }
  $('route-file').addEventListener('change',async e=>{
    const file=e.target.files[0]; if(!file)return;
    try {
      if(file.size>2*1024*1024)throw Error('轨迹文件须小于 2MB');
      const text=await file.text(); let geo=/\.gpx$/i.test(file.name)?gpxToGeo(text):JSON.parse(text);
      if(geo.type==='Feature')geo={type:'FeatureCollection',features:[geo]};
      linesOf(geo);
      const key=$('import-day').value; preview.set(key,geo);ensureOption(key);select.value=key;
      $('route-save').disabled=false; $('route-status').textContent='轨迹已在本页预览。输入管理员令牌后可共享保存。';renderRoute();
    }catch(error){$('route-status').textContent=error.message||'导入失败';}
  });
  async function request(path,method='GET',body,token) {
    if (location.protocol === 'file:') throw Error('请通过本地服务地址打开网站，或双击启动网站.cmd。');

    const headers={}; if(body!==undefined)headers['Content-Type']='application/json';
    if(token)headers.Authorization='Bearer '+token;
    let response;
    try { response=await fetch(api+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)}); }
    catch { throw Error('无法连接网站服务。请双击启动网站.cmd 后重试，已填写的内容会保留。'); }
    const raw=await response.text();
    let data;
    try { data=raw ? JSON.parse(raw) : null; } catch {}
    if (!data || typeof data !== 'object') {
      throw Error('网站留言接口暂时不可用，请稍后重试。已填写的内容会保留。');
    }
    if(!response.ok)throw Error(data.error||'请求失败，请稍后重试');
    return data;
  }
  $('route-save').addEventListener('click',async()=>{
    const key=select.value, geo=preview.get(key);
    if(!geo)return $('route-status').textContent='请先导入并选择要保存的轨迹。';
    try {await request('routes','POST',{day:key,geojson:geo},$('route-token').value);shared.set(key,geo);preview.delete(key);$('route-status').textContent='已保存至共享服务。';$('route-token').value='';$('route-save').disabled=!preview.size;}
    catch(error){$('route-status').textContent=error.message;}
  });
  function download(name,value) {
    const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));
    const a=make('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  $('route-export').addEventListener('click',()=>{
    const geo=preview.get(select.value)||shared.get(select.value);
    if(geo)download(select.value+'.geojson',geo);else $('route-status').textContent='当前选择的是示意路线，没有可导出的 GPS 数据。';
  });
  loadRoutes();
  matchMedia('(max-width:600px)').addEventListener('change',renderRoute);
  async function renderWishes() {
    const list=$('wish-list');
    try {
      const rows=await request('messages'); list.replaceChildren();
      if(!rows.length){list.append(make('p','来信还在路上。写下第一张明信片，陪他走一段。'));return;}
      rows.forEach(row=>{
        const card=make('article',undefined,'wish-card'), head=make('header');
        head.append(make('strong',row.name+(row.featured?' · 精选':'')));
        const time=make('time',new Date(row.created).toLocaleString('zh-CN'));time.dateTime=row.created;head.append(time);
        card.append(head,make('small',row.topic),make('p',row.text));
        if(row.media_type){const img=make('img');img.src=api+'media/'+encodeURIComponent(row.id);img.alt='朋友附上的祝福图片';img.loading='lazy';card.append(img);}
        const like=make('button',(row.liked?'已点赞':'点赞')+' · '+row.likes);like.type='button';like.setAttribute('aria-pressed',String(!!row.liked));
        like.addEventListener('click',async()=>{like.disabled=true;try{const result=await request('like/'+row.id,'POST',{});like.textContent=(result.liked?'已点赞':'点赞')+' · '+result.likes;like.setAttribute('aria-pressed',String(result.liked));}catch(error){$('wish-status').textContent=error.message;}finally{like.disabled=false;}});
        card.append(like);
        if($('admin-token').value){
          const feature=make('button',row.featured?'取消精选':'设为精选');feature.type='button';
          feature.addEventListener('click',async()=>{try{await request('admin/message','POST',{id:row.id,action:'feature',featured:!row.featured},$('admin-token').value);await renderWishes();}catch(error){$('admin-status').textContent=error.message;}});
          card.append(feature);
        }
        list.append(card);
      });
    }catch{list.replaceChildren(make('p','共享服务暂时不可用，请通过本地 Node 服务访问或稍后重试。'));}
  }
  function imagePayload(file) {
    return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve({type:file.type,base64:String(reader.result).split(',')[1]});reader.onerror=reject;reader.readAsDataURL(file);});
  }
  $('wish-form').addEventListener('submit',async e=>{
    e.preventDefault();const form=e.currentTarget, fields=new FormData(form), button=form.querySelector('button[type=submit]'), file=fields.get('image');
    button.disabled=true;$('wish-status').textContent='正在寄出…';
    try{
      if(file?.size>2*1024*1024)throw Error('图片须小于 2MB');
      const body={name:fields.get('name'),text:fields.get('text'),topic:fields.get('topic'),website:fields.get('website')};
      if(file?.size)body.image=await imagePayload(file);
      await request('messages','POST',body);form.reset();$('wish-status').textContent='祝福已保存到共享服务。';await renderWishes();
    }catch(error){$('wish-status').textContent=error.message||'寄出失败';}finally{button.disabled=false;}
  });
  $('admin-token').addEventListener('change',renderWishes);
  $('admin-export').addEventListener('click',async()=>{try{const data=await request('admin/export','GET',undefined,$('admin-token').value);download('winter-camino-backup.json',data);$('admin-status').textContent='备份已导出，请妥善保管其中的留言与图片。';}catch(error){$('admin-status').textContent=error.message;}});
  $('admin-backup').addEventListener('click',async()=>{try{const result=await request('admin/backup','POST',{},$('admin-token').value);if(result.version===1)download('winter-camino-backup.json',result);$('admin-status').textContent=result.version===1?'备份已下载。':'服务器备份已创建。';}catch(error){$('admin-status').textContent=error.message;}});
  $('admin-import').addEventListener('click',async()=>{
    try{const file=$('admin-file').files[0];if(!file||file.size>20*1024*1024)throw Error('请选择 20MB 以内的备份 JSON');
      await request('admin/import','POST',JSON.parse(await file.text()),$('admin-token').value);
      $('admin-status').textContent='已合并备份，已有记录保持不变。';await loadRoutes();await renderWishes();await loadPhotos();
    }catch(error){$('admin-status').textContent=error.message;}
  });
  let photoFiles=[], photoLinks=[];
  const photoSrc = file => 'photo/' + encodeURIComponent(file);
  function renderPhotoChoices() {
    const box=$('photo-choices'), day=$('photo-day').value;
    box.replaceChildren();
    photoFiles.forEach((file,i)=>{
      const label=make('label'), check=make('input');check.type='checkbox';check.value=file;
      check.checked=photoLinks.some(l=>l.day===day&&l.file===file);
      const img=make('img');img.src=photoSrc(file);img.alt='';img.loading='lazy';
      label.append(check,img,make('span','照片 '+String(i+1).padStart(2,'0')));box.append(label);
    });
  }
  function renderDayPhotos() {
    document.querySelectorAll('.day-photo-gallery').forEach(el=>el.remove());
    ['day-1','day-2','day-3'].forEach(day=>{
      const files=photoLinks.filter(l=>l.day===day).map(l=>l.file);
      const section=$(day), figure=section.querySelector('figure');
      const gallery=make('div',undefined,'day-photo-gallery');
      gallery.append(make('h3','当天照片'));
      if(!files.length) gallery.append(make('p','原始照片尚未关联到这一天，可在纪念册管理中核对并添加。'));
      else {
        const items=files.map((file,i)=>({src:photoSrc(file),title:day.replace('-',' ')+' · 照片 '+(i+1),caption:'原始旅途照片'}));
        const grid=make('div',undefined,'photo-grid');
        items.forEach((item,i)=>{
          const b=make('button');b.type='button';const img=make('img');img.src=item.src;img.alt=item.title;img.loading='lazy';b.append(img);
          b.addEventListener('click',()=>window.openPhotoGallery(items,i));grid.append(b);
        });
        gallery.append(grid);
        const card=document.querySelector('.journey-card[data-day="'+day.replace('-','')+'"] img');
        if(card){card.src=items[0].src;card.alt=items[0].title;}
      }
      figure.parentElement.after(gallery);
    });
  }
  async function loadPhotos() {
    try{const data=await request('photo-links');photoFiles=data.files;photoLinks=data.links;renderPhotoChoices();renderDayPhotos();renderEntries();}
    catch{ /* The original illustrations remain available without the service. */ }
  }
  $('photo-day').addEventListener('change',renderPhotoChoices);
  $('photo-save').addEventListener('click',async()=>{
    const files=[...$('photo-choices').querySelectorAll('input:checked')].map(i=>i.value);
    try{await request('photo-links','POST',{day:$('photo-day').value,files},$('admin-token').value);
      $('admin-status').textContent='每日照片关联已保存。';await loadPhotos();}
    catch(error){$('admin-status').textContent=error.message;}
  });
  function renderEntries() {
    document.querySelectorAll('.dynamic-entry,.dynamic-card').forEach(el=>el.remove());
    const grid=document.querySelector('.journey-grid');
    dates.slice(3).forEach(date=>{
      const key=dateKey(date), entry=entries.get(key);
      let marker=document.querySelector('[data-date-key="'+key+'"]');
      if(marker){
        const replacement=make(entry?'button':'span',date+(entry?'':' · 待补'));
        replacement.dataset.dateKey=key;
        if(entry){replacement.type='button';replacement.addEventListener('click',()=>showEntry(key));}
        marker.replaceWith(replacement);
      }
      if(!entry)return;
      const files=photoLinks.filter(l=>l.day===key).map(l=>l.file);
      const card=make('a',undefined,'journey-card dynamic-card');card.href='#entry-'+key;
      const frame=make('span',undefined,'journey-image');
      if(files.length){const img=make('img');img.src=photoSrc(files[0]);img.alt=entry.title;img.loading='lazy';frame.append(img);}
      else frame.append(make('span','照片待关联','image-placeholder'));
      const body=make('span',undefined,'journey-card-body');
      body.append(make('span',date+' · '+entry.kind,'journey-date'),make('span',entry.title,'journey-route'));
      if(entry.distance!==null)body.append(make('span',entry.distance+' km','journey-distance'));
      body.append(make('span',[entry.start,entry.end].filter(Boolean).join(' → '),'journey-summary'),make('span','阅读当天旅记 →','journey-action'));
      card.append(frame,body);
      card.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();showEntry(key);});
      grid.append(card);
      const section=make('section',undefined,'day-section dynamic-entry film-section');section.id='entry-'+key;section.hidden=true;
      const back=make('button','← 返回每日旅程','journey-back');back.type='button';back.addEventListener('click',()=>window.navigateJournalDay(null));
      const heading=make('h2',entry.title,'film-title');heading.tabIndex=-1;
      section.append(back,make('div',date+' · '+entry.kind,'film-eyebrow'),heading);
      section.append(make('p',[entry.start,entry.end].filter(Boolean).join(' → '),'film-lead'));
      const metrics=[];
      if(entry.distance!==null)metrics.push(entry.distance+' km');
      if(entry.climb!==null)metrics.push('爬升 '+entry.climb+' m');
      if(entry.minutes!==null)metrics.push('行走 '+entry.minutes+' 分钟');
      if(metrics.length)section.append(make('p',metrics.join(' · '),'record-stats'));
      const mapButton=make('button','查看当天路线 →','journey-back');mapButton.type='button';
      mapButton.addEventListener('click',()=>{ensureOption(key);select.value=key;schematic[key]=[entry.start,entry.end].filter(Boolean);renderRoute();location.hash='route';});
      section.append(mapButton);
      if(files.length){
        const items=files.map((file,i)=>({src:photoSrc(file),title:date+' · 照片 '+(i+1),caption:'原始旅途照片'}));
        const gallery=make('div',undefined,'photo-grid');
        items.forEach((item,i)=>{const b=make('button');b.type='button';const img=make('img');img.src=item.src;img.alt=item.title;img.loading='lazy';b.append(img);b.addEventListener('click',()=>window.openPhotoGallery(items,i));gallery.append(b);});
        section.append(make('h3','当天照片'),gallery);
      }else section.append(make('p','当天照片待关联。','film-lead'));
      section.append(make('h3','当天旅记'),make('p',entry.story,'entry-story'));
      if(entry.reflection)section.append(make('h3','当天感悟'),make('p',entry.reflection,'entry-story'));
      document.getElementById('day-1').before(section);
    });
    syncEntryHash(false);
  }
  function showEntry(key, update=true, scroll=true) {
    const section=$('entry-'+key);if(!section)return;
    window.showJournalIndex();
    document.querySelectorAll('.dynamic-entry').forEach(el=>{el.hidden=el!==section;});
    if(update&&location.hash!=='#entry-'+key)history.pushState(null,'','#entry-'+key);
    if(scroll){section.scrollIntoView({behavior:'instant',block:'start'});section.querySelector('h2').focus({preventScroll:true});}
  }
  function syncEntryHash(scroll=true) {
    const hash=location.hash.slice(1);
    if(hash.startsWith('entry-'))showEntry(hash.slice(6),false,scroll);
    else document.querySelectorAll('.dynamic-entry').forEach(el=>{el.hidden=true;});
  }
  window.addEventListener('journey:change',()=>document.querySelectorAll('.dynamic-entry').forEach(el=>{el.hidden=true;}));
  window.addEventListener('hashchange',()=>syncEntryHash());
  function fillEntry() {
    const entry=entries.get($('entry-date').value);
    ['kind','title','start','end','distance','climb','minutes','story','reflection'].forEach(key=>{
      $('entry-'+key).value=entry?.[key] ?? (key==='kind'?'徒步':'');
    });
  }
  async function loadEntries() {
    try{
      const rows=await request('entries');entries.clear();
      rows.forEach(e=>{entries.set(e.day,e);schematic[e.day]=[e.start,e.end].filter(Boolean);
        dayLabels[e.day]=e.day.slice(5).replace('-', '/')+' · '+e.kind;ensureOption(e.day);
        [...select.options].filter(o=>o.value===e.day).forEach(o=>{o.textContent=dayLabels[e.day];});
      });
      renderEntries();fillEntry();
    }catch{/* Existing entries remain available in the original HTML. */}
  }
  $('entry-date').addEventListener('change',fillEntry);
  $('entry-form').addEventListener('submit',async e=>{
    e.preventDefault();
    const entry={day:$('entry-date').value};
    ['kind','title','start','end','story','reflection'].forEach(key=>{entry[key]=$('entry-'+key).value.trim();});
    ['distance','climb','minutes'].forEach(key=>{const value=$('entry-'+key).value;entry[key]=value===''?null:Number(value);});
    try{await request('admin/entry','POST',entry,$('admin-token').value);$('admin-status').textContent='旅记已保存，原记录已备份。';await loadEntries();}
    catch(error){$('admin-status').textContent=error.message;}
  });
  loadEntries();
  loadPhotos();
  renderWishes();
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  document.querySelectorAll('.film-nav a,.hero-link').forEach(link=>link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const target=document.getElementById(link.hash.slice(1));if(!target)return;
    event.preventDefault();
    if(location.hash!==link.hash){
      const oldURL=location.href;history.pushState(null,'',link.hash);
      window.dispatchEvent(new HashChangeEvent('hashchange',{oldURL,newURL:location.href}));
    }
    target.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
  }));
  if('IntersectionObserver' in window&&!reduced.matches){
    const observer=new IntersectionObserver(items=>items.forEach(item=>{
      if(item.isIntersecting){item.target.classList.add('film-enter');observer.unobserve(item.target);}
    }),{threshold:.06});
    document.querySelectorAll('.film-section').forEach(el=>observer.observe(el));
  }
})();
