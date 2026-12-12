(() => {
  'use strict';

  document.querySelectorAll('[data-year]').forEach((element) => {
    element.textContent = new Date().getFullYear();
  });

  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');
  const closeMenu = (restoreFocus = false) => {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.querySelector('.menu-label').textContent = 'Menu';
    nav.classList.remove('is-open');
    if (restoreFocus) toggle.focus();
  };
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
      nav.classList.toggle('is-open', open);
    });
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') closeMenu(true);
    });
    document.addEventListener('click', (event) => {
      if (!event.target.closest('.site-header')) closeMenu();
    });
    document.addEventListener('focusin', (event) => {
      if (!event.target.closest('.site-header')) closeMenu();
    });
    window.matchMedia('(min-width: 981px)').addEventListener('change', () => closeMenu());
  }

  // Highlight the current section and track reading progress on essays.
  const progress = document.querySelector('.reading-progress');
  const article = document.querySelector('.article-body');
  const sections = [...document.querySelectorAll('main > section, .article-body h2[id]')];
  const links = document.querySelectorAll('.primary-nav a[href^="#"], .article-contents a');
  if (progress || links.length) {
    let active;
    const updatePosition = () => {
      const marker = document.querySelector('.site-header').offsetHeight + 60;
      let current;
      for (const section of sections) {
        if (section.getBoundingClientRect().top > marker) break;
        current = section;
      }
      if (active !== current) {
        active = current;
        for (const link of links) {
          if (active?.id && link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        }
      }
      if (progress && article) {
        const end = article.getBoundingClientRect().bottom + scrollY - innerHeight;
        progress.style.transform = 'scaleX(' + Math.min(1, scrollY / Math.max(1, end)) + ')';
      }
    };
    updatePosition();
    window.addEventListener('scroll', updatePosition, { passive: true });
    window.addEventListener('resize', updatePosition);
    window.addEventListener('load', updatePosition);
  }

  const copy = document.querySelector('.copy-email');
  if (copy && navigator.clipboard?.writeText) {
    copy.hidden = false;
    const address = document.querySelector('.direct-email a').href.slice('mailto:'.length);
    const result = document.querySelector('.copy-status');
    let timer;
    copy.addEventListener('click', async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(address);
        result.textContent = 'Copied';
      } catch {
        result.textContent = 'Select and copy the address above.';
      }
      timer = setTimeout(() => { result.textContent = ''; }, 3500);
    });
  }

  const form = document.querySelector('#contact-form');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const body = [
        'Hi Frank,', '', String(data.get('message')).trim(), '',
        `Name: ${String(data.get('name')).trim()}`,
        `Email: ${String(data.get('email')).trim()}`,
        ...(String(data.get('company')).trim() ? [`Company: ${String(data.get('company')).trim()}`] : []),
        `Reason: ${data.get('reason')}`
      ].join('\r\n');
      const subject = `${data.get('reason')} — ${String(data.get('name')).trim()}`;
      const mailto = `mailto:frank@franklyaf.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const status = document.querySelector('#form-status');
      status.textContent = 'Review and send the draft in your email app. If it didn’t open, copy your message and email frank@franklyaf.com directly.';
      window.location.href = mailto;
    });
  }
})();
