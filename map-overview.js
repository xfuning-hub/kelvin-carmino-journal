(() => {
  const locations={
    sjp:[-1.236,43.163],pyrenees:[-1.30,43.02],ronces:[-1.322,43.009],
    burguete:[-1.315,42.998],pamplona:[-1.6458,42.8185],perdon:[-1.706,42.747],
    puente:[-1.816,42.671],lorca:[-1.99,42.64],estella:[-2.031,42.671],
    losarcos:[-2.191,42.568],logrono:[-2.445,42.466],najera:[-2.735,42.417],
    santodomingo:[-2.954,42.441],granon:[-3.046,42.44],villafranca:[-3.366,42.376],
    burgos:[-3.704,42.344],castrojeriz:[-4.135,42.289],fromista:[-4.406,42.267],carrion:[-4.6039,42.3386],ledigos:[-4.864722,42.354722],sahagun:[-5.0272,42.3717],burgo:[-5.2213889,42.4227778],
    leon:[-5.567,42.598],mansilla:[-5.41738,42.49886],astorga:[-6.055,42.456],cruz:[-6.328,42.481],
    cebreiro:[-7.043,42.706],sarria:[-7.414,42.781],santiago:[-8.5445,42.8811]
  };
  const future={
    mansilla:{name:"Mansilla de las Mulas",landmark:"午餐停留",english:"Lunch stop",day:"date-1-1"},
    sahagun:{name:"Sahagún",landmark:"朝圣途中的城镇",english:"Pilgrimage town",day:"date-12-31"},
    burgo:{name:"El Burgo Ranero",landmark:"Day 11 · 庇护所",english:"Day 11 · Albergue",day:"date-12-31"},
    carrion:{name:"Carrión de los Condes",landmark:"San Zoilo 修道院",english:"San Zoilo monastery",day:"date-12-30"},
    ledigos:{name:"Ledigos",landmark:"Day 10 · 庇护所",english:"Day 10 · Albergue",day:"date-12-30"},
    leon:{name:'León',landmark:'哥特式主教座堂',english:'Gothic cathedral',day:'date-1-1'},
    astorga:{name:'Astorga',landmark:'高迪主教宫',english:'Gaudí’s Episcopal Palace'},
    cruz:{name:'Cruz de Ferro',landmark:'铁十字',english:'Iron Cross'},
    cebreiro:{name:'O Cebreiro',landmark:'加利西亚山村',english:'Galician mountain village'},
    sarria:{name:'Sarria',landmark:'最后一百公里附近的城镇',english:'Town near the final 100 km'}
  };
  let dataPromise, active;
  const load=()=>dataPromise ||= fetch('camino-frances-data.json').then(r=>{
    if(!r.ok)throw Error('Route data unavailable');return r.json();
  }).catch(e=>{dataPromise=null;throw e;});
  const en=()=>document.documentElement.lang==='en';
  const words={
    title:['全程地理路线','Full geographic route'],
    note:['绿色线为公开的法国之路参考路线，包含尚未记录的路段。日记中的搭车安排见每日旅记。','The green line is the public Camino Francés reference route, including sections not yet journalled. See daily entries for transfers.'],
    profile:['海拔剖面','Elevation profile'],
    hint:['滑动或使用方向键查看沿途海拔','Move across the chart or use arrow keys to explore elevations'],
    landmarks:['沿途地标','Landmarks'],
    loading:['正在加载全程路线…','Loading the full route…'],
    error:['路线数据加载失败，请刷新后重试。','Route data could not be loaded. Please refresh to retry.'],
    source:['路线：© OpenStreetMap 贡献者，ODbL；海拔：Copernicus EU-DEM，经 Open Topo Data。地标位置为近似值。','Route: © OpenStreetMap contributors, ODbL. Elevation: Copernicus EU-DEM via Open Topo Data. Landmark positions are approximate.'],
    reset:['查看全程','Show full route'],
    read:['阅读当日旅记 →','Read the journal →'],
    planned:['计划终点','Planned destination'],
    future:['参考路段地标','Reference-route landmark'],
    tiles:['底图暂时无法加载，路线和海拔仍可查看。','Map tiles are unavailable; the route and elevation remain available.']
  };
  const t=k=>words[k][en()?1:0];
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function distance(a,b){
    const r=Math.PI/180,dy=(a[1]-b[1])*r,dx=(a[0]-b[0])*r;
    return Math.sin(dy/2)**2+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin(dx/2)**2;
  }
  window.disposeCaminoOverview=()=>{
    if(active){active.map?.remove();active.observer?.disconnect();active=null;}
  };
  window.renderCaminoOverview=(visual,note,places)=>{
    if(visual.querySelector('.real-overview') && active)return;
    window.disposeCaminoOverview();
    visual.innerHTML='<div class="real-overview"><p class="overview-loading" role="status">'+t('loading')+'</p></div>';
    const root=visual.firstElementChild;
    note.textContent=t('note');
    const state={root,map:null,observer:null};active=state;
    load().then(data=>{
      if(active!==state||!root.isConnected)return;
      root.innerHTML='<div class="overview-map" aria-label="'+t('title')+'"></div>'+
        '<div class="overview-profile"><div class="profile-heading"><h3 data-word="profile">'+t('profile')+'</h3><span class="profile-value" aria-live="off"></span></div><p data-word="hint">'+t('hint')+'</p>'+
        '<svg class="profile-chart" viewBox="0 0 800 180" role="img" aria-label="'+t('profile')+'"></svg>'+
        '<div class="profile-axis"><label class="profile-control">'+
        '<input type="range" min="0" max="'+data.profile[data.profile.length-1][0]+'" step="0.1" value="0" aria-label="'+t('profile')+'"></label>'+
        '<div class="profile-endpoints"><span>Saint-Jean-Pied-de-Port</span><strong class="profile-km"></strong><span>Santiago de Compostela</span></div></div></div>'+
        '<div class="overview-landmarks"><h3 data-word="landmarks">'+t('landmarks')+'</h3><div class="overview-place-grid"></div></div>'+
        '<p class="overview-source"><span data-word="source">'+t('source')+'</span> '+
        '<a href="https://github.com/walktalkmeditate/open-pilgrimages/tree/v1.13.0/routes/camino-frances" target="_blank" rel="noopener">Open-pilgrimages</a> · '+
        '<a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL 1.0</a> · '+
        '<a href="https://www.opentopodata.org/datasets/eudem/" target="_blank" rel="noopener">EU-DEM</a></p>';
      const map=L.map(root.querySelector('.overview-map'),{scrollWheelZoom:false,attributionControl:true});
      state.map=map;
      const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
        maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);
      let tileWarn=false;
      tiles.on('tileerror',()=>{
        if(tileWarn)return;tileWarn=true;
        const p=document.createElement('p');p.className='overview-tile-warning';p.textContent=t('tiles');root.querySelector('.overview-map').after(p);
      });
      const line=L.polyline(data.segments.map(s=>s.map(([x,y])=>[y,x])),{color:'#486347',weight:3,opacity:.95}).addTo(map);
      const bounds=line.getBounds();map.fitBounds(bounds,{padding:[22,22]});
      L.control.scale({imperial:false}).addTo(map);
      const reset=L.control({position:'topright'});
      reset.onAdd=()=>{
        const b=L.DomUtil.create('button','overview-reset');b.type='button';b.textContent=t('reset');
        L.DomEvent.disableClickPropagation(b);L.DomEvent.on(b,'click',()=>map.fitBounds(bounds,{padding:[22,22]}));return b;
      };reset.addTo(map);
      const cursor=L.circleMarker([data.profile[0][2],data.profile[0][1]],{radius:6,color:'#fff6df',weight:2,fillColor:'#b47722',fillOpacity:1}).addTo(map);
      const grid=root.querySelector('.overview-place-grid');
      const markers=[];
      Object.entries(locations).forEach(([id,[lon,lat]])=>{
        const p=places[id]||future[id];if(!p)return;
        const artwork=future[id]?'':('<img src="assets/landmark-'+id+'.svg" alt="">');
        const small=L.divIcon({className:'overview-dot',html:'',iconSize:[10,10],iconAnchor:[5,5]});
        const large=L.divIcon({className:'overview-pin',html:artwork||'<span class="future-pin">●</span>',iconSize:[30,23],iconAnchor:[15,12]});
        const icon=map.getZoom()>=10?large:small;
        const marker=L.marker([lat,lon],{icon,title:p.name}).addTo(map);
        markers.push({marker,small,large});
        const popup=document.createElement('div');
        const title=document.createElement('strong');title.textContent=p.name;popup.append(title);
        const desc=document.createElement('p');desc.textContent=p.english&&en()?p.english:p.landmark;
        if(p.english)desc.dataset.future=id;
        popup.append(desc);
        if(p.day){
          const a=document.createElement('a');a.href=p.day.startsWith('date-')?'#entry-'+p.day:'#'+p.day;a.textContent=t('read');popup.append(a);
        }else{const span=document.createElement('span');span.textContent=t('planned');popup.append(span);}
        marker.bindPopup(popup);
        const b=document.createElement('button');b.type='button';b.className='overview-place';
        b.innerHTML=(artwork||'<span class="future-pin">●</span>')+'<span><strong>'+escape(p.name)+'</strong><small'+(p.english?' data-future="'+id+'"':'')+'>'+escape(p.english&&en()?p.english:p.landmark)+'</small></span>';
        b.addEventListener('click',()=>{map.setView([lat,lon],Math.max(map.getZoom(),10));marker.openPopup();root.querySelector('.overview-map').scrollIntoView({block:'center',behavior:'smooth'});});
        grid.append(b);
      });
      map.on('zoomend',()=>markers.forEach(({marker,small,large})=>marker.setIcon(map.getZoom()>=10?large:small)));
      const chart=root.querySelector('.profile-chart'),range=root.querySelector('input[type=range]'),value=root.querySelector('.profile-value');
      const prof=data.profile,maxKm=prof[prof.length-1][0],maxH=Math.ceil(Math.max(...prof.map(p=>p[3]))/500)*500;
      const x=km=>46+km/maxKm*738,y=h=>145-h/maxH*126;
      const path=prof.map((p,i)=>(i?'L':'M')+x(p[0]).toFixed(1)+' '+y(p[3]).toFixed(1)).join(' ');
      let gridLines='';
      for(let h=0;h<=maxH;h+=500)gridLines+='<path d="M46 '+y(h)+' H784" class="profile-grid"/><text x="39" y="'+(y(h)+4)+'" text-anchor="end">'+h+'</text>';
      for(let k=100;k<maxKm-40;k+=100)gridLines+='<text x="'+x(k)+'" y="166" text-anchor="middle">'+k+'</text>';
      chart.innerHTML=gridLines+'<text x="8" y="12">m</text><text x="790" y="166" text-anchor="end">km</text>'+
        '<path d="'+path+' L784 145 L46 145 Z" class="profile-fill"/><path d="'+path+'" class="profile-line"/>'+
        '<g class="profile-cursor"><path/><circle r="4"/></g>';
      const cursorEl=chart.querySelector('.profile-cursor');
      function show(km){
        km=Math.max(0,Math.min(maxKm,km));range.value=km;
        range.style.setProperty('--progress',(km/maxKm*100)+'%');
        let i=1;while(i<prof.length-1&&prof[i][0]<km)i++;
        const a=prof[i-1],b=prof[i],f=(km-a[0])/(b[0]-a[0]||1);
        const lon=a[1]+(b[1]-a[1])*f,lat=a[2]+(b[2]-a[2])*f,h=a[3]+(b[3]-a[3])*f;
        const cx=x(km),cy=y(h);
        cursorEl.querySelector('path').setAttribute('d','M'+cx+' 19 V145');
        cursorEl.querySelector('circle').setAttribute('cx',cx);cursorEl.querySelector('circle').setAttribute('cy',cy);
        cursor.setLatLng([lat,lon]);value.textContent=Math.round(h)+' m';
        root.querySelector('.profile-km').textContent=km.toFixed(1)+' km';
        range.setAttribute('aria-valuetext',km.toFixed(1)+' km · '+Math.round(h)+' m');
      }
      range.addEventListener('input',()=>{show(+range.value);map.panTo(cursor.getLatLng(),{animate:false});});
      chart.addEventListener('pointermove',e=>{
        if(e.pointerType==='touch')return;
        const rect=chart.getBoundingClientRect(),px=(e.clientX-rect.left)/rect.width*800;
        const km=Math.max(0,Math.min(maxKm,(px-46)/738*maxKm));
        show(km);
      });
      chart.addEventListener('click',()=>map.panTo(cursor.getLatLng(),{animate:false}));
      show(0);
      state.observer=new MutationObserver(()=>{
        if(!root.isConnected)return;
        root.querySelectorAll('[data-word]').forEach(el=>{el.textContent=t(el.dataset.word);});
        root.querySelectorAll('[data-future]').forEach(el=>{
          const p=future[el.dataset.future];if(p)el.textContent=en()?p.english:p.landmark;
        });
        note.textContent=t('note');
      });
      state.observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
      requestAnimationFrame(()=>map.invalidateSize());
    }).catch(()=>{
      if(active===state&&root.isConnected)root.innerHTML='<p role="status">'+t('error')+'</p>';
    });
  };
})();
