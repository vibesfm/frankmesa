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
