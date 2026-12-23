import {mkdir,writeFile,rm} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {topics} from '../insights/topics.mjs';
import {pages,staticFiles,renderPage,renderAsset} from './site.mjs';

const out=fileURLToPath(new URL('../dist/',import.meta.url));
await rm(out,{recursive:true,force:true});

async function emit(path,data){
  const file=resolve(out,'.'+path);
  if(!file.startsWith(out)||!data.length) throw Error('Invalid output: '+path);
  await mkdir(dirname(file),{recursive:true});
  await writeFile(file,data);
}

// The static host has no Next.js server. Skip speculative Flight requests
// and preserve the category links embedded in captured article pages.
const categories=Object.fromEntries(topics.flatMap(t=>
  [t.title,t.label,t.slug].map(key=>[key.toLowerCase(),'/insights/'+t.slug])
));
const previewScript=`<script>
(function(){
  const fetchPage=window.fetch;
  window.fetch=function(input,options){
    const url=new URL(input.url||input,location.href);
    if(url.origin===location.origin && url.searchParams.has('_rsc'))
      return Promise.resolve(new Response(null,{status:204}));
    return fetchPage.call(window,input,options);
  };
  if(location.pathname==='/insights'){
    const params=new URLSearchParams(location.search);
    const categories=${JSON.stringify(categories)};
    const key=params.get('category')?.trim().toLowerCase();
    if(Object.hasOwn(categories,key)) location.replace(categories[key]);
    const cover=params.get('cover');
    if(['layers','flow','matrix'].includes(cover))
      document.documentElement.style.setProperty('--cover','url(/insights/'+cover+'.svg)');
  }
})();
</script>`;

// Vercel cleanUrls serves /insights.html at /insights, including deep links.
for(const route of pages.keys()){
  const path=route==='/'?'/index.html':route+'.html';
  const html=await renderPage(route);
  await emit(path,html.replace(/<head[^>]*>/i,head=>head+previewScript));
}
for(const [path,asset] of staticFiles){
  await emit(decodeURIComponent(path),await renderAsset(asset));
}
console.log('Built '+pages.size+' pages and '+staticFiles.size+' assets in dist/');
