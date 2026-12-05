/* PageForge homepage behaviour. Reuses existing auth (script.js) — no second Supabase client. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => Array.from(r.querySelectorAll(s));

  if (new URLSearchParams(location.search).has('page')) {
    document.body.classList.add('pf-public');
    return;
  }

  document.addEventListener('DOMContentLoaded', function () {
    const logout = $('logout'), modal = $('authModal'), home = $('marketingHome');
    const disc = q('.discover-section'), dash = $('studioDashboard'), slot = $('homeDiscoverSlot');
    const authed = () => !logout.hidden;
    let lastFocus = null;

    /* ---------- Auth modal ---------- */
    function openAuth(tab) {
      if (authed()) return;
      lastFocus = document.activeElement;
      const isSignup = !$('signup').hidden;
      if (tab === 'signup' && !isSignup) $('showSignup').click();
      if (tab === 'signin' && isSignup) $('showSignin').click();
      modal.hidden = false;
      document.body.classList.add('pf-lock');
      setTimeout(() => $('email').focus(), 60);
    }
    function closeAuth() {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.classList.remove('pf-lock');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    $('authClose').addEventListener('click', closeAuth);
    q('[data-close-auth]').addEventListener('click', closeAuth);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { closeAuth(); closeProfile(); }
      if (e.key === 'Tab' && !modal.hidden) {           // simple focus trap
        const f = qa('button,input,a[href]', modal).filter(el => !el.hidden && el.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    /* ---------- Profile menu ---------- */
    const pBtn = $('profileButton'), pMenu = $('profileMenu');
    function closeProfile() { pMenu.hidden = true; pBtn.setAttribute('aria-expanded', 'false'); }
    pBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!authed()) { openAuth('signin'); return; }
      $('profileEmail').textContent = (typeof user !== 'undefined' && user && user.email) || 'Signed in';
      pMenu.hidden = !pMenu.hidden;
      pBtn.setAttribute('aria-expanded', String(!pMenu.hidden));
    });
    document.addEventListener('click', e => { if (!e.target.closest('.pf-profile-wrap')) closeProfile(); });
    $('pmWorkspace').addEventListener('click', () => { closeProfile(); $('backToDashboard').click(); });
    $('pmProjects').addEventListener('click', () => {
      closeProfile(); $('menuWebsiteBuilder').click();
      setTimeout(() => $('myPages').scrollIntoView({ behavior: 'smooth', block: 'center' }), 150);
    });
    $('pmLogout').addEventListener('click', () => { closeProfile(); logout.click(); });

    /* ---------- Shortcuts that depend on login state ---------- */
    document.addEventListener('click', function (e) {
      const t = e.target.closest('[data-action]');
      if (!t) return;
      e.preventDefault();
      const a = t.dataset.action;
      if (a === 'builder') authed() ? $('menuWebsiteBuilder').click() : openAuth('signup');
      if (a === 'signup') authed() ? $('backToDashboard').click() : openAuth('signup');
    });

    /* ---------- Mobile navigation ---------- */
    const burger = $('navToggle'), nav = $('primaryNav');
    function setNav(open) {
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', () => setNav(!nav.classList.contains('open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) setNav(false); });

    /* ---------- Marketing home <-> workspace switching ---------- */
    function sync() {
      const a = authed();
      home.hidden = a;
      if (disc) (a ? dash : slot).append(disc);   // moves the existing node: no duplicate IDs
      pBtn.setAttribute('aria-label', a ? 'Account menu' : 'Sign in');
      if (a) closeAuth(); else closeProfile();
    }
    new MutationObserver(sync).observe(logout, { attributes: true, attributeFilter: ['hidden'] });
    sync();

    // Show confirmation-link errors (set by script.js) to returning visitors
    setTimeout(() => { if (!authed() && $('authStatus').textContent.trim()) openAuth(); }, 900);

    /* ---------- Hero slider ---------- */
    const hs = q('.hs');
    if (!hs) return;
    const track = q('.hs-track', hs), slides = qa('.hs-slide', hs), dots = qa('.hs-dots button', hs), pp = $('hsToggle');
    let i = 0, userPaused = false, hold = false, x0 = null;

    function paint() { hs.classList.toggle('paused', userPaused || hold); }
    function go(n) {
      i = (n + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + i * 100 + '%)';
      slides.forEach((s, k) => { s.setAttribute('aria-hidden', String(k !== i)); s.inert = k !== i; });
      dots.forEach((d, k) => { d.classList.remove('on'); d.setAttribute('aria-current', String(k === i)); });
      void hs.offsetWidth;                       // restart the progress animation
      dots[i].classList.add('on');
    }
    dots.forEach((d, k) => {
      d.addEventListener('click', () => go(k));
      d.addEventListener('animationend', () => go(i + 1));   // progress bar finishing = autoplay tick
    });
    $('hsPrev').addEventListener('click', () => go(i - 1));
    $('hsNext').addEventListener('click', () => go(i + 1));
    pp.addEventListener('click', () => {
      userPaused = !userPaused;
      pp.textContent = userPaused ? '▶' : '❚❚';
      pp.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow');
      paint();
    });

    hs.addEventListener('mouseenter', () => { hold = true; paint(); });
    hs.addEventListener('mouseleave', () => { hold = false; paint(); });
    hs.addEventListener('focusin', () => { hold = true; paint(); });
    hs.addEventListener('focusout', () => { hold = false; paint(); });
    hs.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; hold = true; paint(); }, { passive: true });
    hs.addEventListener('touchend', e => {
      if (x0 !== null) {
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 50) go(dx < 0 ? i + 1 : i - 1);
      }
      x0 = null; hold = false; paint();
    });

    go(0);
  });
})();
