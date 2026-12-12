import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { guides, collection, brand, origin } from '../lib/guides/catalog.mjs'
import { checkoutParams, paidGuide, fulfill, hash, access, orderPath } from '../lib/guides/orders.mjs'
import { configured } from '../lib/guides/services.mjs'
import { POST as webhook } from '../app/api/guides/webhook/route.js'
import Stripe from 'stripe'

const digest = hash('first edition')
const now = Math.floor(Date.now()/1000)
function fixture(g = guides[0]) {
  const payment = {
    id:'cs_test_example', metadata:checkoutParams(g, digest).metadata,
    amount_total:499, amount_subtotal:499, currency:'usd', mode:'payment',
    status:'complete', livemode:false, payment_status:'paid', customer_details:{email:'test@example.test'},
    line_items:{data:[{quantity:1,price:{id:g.price, product:g.product}}]},
    payment_intent:{latest_charge:{paid:true, refunded:false, disputed:false, amount_refunded:0}},
  }
  const event = { created:now, livemode:false, type:'checkout.session.completed', data:{object:payment} }
  const db = new Map()
  const sent = []
  const api = {
    live:false, read:async k => db.get(k), write:async (k,v) => db.set(k,v),
    session:async () => payment, send:async (...args) => sent.push(args),
  }
  return {payment, event, db, sent, api, token:hash(payment.id)}
}

test('All ten titles, files, Stripe prices and purchase controls are distinct and held by default', () => {
  const html = readFileSync('public/frank/guides.html','utf8')
  for (const key of ['id','title','file','product','price']) assert.equal(new Set(guides.map(g=>g[key])).size,10)
  assert.equal((html.match(/data-buy/g)||[]).length,10)
  for (const g of guides) {
    assert.ok(html.includes('data-guide id="' + g.id + '"'))
    assert.ok(html.includes('aria-label="Buy ' + g.title + ' PDF for $4.99 USD" hidden disabled'))
    assert.throws(()=>checkoutParams(g,null))
    const params = checkoutParams(g,digest)
    assert.deepEqual(params.line_items,[{price:g.price,quantity:1}])
    assert.equal(params.branding_settings.logo.url,brand)
    assert.equal(params.cancel_url,origin+'/guides#'+g.id)
    assert.equal(params.metadata.collection,collection)
  }
  assert.ok(!readFileSync('app/sitemap.ts','utf8').includes('/guides'))
  assert.ok(html.includes('noindex, nofollow, noarchive'))
})

test('Each purchase grants only its edition, even after retry or a new release',async()=>{
  for (const g of guides) {
    const {event,api,token,sent,payment}=fixture(g)
    assert.equal(await access(token,api),null)
    await fulfill(event,api)
    await fulfill({...event,type:'checkout.session.async_payment_succeeded'},api)
    assert.deepEqual(sent,[['test@example.test',g,token]])
    assert.deepEqual(await access(token,api),{guide:g,digest})
    payment.metadata.digest=hash('changed')
    assert.equal(await access(token,api),null)
  }
})

test('Ignore unpaid, failed, unrelated and wrong mode events. Fulfill only on paid async success',async()=>{
  const {event,api,db,payment}=fixture()
  await fulfill({...event,livemode:true},api)
  await fulfill({...event,type:'checkout.session.async_payment_failed'},api)
  payment.metadata.collection='other'
  await fulfill(event,api)
  payment.metadata.collection=collection
  payment.payment_status='unpaid'
  await fulfill(event,api)
  assert.equal(db.size,0)
  payment.payment_status='paid'
  await fulfill({...event,type:'checkout.session.async_payment_succeeded'},api)
  assert.equal(db.size,1)
})

test('Mismatched products, quantities, currency, mode, totals and editions fail closed',()=>{
  const {payment:p}=fixture()
  for(const override of [{amount_total:1},{mode:'subscription'},{currency:'gbp'},{status:'open'},
    {line_items:{data:[]}},{line_items:{data:[{quantity:2,price:{id:guides[0].price}}]}},
    {metadata:{...p.metadata,guide:guides[1].id}},{metadata:{...p.metadata,digest:'../private'}}])
    assert.equal(paidGuide({...p,...override}),null)
})

test('Reject expired, malformed, unknown, refunded and disputed downloads',async()=>{
  const {event,api,db,token,payment}=fixture()
  await fulfill(event,api)
  for(const k of ['../../',undefined,hash('unknown')]) assert.equal(await access(k,api),null)
  const c=payment.payment_intent.latest_charge
  for(const prop of ['refunded','disputed','amount_refunded']){
    const value=c[prop]; c[prop]=1
    assert.equal(await access(token,api),null)
    c[prop]=value
  }
  db.get(orderPath(token)).expires=now-1
  assert.equal(await access(token,api),null)
})

test('Email failure is retryable without losing the download or extending access',async()=>{
  const {event,api,db,token,sent}=fixture()
  await assert.rejects(fulfill(event,{...api,send:async()=>{throw Error('timeout')}}))
  const expires=db.get(orderPath(token)).expires
  assert.ok(await access(token,api))
  await fulfill({...event,created:now+10},api)
  assert.equal(db.get(orderPath(token)).expires,expires)
  assert.equal(sent.length,1)
})

test('Webhook authenticates raw bytes before processing any event',async()=>{
  assert.equal(configured(),false)
  const secret='whsec_'+hash('local simulation')
  process.env.GUIDES_WEBHOOK_SECRET=secret
  const payload=JSON.stringify({data:{object:{metadata:{collection:'other'}}}})
  const signature=Stripe.webhooks.generateTestHeaderString({payload,secret})
  const post=body=>webhook(new Request(origin,{method:'POST',body,headers:{'stripe-signature':signature}}))
  assert.equal((await post(payload+' ')).status,400)
  assert.equal((await post(payload)).status,200)
  delete process.env.GUIDES_WEBHOOK_SECRET
})
