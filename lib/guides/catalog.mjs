// Private catalog. Only the public guide IDs are returned by the availability endpoint.
export const guides = [
  {
    "id": "they-went-quiet-now-what",
    "title": "They Went Quiet. Now What?",
    "file": "They-Went-Quiet-Now-What.pdf",
    "product": "prod_VnWXl5e7NlcGQb",
    "price": "price_0UlvUmV7JdedxehDTv66n7d1"
  },
  {
    "id": "earn-the-second-call",
    "title": "Earn the Second Call",
    "file": "Earn-the-Second-Call.pdf",
    "product": "prod_VnWYn617QyfHfL",
    "price": "price_0UlvUvV7JdedxehDdcKoVGzi"
  },
  {
    "id": "who-can-actually-say-yes",
    "title": "Who Can Actually Say Yes?",
    "file": "Who-Can-Actually-Say-Yes.pdf",
    "product": "prod_VnWYpxqec1A3U7",
    "price": "price_0UlvV0V7JdedxehDlmqFNSzx"
  },
  {
    "id": "the-deal-update-your-vp-will-read",
    "title": "The Deal Update Your VP Will Read",
    "file": "The-Deal-Update-Your-VP-Will-Read.pdf",
    "product": "prod_VnWYOLB1a7VNTs",
    "price": "price_0UlvV3V7JdedxehDH7oF9lIe"
  },
  {
    "id": "run-the-room",
    "title": "Run the Room",
    "file": "Run-the-Room.pdf",
    "product": "prod_VnWYRJvt7iuClY",
    "price": "price_0UlvVAV7JdedxehD1ISE2XVH"
  },
  {
    "id": "make-the-1-1-count",
    "title": "Make the 1:1 Count",
    "file": "Make-the-1-1-Count.pdf",
    "product": "prod_VnWY71yt5l1aJv",
    "price": "price_0UlvVGV7JdedxehDaBaJ27Kv"
  },
  {
    "id": "why-did-it-slip-again",
    "title": "Why Did It Slip Again?",
    "file": "Why-Did-It-Slip-Again.pdf",
    "product": "prod_VnWYeXO65ZJaBg",
    "price": "price_0UlvVKV7JdedxehD1hPGA52B"
  },
  {
    "id": "missed-quota-now-what",
    "title": "Missed Quota. Now What?",
    "file": "Missed-Quota-Now-What.pdf",
    "product": "prod_VnWYJo0kjgoxOe",
    "price": "price_0UlvVOV7JdedxehDt2nwMAMs"
  },
  {
    "id": "you-got-the-job-now-what",
    "title": "You Got the Job. Now What?",
    "file": "You-Got-the-Job-Now-What.pdf",
    "product": "prod_VnWYdAELJGwEhd",
    "price": "price_0UlvVVV7JdedxehDQaGZ6QUv"
  },
  {
    "id": "yesterdays-peer-todays-boss",
    "title": "Yesterday’s Peer. Today’s Boss.",
    "file": "Yesterdays-Peer-Todays-Boss.pdf",
    "product": "prod_VnWYiIpr3wSvE5",
    "price": "price_0UlvVZV7JdedxehDWgHeyIrl"
  }
]
export const byId = id => guides.find(g => g.id === id)
export const amount = 499
export const origin = 'https://www.frankmesa.com'
export const brand = origin + '/apple-touch-icon.png'
export const collection = 'frankmesa_guides'
export const marker = guide => 'released/' + guide.id + '.json'
export const edition = (guide, digest) => 'editions/' + digest + '/' + guide.file
export const isDigest = value => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value)
