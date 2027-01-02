(() => {
  const points={
    sjp:['Saint-Jean-Pied-de-Port',-1.236,43.163],pyrenees:['庇里牛斯山',-1.30,43.02],
    ronces:['Roncesvalles',-1.322,43.009],burguete:['Burguete',-1.315,42.998],
    pamplona:['Pamplona',-1.6458,42.8185],perdon:['Alto del Perdón',-1.706,42.747],
    puente:['Puente la Reina',-1.816,42.671],lorca:['Lorca',-1.99,42.64],
    estella:['Estella',-2.031,42.671],losarcos:['Los Arcos',-2.191,42.568],
    logrono:['Logroño',-2.445,42.466],navarrete:['Navarrete',-2.514,42.43],
    najera:['Nájera',-2.735,42.417],santo:['Santo Domingo de la Calzada',-2.954,42.441],
    granon:['Grañón',-3.046,42.44],villafranca:['Villafranca Montes de Oca',-3.366,42.376],
    burgos:['Burgos',-3.704,42.344],castro:['Castrojeriz',-4.135,42.289],fromista:['Frómista',-4.406,42.267],carrion:['Carrión de los Condes',-4.6039,42.3386],ledigos:['Ledigos',-4.864722,42.354722],sahagun:['Sahagún',-5.0272,42.3717],burgo:['El Burgo Ranero',-5.2213889,42.4227778],mansilla:['Mansilla de las Mulas',-5.41738,42.49886],leon:['León',-5.567,42.598]
  };
  const days={
    'day-1':{walk:['sjp','pyrenees','ronces','burguete'],ride:['burguete','pamplona']},
    'day-2':{walk:['pamplona','perdon','puente']},
    'day-3':{walk:['puente','lorca','estella']},
    'date-12-24':{walk:['estella','losarcos'],ride:['losarcos','logrono']},
    'date-12-25':{walk:['logrono','navarrete','najera']},
    'date-12-26':{walk:['najera','santo','granon']},
    'date-12-27':{walk:['granon','villafranca'],ride:['villafranca','burgos']},
    'date-12-28':{walk:['burgos','castro']},
    'date-1-1':{walk:['burgo','mansilla','leon']},
    'date-12-31':{walk:['ledigos','sahagun','burgo']},
    'date-12-30':{walk:['fromista','carrion','ledigos']},
    'date-12-29':{walk:['castro','fromista']}
  };
  let dataPromise,viewer;
  const maps=new Set();
  const en=()=>document.documentElement.lang==='en';
  const label=(zh,eng)=>en()?eng:zh;
  function bilingual(el,zh,eng){
    el.dataset.zh=zh;el.dataset.en=eng;el.textContent=label(zh,eng);
  }
  new MutationObserver(()=>{
    document.querySelectorAll('[data-zh][data-en]').forEach(el=>{el.textContent=label(el.dataset.zh,el.dataset.en);});
  }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  const load=()=>dataPromise ||= fetch('camino-frances-data.json').then(r=>{
    if(!r.ok)throw Error('Route data unavailable');return r.json();
  }).catch(e=>{dataPromise=null;throw e;});
  function nearest(line,p){
    let best=0,score=Infinity;
    for(let i=0;i<line.length;i++){
      const d=((line[i][0]-p[1])*Math.cos(p[2]*Math.PI/180))**2+(line[i][1]-p[2])**2;
      if(d<score){score=d;best=i;}
    }
    return best;
  }
  const latlng=id=>[points[id][2],points[id][1]];
  function segment(line,a,b){
    const i=nearest(line,points[a]),j=nearest(line,points[b]);
    return line.slice(Math.min(i,j),Math.max(i,j)+1).map(([x,y])=>[y,x]);
  }
  function remove(state){
    if(!state)return;
    state.dead=true;state.map?.remove();maps.delete(state);
  }
  window.disposeCaminoDayViewer=()=>{remove(viewer);viewer=null;};
  function mount(host,key,imported){
    const config=days[key];if(!config||!host)return null;
    const root=document.createElement('div');root.className='daily-map-view';
    const surface=document.createElement('div');surface.className='daily-map-surface';
    surface.setAttribute('aria-label',label('每日地理地图','Daily geographic map'));
    const status=document.createElement('p');status.className='daily-map-caption';
    status.textContent=label('正在加载地图…','Loading map…');
    const source=document.createElement('a');source.className='daily-map-source';
    source.href='https://github.com/walktalkmeditate/open-pilgrimages/tree/v1.13.0/routes/camino-frances';
    source.target='_blank';source.rel='noopener';
    bilingual(source,'路线数据 · ODbL','Route data · ODbL');
    root.append(surface,status,source);host.append(root);
    const state={root,map:null,dead:false};maps.add(state);
    load().then(data=>{
      if(state.dead||!root.isConnected)return;
      const map=L.map(surface,{scrollWheelZoom:false,attributionControl:true});state.map=map;
      const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
        maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);
      let warned=false;
      tiles.on('tileerror',()=>{
        if(warned)return;warned=true;
        status.append(' '+label('底图加载受限，路线仍可查看。','Map tiles unavailable; the route remains visible.'));
      });
      const bounds=L.latLngBounds([]);
      const addLine=(coords,style)=>{
        if(coords.length<2)return;
        const line=L.polyline(coords,style).addTo(map);bounds.extend(line.getBounds());
      };
      if(imported?.length){
        imported.forEach(line=>addLine(line.map(([x,y])=>[y,x]),{color:'#486347',weight:4}));
      }else{
        for(const line of data.segments){
          const coords=segment(line,config.walk[0],config.walk[config.walk.length-1]);
          addLine(coords,{color:'#486347',weight:4,opacity:.95});
        }
        if(config.ride)addLine(config.ride.map(latlng),{color:'#a5653f',weight:3,dashArray:'6 7'});
      }
      const ids=[...config.walk,...(config.ride?[config.ride[1]]:[])];
      for(const id of ids){
        const p=points[id],pos=latlng(id);bounds.extend(pos);
        const dot=L.circleMarker(pos,{radius:6,color:'#fff5df',weight:2,fillColor:'#486347',fillOpacity:1}).addTo(map);
        const title=document.createElement('span');title.textContent=p[0];
        dot.bindTooltip(title,{direction:'top',offset:[0,-6],permanent:!['pyrenees','ronces'].includes(id),className:'daily-map-label'});
        const popup=document.createElement('strong');popup.textContent=p[0];dot.bindPopup(popup);
      }
      if(bounds.isValid())map.fitBounds(bounds,{padding:[24,24],maxZoom:13});
      L.control.scale({imperial:false}).addTo(map);
      const route=ids.map(id=>points[id][0]).join(' → ');
      status.dataset.route=route;
      const ride=config.ride&&!imported?.length;
      bilingual(status,route+' · '+(imported?.length?'导入轨迹':'绿色为公开步行参考路线，非个人 GPS 轨迹。')+(ride?' 赭色虚线为交通端点连线。':''),
        route+' · '+(imported?.length?'Imported track':'Green shows the public walking reference, not personal GPS.')+(ride?' Ochre dashes connect transfer endpoints.':''));
      requestAnimationFrame(()=>map.invalidateSize());
    }).catch(()=>{
      status.textContent=label('地图数据加载失败，请刷新重试。','Map data could not be loaded. Please refresh.');
    });
    return state;
  }
  window.mountCaminoJournalMap=(host,key)=>mount(host,key,null);
  window.renderCaminoDayViewer=(host,key,imported)=>{window.disposeCaminoDayViewer();viewer=mount(host,key,imported);};

  function mountDetails(){
    for(const state of [...maps])if(!state.root.isConnected)remove(state);
    document.querySelectorAll('.day-section:not([hidden]) img[src*="assets/route_day"]').forEach(img=>{
      const match=img.getAttribute('src').match(/route_day(\d+)\./);
      if(!match)return;
      const n=+match[1],key=n<=3?'day-'+n:n>=12?'date-1-'+(n-11):'date-12-'+(20+n);
      if(!days[key])return;
      const card=img.closest('.journal-card');
      if(!card||card.dataset.realMap)return;
      card.dataset.realMap='true';
      const details=document.createElement('details');details.className='daily-original-map';
      const summary=document.createElement('summary');bilingual(summary,'查看路线插画','View route illustration');details.append(summary);
      const host=document.createElement('div');host.className='daily-map-host';
      if(card.hasAttribute('onclick')){
        const original=document.createElement('div');
        original.setAttribute('onclick',card.getAttribute('onclick'));card.removeAttribute('onclick');
        card.classList.remove('cursor-pointer','group');
        while(card.firstChild)original.append(card.firstChild);
        details.append(original);card.append(host,details);
      }else{
        const button=img.closest('button');if(!button)return;
        button.replaceWith(host,details);details.append(button);
      }
      mount(host,key);
    });
    document.querySelectorAll('.day-section:not([hidden]) .daily-map-surface').forEach(el=>{
      for(const state of maps)if(state.map?.getContainer()===el)state.map.invalidateSize();
    });
  }
  let queued=false;
  const observer=new MutationObserver(records=>{
    if(!records.some(r=>r.type==='attributes'&&r.target.matches('.day-section') ||
      [...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('.day-section,img[src*="assets/route_day"]')||n.querySelector('.day-section,img[src*="assets/route_day"]')))))return;
    if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;mountDetails();});
  });
  const start=()=>{observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});mountDetails();};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
