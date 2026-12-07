/* Zakaria Boulgarne — Portfolio */

(function () {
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
    const saved = localStorage.getItem('lang');
    if (saved === 'en') document.body.classList.add('lang-en');

    langBtn.addEventListener('click', () => {
      document.body.classList.toggle('lang-en');
      const isEn = document.body.classList.contains('lang-en');
      localStorage.setItem('lang', isEn ? 'en' : 'fr');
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
  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;
  let typingTimeout;

  function startTyping() {
    clearTimeout(typingTimeout);
    if (!typedEl) return;
    typedEl.textContent = '';
    phraseIndex = 0;
    charIndex = 0;
    deleting = false;
    typeStep();
  }

  function typeStep() {
    if (!typedEl) return;
    const isEn = document.body.classList.contains('lang-en');
    const phrases = isEn ? phrasesEN : phrasesFR;
    const current = phrases[phraseIndex % phrases.length];

    if (!deleting) {
      typedEl.textContent = current.slice(0, charIndex + 1);
      charIndex++;
      if (charIndex >= current.length) {
        deleting = true;
        typingTimeout = setTimeout(typeStep, 2000);
        return;
      }
      typingTimeout = setTimeout(typeStep, 55);
    } else {
      typedEl.textContent = current.slice(0, charIndex - 1);
      charIndex--;
      if (charIndex <= 0) {
        deleting = false;
        phraseIndex++;
        typingTimeout = setTimeout(typeStep, 400);
        return;
      }
      typingTimeout = setTimeout(typeStep, 30);
    }
  }

  if (typedEl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    startTyping();
  } else if (typedEl) {
    typedEl.textContent = phrasesFR[0];
  }

  // ---- Scroll reveal ----
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } }),
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach(el => observer.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('visible'));
  }

  // ---- Network canvas ----
  const canvas = document.getElementById('network-canvas');
  if (canvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const ctx = canvas.getContext('2d');
    let w, h, nodes;
    const LINK = 140;
    const COL = '59, 130, 246';

    function resize() {
      const r = canvas.parentElement.getBoundingClientRect();
      w = canvas.width = r.width;
      h = canvas.height = r.height;
    }

    function makeNodes() {
      const count = Math.max(25, Math.min(60, Math.floor((w * h) / 25000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.4 + 0.6
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < LINK) {
            ctx.strokeStyle = `rgba(${COL}, ${0.12 * (1 - dist / LINK)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }
      nodes.forEach(n => {
        ctx.beginPath();
        ctx.fillStyle = `rgba(${COL}, 0.7)`;
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      });
      requestAnimationFrame(draw);
    }

    resize();
    makeNodes();
    draw();
    window.addEventListener('resize', () => { resize(); makeNodes(); });
  }
})();
