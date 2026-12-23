import {readFileSync} from 'node:fs'
import {topics} from './topics.mjs'

const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8')
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const plain = html => html.replace(/<[^>]+>/g,' ').replaceAll('&amp;','&').replaceAll('&#x27;',"'").replaceAll('&quot;','"').replace(/\s+/g,' ').trim()
const chunk = read('capture/site/_next/static/chunks/06l7kdy5~r~jw.js')
const posts = [...chunk.matchAll(/slug:"([^"]+)",.*?excerpt:("(?:[^"\\]|\\.)*"),image:.*?date:"([^"]+)"/g)].map(([,slug,excerpt,date])=>{
  const html = read('capture/pages/blogs/'+slug+'/index.html').split('<aside class="blog-about-box"')[0]
  const title = plain(html.match(/<h1[^>]*>(.*?)<\/h1>/s)[1])
  const body = [...html.split('</h1>')[1].matchAll(/<(p|li|h[23])\b[^>]*>(.*?)<\/\1>/gs)].map(m=>plain(m[2])).join(' ')
  return {slug,title,date,excerpt:JSON.parse(excerpt),body,topic:topics.findIndex(t=>t.posts.includes(slug))}
}).sort((a,b)=>b.date.localeCompare(a.date))
if(posts.length !== 24 || topics.some(t=>t.posts.some(slug=>!posts.some(p=>p.slug===slug)))) throw Error('Incomplete snapshot index')
const latest=posts[0]
const image=read('capture/pages/blogs/'+latest.slug+'/index.html').split('</h1>')[1].match(/<img [^>]*src="([^"]+)"/)[1]
export const routes=topics.map(t=>'/insights/'+t.slug)
export function redirect(category){
  const key=category.toLowerCase().trim()
  return routes[topics.findIndex(t=>[t.slug,t.title,t.label].some(x=>x.toLowerCase()===key))] || '/insights'
}
const tag = text=>`<span class="eyebrow">${escape(text)}</span>`
const link = (t,i)=>`<a href="${routes[i]}">${escape(t.label)}</a>`
function card(p,showTopic=true){
  return `<a class="story" href="/blogs/${p.slug}">${showTopic?tag(topics[p.topic].label):''}<h3>${escape(p.title)}</h3><p>${escape(p.excerpt)}</p><span class="read-more-btn-blue">Read more →</span></a>`
}
export function renderRecent(html,route){
  const cards=posts.filter(p=>p.topic>=0 && '/blogs/'+p.slug!==route)
    .slice(0,3).map(p=>card(p)).join('')
  // A shadow root preserves the original light DOM for Next.js hydration.
  const grid=JSON.stringify(`<link rel="stylesheet" href="/insights.css"><div id="library"><div class="stories">${cards}</div></div>`).replaceAll('<','\\u003c')
  return html.replace('</head>',()=>`<link rel="stylesheet" href="/insights.css">
    <script>
      document.addEventListener('DOMContentLoaded',()=>{
        const container=document.querySelector('.news-blogs-section-inner-blog-page .news-blogs-container')
        if(container) container.attachShadow({mode:'open'}).innerHTML=${grid}
      },{once:true})
    </script></head>`)
}
function service(t){
  return `<a href="/services/${t.path}">${t.service} →</a>`
}
function theme(t){
  return `<header class="ink theme-banner"><div class="banner-copy">
    <div class="crumb"><a href="/insights">Insights</a> / ${escape(t.label)}</div>
    ${tag('Theme')}<h1 class="big-heading-text-white">${escape(t.title)}</h1>
    <p class="text-white">${t.intro}</p>${t.detail?`<p class="text-white">${t.detail}</p>`:''}
  </div></header>
  <div class="bound theme-content">
    <h2>Articles in this theme</h2><div class="stories pair">${posts.filter(p=>t.posts.includes(p.slug)).map(p=>card(p,false)).join('')}</div>
    <aside><h3>${escape(t.question)}</h3>${service(t)}<a class="button-green" href="/contact">Talk to an expert ↗</a></aside>
    <h2>Frequently asked questions</h2>
    ${t.faq.map(([q,a],i)=>`<details ${i?'':'open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}
    <h3 class="others">Explore other themes</h3><div class="choices">${topics.map((v,i)=>v===t?'':link(v,i)).join('')}</div>
  </div>
  <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:t.faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))})}</script>`
}
function landing(){
  return `<header class="ink insights-banner"><div class="banner-copy">
    <h1 class="big-heading-text-white">SAP Access Management insights</h1>
    <p class="text-white">Practical perspectives on access risk, roles, audits, costs and the operating model behind SAP Access Management, written by S4Access specialists.</p>
  </div></header>
  <div class="bound">
    <div class="lookup" role="search" inert>
      <input type="search" id="query" aria-label="Search articles" placeholder="Search articles, topics or terms…" autocomplete="off" aria-controls="matches">
      <div id="matches" hidden></div>
    </div>
    ${tag('Browse by category')}<h2>Find answers by the problem you are solving</h2>
    <div class="themes">${topics.map((t,i)=>`<a href="${routes[i]}"><h3>${escape(t.title)}</h3><p>${t.summary}</p><span>Explore →</span></a>`).join('')}</div>
    <article class="feature"><img src="${image}" alt=""><div>${tag('Latest article')}<a class="topic" href="${routes[latest.topic]}">${topics[latest.topic].label}</a>
    <h2>${escape(latest.title)}</h2><p>${escape(latest.excerpt)}</p><a href="/blogs/${latest.slug}" class="button-green">Read article →</a></div></article>
    <section id="articles"><h2>All articles</h2>
    <div class="article-controls">
      <div class="choices">${['All categories',...topics.map(t=>t.label)].map((label,i)=>`<button aria-pressed="${!i}">${escape(label)}</button>`).join('')}</div>
      <label>Sort by <select><option>Latest first</option><option>Oldest first</option></select></label>
    </div>
    <template id="featured-card">${card(latest)}</template><button id="clear-results" hidden>Clear search ×</button><div id="status" role="status"></div><div class="stories">${posts.filter(p=>p.topic>=0&&p!==latest).map(p=>card(p)).join('')}</div>
    <button id="more" hidden>Load more articles</button></section>
  </div>
  <script type="application/json" id="catalog">${JSON.stringify({posts:posts.filter(p=>p.topic>=0),topics}).replaceAll('<','\\u003c')}</script>`
}
export function render(html,route){
  const t=topics[routes.indexOf(route)]
  const title=escape(t?.title||'SAP Access Management insights')
  const description=escape(t?.summary||'Explore practical articles on SAP access costs, AI, expertise, governance, segregation of duties and role design.')
  // The captured Next runtime would hydrate the old blog filter over this page.
  return html.replace(/<script\b[^>]*>.*?<\/script>/gs,'')
    .replace(/<title>.*?<\/title>/,`<title>${title} | S4Access</title>`)
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]*/g,'$1'+description)
    .replace(/(<meta property="og:title" content=")[^"]*/, '$1'+title)
    .replace(/<link rel="canonical"[^>]*>/,`<link rel="canonical" href="https://s4access.com${route}">`)
    .replace('</head>','<link rel="stylesheet" href="/insights.css"><script defer src="/insights.js"></script></head>')
    .replace(/<section class="insights-hero-section">.*?<\/section>/s,()=>`<main id="library">${t?theme(t):landing()}<div class="closing"><div class="bound"><h2>Let’s talk SAP Access.</h2><a href="/contact" class="button-green">Contact us ↗</a></div></div></main>`)
}
