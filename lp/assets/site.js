(() => {
  const form = document.querySelector('#quote form');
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
        const result = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(15000)
        });
        const data = await result.json();
        if (!result.ok || data.ok !== true) throw new Error(data.message || 'Please try again.');
        location.assign('../thank-you/');
      } catch {
        status.textContent = 'We couldn’t confirm your enquiry. Please try again or call +91 97177 10338.';
        button.disabled = false;
        button.textContent = 'Request My Quote';
      }
    });
  }
  document.querySelectorAll('[data-contact]').forEach(link => {
    link.addEventListener('click', () => {
      (window.dataLayer ||= []).push({ event: 'lp_contact_click', contact_method: link.dataset.contact, landing_city: 'noida' });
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
