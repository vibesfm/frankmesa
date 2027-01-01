import assert from 'node:assert/strict';
import fs from 'node:fs';

const base = process.env.SEO_CHECK_BASE || 'http://localhost:3126';
const origin = 'https://www.frankmesa.com';
const slugs = ['building-small-products-without-unnecessary-subscriptions-or-complexity','what-25-years-in-business-taught-me-before-becoming-a-founder'];
const redirects = [
  ...['/frank','/frank/','/frank/index.html','/frank/index.html/'].map(p=>[p,'/']),
  ...['/frank/privacy.html','/frank/privacy.html/','/frank/privacy','/frank/privacy/','/privacy/'].map(p=>[p,'/privacy']),
  ...slugs.flatMap(s=>[...['.html','.html/','','/'].map(suffix=>[`/frank/writing/${s}${suffix}`,`/writing/${s}`]),[`/writing/${s}/`,`/writing/${s}`]]),
];
const evidence=[];
for (const [source,target] of redirects) {
  const r=await fetch(base+source,{redirect:'manual'});
  assert.equal(r.status,308,source); assert.equal(r.headers.get('location'),origin+target,source);
  evidence.push(`${r.status} ${source} -> ${r.headers.get('location')}`);
}
for (const route of ['/',...slugs.map(s=>'/writing/'+s)]) {
  const r=await fetch(base+route); assert.equal(r.status,200,route);
  const html=await r.text(); assert.ok(html.includes(`rel="canonical" href="${origin}${route}"`),route);
  assert.equal([...html.matchAll(/<h1\b/g)].length,1,route);
  const graph=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
  const person=graph.find(n=>n['@type']==='Person');assert.equal(person.url,origin+'/');
  assert.equal(graph.find(n=>n['@type']==='Organization').legalName,'Frankly LLC');
  if(route!=='/') assert.equal(graph.find(n=>n['@type']==='BlogPosting').author['@id'],person['@id']);
  else assert.ok(html.includes('<h3>I’m Going Now</h3>'));
  evidence.push(`200 ${route}: self-canonical, one H1, connected entity graph`);
}
for(const route of ['/privacy','/old']) {
  const r=await fetch(base+route);assert.equal(r.status,200);assert.match(await r.text(),/noindex/);evidence.push(`200 ${route}: noindex`);
}
const missing=await fetch(base+'/missing-aeo-check');assert.equal(missing.status,404);
const html=await missing.text();const titles=[...html.matchAll(/<title>(.*?)<\/title>/g)].map(m=>m[1]);
assert.deepEqual(titles,['Page not found | Frank Mesa']);assert.equal([...html.matchAll(/<meta name="description"/g)].length,1);assert.ok(!html.includes('Commercial Talent'));assert.match(html,/noindex/);
evidence.push(`404: ${JSON.stringify(titles)}, noindex, no Commercial Talent metadata`);
const llms=await fetch(base+'/llms.txt');assert.equal(llms.status,200);assert.match(llms.headers.get('content-type'),/^text\/plain/);
assert.ok((await llms.text()).includes('Frankly LLC'));evidence.push('200 /llms.txt: text/plain');
assert.equal((await fetch(base+'/blog')).status,410);evidence.push('410 /blog');
const sitemap=await (await fetch(base+'/sitemap.xml')).text();assert.equal([...sitemap.matchAll(/<loc>/g)].length,3);assert.equal([...sitemap.matchAll(/<lastmod>\d{4}-\d{2}-\d{2}.*?<\/lastmod>/g)].length,3);
evidence.push('Sitemap: three public URLs; three verified modification dates');
fs.mkdirSync('docs',{recursive:true});fs.writeFileSync('docs/seo-local-verification-20261113.txt',evidence.join('\n')+'\n');
console.log(evidence.join('\n'));
