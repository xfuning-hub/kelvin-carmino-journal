// Copy public assets only. Never publish the local data directory or admin token.
const fs=require('node:fs'), path=require('node:path');
const root=__dirname, out=path.join(root,'pages-public');
fs.mkdirSync(out,{recursive:true});
const publicFiles=['index.html','journey.css','journey.js','product.css','product.js','tailwind.css','locale-en.js','locale.js','day5-content.js','leaflet.js','leaflet.css','leaflet-LICENSE','map-overview.js','map-overview.css','map-daily.js','map-daily.css','camino-frances-data.json'];
for(const file of publicFiles)fs.copyFileSync(path.join(root,file),path.join(out,file));
for(const dir of ['assets','photo']){
  const dest=path.join(out,dir);fs.mkdirSync(dest,{recursive:true});
  for(const entry of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){
    if(dir==='photo' && ['day2-2.jpg','day4-1.jpg'].includes(entry.name.toLowerCase())) continue;
    if(entry.isFile() && /\.(jpe?g|png|webp|gif|svg|ico)$/i.test(entry.name))
      fs.copyFileSync(path.join(root,dir,entry.name),path.join(dest,entry.name));
  }
}
fs.writeFileSync(path.join(out,'_headers'),'/product.js\n  Cache-Control: no-cache\n');
console.log('Public files prepared in pages-public/');
