(async () => {
  const params = new URLSearchParams(location.hash.slice(1))
  const session = params.get('session')
  const message = document.querySelector('#message')
  const button = document.querySelector('main button')
  const title = document.querySelector('h1')
  let key = params.get('key')
  if (session && /^cs_live_[a-zA-Z0-9]+$/.test(session)) {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(session))
    key = Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('')
    history.replaceState(null, '', '#key=' + key)
  }
  if (!/^[0-9a-f]{64}$/.test(key || '')) {
    message.textContent = 'Please open the private link in your purchase email.'
    return
  }
  const request = check => fetch('/api/guides/download', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({key,check}), cache:'no-store',
  })
  for (let i = 0; i < (session ? 7 : 1); i++) {
    try {
      const response = await request(true)
      if (response.ok) {
        const info = await response.json()
        title.textContent = info.title
        message.textContent = 'Thanks for your purchase. Save a copy of your PDF within seven days of payment.'
        button.hidden = false
        button.onclick = async () => {
          button.disabled = true
          try {
            const pdf = await request(false)
            if (!pdf.ok || pdf.headers.get('content-type') !== 'application/pdf') throw new Error()
            const link = document.createElement('a')
            link.href = URL.createObjectURL(await pdf.blob())
            link.download = info.file
            link.click()
            setTimeout(() => URL.revokeObjectURL(link.href), 60000)
            message.textContent = 'Your download has started. You can use the same link again within seven days of payment.'
          } catch {
            message.textContent = 'Your download could not start. Try again or contact Frank for help.'
          } finally { button.disabled = false }
        }
        return
      }
    } catch { /* A webhook can arrive after the redirect. */ }
    if (session) await new Promise(resolve => setTimeout(resolve, 2500))
  }
  message.textContent = session
    ? 'Your payment may still be processing. We’ll email your private link when it clears. Please don’t pay again.'
    : 'This private link is unavailable or has expired. Contact Frank if you need a fresh copy.'
})()
