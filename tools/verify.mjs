import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const m=JSON.parse(await readFile(resolve(root,'capture/manifest.json'),'utf8'));
let ok=0,errors=[];
for(const r of [m.sitemap,...m.pages,...m.resources]){
 if(r.status!==200)continue;
 try{const data=await readFile(resolve(root,r.file));const sha=createHash('sha256').update(data).digest('hex');if(sha!==r.sha256)errors.push(r.file+' digest mismatch');else ok++}catch{errors.push(r.file+' missing')}
}
console.log(ok+' captured files verified with SHA-256; '+m.pages.filter(x=>x.status===200).length+' pages');
if(errors.length){console.error(errors.join('\n'));process.exitCode=1}
