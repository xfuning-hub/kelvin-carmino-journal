import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { onRequest } from './cloudflare-journal.mjs';
const sqlite=new DatabaseSync(':memory:');
sqlite.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
class Statement {
  constructor(sql,args=[]){this.sql=sql;this.args=args;}
  bind(...args){return new Statement(this.sql,args);}
  async all(){return {results:sqlite.prepare(this.sql).all(...this.args)};}
  async first(){return sqlite.prepare(this.sql).get(...this.args) || null;}
  async run(){return {meta:sqlite.prepare(this.sql).run(...this.args)};}
}
const db={prepare:sql=>new Statement(sql),async batch(stmts){
  sqlite.exec('BEGIN');
  try {const out=[];for(const s of stmts)out.push(await s.run());sqlite.exec('COMMIT');return out;}
  catch(e){sqlite.exec('ROLLBACK');throw e;}
}};
let cookie='';
async function call(path,method='GET',data,admin=false,configured=true){
  const headers={'Content-Type':'application/json',Cookie:cookie};
  if(admin)headers.Authorization='Bearer test-secret';
  const request=new Request('https://example.test/api/journal/'+path,{method,headers,body:data===undefined?undefined:JSON.stringify(data)});
  const response=await onRequest({request,env:configured?{JOURNAL_DB:db,CAMINO_ADMIN_TOKEN:'test-secret'}:{},params:{path:path.split('/')}});
  if(response.headers.get('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0];
  const value=response.headers.get('content-type')?.includes('application/json')?await response.json():new Uint8Array(await response.arrayBuffer());
  return {status:response.status,value};
}
assert.equal((await call('messages','GET',undefined,false,false)).status,503);
assert.deepEqual((await call('messages')).value,[]);
assert.equal((await call('messages','POST',{name:'',text:''})).status,400);
const image=Buffer.from([137,80,78,71,13,10,26,10,1,2,3]).toString('base64');
const created=await call('messages','POST',{name:'flynn',text:'认识自己，理解自己',topic:'一路祝福',image:{type:'image/png',base64:image}});
assert.equal(created.status,201);
const id=created.value.id;
assert.equal((await call('messages')).value[0].text,'认识自己，理解自己');
assert.equal((await call('media/'+id)).value.length,11);
assert.equal((await call('like/'+id,'POST',{})).value.likes,1);
assert.equal((await call('like/'+id,'POST',{})).value.likes,0);
assert.equal((await call('admin/message','POST',{id,action:'feature',featured:true})).status,403);
assert.equal((await call('admin/message','POST',{id,action:'feature',featured:true},true)).status,200);
const entry={day:'date-12-24',kind:'休息',title:'休息日',start:'',end:'',distance:null,climb:null,minutes:null,story:'旅记',reflection:''};
assert.equal((await call('admin/entry','POST',entry,true)).status,200);
assert.equal((await call('entries')).value[0].title,'休息日');
const exported=await call('admin/export','GET',undefined,true);
assert.equal(exported.value.messages[0].media,image);
assert.equal((await call('admin/import','POST',exported.value,true)).status,200);
assert.equal((await call('messages')).value.length,1);
assert.equal((await call('admin/message','POST',{id,action:'delete'},true)).status,200);
assert.deepEqual((await call('messages')).value,[]);
sqlite.close();
console.log('Cloudflare journal integration tests passed.');
