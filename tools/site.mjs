// Only serves captured public HTML/assets. No proxy, no backend, no form submission.
import {render,renderRecent,routes} from '../insights/render.mjs';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,extname} from 'node:path';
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

export {pages,staticFiles,policy,mime};

export async function renderPage(route,cover){
   const page=pages.get(route);
   let raw=await readFile(resolve(root,page.file),'utf8');
   if(route==='/insights'||routes.includes(route)) raw=render(raw,route);
   if(route==='/insights' && covers.includes(cover)) raw=raw.replace('class="ink insights-banner"',`class="ink insights-banner" style="--cover:url('/insights/${cover}.svg')"`);
   if(route.startsWith('/blogs/')) raw=renderRecent(raw,route);
   raw=replaceExternal(raw).replace(/<head([^>]*)>/i,'<head$1>'+guard);
   return raw;
}

export async function renderAsset(asset,type=mime[extname(asset.file)]||asset.content_type||''){
   let data=await readFile(resolve(root,asset.file));
   if(type.includes('text/css')){
     // Share the footer link layout with the two non-interactive address rows.
     const css=replaceExternal(data.toString('utf8'))
       .replace('.footer-end{','footer .footer-end{height:auto;padding:0 50px}footer .footer-end .end{display:grid;place-items:center;min-height:50px;padding:12px 0}@media(max-width:800px){footer .footer-end{padding-inline:20px}}.footer-end{')
       .replace('.info-contact-inner a{','.info-contact-inner a,footer .info-contact-inner>span{')
       .replace('.info-contact-inner svg{','footer .info-contact-inner>span svg{margin-right:0!important}.info-contact-inner svg{');
     data=Buffer.from(css);
   }
   return data;
}
