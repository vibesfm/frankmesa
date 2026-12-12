async (page) => {
  const origin='https://www.frankmesa.com';
  const slugs=['building-small-products-without-unnecessary-subscriptions-or-complexity','what-25-years-in-business-taught-me-before-becoming-a-founder'];
  const cases=[...['/frank','/frank/','/frank/index.html','/frank/index.html/'].map(p=>[origin+p,origin+'/']),...['/frank/privacy.html','/frank/privacy.html/','/frank/privacy','/frank/privacy/','/privacy/'].map(p=>[origin+p,origin+'/privacy']),...slugs.flatMap(s=>[...['.html','.html/','','/'].map(end=>[origin+'/frank/writing/'+s+end,origin+'/writing/'+s]),[origin+'/writing/'+s+'/',origin+'/writing/'+s]]),...['/','/writing/'+slugs[0],'/privacy'].map(p=>['https://frankmesa.com'+p,origin+p])];
  const results=[];
  for(const [url,target] of cases){
    const response=await page.goto(url,{waitUntil:'domcontentloaded'});
    const chain=[];
    for(let request=response.request();request;request=request.redirectedFrom()) {const r=await request.response();chain.unshift({url:request.url(),status:r.status()});}
    const pass=chain.length===2&&chain[0].status===308&&chain[1].status===200&&page.url()===target;
    results.push({url,pass,chain});
  }
  for(const route of ['/',...slugs.map(s=>'/writing/'+s),'/privacy','/old','/missing-aeo-check','/llms.txt','/blog','/sitemap.xml']){
    const response=await page.goto(origin+route,{waitUntil:'domcontentloaded'});
    const data=await page.evaluate(()=>({titles:[...document.querySelectorAll('title')].map(n=>n.textContent),descriptions:[...document.querySelectorAll('meta[name="description"]')].map(n=>n.content),canonical:document.querySelector('link[rel="canonical"]')?.href,robots:document.querySelector('meta[name="robots"]')?.content,h1:document.querySelectorAll('h1').length,graph:[...document.querySelectorAll('script[type="application/ld+json"]')].map(n=>JSON.parse(n.textContent)),products:[...document.querySelectorAll('.product-row h3')].map(n=>n.textContent),text:document.body.innerText.slice(0,300)}));
    const headers=await response.allHeaders();
    const extra=await page.evaluate(()=>({published:[...document.querySelectorAll('time')].map(n=>({date:n.dateTime,text:n.textContent})),share:document.querySelector('meta[property="og:image"]')?.content}));
    results.push({route,status:response.status(),contentType:headers['content-type'],security:{nosniff:headers['x-content-type-options'],referrer:headers['referrer-policy'],csp:headers['content-security-policy']},...data,...extra});
  }
  for(const route of ['/favicon.ico','/apple-touch-icon.png','/frank/assets/frank-mesa-share-signed.jpg','/robots.txt']) {
    const response=await page.goto(origin+route,{waitUntil:'domcontentloaded'});const headers=await response.allHeaders();
    const data=await page.evaluate(()=>({image:[...document.images].map(n=>({width:n.naturalWidth,height:n.naturalHeight,loaded:n.complete})),body:document.body.innerText.slice(0,1000)}));
    results.push({route,status:response.status(),contentType:headers['content-type'],bytes:(await response.body()).length,...data});
  }
  for(const url of ['http://frankmesa.com/','http://www.frankmesa.com/']) {
    const response=await page.goto(url,{waitUntil:'domcontentloaded'});const chain=[];
    for(let request=response.request();request;request=request.redirectedFrom()){const r=await request.response();chain.unshift({url:request.url(),status:r?.status()});}
    results.push({httpCheck:url,final:page.url(),status:response.status(),chain});
  }
  for(const url of ['https://franklyaf.com/','https://digital.franklyaf.com/','https://apps.franklyaf.com/','https://partnerships.franklyaf.com/']) {
    const response=await page.goto(url,{waitUntil:'domcontentloaded'});
    const links=await page.evaluate(()=>({person:[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(n=>{const data=JSON.parse(n.textContent);return data['@graph']||[data]}).filter(n=>n['@type']==='Person'),founderLinks:[...document.querySelectorAll('a[href*="frankmesa.com"]')].map(n=>n.href)}));
    results.push({family:url,status:response.status(),...links});
  }
  return results;
}
