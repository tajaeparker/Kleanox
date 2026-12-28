(() => {
  // KLEANOX Supabase connection. The publishable key is intended for browser use.
  const SUPABASE_URL = 'https://hsjgqsrrhjvurjethuxs.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_ut-NMskis4ak9heno0udjg__YZratG7';
  const supabaseClient = window.supabase?.createClient
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
    : null;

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

      // Open a tab immediately from the user's click so browser popup blockers
      // do not block WhatsApp after the database request completes.
      const whatsappWindow = window.open('about:blank', '_blank');

      // Save the enquiry in Supabase, then continue to WhatsApp.
      const saveEnquiry = async () => {
        if (!supabaseClient) {
          if (status) status.textContent = 'WhatsApp will open. The online enquiry database could not be reached; please try again later.';
          if (whatsappWindow) whatsappWindow.location.href = url;
          else window.location.href = url;
          return;
        }

        const submitButton = form.querySelector('[type="submit"]');
        if (submitButton) submitButton.disabled = true;
        if (status) status.textContent = 'Saving your enquiry...';

        try {
          const { error } = await supabaseClient
            .from('customer_enquiries')
            .insert([{
              customer_name: name || null,
              product_size: size,
              quantity: Number(quantity),
              enquiry_type: type,
              message: details || null,
              listed_unit_price_jmd: price ? Number(price) : null,
              source: 'kleanox_website'
            }]);

          if (error) throw error;
          if (status) status.textContent = 'Your enquiry was saved. WhatsApp will now open so you can send your message.';
        } catch (error) {
          console.error('KLEANOX enquiry save failed:', error);
          if (status) status.textContent = 'WhatsApp will open, but your enquiry could not be saved online. Please send your message there.';
        } finally {
          if (submitButton) submitButton.disabled = false;
          if (whatsappWindow) whatsappWindow.location.href = url;
          else window.location.href = url;
        }
      };

      saveEnquiry();
    });
  }
  const track = document.getElementById('gallery-track');
  const controls = document.querySelector('.gallery-controls');
  if (track && controls) {
    const [prev, next] = controls.querySelectorAll('button');
    const updateControls = () => {
      const max = track.scrollWidth - track.clientWidth;
      controls.hidden = max <= 1;
      prev.disabled = track.scrollLeft <= 1;
      next.disabled = track.scrollLeft >= max - 1;
    };
    const move = direction => {
      // Go to the nearest slide edge in the chosen direction.
      const here = track.scrollLeft;
      const edges = [...track.children].map(slide => slide.offsetLeft);
      const target = direction > 0
        ? edges.find(edge => edge > here + 2) ?? track.scrollWidth
        : edges.filter(edge => edge < here - 2).pop() ?? 0;
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      track.scrollTo({ left: target, behavior: calm ? 'auto' : 'smooth' });
    };
    controls.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (button) move(Number(button.dataset.dir));
    });
    track.addEventListener('scroll', updateControls, { passive: true });
    new ResizeObserver(updateControls).observe(track);
    track.querySelectorAll('img').forEach(img => img.addEventListener('load', updateControls));
    updateControls();
  }

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();