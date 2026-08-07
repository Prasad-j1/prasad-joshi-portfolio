/* =========================================================================
   PRASAD JOSHI — PREMIUM AI PORTFOLIO
   main.js — All interactivity, animations & scroll behavior
   Vanilla JS. No frameworks. No libraries (except Lucide icons via CDN).
   ========================================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* =======================================================
     0. INIT LUCIDE ICONS
     ======================================================= */
  if (window.lucide) {
    lucide.createIcons();
  }

  /* =======================================================
     1. FOOTER — CURRENT YEAR
     ======================================================= */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* =======================================================
     2. SCROLL PROGRESS BAR
     ======================================================= */
  const scrollProgress = document.getElementById('scrollProgress');

  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (scrollProgress) {
      scrollProgress.style.width = progress + '%';
      scrollProgress.setAttribute('aria-valuenow', Math.round(progress));
    }
  }

  /* =======================================================
     3. NAVBAR — SCROLLED STATE + BACK TO TOP VISIBILITY
     ======================================================= */
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('backToTop');

  function updateNavbarState() {
    const scrolled = window.scrollY > 40;
    if (navbar) navbar.classList.toggle('scrolled', scrolled);
    if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 600);
  }

  /* Combine scroll-driven UI updates into a single rAF-throttled handler */
  let scrollTicking = false;
  function onScroll() {
    if (!scrollTicking) {
      window.requestAnimationFrame(() => {
        updateScrollProgress();
        updateNavbarState();
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  updateScrollProgress();
  updateNavbarState();

  /* =======================================================
     4. BACK TO TOP — CLICK
     ======================================================= */
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* =======================================================
     5. SCROLL INDICATOR (hero) — CLICK TO SCROLL DOWN
     ======================================================= */
  const scrollIndicator = document.getElementById('scrollIndicator');
  if (scrollIndicator) {
    scrollIndicator.addEventListener('click', () => {
      const about = document.getElementById('about');
      if (about) about.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* =======================================================
     6. MOBILE SIDEBAR — OPEN / CLOSE / LINK CLICK
     ======================================================= */
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileSidebar = document.getElementById('mobileSidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const sidebarClose = document.getElementById('sidebarClose');
  const sidebarLinks = document.querySelectorAll('.sidebar-link');

  function openSidebar() {
    mobileSidebar.classList.add('active');
    sidebarOverlay.classList.add('active');
    mobileSidebar.setAttribute('aria-hidden', 'false');
    hamburgerBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeSidebar() {
    mobileSidebar.classList.remove('active');
    sidebarOverlay.classList.remove('active');
    mobileSidebar.setAttribute('aria-hidden', 'true');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener('click', () => {
      const isOpen = mobileSidebar.classList.contains('active');
      isOpen ? closeSidebar() : openSidebar();
    });
  }

  if (sidebarClose) sidebarClose.addEventListener('click', closeSidebar);
  if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);

  sidebarLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeSidebar();
    });
  });

  // Close sidebar with Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileSidebar.classList.contains('active')) {
      closeSidebar();
    }
  });

  /* =======================================================
     7. ACTIVE NAV LINK ON SCROLL (Intersection Observer)
     ======================================================= */
  const sections = document.querySelectorAll('main > section[id], main[id]');
  const navLinkEls = document.querySelectorAll('.nav-link, .sidebar-link');

  function setActiveLink(id) {
    navLinkEls.forEach(link => {
      const isActive = link.dataset.section === id;
      link.classList.toggle('active', isActive);
    });
  }

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setActiveLink(entry.target.id);
      }
    });
  }, {
    rootMargin: '-40% 0px -55% 0px',
    threshold: 0
  });

  // Include the hero (id="home" is on <main>) plus all sections with an id
  const homeMain = document.getElementById('home');
  if (homeMain) navObserver.observe(homeMain);
  document.querySelectorAll('main > section[id]').forEach(sec => navObserver.observe(sec));

  /* =======================================================
     8. SCROLL REVEAL — Intersection Observer
     Fades + slides elements up once when they enter viewport
     ======================================================= */
  const revealEls = document.querySelectorAll('.reveal-up, .section-header');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target); // animate once only
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -60px 0px'
  });

  revealEls.forEach(el => revealObserver.observe(el));

  /* =======================================================
     9. DECRYPT TEXT ANIMATION — Section Headings
     Scrambles characters, then resolves to the real heading text.
     Runs once when the heading enters the viewport.
     ======================================================= */
  const DECRYPT_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*_-/\\';
  const decryptEls = document.querySelectorAll('.decrypt-text');

  function runDecrypt(el) {
    const finalText = el.dataset.text || el.textContent.trim();
    const duration = 800; // ms, within the 700-900ms spec
    const frameRate = 30; // ms per frame
    const totalFrames = Math.round(duration / frameRate);
    let frame = 0;

    // Lock the element's width/height to avoid layout shift while scrambling
    el.setAttribute('aria-label', finalText);

    const interval = setInterval(() => {
      frame++;
      const revealCount = Math.floor((frame / totalFrames) * finalText.length);

      let output = '';
      for (let i = 0; i < finalText.length; i++) {
        const char = finalText[i];
        if (char === ' ') {
          output += ' ';
        } else if (i < revealCount) {
          output += `<span>${char}</span>`;
        } else {
          const randomChar = DECRYPT_CHARS[Math.floor(Math.random() * DECRYPT_CHARS.length)];
          output += `<span class="decrypt-char-scrambling">${randomChar}</span>`;
        }
      }
      el.innerHTML = output;

      if (frame >= totalFrames) {
        clearInterval(interval);
        el.textContent = finalText; // ensure clean final text (accessibility + SEO)
      }
    }, frameRate);
  }

  const decryptObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        runDecrypt(entry.target);
        decryptObserver.unobserve(entry.target); // run once only
      }
    });
  }, {
    threshold: 0.4
  });

  decryptEls.forEach(el => {
    el.dataset.text = el.textContent.trim(); // store original text
    decryptObserver.observe(el);
  });

  /* =======================================================
     10. SMOOTH SCROLL FOR ALL IN-PAGE NAV LINKS
     (CSS `scroll-behavior: smooth` handles most of this,
     but this ensures consistent offset + focus management)
     ======================================================= */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId.length <= 1) return; // ignore bare "#"
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Move focus for keyboard/screen-reader users after scroll settles
        setTimeout(() => {
          target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        }, 700);
      }
    });
  });

});