/* =========================================================
   HAIRbyCND — interactions
   ========================================================= */

/* ---------- Constantes de contact (à personnaliser) ---------- */
const WHATSAPP_NUMBER = '33600000000';      // format international, sans "+"
const CONTACT_EMAIL   = 'contact@hairbycnd.fr';

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 1. Header au scroll ---------- */
  const header = document.getElementById('header');
  const toTop  = document.getElementById('to-top');

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-stuck', y > 60);
    toTop.classList.toggle('is-visible', y > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 2. Menu mobile ---------- */
  const burger = document.getElementById('burger');
  const nav    = document.getElementById('nav');

  const closeNav = () => {
    burger.classList.remove('is-open');
    nav.classList.remove('is-open');
    document.body.classList.remove('nav-open');
    burger.setAttribute('aria-expanded', 'false');
  };

  burger.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    burger.classList.toggle('is-open', open);
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });

  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(); });

  /* ---------- 3. Animation d'apparition ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- 4. Onglets des tarifs ---------- */
  const tabs = document.querySelectorAll('.tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.price-panel').forEach(p => {
        p.classList.toggle('is-active', p.id === 'panel-' + target);
      });
    });
  });

  /* ---------- 5. Galerie / lightbox ---------- */
  const lightbox = document.getElementById('lightbox');
  const lbImg    = document.getElementById('lb-img');
  const lbClose  = document.getElementById('lb-close');

  const openLightbox = (src, alt) => {
    lbImg.src = src;
    lbImg.alt = alt || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };
  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.g-item').forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      openLightbox(item.dataset.src || img.src, img.alt);
    });
  });
  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

  /* ---------- 6. Reels animés (diaporama Ken Burns) ---------- */
  document.querySelectorAll('[data-reel]').forEach(card => {
    const slides = card.querySelectorAll('.reel-slide');
    if (slides.length < 2) return;
    let i = 0;
    setInterval(() => {
      slides[i].classList.remove('is-active');
      i = (i + 1) % slides.length;
      slides[i].classList.add('is-active');
    }, 3000);
  });

  /* ---------- 7. Carrousel d'avis ---------- */
  const testimonials = Array.from(document.querySelectorAll('.testimonial'));
  const dotsWrap = document.getElementById('testimonial-dots');

  if (testimonials.length) {
    let current = 0;
    let timer;

    testimonials.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', 'Avis ' + (idx + 1));
      dot.addEventListener('click', () => { goTo(idx); resetTimer(); });
      dotsWrap.appendChild(dot);
    });
    const dots = Array.from(dotsWrap.children);

    const goTo = (idx) => {
      testimonials[current].classList.remove('is-active');
      dots[current].classList.remove('is-active');
      current = idx;
      testimonials[current].classList.add('is-active');
      dots[current].classList.add('is-active');
    };
    const next = () => goTo((current + 1) % testimonials.length);
    const resetTimer = () => { clearInterval(timer); timer = setInterval(next, 6000); };

    dots[0].classList.add('is-active');
    resetTimer();
  }

  /* ---------- 8. Formulaire de contact ---------- */
  const form   = document.getElementById('contact-form');
  const status = document.getElementById('form-status');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const data = new FormData(form);
    const name    = (data.get('name') || '').toString().trim();
    const phone   = (data.get('phone') || '').toString().trim();
    const service = (data.get('service') || '').toString();
    const date    = (data.get('date') || '').toString();
    const message = (data.get('message') || '').toString().trim();

    if (!name || !phone) {
      status.textContent = 'Merci de renseigner votre nom et votre téléphone.';
      return;
    }

    const lines = [
      'Bonjour HAIRbyCND,',
      '',
      'Je souhaite prendre rendez-vous.',
      'Nom : ' + name,
      'Téléphone : ' + phone,
      'Prestation : ' + service
    ];
    if (date) lines.push('Date souhaitée : ' + date);
    if (message) lines.push('Message : ' + message);

    const text = encodeURIComponent(lines.join('\n'));
    const url  = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + text;

    window.open(url, '_blank', 'noopener');
    status.textContent = 'Votre demande a été ouverte dans WhatsApp. À très vite !';
    form.reset();
  });

  /* ---------- 9. Année du footer ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- 10. Lien e-mail de secours ---------- */
  const mailtoLinks = document.querySelectorAll('a[href^="mailto:"]');
  mailtoLinks.forEach(a => { a.dataset.email = CONTACT_EMAIL; });

});
