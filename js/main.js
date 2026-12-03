(function () {
  'use strict';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var y = document.getElementById('footer-year');
  if (y) y.textContent = String(new Date().getFullYear());

  /* Video: see comment in index.html — iframe swap in js if using Aparat/YouTube */
  var trig = document.getElementById('video-trigger');
  var box = document.getElementById('video-container');
  if (trig && box) {
    function loadVideo() {
      box.innerHTML =
        '<video controls preload="none" playsinline poster="assets/screens/video-poster.svg">' +
        '<source src="assets/demo.mp4" type="video/mp4">مرورگر شما از ویدیو پشتیبانی نمی‌کند.</video>';
      var v = box.querySelector('video');
      if (v) v.focus();
    }
    trig.addEventListener('click', loadVideo);
    trig.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); loadVideo(); }
    });
  }

  var feat = document.getElementById('features');
  var featBtn = document.getElementById('features-toggle-all');
  if (feat && featBtn) {
    var cats = feat.querySelectorAll('details.feature-category');
    var allOpen = false;
    function syncFeat() {
      var n = 0;
      cats.forEach(function (d) { if (d.open) n++; });
      allOpen = n === cats.length;
      featBtn.textContent = allOpen ? 'بستن همه' : 'باز کردن همه';
      featBtn.setAttribute('aria-pressed', allOpen ? 'true' : 'false');
    }
    featBtn.addEventListener('click', function () {
      cats.forEach(function (d) { d.open = !allOpen; });
      syncFeat();
    });
    cats.forEach(function (d) { d.addEventListener('toggle', syncFeat); });
    syncFeat();
  }

  var faq = document.getElementById('faq');
  if (faq) {
    faq.querySelectorAll('details.faq-item').forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (!item.open) return;
        faq.querySelectorAll('details.faq-item').forEach(function (o) {
          if (o !== item) o.open = false;
        });
      });
    });
  }

  var blocks = document.querySelectorAll('.story-block');
  if (!reduced) {
    document.documentElement.classList.add('js-enhanced');
    if (blocks.length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('is-visible');
            io.unobserve(en.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
      blocks.forEach(function (b) { io.observe(b); });
    } else {
      blocks.forEach(function (b) { b.classList.add('is-visible'); });
    }
  } else {
    blocks.forEach(function (b) { b.classList.add('is-visible'); });
  }

  var bar = document.getElementById('sticky-cta');
  var hero = document.getElementById('hero-cta-anchor');
  var dl = document.getElementById('download');
  if (bar && 'IntersectionObserver' in window) {
    var heroOn = true, dlOn = false;
    function syncBar() {
      var on = !heroOn && !dlOn;
      bar.classList.toggle('is-active', on);
      bar.setAttribute('aria-hidden', on ? 'false' : 'true');
    }
    if (hero) new IntersectionObserver(function (e) { heroOn = e[0].isIntersecting; syncBar(); }, { threshold: 0.15 }).observe(hero);
    if (dl) new IntersectionObserver(function (e) { dlOn = e[0].isIntersecting; syncBar(); }, { threshold: 0.2 }).observe(dl);
  }
})();