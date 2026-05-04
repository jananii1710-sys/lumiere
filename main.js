/* =============================================
   LUMIÈRE RESTAURANT — main.js
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---- NAVBAR SCROLL ---- */
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });

  /* ---- HAMBURGER MENU ---- */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // Close nav on link click (mobile)
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  /* ---- SCROLL REVEAL ---- */
  const reveals = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger siblings
        const siblings = [...entry.target.parentElement.querySelectorAll('.reveal')];
        const idx = siblings.indexOf(entry.target);
        entry.target.style.transitionDelay = `${idx * 80}ms`;
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  reveals.forEach(el => revealObserver.observe(el));

  /* ---- MENU TABS ---- */
  const tabBtns   = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.menu-tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const target = document.getElementById(`tab-${btn.dataset.tab}`);
      if (target) target.classList.add('active');
    });
  });

  /* ---- REVIEW CAROUSEL ---- */
  const wrapper   = document.getElementById('reviewsWrapper');
  const dotsWrap  = document.getElementById('reviewDots');
  const cards     = wrapper ? wrapper.querySelectorAll('.review-card') : [];
  const totalCards = cards.length;
  let currentIndex = 0;
  let autoPlay;

  function getVisibleCount() {
    return window.innerWidth <= 480 ? 1 : window.innerWidth <= 900 ? 2 : 3;
  }

  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    const steps = totalCards - getVisibleCount() + 1;
    for (let i = 0; i < steps; i++) {
      const dot = document.createElement('div');
      dot.className = 'review-dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
  }

  function updateDots() {
    document.querySelectorAll('.review-dot').forEach((d, i) => {
      d.classList.toggle('active', i === currentIndex);
    });
  }

  function getCardWidth() {
    if (!cards.length) return 0;
    return cards[0].offsetWidth + 24; // card + gap
  }

  function goTo(idx) {
    const maxIdx = totalCards - getVisibleCount();
    currentIndex = Math.max(0, Math.min(idx, maxIdx));
    if (wrapper) wrapper.style.transform = `translateX(-${currentIndex * getCardWidth()}px)`;
    updateDots();
  }

  function next() { goTo(currentIndex + 1 > totalCards - getVisibleCount() ? 0 : currentIndex + 1); }
  function prev() { goTo(currentIndex - 1 < 0 ? totalCards - getVisibleCount() : currentIndex - 1); }

  function startAuto() { autoPlay = setInterval(next, 5000); }
  function stopAuto()  { clearInterval(autoPlay); }

  if (wrapper) {
    buildDots();
    startAuto();
    window.addEventListener('resize', () => { buildDots(); goTo(0); });
    document.getElementById('nextReview')?.addEventListener('click', () => { stopAuto(); next(); startAuto(); });
    document.getElementById('prevReview')?.addEventListener('click', () => { stopAuto(); prev(); startAuto(); });

    // Touch/swipe support
    let touchStartX = 0;
    wrapper.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; stopAuto(); });
    wrapper.addEventListener('touchend', e => {
      const dx = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(dx) > 40) { dx > 0 ? next() : prev(); }
      startAuto();
    });
  }

  /* ---- STAR RATING ---- */
  const starRating = document.getElementById('starRating');
  let selectedRating = 0;

  if (starRating) {
    const stars = starRating.querySelectorAll('span');
    stars.forEach(star => {
      star.addEventListener('mouseenter', () => {
        const val = parseInt(star.dataset.val);
        stars.forEach(s => s.classList.toggle('hover', parseInt(s.dataset.val) <= val));
      });
      star.addEventListener('mouseleave', () => {
        stars.forEach(s => s.classList.remove('hover'));
      });
      star.addEventListener('click', () => {
        selectedRating = parseInt(star.dataset.val);
        stars.forEach(s => s.classList.toggle('active', parseInt(s.dataset.val) <= selectedRating));
      });
    });
    starRating.addEventListener('mouseleave', () => {
      stars.forEach(s => s.classList.remove('hover'));
    });
  }

  /* ---- FORM SUBMISSIONS ---- */
  function handleForm(formId, successId) {
    const form    = document.getElementById(formId);
    const success = document.getElementById(successId);
    if (!form) return;

    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      if (btn) {
        btn.textContent = 'Sending…';
        btn.disabled = true;
      }
      setTimeout(() => {
        form.reset();
        if (starRating && formId === 'feedbackForm') {
          starRating.querySelectorAll('span').forEach(s => s.classList.remove('active'));
          selectedRating = 0;
        }
        if (btn) {
          btn.textContent = btn.dataset.orig || 'Submit';
          btn.disabled = false;
        }
        if (success) {
          success.classList.add('show');
          setTimeout(() => success.classList.remove('show'), 5000);
        }
      }, 1400);
    });

    // store original label
    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.dataset.orig = btn.textContent;
  }

  handleForm('bookingForm',  'bookingSuccess');
  handleForm('feedbackForm', 'feedbackSuccess');
  handleForm('contactForm',  'contactSuccess');

  /* ---- SMOOTH ACTIVE NAV ---- */
  const sections  = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navAnchors.forEach(a => {
          a.style.color = a.getAttribute('href') === `#${entry.target.id}`
            ? 'var(--gold)' : '';
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => sectionObserver.observe(s));

  /* ---- SET MIN DATE FOR BOOKING ---- */
  const dateInput = document.querySelector('input[type="date"]');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
    dateInput.value = today;
  }

  console.log('✦ Lumière — Bon appétit!');
});
