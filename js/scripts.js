/* Zakaria Boulgarne — Portfolio — Interactive Background */

(function () {
  // ---- Interactive glow background ----
  const canvas = document.getElementById('glow-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let w, h;
    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    let targetX = mouseX, targetY = mouseY;
    let hue = 145; // green
    const particles = [];
    const PARTICLE_COUNT = 80;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }

    class Particle {
      constructor() { this.reset(); }
      reset() {
        this.x = Math.random() * w;
        this.y = Math.random() * h;
        this.size = Math.random() * 2.5 + 1;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        this.opacity = Math.random() * 0.5 + 0.3;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        const dx = this.x - mouseX;
        const dy = this.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 200) {
          this.opacity = Math.min(1, this.opacity + 0.03);
          this.size = Math.min(4, this.size + 0.03);
        } else {
          this.opacity = Math.max(0.3, this.opacity - 0.005);
          this.size = Math.max(1, this.size - 0.01);
        }
        if (this.x < 0 || this.x > w) this.speedX *= -1;
        if (this.y < 0 || this.y > h) this.speedY *= -1;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${hue}, 100%, 70%, ${this.opacity})`;
        ctx.fill();
      }
    }

    function initParticles() {
      particles.length = 0;
      for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());
    }

    function drawConnections() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            ctx.beginPath();
            ctx.strokeStyle = `hsla(${hue}, 80%, 60%, ${0.15 * (1 - dist / 150)})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      ctx.clearRect(0, 0, w, h);

      // Smooth mouse follow
      targetX += (mouseX - targetX) * 0.08;
      targetY += (mouseY - targetY) * 0.08;

      // Main glow — large soft halo
      const g1 = ctx.createRadialGradient(targetX, targetY, 0, targetX, targetY, 400);
      g1.addColorStop(0, `hsla(${hue}, 100%, 55%, 0.35)`);
      g1.addColorStop(0.3, `hsla(${hue}, 90%, 45%, 0.12)`);
      g1.addColorStop(0.7, `hsla(${hue}, 80%, 40%, 0.03)`);
      g1.addColorStop(1, 'transparent');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      // Secondary glow — bright core
      const g2 = ctx.createRadialGradient(targetX, targetY, 0, targetX, targetY, 180);
      g2.addColorStop(0, `hsla(${hue}, 100%, 70%, 0.2)`);
      g2.addColorStop(0.5, `hsla(${hue}, 100%, 60%, 0.06)`);
      g2.addColorStop(1, 'transparent');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      // Particles
      particles.forEach(p => { p.update(); p.draw(); });
      drawConnections();

      if (!prefersReduced) requestAnimationFrame(animate);
    }

    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    document.addEventListener('click', e => {
      if (e.target.closest('a, button, .nav, .lang-toggle, .project-card')) return;
      hue = (hue + 60) % 360; // cycle colors
    });

    resize();
    initParticles();
    animate();
    window.addEventListener('resize', () => { resize(); initParticles(); if (prefersReduced) animate(); });
  }

  // ---- Navbar scroll ----
  const nav = document.getElementById('mainNav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('nav--scrolled', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ---- Mobile menu toggle ----
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('open'));
    links.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => links.classList.remove('open'))
    );
  }

  // ---- Language toggle ----
  const langBtn = document.getElementById('langToggle');
  if (langBtn) {
    if (localStorage.getItem('lang') === 'en') document.body.classList.add('lang-en');
    langBtn.addEventListener('click', () => {
      document.body.classList.toggle('lang-en');
      localStorage.setItem('lang', document.body.classList.contains('lang-en') ? 'en' : 'fr');
      startTyping();
    });
  }

  // ---- Typed effect ----
  const typedEl = document.getElementById('typedText');
  const phrasesFR = [
    'Administration systèmes & réseaux',
    'Cybersécurité & filtrage réseau',
    'Virtualisation Proxmox / VMware',
    'Active Directory & DNS',
    'Support & maintenance informatique'
  ];
  const phrasesEN = [
    'Systems & Network Administration',
    'Cybersecurity & network filtering',
    'Proxmox / VMware virtualization',
    'Active Directory & DNS',
    'IT Support & Maintenance'
  ];
  let phraseIndex = 0, charIndex = 0, deleting = false, typingTimeout;

  function startTyping() {
    clearTimeout(typingTimeout);
    if (!typedEl) return;
    typedEl.textContent = '';
    phraseIndex = 0; charIndex = 0; deleting = false;
    typeStep();
  }

  function typeStep() {
    if (!typedEl) return;
    const phrases = document.body.classList.contains('lang-en') ? phrasesEN : phrasesFR;
    const current = phrases[phraseIndex % phrases.length];
    if (!deleting) {
      typedEl.textContent = current.slice(0, charIndex + 1);
      charIndex++;
      if (charIndex >= current.length) { deleting = true; typingTimeout = setTimeout(typeStep, 2000); return; }
      typingTimeout = setTimeout(typeStep, 50);
    } else {
      typedEl.textContent = current.slice(0, charIndex - 1);
      charIndex--;
      if (charIndex <= 0) { deleting = false; phraseIndex++; typingTimeout = setTimeout(typeStep, 400); return; }
      typingTimeout = setTimeout(typeStep, 25);
    }
  }

  const prefersReducedTyping = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typedEl && !prefersReducedTyping) startTyping();
  else if (typedEl) typedEl.textContent = phrasesFR[0];

  // ---- Scroll reveal ----
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } }),
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach(el => obs.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('visible'));
  }
})();
