(() => {
  const city = ['delhi', 'gurugram', 'faridabad', 'delhi-ncr'].includes(document.body.dataset.city) ? document.body.dataset.city : 'noida';
  const form = document.querySelector('#quote form');
  const quoteDialog = document.querySelector('#quote-dialog');
  const projectDialog = document.querySelector('#project-dialog');
  const exitDialog = document.querySelector('#exit-dialog');
  const originalFormParent = form?.parentElement;
  const descriptions = {
    'leela-urja': 'Hospitality interiors for The Leela in Delhi.',
    'leela-bistro': 'A hospitality design-and-build project in New Delhi.',
    'punjabi-adda': 'Restaurant interiors designed and built in New Delhi.',
    narnee: 'A retail interiors project in New Delhi.',
    'myovatec-surgical-systems': 'A 3,500 sq ft healthcare fit-out in Greater Kailash, New Delhi.',
    'rasoi-stories': 'A restaurant design-and-build project in Faridabad.',
    paras: 'A 10,000 sq ft office design-and-build project in Gurugram.',
    'work-junction-co-working': 'An 8,000 sq ft coworking office in Gurugram.',
    havells: 'A retail design-and-build project in Gurugram.',
    'shilla-sd-bio': 'General contracting for a 60,000 sq ft innovation centre in Manesar.',
    'reise-moto': 'A multi-city retail programme with Gurugram among the published locations.',
    magicbricks: 'A contemporary workplace with space for focused work, meetings and collaboration.',
    innovatiview: 'A commercial office fit-out delivered by Greystone in Noida.',
    invia: 'A Noida office fit-out with a dedicated reception and workplace interiors.',
    jaipuria: 'A design-and-build office fit-out for Jaipuria in Noida.',
    ais: 'A Noida office fit-out with a branded reception.',
    'kailash-hospital': 'Healthcare interiors delivered through Greystone’s design-and-build service.'
  };
  for (const dialog of [quoteDialog, projectDialog, exitDialog].filter(Boolean)) {
    dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
  }
  quoteDialog?.addEventListener('close', () => {
    if (!quoteDialog.open && form && originalFormParent) originalFormParent.append(form);
  });
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.getAttribute('href') === '#quote' && form && quoteDialog?.showModal) {
      event.preventDefault();
      if (projectDialog?.open) projectDialog.close();
      if (exitDialog?.open) exitDialog.close();
      if (!quoteDialog.open) {
        quoteDialog.querySelector('.dialog-form').append(form);
        quoteDialog.showModal();
      }
      return;
    }
    if (!link.hasAttribute('data-project') || !projectDialog?.showModal) return;
    const card = link.closest('article');
    const photo = card?.querySelector('img');
    const title = card?.querySelector('h3')?.textContent;
    if (!photo || !title) return;
    event.preventDefault();
    const slug = link.pathname.split('/').filter(Boolean).at(-1);
    const dialogPhoto = projectDialog.querySelector('.dialog-photo');
    dialogPhoto.src = photo.currentSrc || photo.src;
    dialogPhoto.alt = photo.alt || title;
    projectDialog.querySelector('h2').textContent = title;
    projectDialog.querySelector('.dialog-project-meta').textContent = card.querySelector('.card-copy p, .feature-facts')?.innerText || '';
    projectDialog.querySelector('.dialog-project-description').textContent = descriptions[slug] || '';
    projectDialog.querySelector('.project-external').href = link.href;
    projectDialog.showModal();
  });
  const exitKey = 'greystone_' + city + '_exit_seen';
  let exitSeen = false;
  let submitted = false;
  try { exitSeen = sessionStorage.getItem(exitKey) === '1'; } catch {}
  function rememberExit() {
    exitSeen = true;
    try { sessionStorage.setItem(exitKey, '1'); } catch {}
  }
  exitDialog?.querySelector('[data-dismiss-exit]').addEventListener('click', () => exitDialog.close());
  document.documentElement.addEventListener('pointerleave', (event) => {
    if (!exitDialog?.showModal || exitSeen || submitted || event.pointerType !== 'mouse' ||
        event.clientY > 8 || event.relatedTarget || window.scrollY < 160 ||
        document.visibilityState !== 'visible' || document.querySelector('dialog[open]')) return;
    const formHasDraft = ['name', 'email', 'phone', 'company'].some(name =>
      Boolean(form?.elements.namedItem(name)?.value.trim()));
    if (formHasDraft) return;
    rememberExit();
    exitDialog.showModal();
  });
  const logoButton = document.querySelector('.logo-motion');
  if (logoButton) {
    logoButton.dataset.ready = '';
    logoButton.addEventListener('click', () => {
      const paused = document.querySelector('.logos').toggleAttribute('data-paused');
      logoButton.setAttribute('aria-pressed', String(paused));
      logoButton.textContent = paused ? 'Resume logos' : 'Pause logos';
    });
  }
  const trackingKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'gclid', 'gbraid', 'wbraid'];
  const query = new URLSearchParams(location.search);
  if (form) {
    form.noValidate = false;
    for (const key of trackingKeys) {
      const value = query.get(key);
      if (!value) continue;
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = key;
      input.value = value.slice(0, 200);
      form.append(input);
    }
    if (globalThis.crypto?.randomUUID) form.elements.submission_id.value = crypto.randomUUID();
    const button = form.querySelector('button[type=submit]');
    const status = form.querySelector('.form-status');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (button.disabled) return;
      button.disabled = true;
      button.textContent = 'Sending…';
      status.textContent = '';
      try {
        if (form.hasAttribute('data-preview')) {
          await new Promise(resolve => setTimeout(resolve, 250));
          submitted = true;
          rememberExit();
          location.assign('./thank-you/');
          return;
        }
        const result = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(15000)
        });
        const data = await result.json();
        if (!result.ok || data.ok !== true) throw new Error(data.message || 'Please try again.');
        submitted = true;
        rememberExit();
        location.assign(city === 'noida' ? '../thank-you/' : '../thank-you/?city=' + city);
      } catch {
        status.textContent = 'We couldn’t confirm your enquiry. Please try again or call +91 97177 10338.';
        button.disabled = false;
        button.textContent = 'Request My Quote';
      }
    });
  }
  document.querySelectorAll('[data-contact]').forEach(link => {
    link.addEventListener('click', () => {
      (window.dataLayer ||= []).push({ event: 'lp_contact_click', contact_method: link.dataset.contact, landing_city: city });
    });
  });
  addEventListener('pageshow', event => {
    if (!event.persisted || !form) return;
    const button = form.querySelector('button[type=submit]');
    button.disabled = false;
    button.textContent = 'Request My Quote';
    if (globalThis.crypto?.randomUUID) form.elements.submission_id.value = crypto.randomUUID();
  });
})();
