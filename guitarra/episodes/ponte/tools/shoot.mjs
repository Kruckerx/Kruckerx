// quick dev screenshots: node tools/shoot.mjs page.html out_prefix t1,t2,...
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = process.cwd();
const types={'.js':'text/javascript','.html':'text/html','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.json':'application/json'};
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'}); r.end(d); } }); }).listen(0);
await new Promise(r=>srv.on('listening',r));
const b = await chromium.launch(); const pg = await b.newPage({viewport:{width:1080,height:1920}});
pg.on('pageerror', e=>console.log('ERR', e.message)); pg.on('console', m=>{ if(m.type()==='error') console.log('console', m.text()); });
await pg.goto(`http://localhost:${srv.address().port}/${process.argv[2]}`); await pg.evaluate(()=>document.fonts.ready);
for (const t of process.argv[4].split(',')) { await pg.evaluate(t=>window.frame(+t), t); await pg.screenshot({path:`${process.argv[3]}_${t}.png`}); }
await b.close(); srv.close();
