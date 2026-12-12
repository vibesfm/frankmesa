(() => {
  const announce = document.querySelector('.announcement');
  const filters = document.querySelector('.filters');
  const cards = document.querySelectorAll('.guide-card');
  filters.hidden = false;
  filters.addEventListener('click', event => {
    const current = event.target.closest('button');
    if (!current) return;
    filters.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button === current));
    });
    let count = 0;
    for (const card of cards) {
      card.hidden = current.textContent !== 'All' && card.dataset.category !== current.textContent;
      if (!card.hidden) count++;
    }
    announce.textContent = count + ' guides shown.';
  });

  const dialog = document.querySelector('dialog');
  if (dialog.showModal) {
    const image = dialog.querySelector('img');
    document.querySelectorAll('[data-preview]').forEach(link => {
      link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        image.alt = link.querySelector('img')?.alt || 'Decision map for choosing a follow-up email. The five stages and questions are listed on this page.';
        image.src = link.href;
        dialog.showModal();
      });
    });
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  }

  const status = document.querySelector('.purchase-status')
  const pending = new Map()
  async function loadGuides() {
    try {
      const res = await fetch('/api/guides', {cache:'no-store'})
      if (!res.ok) return
      const ids = new Set(await res.json())
      for (const item of document.querySelectorAll('[data-guide]')) {
        const button = item.querySelector('[data-buy]')
        const label = item.querySelector('[data-wait]')
        const ready = ids.has(item.id)
        label.hidden = ready
        button.hidden = !ready
        button.disabled = !ready
      }
    } catch { /* The static page is still a working preview. */ }
  }

  for (const button of document.querySelectorAll('[data-buy]')) {
    button.addEventListener('click', async () => {
      const id = button.closest('[data-guide]').id
      button.disabled = true
      button.textContent = 'Opening Stripe…'
      status.hidden = true
      try {
        if (!pending.has(id)) pending.set(id, crypto.randomUUID())
        const res = await fetch('/api/guides/checkout', {
          method: 'POST', headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({id, attempt:pending.get(id)}),
        })
        if (!res.ok) throw new Error()
        const {url} = await res.json()
        if (new URL(url).origin !== 'https://checkout.stripe.com') throw new Error()
        pending.delete(id)
        location.assign(url)
      } catch {
        button.disabled = false
        button.textContent = 'Buy PDF'
        button.after(status)
        status.textContent = 'Checkout is unavailable. Please try again in a moment.'
        status.hidden = false
      }
    })
  }
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      for (const button of document.querySelectorAll('[data-buy]')) button.textContent = 'Buy PDF'
      loadGuides()
    }
  })
  loadGuides()

  if (!navigator.clipboard?.writeText) return;
  for (const button of document.querySelectorAll('[data-copy]')) {
    const text = document.getElementById(button.dataset.copy);
    const label = button.textContent;
    let timer;
    button.hidden = false;
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(text.innerText.replace('Subject · ', 'Subject: '));
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Select the text above to copy';
      }
      announce.textContent = button.textContent;
      timer = setTimeout(() => { button.textContent = label; }, 3200);
    });
  }
})();
