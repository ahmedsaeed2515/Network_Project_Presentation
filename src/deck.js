/* Deck engine: navigation, fragment builds, lightbox, notes, overview, print. */
(function () {
  'use strict';
  const SLIDES_EN = window.SLIDES || [];
  const PARTS_EN = window.SLIDE_PARTS || [];
  const SLIDES_AR = window.SLIDES_AR || SLIDES_EN;
  const PARTS_AR = window.SLIDE_PARTS_AR || PARTS_EN;
  const STAGES_AR = window.STAGES_AR || {};
  let lang = localStorage.getItem('ospf_deck_lang') === 'ar' ? 'ar' : 'en';
  let SLIDES = lang === 'ar' ? SLIDES_AR : SLIDES_EN;
  let PARTS = lang === 'ar' ? PARTS_AR : PARTS_EN;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $slides = document.getElementById('slides');
  const $stage = document.getElementById('stage');
  const $toast = document.getElementById('toast');

  /* ---------- build DOM ---------- */
  let sections = [];
  let maxBuild = [];
  function buildSlides() {
    SLIDES = lang === 'ar' ? SLIDES_AR : SLIDES_EN;
    PARTS = lang === 'ar' ? PARTS_AR : PARTS_EN;
    $slides.innerHTML = '';
    sections = SLIDES.map((s, i) => {
      const el = document.createElement('section');
      el.className = 'slide';
      el.dataset.index = i;
      el.dataset.part = s.part == null ? '' : s.part;
      if (s.stage) el.dataset.stage = s.stage;
      const chromeTop = s.part == null ? '' : `
        <div class="chrome-top">
          <span class="chrome-part">${PARTS[s.part] ? PARTS[s.part].name : ''}</span>
          ${s.stage ? `<ol class="chrome-stages">
            ${['goal', 'steps', 'result', 'proof', 'why'].map((st) => `<li class="${st === s.stage ? 'on' : ''}" data-stage="${st}">${lang === 'ar' ? (STAGES_AR[st] || st) : st}</li>`).join('')}
          </ol>` : ''}
        </div>`;
      el.innerHTML = `${chromeTop}
        <div class="slide-inner">
          ${s.title ? `<h2 class="slide-title">${s.title}</h2>` : ''}
          <div class="slide-body">${s.html}</div>
        </div>
        <div class="chrome-bottom">
          <span class="chrome-page">${i + 1} / ${SLIDES.length}</span>
        </div>`;
      $slides.appendChild(el);
      return el;
    });
    maxBuild = sections.map((el) => {
      let max = 0;
      el.querySelectorAll('[data-b]').forEach((n) => { max = Math.max(max, +n.dataset.b || 0); });
      return max;
    });
  }
  buildSlides();

  let cur = 0;
  let build = 0;
  let still = false; /* true when the slide was reached with the on-screen buttons */

  function clampIndex(i) { return Math.max(0, Math.min(SLIDES.length - 1, i)); }

  function applyBuild() {
    const el = sections[cur];
    el.querySelectorAll('[data-b]').forEach((n) => {
      const show = +n.dataset.b <= build;
      n.classList.toggle('revealed', show);
    });
    const stage = el.dataset.stage;
    if (stage) {
      const order = ['goal', 'steps', 'result', 'proof', 'why'];
      const idx = order.indexOf(stage);
      el.querySelectorAll('.chrome-stages li').forEach((li, i) => {
        li.classList.toggle('on', i === idx);
        li.classList.toggle('past', i < idx);
      });
    }
  }

  function render(push) {
    sections.forEach((el, i) => {
      el.classList.toggle('current', i === cur);
      el.classList.toggle('prev', i < cur);
      el.classList.toggle('next', i > cur);
    });
    sections[cur].classList.toggle('static', still);
    applyBuild();
    animateCounts();
    updateControls();
    updateProgress();
    updateNotes();
    if (push !== false) history.replaceState(null, '', '#' + (cur + 1));
    $stage.scrollTop = 0;
  }

  function goTo(i, b, isStill) {
    still = !!isStill;
    cur = clampIndex(i);
    build = b == null ? 0 : b;
    render();
  }

  function next() {
    if (build < maxBuild[cur]) { build++; render(); return; }
    if (cur < SLIDES.length - 1) goTo(cur + 1, 0);
  }
  function prev() {
    if (build > 0) { build--; render(); return; }
    if (cur > 0) goTo(cur - 1, maxBuild[cur - 1]);
  }

  /* ---------- fit the 1920x1080 stage into the window ---------- */
  const $viewport = document.getElementById('viewport');
  function fit() {
    $stage.style.setProperty('--scale', Math.min($viewport.clientWidth / 1920, $viewport.clientHeight / 1080));
  }
  window.addEventListener('resize', fit);
  document.addEventListener('fullscreenchange', () => {
    document.body.classList.toggle('is-fullscreen', !!document.fullscreenElement);
    fit();
  });

  /* ---------- on-screen controls: whole slides, no builds ---------- */
  const $ctlPrev = document.getElementById('ctl-prev');
  const $ctlNext = document.getElementById('ctl-next');
  const $ctlPage = document.getElementById('ctl-page');
  const $ctlOver = document.getElementById('ctl-over');
  const $ctlNotes = document.getElementById('ctl-notes');
  const $ctlTheme = document.getElementById('ctl-theme');
  const $ctlLang = document.getElementById('ctl-lang');
  const SUN_SVG = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  const MOON_SVG = '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  function applyTheme(theme) {
    const isLight = theme === 'light';
    document.body.classList.toggle('light', isLight);
    $ctlTheme.innerHTML = isLight ? MOON_SVG : SUN_SVG;
    $ctlTheme.classList.toggle('active', isLight);
    localStorage.setItem('ospf_deck_theme', isLight ? 'light' : 'dark');
  }
  function toggleTheme() {
    applyTheme(document.body.classList.contains('light') ? 'dark' : 'light');
  }

  function applyLang(nextLang, rebuild) {
    lang = nextLang === 'ar' ? 'ar' : 'en';
    document.documentElement.lang = lang;
    document.body.classList.toggle('rtl', lang === 'ar');
    $ctlLang.textContent = lang === 'ar' ? 'EN' : 'عربي';
    $ctlLang.classList.toggle('active', lang === 'ar');
    localStorage.setItem('ospf_deck_lang', lang);
    document.getElementById('lb-region').textContent = lang === 'ar' ? 'إظهار سطور الدليل' : 'Show evidence lines';
    document.getElementById('lb-full').textContent = lang === 'ar' ? 'إظهار الصورة كاملة' : 'Show whole screenshot';
    document.getElementById('lb-close').textContent = lang === 'ar' ? 'إغلاق (Esc)' : 'Close (Esc)';
    if (rebuild) {
      buildSlides();
      buildOverview();
      build = Math.min(build, maxBuild[cur] || 0);
      render(false);
    }
  }
  function toggleLang() { applyLang(lang === 'ar' ? 'en' : 'ar', true); }

  function jump(i) { goTo(i, maxBuild[clampIndex(i)], true); }
  $ctlPrev.addEventListener('click', () => jump(cur - 1));
  $ctlNext.addEventListener('click', () => jump(cur + 1));
  $ctlOver.addEventListener('click', (e) => { toggleOverview(); e.currentTarget.blur(); });
  $ctlNotes.addEventListener('click', (e) => { toggleNotes(); e.currentTarget.blur(); });
  $ctlTheme.addEventListener('click', (e) => { toggleTheme(); e.currentTarget.blur(); });
  $ctlLang.addEventListener('click', (e) => { toggleLang(); e.currentTarget.blur(); });
  document.getElementById('ctl-full').addEventListener('click', (e) => {
    toggleFullscreen();
    e.currentTarget.blur();
  });

  function animateCounts() {
    sections[cur].querySelectorAll('[data-count]').forEach((el) => {
      const target = +el.dataset.count;
      const box = el.closest('[data-b]');
      if (box && !box.classList.contains('revealed')) return;
      if (el.dataset.counted === String(cur)) return;
      el.dataset.counted = String(cur);
      if (reduceMotion || still || target <= 0) { el.textContent = target; return; }
      const t0 = performance.now();
      const dur = 480;
      function tick(now) {
        const p = Math.min(1, (now - t0) / dur);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }
  function updateControls() {
    $ctlPrev.disabled = cur === 0;
    $ctlNext.disabled = cur === SLIDES.length - 1;
    $ctlPage.textContent = `${cur + 1} / ${SLIDES.length}`;
  }

  /* ---------- progress + part indicator ---------- */
  const $progress = document.createElement('div');
  $progress.id = 'progress';
  $progress.innerHTML = '<div id="progress-bar"></div>';
  document.getElementById('viewport').appendChild($progress);
  const $bar = document.getElementById('progress-bar');

  function updateProgress() {
    $bar.style.width = ((cur + 1) / SLIDES.length * 100).toFixed(2) + '%';
  }

  /* ---------- speaker notes ---------- */
  const $notes = document.getElementById('notes');
  const $notesTitle = document.getElementById('notes-title');
  const $notesBody = document.getElementById('notes-body');
  const $notesNext = document.getElementById('notes-next');
  function updateNotes() {
    const s = SLIDES[cur];
    $notesTitle.textContent = s.title || (lang === 'ar' ? '(شريحة العنوان)' : '(title slide)');
    $notesBody.textContent = s.notes || '';
    const n = SLIDES[cur + 1];
    $notesNext.textContent = n ? `${lang === 'ar' ? 'التالي: ' : 'Next: '}${n.title || (lang === 'ar' ? '(شريحة العنوان)' : '(title slide)')}` : '';
  }
  function toggleNotes() {
    $notes.hidden = !$notes.hidden;
    const open = !$notes.hidden;
    document.body.classList.toggle('notes-open', open);
    $ctlNotes.classList.toggle('active', open);
    fit();
  }

  /* ---------- overview ---------- */
  const $overview = document.getElementById('overview');
  function buildOverview() {
    $overview.innerHTML = SLIDES.map((s, i) => `
      <button type="button" class="ov-card" data-i="${i}">
        <span class="ov-num">${i + 1}</span>
        <span class="ov-title">${s.title || 'Title'}</span>
        <span class="ov-part">${s.part != null && PARTS[s.part] ? PARTS[s.part].name : ''}</span>
      </button>`).join('');
  }
  buildOverview();
  $overview.addEventListener('click', (e) => {
    const btn = e.target.closest('.ov-card');
    if (btn) {
      goTo(+btn.dataset.i, 0);
      toggleOverview(false);
      return;
    }
    if (e.target === $overview) toggleOverview(false);
  });
  function toggleOverview(force) {
    const open = force == null ? $overview.hidden : !!force;
    $overview.hidden = !open;
    $ctlOver.classList.toggle('active', open);
  }

  /* ---------- fullscreen ---------- */
  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    $toast.textContent = msg;
    $toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $toast.hidden = true; }, 1400);
  }

  /* ---------- keyboard ---------- */
  let numBuf = '';
  let numTimer;
  window.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea')) return;
    const k = e.key;
    if (!$lightbox.hidden) {
      if (k === 'Escape') closeLightbox();
      return;
    }
    if (k >= '0' && k <= '9') {
      numBuf += k;
      clearTimeout(numTimer);
      toast('Go to slide ' + numBuf);
      numTimer = setTimeout(() => { numBuf = ''; }, 1500);
      return;
    }
    if (k === 'Enter' && numBuf) {
      goTo(+numBuf - 1, 0);
      numBuf = '';
      return;
    }
    switch (k) {
      case 'ArrowRight': e.preventDefault(); jump(cur + 1); break;
      case 'ArrowLeft': e.preventDefault(); jump(cur - 1); break;
      case ' ': case 'PageDown': case 'Enter': e.preventDefault(); next(); break;
      case 'PageUp': case 'Backspace': e.preventDefault(); prev(); break;
      case 'Home': goTo(0, 0); break;
      case 'End': goTo(SLIDES.length - 1, maxBuild[SLIDES.length - 1]); break;
      case 'f': case 'F': toggleFullscreen(); break;
      case 'o': case 'O': toggleOverview(); break;
      case 'n': case 'N': toggleNotes(); break;
      case 't': case 'T': toggleTheme(); break;
      case 'l': case 'L': toggleLang(); break;
      case 'Escape': toggleOverview(false); if (!$notes.hidden) toggleNotes(); break;
    }
  });

  /* ---------- click zones + touch swipe ---------- */
  $stage.addEventListener('click', (e) => {
    if (e.target.closest('.shot-view, .term, a, button')) return;
    const r = $stage.getBoundingClientRect();
    const x = e.clientX - r.left;
    if (x > r.width * 0.65) next();
    else if (x < r.width * 0.35) prev();
  });

  let touchX = null;
  $stage.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  $stage.addEventListener('touchend', (e) => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) (dx < 0 ? next() : prev());
    touchX = null;
  }, { passive: true });

  /* ---------- URL hash ---------- */
  function fromHash() {
    const n = parseInt(location.hash.slice(1), 10);
    if (n >= 1 && n <= SLIDES.length) goTo(n - 1, 0);
  }
  window.addEventListener('hashchange', fromHash);

  /* ---------- lightbox ---------- */
  const $lightbox = document.getElementById('lightbox');
  const $lbCanvas = document.getElementById('lb-canvas');
  const $lbCaption = document.getElementById('lb-caption');
  let lbFull = false;
  let lbData = null;

  function renderLightbox() {
    const { w, h, crop } = lbData;
    const vb = lbFull ? `0 0 ${w} ${h}` : crop.join(' ');
    $lbCanvas.innerHTML = `<svg viewBox="${vb}" style="width:100%;height:100%"><image href="${lbData.src}" width="${w}" height="${h}"/></svg>`;
  }
  function openLightbox(btn) {
    lbData = {
      src: btn.querySelector('image').getAttribute('href'),
      w: +btn.dataset.w, h: +btn.dataset.h,
      crop: btn.dataset.crop.split(',').map(Number),
    };
    lbFull = false;
    $lbCaption.textContent = btn.dataset.cap;
    renderLightbox();
    $lightbox.hidden = false;
  }
  function closeLightbox() { $lightbox.hidden = true; }

  $slides.addEventListener('click', (e) => {
    const btn = e.target.closest('.shot-view');
    if (btn) openLightbox(btn);
  });
  document.getElementById('lb-close').addEventListener('click', closeLightbox);
  document.getElementById('lb-region').addEventListener('click', () => { lbFull = false; renderLightbox(); });
  document.getElementById('lb-full').addEventListener('click', () => { lbFull = true; renderLightbox(); });
  $lightbox.addEventListener('click', (e) => { if (e.target === $lightbox) closeLightbox(); });

  /* ---------- background particle network ---------- */
  (function bgNet() {
    const canvas = document.getElementById('net');
    const ctx = canvas.getContext('2d');
    const W = 1920, H = 1080;
    const N = 46;
    const pts = Array.from({ length: N }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18,
    }));
    function step() {
      ctx.clearRect(0, 0, W, H);
      pts.forEach((p) => {
        if (!reduceMotion) { p.x += p.vx; p.y += p.vy; }
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
      });
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
          const d = Math.hypot(dx, dy);
          if (d < 230) {
            ctx.strokeStyle = `rgba(56,120,180,${(1 - d / 230) * 0.18})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
          }
        }
      }
      ctx.fillStyle = 'rgba(90,150,210,.35)';
      pts.forEach((p) => { ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 7); ctx.fill(); });
      if (!reduceMotion) requestAnimationFrame(step);
    }
    step();
  })();

  /* ---------- init ---------- */
  if (reduceMotion) document.body.classList.add('reduce-motion');
  applyTheme(localStorage.getItem('ospf_deck_theme') || 'dark');
  applyLang(lang, false);
  fit();
  if (location.hash) fromHash(); else render();
  if (!location.hash) history.replaceState(null, '', '#1');
})();
