// Only serves captured public HTML/assets. No proxy, no backend, no form submission.
import {render,renderRecent,routes,redirect} from '../insights/render.mjs';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,extname,relative} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const manifest=JSON.parse(await readFile(resolve(root,'capture/manifest.json'),'utf8'));
const all=[...manifest.pages,...manifest.resources,manifest.sitemap].filter(x=>x.status===200);
const pages=new Map(manifest.pages.filter(x=>x.status===200).map(x=>[x.path.replace(/\/$/,'')||'/',x]));
const staticFiles=new Map(),external=new Map();
for(const r of all){const u=new URL(r.url);if(u.origin==='https://s4access.com'){if(!r.path)staticFiles.set(u.pathname,r);}else{const local='/__external/'+r.file.replace(/^capture\/external\//,'');external.set(r.url,local);staticFiles.set(local,r)}}
staticFiles.set('/insights/open-book.png',{file:'insights/open-book.png'});
const covers=['layers','flow','matrix'];
for(const name of covers) staticFiles.set('/insights/'+name+'.svg',{file:'insights/'+name+'.svg'});
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.mjs':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.otf':'font/otf','.ico':'image/x-icon','.gif':'image/gif','.mp4':'video/mp4','.xml':'application/xml; charset=utf-8'};
function replaceExternal(text){for(const [url,local] of external){text=text.replaceAll(url,local).replaceAll(url.replaceAll('&','&amp;'),local).replaceAll(url.replaceAll('&','\\u0026'),local)}return text}
const policy="default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; media-src 'self' data: blob:; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'self'";
for(const path of routes) pages.set(path,pages.get('/insights'));
for(const ext of ['css','js']) staticFiles.set('/insights.'+ext,{file:'insights/library.'+ext});
const pageSet=JSON.stringify([...pages.keys()]);
const guard=`<script>(function(){
 // Local replay only: captured Next server is not present.
 const paths=new Set(${pageSet});
 const route=u=>u.pathname.replace(/\\/$/,'')||'/';
 document.addEventListener('click',e=>{
  if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest?.('a[href]');if(!a||a.target==='\\_blank'||a.hasAttribute('download'))return;
  let u;try{u=new URL(a.href,location.href)}catch{return}
  if(u.origin==='https://s4access.com'&&paths.has(route(u)))u=new URL(u.pathname+u.search+u.hash,location.origin);
  if(u.origin!==location.origin||!paths.has(route(u)))return;
  if(u.pathname===location.pathname&&u.hash)return;
  e.preventDefault();e.stopImmediatePropagation();location.assign(u.href);
 },true);
 document.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();alert('Local source snapshot only. Form submissions are disabled.');},true);
})();</script>`;
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost'),pathname=url.pathname,route=pathname.replace(/\/$/,'')||'/';
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Content-Type':'text/plain','Allow':'GET, HEAD'});return res.end('Read-only source snapshot.')}
 const headers={'X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store','Content-Security-Policy':policy,'Referrer-Policy':'no-referrer'};
 if(req.headers.host?.split(':')[0]==='www.s4access.com'){
  res.writeHead(301,{Location:'https://s4access.com'+pathname+url.search});return res.end()
 }
 if(route==='/insights' && url.searchParams.has('category')){
  res.writeHead(301,{Location:redirect(url.searchParams.get('category'))});return res.end()
 }
 const page=pages.get(route);
 if(!page && (req.headers.rsc==='1'||url.searchParams.has('_rsc')||pathname.includes('/__next.')) && !staticFiles.has(pathname)){res.writeHead(204,headers);return res.end()}
 try{
  if(page){
   // Next prefetch requests expect a live RSC server. The original inline Flight payload
   // is present in the saved HTML; actual route changes use a full document navigation.
   if(req.headers.rsc==='1'||url.searchParams.has('_rsc')){res.writeHead(204,headers);return res.end()}
   let raw=await readFile(resolve(root,page.file),'utf8');
   if(route==='/insights'||routes.includes(route)) raw=render(raw,route);
   const cover=url.searchParams.get('cover');
   if(route==='/insights' && covers.includes(cover)) raw=raw.replace('class="ink insights-banner"',`class="ink insights-banner" style="--cover:url('/insights/${cover}.svg')"`);
   if(route.startsWith('/blogs/')) raw=renderRecent(raw,route);
   raw=replaceExternal(raw).replace(/<head([^>]*)>/i,'<head$1>'+guard);
   res.writeHead(200,{...headers,'Content-Type':mime['.html']});return res.end(req.method==='HEAD'?undefined:raw)
  }
  const asset=staticFiles.get(pathname);
  if(asset){
   const type=mime[extname(asset.file)]||asset.content_type||'application/octet-stream';
   let data=await readFile(resolve(root,asset.file));
   if(type.includes('text/css')){
     // Share the footer link layout with the two non-interactive address rows.
     const css=replaceExternal(data.toString('utf8'))
       .replace('.info-contact-inner a{','.info-contact-inner a,footer .info-contact-inner>span{')
       .replace('.info-contact-inner svg{','footer .info-contact-inner>span svg{margin-right:0!important}.info-contact-inner svg{');
     data=Buffer.from(css);
   }
   res.writeHead(200,{...headers,'Content-Type':type});return res.end(req.method==='HEAD'?undefined:data)
  }
  res.writeHead(404,{...headers,'Content-Type':'text/plain; charset=utf-8'});res.end('Not captured: '+pathname);
 }catch(e){res.writeHead(500,{...headers,'Content-Type':'text/plain'});res.end('Captured file unavailable. Check that all source archive parts are extracted together.')}
});
server.listen(Number(process.env.PORT||4173),'127.0.0.1',()=>console.log('S4Access public compiled snapshot: http://localhost:'+server.address().port));
