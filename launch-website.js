
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function isCamino(port) {
  try {
    const r = await fetch('http://127.0.0.1:' + port + '/', {signal:AbortSignal.timeout(900)});
    return r.ok && (await r.text()).includes('WINTER CAMINO') &&
      (await fetch('http://127.0.0.1:' + port + '/api/journal/messages', {signal:AbortSignal.timeout(900)})).ok;
  } catch { return false; }
}
function free(port) {
  return new Promise(resolve => {
    const s = net.createServer();
    s.once('error', () => resolve(false));
    s.listen(port, '127.0.0.1', () => s.close(() => resolve(true)));
  });
}
async function main() {
  let port;
  const candidates = [3178, 3000, 3001, 3002, 3003, 3004, 3005, 3006, 3007, 3008, 3009, 3010];
  for (const p of candidates) if (await isCamino(p)) { port = p; break; }
  if (!port) {
    for (const p of candidates) if (await free(p)) { port = p; break; }
    if (!port) throw Error('没有可用端口。');
    const child = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
      cwd:__dirname, env:{...process.env, PORT:String(port)}, detached:true, windowsHide:true, stdio:'ignore'
    });
    child.unref();
    let ready = false;
    for (let i=0; i<50; i++) { if (await isCamino(port)) { ready=true; break; } await sleep(200); }
    if (!ready) { try { child.kill(); } catch {} throw Error('服务启动失败，请检查 Node.js 版本和项目目录权限。'); }
  }
  const url = 'http://127.0.0.1:' + port + '/';
  console.log('网站地址：' + url);
  if (!process.argv.includes('--check')) {
    const opener = spawn('cmd.exe', ['/d','/c','start','',url], {windowsHide:true,detached:true,stdio:'ignore'});
    opener.unref();
  }
}
main().catch(e => { console.error(e.message); process.exitCode=1; });
