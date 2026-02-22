/* ════════════════════════════════════════
   فهد | مطور ويب احترافي — app.js
   ════════════════════════════════════════ */

// ─── CUSTOM CURSOR ───────────────────────────────────────────
const cursor   = document.getElementById('cursor');
const follower = document.getElementById('cursor-follower');
let mx = -100, my = -100, fx = -100, fy = -100;
const isMobile = () => window.innerWidth <= 768;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cursor.style.left = (mx - 6) + 'px';
  cursor.style.top  = (my - 6) + 'px';
});

(function animateFollower() {
  fx += (mx - fx - 18) * 0.12;
  fy += (my - fy - 18) * 0.12;
  follower.style.left = fx + 'px';
  follower.style.top  = fy + 'px';
  requestAnimationFrame(animateFollower);
})();

document.querySelectorAll('a, button, .skill-card, .service-card, .price-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform = 'scale(2)';
    follower.style.width   = '50px';
    follower.style.height  = '50px';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform = 'scale(1)';
    follower.style.width   = '36px';
    follower.style.height  = '36px';
  });
});

// ─── CANVAS PARTICLES ────────────────────────────────────────
const canvas = document.getElementById('canvas-bg');
const ctx    = canvas.getContext('2d');
let W, H, particles = [];

function resizeCanvas() {
  // استخدام clientWidth بدل innerWidth لتجنب الـ scrollbar
  W = canvas.width  = document.documentElement.clientWidth;
  H = canvas.height = window.innerHeight;
}
resizeCanvas();

// ResizeObserver لالتقاط تغيير الحجم لحظياً بدون تأخير
const resizeObserver = new ResizeObserver(() => resizeCanvas());
resizeObserver.observe(document.body);
window.addEventListener('resize', resizeCanvas);

class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x       = Math.random() * W;
    this.y       = Math.random() * H;
    this.vx      = (Math.random() - 0.5) * 0.4;
    this.vy      = (Math.random() - 0.5) * 0.4;
    this.r       = Math.random() * 1.5 + 0.5;
    this.opacity = Math.random() * 0.5 + 0.1;
    const cols   = ['124,58,237','37,99,235','168,85,247','56,189,248'];
    this.color   = cols[Math.floor(Math.random() * cols.length)];
  }
  update() {
    this.x += this.vx; this.y += this.vy;
    if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${this.color},${this.opacity})`;
    ctx.fill();
  }
}

// عدد أقل على الموبايل لأداء أفضل
const particleCount = isMobile() ? 50 : 120;
for (let i = 0; i < particleCount; i++) particles.push(new Particle());

(function drawCanvas() {
  ctx.clearRect(0, 0, W, H);
  particles.forEach(p => { p.update(); p.draw(); });

  // روابط بين الجسيمات
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const d = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
      if (d < 100) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(124,58,237,${0.12 * (1 - d / 100)})`;
        ctx.lineWidth   = 0.5;
        ctx.stroke();
      }
    }
  }
  requestAnimationFrame(drawCanvas);
})();

// ─── MOUSE PARALLAX ORBS (معطّل على الموبايل) ────────────────
document.addEventListener('mousemove', e => {
  if (isMobile()) return; // لا parallax على الموبايل لأنه يسبب overflow
  const orbs  = document.querySelectorAll('.orb');
  // تحديد الحركة بحد أقصى حتى لا تخرج من الشاشة
  const maxMove = 20;
  const x = ((e.clientX / window.innerWidth)  - 0.5) * maxMove * 2;
  const y = ((e.clientY / window.innerHeight) - 0.5) * maxMove * 2;
  orbs.forEach((orb, i) => {
    const f  = (i + 1) * 0.4;
    // clamp: لا تتجاوز maxMove بكسل في أي اتجاه
    const tx = Math.max(-maxMove, Math.min(maxMove, x * f));
    const ty = Math.max(-maxMove, Math.min(maxMove, y * f));
    orb.style.transform = `translate(${tx}px, ${ty}px)`;
  });
});

// إعادة ضبط الـ orbs عند الخروج من النافذة
document.addEventListener('mouseleave', () => {
  document.querySelectorAll('.orb').forEach(orb => {
    orb.style.transform = 'translate(0,0)';
  });
});

