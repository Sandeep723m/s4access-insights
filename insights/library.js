const one = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
one('.mobile-menu-toggle').onclick = event => {
  const open = one('.mobile-nav-menu').classList.toggle('open')
  event.currentTarget.classList.toggle('open',open)
  event.currentTarget.setAttribute('aria-expanded',open)
}
const tabs=all('.megamenu-category-item')
tabs.forEach((tab,index)=>{
  tab.tabIndex=0
  tab.onmouseenter=tab.onfocus=tab.onclick=()=>{
    tabs.forEach(item=>item.classList.toggle('active',item===tab))
    all('.megamenu-services-content').forEach((panel,i)=>panel.style.display=i===index?'block':'none')
  }
})
if(one('#catalog')) setupLibrary()

function setupFloatingSearch(field,popup){
  const dock=field.closest('.lookup')
  const section=dock.parentElement
  const footer=one('footer')
  const nav=all('nav')
  const viewport=window.visualViewport
  let frame
  function update(){
    frame=null
    const height=viewport?.height??innerHeight
    const offset=viewport?.offsetTop??0
    const keyboard=Math.max(0,innerHeight-height-offset)
    const top=Math.max(offset,...nav.map(el=>el.getBoundingClientRect().bottom))
    dock.style.setProperty('--keyboard',keyboard+'px')
    dock.style.setProperty('--visible-height',Math.max(0,height+offset-top)+'px')

    // Use layout coordinates for the scroll range so opening the keyboard
    // does not move the trigger past a focused field.
    const inContent=scrollY>0 && section.getBoundingClientRect().top<=innerHeight*.5
    const show=inContent && footer.getBoundingClientRect().top>innerHeight
    if(show===!dock.inert)return
    if(!show){
      popup.hidden=true
      if(dock.contains(document.activeElement))document.activeElement.blur()
    }
    dock.inert=!show
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(update)
  }
  for(const target of [window,viewport]){
    target?.addEventListener('scroll',schedule,{passive:true})
    target?.addEventListener('resize',schedule)
  }
  new ResizeObserver(schedule).observe(one('#library'))
  update()
}

function setupLibrary(){
  const {topics,posts}=JSON.parse(one('#catalog').textContent)
  const field=one('#query'), popup=one('#matches'), grid=one('#articles .stories')
  setupFloatingSearch(field,popup)
  const more=one('#more'), heading=one('#articles h2'), sort=one('#articles select')
  const buttons=all('#articles .choices button')
  const cards=new Map(all('.stories a').map(el=>[el.pathname.split('/').pop(),el]))
  cards.set(posts[0].slug,one('#featured-card').content.firstElementChild)
  const groups=[['sod','segregation of duties','separation of duties'],['ai','artificial intelligence'],['authorisations','authorizations']]
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  let filter=-1,limit=6,query=''
  function search(q){
    const terms=groups.find(g=>g.includes(q.toLowerCase()))||[q.toLowerCase()]
    const find=text=>{
      const lower=text.toLowerCase()
      return terms.find(term=>term==='ai'||term==='sod'
        ? new RegExp('\\b'+term+'\\b').test(lower)
        : lower.includes(term))
    }
    const category=topics.findIndex(t=>find(t.label)||t.title.toLowerCase()===q.toLowerCase())
    const hits=[]
    for(const post of posts){
      const topic=topics[post.topic]
      const bodyTerm=find(post.body)
      const score=(find(post.title)?10:0)+(find(post.excerpt)?5:0)+(find(topic.title)?3:0)+(bodyTerm?1:0)
      if(!score)continue
      const source=find(post.excerpt)||!bodyTerm?post.excerpt:post.body
      const term=find(source)
      const at=term==='ai'||term==='sod'?source.toLowerCase().search(new RegExp('\\b'+term+'\\b')):term?source.toLowerCase().indexOf(term):0
      const start=Math.max(0,at-44),end=Math.max(start+122,at+(term?.length||0))
      const snippet=(start?'…':'')+escape(source.slice(start,at))+(term?'<mark>'+escape(source.slice(at,at+term.length))+'</mark>':'')+escape(source.slice(at+(term?.length||0),end))+(end<source.length?'…':'')
      hits.push({post,score,snippet})
    }
    return {category,hits:hits.sort((a,b)=>b.score-a.score)}
  }
  function draw(){
    const results=query?search(query).hits.map(h=>h.post):posts
    const list=results.filter(p=>filter<0?(query||p!==posts[0]):p.topic===filter)
    list.sort((a,b)=>sort.selectedIndex?a.date.localeCompare(b.date):b.date.localeCompare(a.date))
    grid.replaceChildren(...list.slice(0,limit).map(p=>cards.get(p.slug)))
    more.hidden=list.length<=limit
    heading.textContent=query?'Results for “'+query+'”':'All articles'
    one('#clear-results').hidden=!query
    one('#status').textContent=list.length?'':'No articles found. Try another term or category.'
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',i===filter+1))
  }
  function apply(){
    query=field.value.trim()
    popup.hidden=true
    filter=-1
    limit=6
    draw()
    if(query){
      heading.tabIndex=-1
      heading.focus({preventScroll:true})
      one('#articles').scrollIntoView()
    }
  }
  function suggest(){
    const q=field.value.trim()
    popup.hidden=!q
    if(!q){if(query) apply();return}
    const {category,hits}=search(q)
    const related=topics[category]||topics[hits[0]?.post.topic]
    popup.innerHTML=(category<0?'':`<small>Category</small><a class="match" href="/insights/${related.slug}">${escape(related.label)} →</a>`)+
      (hits.length?'<small>Articles</small>':'<small>No matches. Try a different term.</small>')+
      hits.slice(0,4).map(({post,snippet})=>`<a href="/blogs/${post.slug}"><small>${escape(topics[post.topic].label)}</small><strong>${escape(post.title)}</strong><span>${snippet}</span></a>`).join('')+
      (related?`<div><button>See all results (${hits.length}) →</button><a href="/services/${related.path}">${related.service} ↗</a></div>`:'')
    popup.scrollTop=0
    if(popup.querySelector('button')) popup.querySelector('button').onclick=apply
  }
  one('#clear-results').onclick=()=>{field.value='';apply();buttons[0].focus()}
  field.oninput=field.onfocus=suggest
  field.onkeydown=e=>{
    if(e.key==='Enter')apply()
    if(['ArrowDown','ArrowUp'].includes(e.key)&&!popup.hidden){e.preventDefault();popup.querySelector('a')?.focus()}
  }
  one('.lookup').onkeydown=e=>{if(e.key==='Escape'){field.focus();popup.hidden=true}}
  for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
    if(!e.target.closest('.lookup'))popup.hidden=true
  })
  buttons.forEach((button,i)=>button.onclick=()=>{filter=i-1;limit=6;draw()})
  sort.onchange=()=>{limit=6;draw()}
  more.onclick=()=>{limit+=6;draw();grid.children[limit-6]?.focus()}
  draw()
}
