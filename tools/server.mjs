import {createServer} from 'node:http';
import {extname} from 'node:path';
import {redirect} from '../insights/render.mjs';
import {pages,staticFiles,policy,mime,renderPage,renderAsset} from './site.mjs';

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
   const raw=await renderPage(route,url.searchParams.get('cover'));
   res.writeHead(200,{...headers,'Content-Type':mime['.html']});return res.end(req.method==='HEAD'?undefined:raw)
  }
  const asset=staticFiles.get(pathname);
  if(asset){
   const type=mime[extname(asset.file)]||asset.content_type||'application/octet-stream';
   const data=await renderAsset(asset,type);
   res.writeHead(200,{...headers,'Content-Type':type});return res.end(req.method==='HEAD'?undefined:data)
  }
  res.writeHead(404,{...headers,'Content-Type':'text/plain; charset=utf-8'});res.end('Not captured: '+pathname);
 }catch(e){res.writeHead(500,{...headers,'Content-Type':'text/plain'});res.end('Captured file unavailable. Check that all source archive parts are extracted together.')}
});
server.listen(Number(process.env.PORT||4173),'127.0.0.1',()=>console.log('S4Access public compiled snapshot: http://localhost:'+server.address().port));