// ─── 3D TILT CARDS (معطّل على الموبايل) ─────────────────────
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    if (isMobile()) return;
    const rect = card.getBoundingClientRect();
    const x    = e.clientX - rect.left  - rect.width  / 2;
    const y    = e.clientY - rect.top   - rect.height / 2;
    const rotX = -(y / rect.height) * 10;
    const rotY =  (x / rect.width)  * 10;
    card.style.transform = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(4px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(600px) rotateX(0) rotateY(0) translateZ(0)';
  });
});

// ─── SCROLL REVEAL ───────────────────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal, .reveal-left, .reveal-right')
  .forEach(el => revealObserver.observe(el));

// ─── SKILL BARS ──────────────────────────────────────────────
const skillObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.skill-bar').forEach(bar => {
        bar.style.width = bar.dataset.width + '%';
      });
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('#about').forEach(s => skillObserver.observe(s));

// ─── LANGUAGE TOGGLE ─────────────────────────────────────────
let lang = 'ar';
const langBtn = document.getElementById('lang-btn');

langBtn.addEventListener('click', () => {
  lang = lang === 'ar' ? 'en' : 'ar';
  const html = document.documentElement;
  html.setAttribute('lang', lang);
  html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  langBtn.textContent = lang === 'ar' ? 'EN' : 'AR';

  document.querySelectorAll('[data-ar]').forEach(el => {
    const text = el.getAttribute(`data-${lang}`);
    if (!text) return;
    if (text.includes('<')) {
      el.innerHTML = text;
    } else {
      el.textContent = text;
    }
  });

  const tagline = document.querySelector('.hero-tagline');
  if (tagline) tagline.innerHTML = tagline.getAttribute(`data-${lang}`);
});

// ─── NAV SCROLL EFFECT ───────────────────────────────────────
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  navbar.style.background = window.scrollY > 50
    ? 'rgba(10,10,20,0.95)'
    : 'rgba(10,10,20,0.7)';
});

// ─── HERO PARALLAX ON SCROLL (معطّل على الموبايل) ────────────
window.addEventListener('scroll', () => {
  if (isMobile()) return;
  const hero = document.querySelector('.hero-content');
  if (hero) {
    const s = window.scrollY;
    hero.style.transform = `translateY(${s * 0.15}px)`;
    hero.style.opacity   = Math.max(0, 1 - s / 600);
  }
});

// ─── RESIZE: إعادة ضبط تأثيرات الحجم لحظياً ─────────────────
window.addEventListener('resize', () => {
  // إعادة ضبط الـ hero parallax على الموبايل
  const hero = document.querySelector('.hero-content');
  if (hero && isMobile()) {
    hero.style.transform = 'none';
    hero.style.opacity   = '1';
  }

  // إعادة ضبط الـ orbs على الموبايل
  if (isMobile()) {
    document.querySelectorAll('.orb').forEach(orb => {
      orb.style.transform = 'translate(0,0)';
    });
  }

  // إعادة ضبط الـ tilt cards
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.style.transform = 'perspective(600px) rotateX(0) rotateY(0) translateZ(0)';
  });
});

// ─── MOBILE NAV TOGGLE ───────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
let mobileOpen  = false;

hamburger.addEventListener('click', () => {
  mobileOpen = !mobileOpen;
  if (mobileOpen) {
    navLinks.style.cssText = `
      display: flex; flex-direction: column;
      position: fixed; top: 60px; left: 0; right: 0;
      background: rgba(10,10,20,0.98);
      padding: 2rem; backdrop-filter: blur(20px);
      z-index: 99; border-bottom: 1px solid rgba(255,255,255,0.08);
      gap: 1.2rem;
    `;
  } else {
    navLinks.style.display = 'none';
  }
});

// إغلاق الـ nav عند الضغط على رابط
navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    mobileOpen = false;
    navLinks.style.display = 'none';
  });
});

// إغلاق الـ nav عند تكبير الشاشة
window.addEventListener('resize', () => {
  if (!isMobile() && mobileOpen) {
    mobileOpen = false;
    navLinks.style.cssText = '';
  }
});