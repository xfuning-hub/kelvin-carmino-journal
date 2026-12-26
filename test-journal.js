// Isolated integration test. No project data is changed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');

async function main() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'winter-camino-test-'));
  fs.copyFileSync(path.join(__dirname, 'journal-api.js'), path.join(dir, 'journal-api.js'));
  fs.mkdirSync(path.join(dir, 'photo'));
  process.env.CAMINO_ADMIN_TOKEN = 'integration-test-token';
  const api = require(path.join(dir, 'journal-api.js'));
  const server = http.createServer(api.handle);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port + '/api/journal/';
  let cookie = '';
  async function call(route, method = 'GET', body, admin = false) {
    const headers = { Cookie: cookie };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (admin) headers.Authorization = 'Bearer integration-test-token';
    const res = await fetch(base + route, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    if (res.headers.get('set-cookie')) cookie = res.headers.get('set-cookie').split(';')[0];
    return { status: res.status, data: await res.json() };
  }
  try {
    assert.equal((await call('messages')).data.length, 0);
    assert.equal((await call('messages', 'POST', {name:'',text:''})).status, 400);
    const created = await call('messages', 'POST', {name:'测试',text:'一路平安',topic:'一路祝福'});
    assert.equal(created.status, 201);
    assert.equal((await call('like/' + created.data.id, 'POST', {})).data.likes, 1);
    assert.equal((await call('like/' + created.data.id, 'POST', {})).data.likes, 0);
    const geojson = {type:'FeatureCollection',features:[{type:'Feature',properties:{},geometry:{type:'LineString',coordinates:[[-1,43],[-1.1,42.9]]}}]};
    assert.equal((await call('routes', 'POST', {day:'day-1',geojson})).status, 403);
    assert.equal((await call('routes', 'POST', {day:'day-1',geojson}, true)).status, 200);
    assert.equal((await call('routes')).data.length, 1);
    const entry = {day:'date-12-24',kind:'休息',title:'测试记录',start:'',end:'',distance:null,climb:null,minutes:null,story:'测试故事',reflection:''};
    assert.equal((await call('admin/entry', 'POST', entry)).status, 403);
    assert.equal((await call('admin/entry', 'POST', entry, true)).status, 200);
    assert.equal((await call('entries')).data[0].title, '测试记录');
    assert.equal((await call('admin/message', 'POST', {id:created.data.id,action:'feature',featured:true}, true)).status, 200);
    assert.equal((await call('messages')).data[0].featured, 1);
    const exported = await call('admin/export', 'GET', undefined, true);
    assert.equal(exported.data.messages.length, 1);
    assert.equal(exported.data.entries.length, 1);
    assert.equal((await call('admin/import', 'POST', exported.data, true)).status, 200);
    assert.equal((await call('messages')).data.length, 1);
    assert.equal((await call('photo-links', 'POST', {day:'day-1',files:['../secret.jpg']}, true)).status, 400);
    console.log('Journal API integration tests passed.');
  } finally {
    await new Promise(resolve => server.close(resolve));
    api.close();
    if (path.dirname(dir) === os.tmpdir() && path.basename(dir).startsWith('winter-camino-test-')) fs.rmSync(dir, {recursive:true,force:true});
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
