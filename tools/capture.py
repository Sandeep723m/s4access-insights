#!/usr/bin/env python3
"""Capture only publicly served frontend files from the S4Access website.
No authenticated requests, API calls, forms or source-map guessing."""
import concurrent.futures as cf, hashlib, html, json, os, re, subprocess, time
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit,unquote
import xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parent.parent
CAP=ROOT/'capture'
BASE='https://s4access.com'
UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
EXT_HOSTS={'fonts.googleapis.com','fonts.gstatic.com','cdn.jsdelivr.net','cdnjs.cloudflare.com','unpkg.com'}
def fetch(url,dst,ua=None):
 dst.parent.mkdir(parents=True,exist_ok=True)
 tmp=dst.with_suffix(dst.suffix+'.part')
 result=subprocess.run(['curl','-L','-sS','--max-time','45','--retry','1','-A',ua or UA,'-o',str(tmp),'-w','%{http_code}\t%{content_type}\t%{url_effective}',url],capture_output=True,text=True)
 fields=result.stdout.strip().split('\t')
 if result.returncode or not fields or fields[0]!='200':
  tmp.unlink(missing_ok=True);return {'url':url,'status':fields[0] if fields else 'error','error':result.stderr.strip()[:250]}
 tmp.replace(dst)
 return {'url':url,'status':200,'content_type':fields[1],'effective_url':fields[2],'file':str(dst.relative_to(ROOT)),'bytes':dst.stat().st_size,'sha256':hashlib.sha256(dst.read_bytes()).hexdigest()}
def match_resource(url):
 u=urlsplit(url);return u.netloc=='s4access.com' and (u.path.startswith(('/_next/static/','/blogs-images/','/images/','/assets/','/favicon','/fonts/')) or re.search(r'\.(?:png|jpg|jpeg|webp|avif|svg|ico|gif|woff2?|ttf|otf|mp4|webm|css|js|json|map|pdf)$',u.path,re.I)) or u.netloc in EXT_HOSTS
def loc(url):
 u=urlsplit(url)
 if u.netloc=='s4access.com':
  path=unquote(u.path).lstrip('/')
  if '..' in Path(path).parts: raise ValueError(path)
  return CAP/'site'/path
 host=u.netloc
 name=hashlib.sha256(url.encode()).hexdigest()[:12]
 suffix=Path(u.path).suffix or ('.css' if host=='fonts.googleapis.com' else '.bin')
 return CAP/'external'/host/(name+suffix)
class Parser(HTMLParser):
 def __init__(self):super().__init__();self.assets=set();self.links=set()
 def handle_starttag(self,t,a):
  a=dict(a)
  if t=='a' and a.get('href'):self.links.add(a['href'])
  candidates=[]
  if t in ('img','script','source','video','audio','iframe','embed'):candidates.append(a.get('src'))
  if t=='video':candidates.append(a.get('poster'))
  if t=='link' and (a.get('rel') in ('stylesheet','icon','shortcut icon','apple-touch-icon','preload','modulepreload','manifest') or a.get('as') in ('font','script','style','image')):candidates.append(a.get('href'))
  if t=='meta' and a.get('property') in ('og:image','twitter:image'):candidates.append(a.get('content'))
  if a.get('srcset'):
   candidates.extend(x.strip().split(' ')[0] for x in a['srcset'].split(',') if x.strip())
  self.assets.update(x for x in candidates if x)
def route_file(p):return CAP/'pages'/p.strip('/')/'index.html'
def parse_page(url):
 path=urlsplit(url).path or '/';dst=route_file(path)
 r=fetch(url,dst)
 if r['status']!=200:return r,set(),set()
 data=dst.read_text(errors='replace');p=Parser();p.feed(data)
 # The inline Next Flight payload contains additional public asset URLs.
 # Restrict to explicit path-shaped media/chunk strings; don't guess maps.
 for x in re.findall(r'/(?:_next/static/(?:media|chunks)/|blogs-images/)[^"\s\\<>;,?]+',data):
  if re.search(r'\.(?:jpg|jpeg|png|webp|avif|svg|gif|woff2?|ttf|ico|js|css|mp4|webm)$',x,re.I):p.assets.add(html.unescape(x))
 urls=set()
 for x in p.assets:
  url2=urljoin(url,x)
  if match_resource(url2):urls.add(url2)
 r['path']=path;r['asset_count']=len(urls);r['links']=sorted(p.links)
 return r,urls,{a for a in p.assets if not match_resource(urljoin(url,a))}
def deps(r):
 if r['status']!=200:return set()
 p=ROOT/r['file']; url=r['url']; c=r.get('content_type','')
 if not (p.suffix in ('.css','.js','.mjs') or 'javascript' in c or 'text/css' in c):return set()
 text=p.read_text(errors='replace');out=set()
 if p.suffix=='.css' or 'text/css' in c:
  out.update(re.findall(r'url\(["\']?([^)"\']+)["\']?\)',text))
  out.update(re.findall(r'@import\s+["\']([^"\']+)["\']',text))
 else:
  out.update(re.findall(r'/_next/static/(?:chunks|media)/[^"\s\\<>;,?]+?\.(?:js|css|png|jpg|jpeg|svg|webp|woff2?|mp4|gif)',text))
  # Turbopack references chunks as "static/chunks/foo.js" without /_next prefix.
  out.update('/_next/'+x for x in re.findall(r'(?<!/)(static/chunks/[^"\s\\<>;,?]+?\.(?:js|css))',text))
  out.update('/_next/'+x for x in re.findall(r'(?<!/)(static/media/[^"\s\\<>;,?]+?\.(?:png|jpg|jpeg|svg|webp|woff2?|mp4|gif))',text))
  out.update(re.findall(r'/blogs-images/[^"\s\\<>;,?]+?\.(?:png|jpg|jpeg|svg|webp)',text))
  out.update(re.findall(r'//# sourceMappingURL=([^\s]+)',text))
 return {urljoin(url,x.strip()) for x in out if match_resource(urljoin(url,x.strip()))}
def main():
 s=fetch(BASE+'/sitemap.xml',CAP/'sitemap.xml')
 if s['status']!=200:raise SystemExit(s)
 urls=[x.text for x in ET.parse(CAP/'sitemap.xml').iter() if x.tag.endswith('}loc') and x.text.startswith(BASE+'/')]
 # 53 public URLs; preserve HTML response bytes as received.
 futures=[]
 with cf.ThreadPoolExecutor(max_workers=8) as ex:
  results=list(ex.map(parse_page,urls))
 pages=[r[0] for r in results];pending=set().union(*(r[1] for r in results));external=set().union(*(r[2] for r in results))
 print('Pages',len(pages),'200',sum(r['status']==200 for r in pages),'initial resources',len(pending),flush=True)
 seen=set();resources=[]
 while pending:
  batch=sorted(pending-seen);seen.update(batch);pending=set()
  if not batch:break
  with cf.ThreadPoolExecutor(max_workers=8) as ex:
   res=list(ex.map(lambda u:fetch(u,loc(u)),batch))
  resources.extend(res)
  for r in res:pending.update(deps(r))
  pending-=seen
  print('Resources',len(resources),'success',sum(r['status']==200 for r in resources),'discovered',len(pending),flush=True)
 manifest={'base':BASE,'captured_utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'sitemap':s,'pages':pages,'resources':resources,'external_not_captured':sorted(external)}
 (CAP/'manifest.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False))
 print('Bytes',sum(r.get('bytes',0) for r in pages+resources),'failures',[(r['url'],r['status']) for r in pages+resources if r['status']!=200],flush=True)
if __name__=='__main__':main()
