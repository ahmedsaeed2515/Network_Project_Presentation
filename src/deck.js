/* Deck engine: navigation, fragment builds, lightbox, notes, overview, print. */
(function () {
  'use strict';
  const SLIDES = window.SLIDES || [];
  const PARTS = window.SLIDE_PARTS || [];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $slides = document.getElementById('slides');
  const $stage = document.getElementById('stage');
  const $toast = document.getElementById('toast');

  /* ---------- build DOM ---------- */
  const sections = SLIDES.map((s, i) => {
    const el = document.createElement('section');
    el.className = 'slide';
    el.dataset.index = i;
    el.dataset.part = s.part == null ? '' : s.part;
    if (s.stage) el.dataset.stage = s.stage;
    const chromeTop = s.part == null ? '' : `
      <div class="chrome-top">
        <span class="chrome-part">${PARTS[s.part] ? PARTS[s.part].name : ''}</span>
        ${s.stage ? `<ol class="chrome-stages">
          ${['goal', 'steps', 'result', 'proof', 'why'].map((st) => `<li class="${st === s.stage ? 'on' : ''}" data-stage="${st}">${st}</li>`).join('')}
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

  /* max fragment index per slide */
  const maxBuild = sections.map((el) => {
    let max = 0;
    el.querySelectorAll('[data-b]').forEach((n) => { max = Math.max(max, +n.dataset.b || 0); });
    return max;
  });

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
  document.addEventListener('fullscreenchange', fit);

  /* ---------- on-screen controls: whole slides, no builds ---------- */
  const $ctlPrev = document.getElementById('ctl-prev');
  const $ctlNext = document.getElementById('ctl-next');
  const $ctlPage = document.getElementById('ctl-page');
  function jump(i) { goTo(i, maxBuild[clampIndex(i)], true); }
  $ctlPrev.addEventListener('click', () => jump(cur - 1));
  $ctlNext.addEventListener('click', () => jump(cur + 1));
  document.getElementById('ctl-full').addEventListener('click', (e) => {
    toggleFullscreen();
    e.currentTarget.blur();
  });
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
    $notesTitle.textContent = s.title || '(title slide)';
    $notesBody.textContent = s.notes || '';
    const n = SLIDES[cur + 1];
    $notesNext.textContent = n ? `Next: ${n.title || '(title slide)'}` : '';
  }
  function toggleNotes() { $notes.hidden = !$notes.hidden; document.body.classList.toggle('notes-open', !$notes.hidden); fit(); }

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
    if (!btn) return;
    goTo(+btn.dataset.i, 0);
    toggleOverview(false);
  });
  function toggleOverview(force) {
    const open = force == null ? $overview.hidden : !force;
    $overview.hidden = !open;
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
      case 'ArrowRight': case ' ': case 'PageDown': e.preventDefault(); next(); break;
      case 'ArrowLeft': case 'PageUp': e.preventDefault(); prev(); break;
      case 'Home': goTo(0, 0); break;
      case 'End': goTo(SLIDES.length - 1, maxBuild[SLIDES.length - 1]); break;
      case 'f': case 'F': toggleFullscreen(); break;
      case 'o': case 'O': toggleOverview(); break;
      case 'n': case 'N': toggleNotes(); break;
      case 'Escape': $overview.hidden = true; if (!$notes.hidden) toggleNotes(); break;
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
  fit();
  if (location.hash) fromHash(); else render();
  if (!location.hash) history.replaceState(null, '', '#1');
})();
