import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {render,routes,redirect} from '../insights/render.mjs'
import {topics} from '../insights/topics.mjs'

const source = readFileSync('capture/pages/insights/index.html','utf8')
const index = render(source,'/insights')
const data = JSON.parse(index.split('id="catalog">')[1].split('</script>')[0])
const assigned = topics.flatMap(t=>t.posts)
assert.equal(assigned.length,23)
assert.equal(new Set(assigned).size,23)
assert.deepEqual(data.posts.map(p=>p.slug).sort(),assigned.sort())
assert(!assigned.includes('a-year-of-strong-growth-s4access'))
for(const post of data.posts){
  assert(post.body.length>500 && !post.body.includes('About s4access'))
  assert(index.includes('href="/blogs/'+post.slug+'"'))
}
for(const [i,t] of topics.entries()){
  assert.equal(redirect(t.title),routes[i])
  assert(existsSync('capture/pages/services/'+t.path+'/index.html'))
  const html = render(source,routes[i])
  assert(html.includes('rel="canonical" href="https://s4access.com'+routes[i]+'"'))
  const links = [...html.matchAll(/class="story" href="\/blogs\/([^"]+)"/g)]
  assert.deepEqual(links.map(m=>m[1]).sort(),[...t.posts].sort())
  const faq = JSON.parse(html.split('type="application/ld+json">')[1].split('</script>')[0])
  assert.equal(faq.mainEntity.length,t.faq.length)
}
console.log('Verified all 23 article assignments, theme pages, services, canonicals and FAQ data.')
