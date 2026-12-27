document.documentElement.classList.add('js');
document.getElementById('year').textContent = new Date().getFullYear();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- Intro ---- */
const intro = document.getElementById('intro');
document.body.classList.add('loading');
const hideIntro = () => {
  intro.classList.add('done');
  document.body.classList.remove('loading');
  setTimeout(() => intro.remove(), 1000);
};
window.addEventListener('load', () => setTimeout(hideIntro, reduce ? 0 : 2300));
setTimeout(hideIntro, 4000); // safety net

/* ---- Header & progress ---- */
const header = document.querySelector('.site-header');
const progress = document.getElementById('progress');
const heroBg = document.querySelector('[data-parallax]');
function onScroll() {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 40);
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  if (heroBg && !reduce && y < innerHeight) heroBg.style.transform = `translateY(${y * 0.25}px)`;
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---- Mobile menu ---- */
const toggle = document.querySelector('.menu-toggle');
const links = document.querySelector('.nav-links');
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  links.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));

/* ---- Active nav link ---- */
const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]:not(.nav-cta)')];
const sections = navLinks.map(a => document.querySelector(a.getAttribute('href')));
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
sections.forEach(s => s && spy.observe(s));

/* ---- Scroll reveal ---- */
const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, { threshold: 0.12 });
revealEls.forEach(el => { if (!el.closest('.hero')) io.observe(el); });

/* ---- Counters ---- */
const counters = document.querySelectorAll('[data-count]');
const cio = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count;
    const start = performance.now(), dur = reduce ? 0 : 1800;
    const tick = now => {
      const p = dur ? Math.min((now - start) / dur, 1) : 1;
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    cio.unobserve(el);
  });
}, { threshold: 0.5 });
counters.forEach(c => cio.observe(c));

/* ---- Hero particles (gold dust) ---- */
const canvas = document.getElementById('particles');
if (canvas && !reduce) {
  const ctx = canvas.getContext('2d');
  let w, h, parts = [];
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    w = canvas.width = r.width * devicePixelRatio;
    h = canvas.height = r.height * devicePixelRatio;
    parts = Array.from({ length: Math.min(70, Math.floor(r.width / 22)) }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: (Math.random() * 2 + .5) * devicePixelRatio,
      vx: (Math.random() - .5) * .25 * devicePixelRatio,
      vy: -(Math.random() * .4 + .1) * devicePixelRatio,
      a: Math.random() * .6 + .2, t: Math.random() * Math.PI * 2
    }));
  };
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.t += .01; p.x += p.vx + Math.sin(p.t) * .2; p.y += p.vy;
      if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, `rgba(255,226,122,${p.a})`);
      g.addColorStop(1, 'rgba(247,197,49,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(draw);
  };
  resize(); draw();
  addEventListener('resize', resize);
}

/* ---- Cursor glow ---- */
const glow = document.getElementById('cursorGlow');
if (glow && !reduce) {
  addEventListener('pointermove', e => {
    glow.style.opacity = 1;
    glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  });
  document.addEventListener('pointerleave', () => glow.style.opacity = 0);
}

/* ---- 3D tilt cars + card spotlight ---- */
if (!reduce && matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.tilt').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 8}deg) translateY(-6px)`;
      card.style.setProperty('--mx', x * 100 + '%');
      card.style.setProperty('--my', y * 100 + '%');
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
  /* magnetic buttons */
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.2}px, ${y * 0.3}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });
}
