const topics = ['一路祝福','人生感悟','为坚持点赞，为人生喝彩','新年寄语'];
const dayOK = d => /^(all|day-[123]|date-12-(2[4-9]|3[01])|date-1-([1-9]|1[0-5]))$/.test(d || '');
const entryDay = d => /^date-(12-(2[4-9]|3[01])|1-([1-9]|1[0-5]))$/.test(d || '');
const idOK = id => typeof id === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(id);
const textOK = (v,n,required=false) => typeof v === 'string' && v.length <= n && (!required || !!v.trim());
const numberOK = v => v === null || (Number.isFinite(v) && v >= 0 && v <= 100000);
function entryOK(e) {
  return e && entryDay(e.day) && ['徒步','休息','交通'].includes(e.kind) && textOK(e.title,150,true)
    && textOK(e.start,150) && textOK(e.end,150) && textOK(e.story,12000,true)
    && textOK(e.reflection,1200) && numberOK(e.distance) && numberOK(e.climb) && numberOK(e.minutes);
}
function geoOK(v) {
  if (!v || v.type !== 'FeatureCollection' || !Array.isArray(v.features) || !v.features.length || v.features.length > 1000) return false;
  let count=0;
  const point=p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90&&++count<=50000;
  const line=l=>Array.isArray(l)&&l.length>=2&&l.every(point);
  return v.features.every(f=>f?.type==='Feature' && f.geometry && (
    f.geometry.type==='Point' ? point(f.geometry.coordinates) :
    f.geometry.type==='LineString' ? line(f.geometry.coordinates) :
    f.geometry.type==='MultiLineString' && Array.isArray(f.geometry.coordinates) && f.geometry.coordinates.length>0 && f.geometry.coordinates.every(line)
  ));
}
function imageOK(type, b64) {
  if (typeof b64 !== 'string' || b64.length > 2796204 || !/^[A-Za-z0-9+/]*={0,2}$/.test(b64) || b64.length%4) return false;
  let s; try { s=atob(b64); } catch { return false; }
  if (s.length > 2097152) return false;
  return type==='image/jpeg' ? s.charCodeAt(0)===255&&s.charCodeAt(1)===216&&s.charCodeAt(2)===255 :
    type==='image/png' ? s.slice(0,8)==='\x89PNG\r\n\x1a\n' :
    type==='image/webp' && s.slice(0,4)==='RIFF' && s.slice(8,12)==='WEBP';
}
const json = (data,status=200,extra={}) => Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}});
async function body(request, limit=3*1024*1024) {
  if (Number(request.headers.get('content-length'))>limit) throw Error('请求内容过大');
  const reader=request.body?.getReader();
  if (!reader) return {};
  const chunks=[]; let size=0;
  while (true) {
    const {done,value}=await reader.read(); if(done) break;
    size+=value.length;
    if(size>limit){await reader.cancel();throw Error('请求内容过大');}
    chunks.push(value);
  }
  const bytes=new Uint8Array(size); let pos=0;
  for(const chunk of chunks){bytes.set(chunk,pos);pos+=chunk.length;}
  try { return JSON.parse(new TextDecoder().decode(bytes)||'{}'); } catch { throw Error('JSON 格式错误'); }
}
async function authorized(request, secret) {
  if (!secret) return false;
  const given=request.headers.get('authorization')?.replace(/^Bearer /,'') || '';
  const enc=new TextEncoder();
  const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
  const signature=await crypto.subtle.sign('HMAC',key,enc.encode(secret));
  return crypto.subtle.verify('HMAC',key,signature,enc.encode(given));
}
const files = ["\u5fae\u4fe1\u56fe\u7247_20261224115407_357_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224115407_358_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224115407_359_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224115407_360_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224115407_362_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224115407_363_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224115407_364_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224115407_365_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224115407_366_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224152632_386_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224153216_389_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224213057_399_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224213256_400_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261225144113_407_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261225144227_408_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261225144230_409_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261225144232_410_90.jpg", "\u5fae\u4fe1\u56fe\u7247_20261225145504_414_90.jpg"];
const fileSet=new Set(files);
const chunksOf = value => value ? value.match(/.{1,500000}/g) || [] : [];
const photoOK=(day,file)=> (entryDay(day)||/^day-[123]$/.test(day||'')) && fileSet.has(file);
function guest(request) {
  const match=(request.headers.get('cookie')||'').match(/(?:^|;\s*)camino_guest=([a-f0-9]{32})(?:;|$)/);
  const id=match?.[1] || crypto.randomUUID().replaceAll('-','');
  return {id, headers:match ? {} : {'Set-Cookie':'camino_guest='+id+'; Path=/; HttpOnly; SameSite=Strict; Secure; Max-Age=31536000'}};
}
export async function onRequest({request,env,params}) {
  const db=env.JOURNAL_DB;
  if(!db) return json({error:'网站数据库尚未配置，请联系站点管理员。'},503);
  const route=Array.isArray(params.path)?params.path.join('/'):String(params.path||'');
  const method=request.method, url=new URL(request.url);
  if(method!=='GET' && request.headers.has('origin') && request.headers.get('origin')!==url.origin) return json({error:'来源无效'},403);
  const all=async (sql,...args)=>(await db.prepare(sql).bind(...args).all()).results;
  const first=async (sql,...args)=>db.prepare(sql).bind(...args).first();
  const stmt=(sql,...args)=>db.prepare(sql).bind(...args);
  async function snapshot() {
    const messages=await all('SELECT * FROM messages');
    const chunks=await all('SELECT * FROM media_chunks ORDER BY message_id,part'), mediaById=new Map();
    for(const c of chunks)mediaById.set(c.message_id,(mediaById.get(c.message_id)||'')+c.data);
    for(const m of messages)m.media=m.media||mediaById.get(m.id)||null;
    return {version:1,exported:new Date().toISOString(),messages,likes:await all('SELECT * FROM likes'),
      photoLinks:await all('SELECT * FROM photo_links'),entries:(await all('SELECT content FROM entries')).map(r=>JSON.parse(r.content)),
      routes:(await all('SELECT * FROM routes')).map(r=>({...r,geojson:JSON.parse(r.geojson)}))};
  }
  try {
    if(route==='messages' && method==='GET') {
      const g=guest(request);
      const rows=await all(`SELECT m.id,m.name,m.text,m.topic,m.created,m.featured,m.media_type,
        (SELECT count(*) FROM likes l WHERE l.message_id=m.id) AS likes,
        EXISTS(SELECT 1 FROM likes l WHERE l.message_id=m.id AND l.visitor=?) AS liked
        FROM messages m ORDER BY m.featured DESC,m.created DESC LIMIT 200`,g.id);
      return json(rows,200,g.headers);
    }
    if(route==='messages' && method==='POST') {
      const b=await body(request), name=String(b.name||'').trim(), text=String(b.text||'').trim(), topic=String(b.topic||'一路祝福');
      if(b.website || !textOK(name,40,true)||!textOK(text,1200,true)||!topics.includes(topic)) return json({error:'请填写昵称和祝福，检查字数与主题'},400);
      let media=null, type=null;
      if(b.image){type=b.image.type;media=b.image.base64;if(!imageOK(type,media))return json({error:'图片须为 2MB 以内的 JPG、PNG 或 WebP'},400);}
      const ip=request.headers.get('CF-Connecting-IP')||'unknown';
      const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip));
      const address=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
      const now=Date.now(), id=crypto.randomUUID();
      const result=await db.batch([
        stmt('DELETE FROM attempts WHERE at < ?',now-600000),
        stmt('INSERT INTO attempts SELECT ?,? WHERE (SELECT count(*) FROM attempts WHERE address=?) < 8',address,now,address),
        stmt('INSERT INTO messages(id,name,text,topic,created,media_type) SELECT ?,?,?,?,?,? WHERE changes() > 0',id,name,text,topic,new Date(now).toISOString(),type),
        ...chunksOf(media).map((chunk,i)=>stmt('INSERT INTO media_chunks SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM messages WHERE id=?)',id,i,chunk,id))
      ]);
      if(!result[2].meta.changes) return json({error:'留言过于频繁，请稍后再试'},429);
      return json({id},201);
    }
    if(route.startsWith('like/') && method==='POST') {
      const id=route.slice(5), g=guest(request);
      if(!idOK(id)||!await first('SELECT id FROM messages WHERE id=?',id))return json({error:'留言不存在'},404);
      const exists=await first('SELECT 1 FROM likes WHERE message_id=? AND visitor=?',id,g.id);
      await db.batch([exists ? stmt('DELETE FROM likes WHERE message_id=? AND visitor=?',id,g.id) : stmt('INSERT OR IGNORE INTO likes VALUES (?,?)',id,g.id)]);
      const n=await first('SELECT count(*) AS n FROM likes WHERE message_id=?',id);
      return json({liked:!exists,likes:n.n},200,g.headers);
    }
    if(route.startsWith('media/') && method==='GET') {
      const id=route.slice(6), row=await first('SELECT media_type,media FROM messages WHERE id=?',id);
      if(!row?.media_type) return json({error:'图片不存在'},404);
      const media=row.media || (await all('SELECT data FROM media_chunks WHERE message_id=? ORDER BY part',id)).map(c=>c.data).join('');
      if(!media) return json({error:'图片不存在'},404);
      return new Response(Uint8Array.from(atob(media),c=>c.charCodeAt(0)),{headers:{'Content-Type':row.media_type,'X-Content-Type-Options':'nosniff','Cache-Control':'private, max-age=3600'}});
    }
    if(route==='routes' && method==='GET') return json((await all('SELECT * FROM routes')).map(r=>({...r,geojson:JSON.parse(r.geojson)})));
    if(route==='entries' && method==='GET') return json((await all('SELECT content FROM entries')).map(r=>JSON.parse(r.content)));
    if(route==='photo-links' && method==='GET') return json({links:await all('SELECT * FROM photo_links'),files});
    if(!await authorized(request,env.CAMINO_ADMIN_TOKEN)) return json({error:'需要管理员授权'},403);
    const now=new Date().toISOString();
    if(route==='routes' && method==='POST') {
      const b=await body(request);
      if(!dayOK(b.day)||!geoOK(b.geojson))return json({error:'日期或轨迹格式无效'},400);
      await stmt('INSERT OR REPLACE INTO routes VALUES (?,?,?)',b.day,JSON.stringify(b.geojson),now).run();
    } else if(route==='photo-links' && method==='POST') {
      const b=await body(request,16384);
      if(!Array.isArray(b.files)||b.files.length>200||!(entryDay(b.day)||/^day-[123]$/.test(b.day||''))||!b.files.every(f=>photoOK(b.day,f)))return json({error:'照片关联无效'},400);
      await db.batch([stmt('DELETE FROM photo_links WHERE day=?',b.day),...Array.from(new Set(b.files),f=>stmt('INSERT INTO photo_links VALUES (?,?)',b.day,f))]);
    } else if(route==='admin/entry' && method==='POST') {
      const b=await body(request,65536); if(!entryOK(b))return json({error:'请检查日期、标题、记录与数值'},400);
      await stmt('INSERT OR REPLACE INTO entries VALUES (?,?,?)',b.day,JSON.stringify(b),now).run();
    } else if(route==='admin/message' && method==='POST') {
      const b=await body(request,8192);
      if(!idOK(b.id)||!await first('SELECT id FROM messages WHERE id=?',b.id))return json({error:'留言不存在'},404);
      if(b.action==='feature')await stmt('UPDATE messages SET featured=? WHERE id=?',b.featured?1:0,b.id).run();
      else if(b.action==='delete')await db.batch([stmt('DELETE FROM likes WHERE message_id=?',b.id),stmt('DELETE FROM media_chunks WHERE message_id=?',b.id),stmt('DELETE FROM messages WHERE id=?',b.id)]);
      else return json({error:'操作无效'},400);
    } else if(route==='admin/export' && method==='GET') {
      return json(await snapshot());
    } else if(route==='admin/backup' && method==='POST') {
      return json(await snapshot());
    } else if(route==='admin/import' && method==='POST') {
      const b=await body(request,20*1024*1024), messages=b.messages, likes=b.likes, routes=b.routes, entries=b.entries||[], links=b.photoLinks||[];
      if(b.version!==1||!Array.isArray(messages)||!Array.isArray(likes)||!Array.isArray(routes)||!Array.isArray(entries)||!Array.isArray(links)||
        messages.length>5000||likes.length>50000||routes.length>50||entries.length>23||links.length>5200||
        !messages.every(m=>idOK(m.id)&&textOK(m.name,40,true)&&textOK(m.text,1200,true)&&topics.includes(m.topic)&&!isNaN(Date.parse(m.created))&&(!m.media||imageOK(m.media_type,m.media)))||
        !likes.every(l=>idOK(l.message_id)&&/^[a-f0-9]{32}$/.test(l.visitor))||
        !routes.every(r=>dayOK(r.day)&&geoOK(r.geojson))||!entries.every(entryOK)||!links.every(l=>photoOK(l.day,l.file)))
        return json({error:'备份格式无效或照片原文件缺失'},400);
      const batch=[
        ...messages.map(m=>stmt('INSERT OR IGNORE INTO messages VALUES (?,?,?,?,?,?,?,?)',m.id,m.name,m.text,m.topic,m.created,m.featured?1:0,m.media_type||null,null)),
        ...messages.flatMap(m=>chunksOf(m.media).map((chunk,i)=>stmt('INSERT OR IGNORE INTO media_chunks SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM messages WHERE id=? AND media_type=?)',m.id,i,chunk,m.id,m.media_type))),
        ...likes.map(l=>stmt('INSERT OR IGNORE INTO likes SELECT ?,? WHERE EXISTS(SELECT 1 FROM messages WHERE id=?)',l.message_id,l.visitor,l.message_id)),
        ...routes.map(r=>stmt('INSERT OR IGNORE INTO routes VALUES (?,?,?)',r.day,JSON.stringify(r.geojson),r.updated||now)),
        ...entries.map(e=>stmt('INSERT OR IGNORE INTO entries VALUES (?,?,?)',e.day,JSON.stringify(e),now)),
        ...links.map(l=>stmt('INSERT OR IGNORE INTO photo_links VALUES (?,?)',l.day,l.file))
      ];
      for(let i=0;i<batch.length;i+=50)await db.batch(batch.slice(i,i+50));
    } else return json({error:'接口不存在'},404);
    return json({ok:true});
  } catch(error) {
    console.error('Journal API:',error.message);
    return json({error:'服务暂时不可用，请稍后重试或联系站点管理员。'},500);
  }
}
