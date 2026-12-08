(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
    }));
  }

  const sizeSelect = document.getElementById('product-size');
  document.querySelectorAll('.select-product').forEach(button => {
    button.addEventListener('click', () => {
      if (sizeSelect) sizeSelect.value = button.dataset.size || '';
      document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' });
      document.getElementById('quantity')?.focus({ preventScroll: true });
    });
  });

  const form = document.getElementById('order-form');
  const status = document.getElementById('form-status');
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const size = String(data.get('size') || '');
      const quantity = String(data.get('quantity') || '1');
      const type = String(data.get('type') || '');
      const details = String(data.get('message') || '').trim();
      const selected = sizeSelect?.selectedOptions[0];
      const price = selected?.dataset.price;
      const lines = [
        'Hi KLEANOX! I would like to make an enquiry.',
        name ? `Name: ${name}` : '',
        `Product: ${size}`,
        `Quantity: ${quantity}`,
        price ? `Listed price: J$${price} per bottle` : '',
        `Enquiry type: ${type}`,
        details ? `Additional details: ${details}` : '',
        '',
        'Please confirm availability and order arrangements. Thank you.'
      ].filter(Boolean);
      const url = `https://wa.me/18762909805?text=${encodeURIComponent(lines.join('\n'))}`;
      if (status) status.textContent = 'Opening WhatsApp with your enquiry. Review and send the message there.';
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();