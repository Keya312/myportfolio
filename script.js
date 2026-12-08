/* ==========================================================================
   ALEX RIVERA PORTFOLIO — INTERACTIVE MOTION & LOGIC
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------- DOM REFERENCES -------------------- */
  const root = document.documentElement;
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const themeToggle = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeLabel');
  const cursorGlow = document.getElementById('cursorGlow');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const timeline = document.getElementById('experienceTimeline');
  const timelineFill = document.getElementById('timelineFill');
  const toastEl = document.getElementById('toast');

  /* -------------------- TOAST HELPER -------------------- */
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2600);
  }

  /* -------------------- 1. DARK / LIGHT THEME TOGGLE -------------------- */
  function syncThemeUI(theme) {
    const isDark = theme === 'dark';
    if (themeLabel) themeLabel.textContent = isDark ? 'Dark' : 'Light';
    if (themeToggle) themeToggle.setAttribute('aria-pressed', String(isDark));
  }

  function applyTheme(nextTheme, originEvent) {
    const update = () => {
      root.setAttribute('data-theme', nextTheme);
      try {
        localStorage.setItem('portfolio-theme', nextTheme);
      } catch (e) {}
      syncThemeUI(nextTheme);
    };

    if (!document.startViewTransition || prefersReducedMotion || !originEvent) {
      update();
      return;
    }

    const rect = themeToggle.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(update);
    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`
          ]
        },
        {
          duration: 520,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
    }).catch(() => {});
  }

  syncThemeUI(root.getAttribute('data-theme') || 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', (e) => {
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next, e);
      showToast(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} Mode`);
    });
  }

  /* -------------------- 2. MOBILE NAVIGATION -------------------- */
  function setMobileDrawer(open) {
    if (!mobileDrawer || !mobileMenuBtn) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileMenuBtn.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('is-open');
      setMobileDrawer(!isOpen);
    });
  }

  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => setMobileDrawer(false));
  });

  /* -------------------- 3. SCROLL PROGRESS, NAVBAR & TIMELINE -------------------- */
  const trackedSections = navLinks
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  let scrollScheduled = false;
  function onScrollUpdate() {
    scrollScheduled = false;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (scrollProgress) scrollProgress.style.width = `${pct.toFixed(2)}%`;
    if (navbar) navbar.classList.toggle('is-scrolled', scrollTop > 14);

    // Active Nav Highlight
    let activeId = trackedSections[0]?.id || 'home';
    const offset = window.innerHeight * 0.34;
    for (const sec of trackedSections) {
      if (sec.getBoundingClientRect().top <= offset) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.section === activeId);
    });

    // Experience Timeline Rail Fill
    if (timeline && timelineFill) {
      const rect = timeline.getBoundingClientRect();
      const viewportMid = window.innerHeight * 0.65;
      const progress = Math.max(0, Math.min(1, (viewportMid - rect.top) / rect.height));
      timelineFill.style.height = `${(progress * 100).toFixed(1)}%`;
    }
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollScheduled) {
        scrollScheduled = true;
        requestAnimationFrame(onScrollUpdate);
      }
    },
    { passive: true }
  );
  onScrollUpdate();

  /* -------------------- 4. CURSOR GLOW & PORTRAIT 3D TILT -------------------- */
  if (cursorGlow && !prefersReducedMotion) {
    window.addEventListener(
      'mousemove',
      (e) => {
        cursorGlow.style.opacity = '1';
        cursorGlow.style.left = `${e.clientX}px`;
        cursorGlow.style.top = `${e.clientY}px`;
      },
      { passive: true }
    );
  }

  const portraitStage = document.getElementById('portraitStage');
  const portraitCard = document.getElementById('portraitCard');
  if (portraitStage && portraitCard && !prefersReducedMotion) {
    portraitStage.addEventListener('mousemove', (e) => {
      const rect = portraitStage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      portraitCard.style.transform = `rotateY(${(x * 11).toFixed(2)}deg) rotateX(${(-y * 11).toFixed(2)}deg)`;
    });
    portraitStage.addEventListener('mouseleave', () => {
      portraitCard.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }

  /* -------------------- 5. CUSTOM PHOTO UPLOAD (PERSISTENT) -------------------- */
  const photoUploadInput = document.getElementById('photoUploadInput');
  const customPortraitImg = document.getElementById('customPortraitImg');
  const defaultPortraitArt = document.getElementById('defaultPortraitArt');
  const resetPhotoBtn = document.getElementById('resetPhotoBtn');

  function setCustomPhoto(dataUrl) {
    if (!customPortraitImg || !defaultPortraitArt || !resetPhotoBtn) return;
    if (dataUrl) {
      customPortraitImg.src = dataUrl;
      customPortraitImg.classList.remove('is-hidden');
      defaultPortraitArt.classList.add('is-hidden');
      resetPhotoBtn.classList.remove('is-hidden');
    } else {
      customPortraitImg.removeAttribute('src');
      customPortraitImg.classList.add('is-hidden');
      defaultPortraitArt.classList.remove('is-hidden');
      resetPhotoBtn.classList.add('is-hidden');
    }
  }

  try {
    const savedPhoto = localStorage.getItem('portfolio-custom-photo');
    if (savedPhoto) setCustomPhoto(savedPhoto);
  } catch (e) {}

  if (photoUploadInput) {
    photoUploadInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        showToast('Please select a valid image file.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result);
        setCustomPhoto(result);
        try {
          localStorage.setItem('portfolio-custom-photo', result);
        } catch (err) {
          showToast('Photo applied (too large to persist across reloads).');
          return;
        }
        showToast('Portrait photo updated!');
      };
      reader.readAsDataURL(file);
    });
  }

  if (resetPhotoBtn) {
    resetPhotoBtn.addEventListener('click', () => {
      setCustomPhoto(null);
      try {
        localStorage.removeItem('portfolio-custom-photo');
      } catch (e) {}
      if (photoUploadInput) photoUploadInput.value = '';
      showToast('Restored default editorial portrait');
    });
  }

  /* -------------------- 6. TYPEWRITER ROLE ANIMATION -------------------- */
  const typedRole = document.getElementById('typedRole');
  const roles = [
    'fluid web interfaces',
    'scalable design systems',
    '60fps interactive apps',
    'accessible UI platforms'
  ];

  if (typedRole && !prefersReducedMotion) {
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    const tickTypewriter = () => {
      const currentWord = roles[roleIdx];
      if (deleting) {
        charIdx--;
        typedRole.textContent = currentWord.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tickTypewriter, 320);
          return;
        }
        setTimeout(tickTypewriter, 36);
      } else {
        charIdx++;
        typedRole.textContent = currentWord.slice(0, charIdx);
        if (charIdx === currentWord.length) {
          deleting = true;
          setTimeout(tickTypewriter, 1900);
          return;
        }
        setTimeout(tickTypewriter, 62);
      }
    };

    setTimeout(tickTypewriter, 1800);
  }

  /* -------------------- 7. SCROLL REVEAL, COUNTERS & SKILL BARS -------------------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = Number(el.dataset.delay || 0);
        setTimeout(() => {
          el.classList.add('is-revealed');
          // Trigger any skill bar inside revealed card
          const bar = el.querySelector('.skill-bar__fill');
          if (bar && bar.dataset.width) {
            bar.style.width = `${bar.dataset.width}%`;
          }
        }, delay);
        revealObserver.unobserve(el);
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
  );

  document.querySelectorAll('[data-reveal]').forEach((el) => revealObserver.observe(el));

  // Stat Counters
  const counters = document.querySelectorAll('.counter');
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.target || 0);
        const suffix = el.dataset.suffix || '';
        if (prefersReducedMotion) {
          el.textContent = `${target}${suffix}`;
          counterObserver.unobserve(el);
          return;
        }
        const duration = 1100;
        const start = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = `${Math.round(target * eased)}${suffix}`;
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((c) => counterObserver.observe(c));

  /* -------------------- 8. SKILL FILTERING -------------------- */
  const skillFilterBtns = document.querySelectorAll('[data-skill-filter]');
  const skillCards = document.querySelectorAll('.skill-card');

  skillFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.skillFilter;
      skillFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      skillCards.forEach((card) => {
        const match = cat === 'all' || card.dataset.skillCat === cat;
        card.classList.toggle('is-hidden', !match);
        if (match) {
          card.classList.add('is-revealed');
          const bar = card.querySelector('.skill-bar__fill');
          if (bar && bar.dataset.width) bar.style.width = `${bar.dataset.width}%`;
        }
      });
    });
  });

  /* -------------------- 9. PROJECTS DATA & CASE STUDY MODAL -------------------- */
  const projectsData = [
    {
      id: 'aethercloud',
      category: 'webapp',
      categoryLabel: 'Web App',
      title: 'AetherCloud Telemetry',
      shortDesc: 'Real-time cloud observability workspace streaming 50K+ metrics/sec with zero-jank Canvas charts.',
      stack: ['React 19', 'TypeScript', 'WebSockets', 'Canvas 2D', 'Tailwind'],
      metrics: [
        { value: '60 fps', label: 'Live Stream Render' },
        { value: '1.1s', label: 'Largest Contentful Paint' },
        { value: '140K+', label: 'Daily Active Devs' }
      ],
      challenge: 'Legacy DOM-based SVG charts froze browser threads whenever multi-region Kubernetes telemetry spiked past 10,000 events per second.',
      solution: 'Engineered a hybrid Web Worker ingestion buffer paired with a hardware-accelerated Canvas 2D renderer and crisp white/cobalt glassmorphism controls.',
      liveUrl: 'https://github.com',
      repoUrl: 'https://github.com',
      artwork: `
        <svg viewBox="0 0 480 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="480" height="300" fill="#EFF6FF"/>
          <circle cx="410" cy="48" r="90" fill="#BFDBFE" fill-opacity="0.45"/>
          <rect x="32" y="28" width="416" height="244" rx="18" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.5"/>
          <rect x="52" y="48" width="110" height="12" rx="6" fill="#1D4ED8"/>
          <rect x="52" y="68" width="68" height="8" rx="4" fill="#93C5FD"/>
          <rect x="356" y="48" width="72" height="24" rx="12" fill="#DBEAFE"/>
          <rect x="52" y="98" width="116" height="62" rx="12" fill="#F8FAFC" stroke="#DBEAFE"/>
          <rect x="182" y="98" width="116" height="62" rx="12" fill="#F8FAFC" stroke="#DBEAFE"/>
          <rect x="312" y="98" width="116" height="62" rx="12" fill="#2563EB"/>
          <rect x="66" y="114" width="52" height="10" rx="5" fill="#1E40AF"/>
          <rect x="66" y="132" width="76" height="8" rx="4" fill="#CBD5E1"/>
          <rect x="196" y="114" width="52" height="10" rx="5" fill="#0284C7"/>
          <rect x="196" y="132" width="76" height="8" rx="4" fill="#CBD5E1"/>
          <rect x="326" y="114" width="58" height="10" rx="5" fill="#FFFFFF"/>
          <rect x="326" y="132" width="76" height="8" rx="4" fill="#93C5FD"/>
          <path d="M52 242C94 218 118 228 156 196C194 164 224 212 268 184C312 156 352 178 428 142V252H52V242Z" fill="#2563EB" fill-opacity="0.14"/>
          <path d="M52 242C94 218 118 228 156 196C194 164 224 212 268 184C312 156 352 178 428 142" stroke="#2563EB" stroke-width="3" stroke-linecap="round"/>
          <circle cx="268" cy="184" r="5" fill="#FFFFFF" stroke="#2563EB" stroke-width="3"/>
          <circle cx="428" cy="142" r="5" fill="#0EA5E9" stroke="#FFFFFF" stroke-width="2"/>
        </svg>`
    },
    {
      id: 'lumina-ui',
      category: 'designsystem',
      categoryLabel: 'Design System',
      title: 'Lumina Design System',
      shortDesc: 'Multi-brand tokenized component library (75+ accessible primitives) powering 6 enterprise web apps.',
      stack: ['TypeScript', 'Radix UI', 'CSS Variables', 'Storybook', 'Playwright'],
      metrics: [
        { value: '75+', label: 'Accessible Components' },
        { value: '42%', label: 'Faster UI Delivery' },
        { value: '100%', label: 'WCAG AA Compliance' }
      ],
      challenge: 'Six product teams maintained fragmented CSS stylesheets and inconsistent keyboard navigation across modals, comboboxes, and tables.',
      solution: 'Built a single-source Figma-to-CSS token pipeline with zero-runtime theming (Light & Dark modes) and automated visual regression tests.',
      liveUrl: 'https://github.com',
      repoUrl: 'https://github.com',
      artwork: `
        <svg viewBox="0 0 480 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="480" height="300" fill="#F0F7FF"/>
          <rect x="44" y="34" width="184" height="232" rx="16" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.5"/>
          <rect x="252" y="34" width="184" height="108" rx="16" fill="#1E3A8A"/>
          <rect x="252" y="158" width="184" height="108" rx="16" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.5"/>
          <circle cx="80" cy="70" r="16" fill="#2563EB"/>
          <circle cx="122" cy="70" r="16" fill="#0EA5E9"/>
          <circle cx="164" cy="70" r="16" fill="#DBEAFE"/>
          <rect x="64" y="108" width="144" height="34" rx="17" fill="#2563EB"/>
          <rect x="92" y="121" width="88" height="8" rx="4" fill="#FFFFFF"/>
          <rect x="64" y="158" width="144" height="34" rx="10" fill="#EFF6FF" stroke="#93C5FD"/>
          <rect x="64" y="208" width="66" height="28" rx="14" fill="#DBEAFE"/>
          <rect x="142" y="208" width="66" height="28" rx="14" fill="#0F172A"/>
          <rect x="274" y="56" width="86" height="12" rx="6" fill="#FFFFFF"/>
          <rect x="274" y="80" width="136" height="8" rx="4" fill="#93C5FD"/>
          <rect x="274" y="100" width="110" height="8" rx="4" fill="#60A5FA"/>
          <rect x="274" y="182" width="140" height="12" rx="6" fill="#1D4ED8"/>
          <rect x="274" y="206" width="104" height="10" rx="5" fill="#CBD5E1"/>
          <rect x="274" y="226" width="128" height="10" rx="5" fill="#E2E8F0"/>
        </svg>`
    },
    {
      id: 'synapse-ai',
      category: 'aimotion',
      categoryLabel: 'AI & Motion',
      title: 'Synapse AI Studio',
      shortDesc: 'Node-based visual AI prompt & workflow composer with live streaming diffs and spring-physics canvas.',
      stack: ['Next.js', 'TypeScript', 'SVG Pan/Zoom', 'Streaming SSE', 'Zustand'],
      metrics: [
        { value: '18ms', label: 'Node Drag Latency' },
        { value: '25K+', label: 'Workflows Created' },
        { value: '4.9/5', label: 'Designer Rating' }
      ],
      challenge: 'Developers needed an intuitive way to chain multi-step LLM prompts and inspect token streams visually without canvas lag.',
      solution: 'Crafted an infinite pan-and-zoom SVG bezier node editor with real-time token streaming cards and dark/light adaptive syntax panes.',
      liveUrl: 'https://github.com',
      repoUrl: 'https://github.com',
      artwork: `
        <svg viewBox="0 0 480 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="480" height="300" fill="#06122B"/>
          <path d="M168 98C218 98 214 152 264 152" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>
          <path d="M168 206C218 206 214 152 264 152" stroke="#3B82F6" stroke-width="3" stroke-linecap="round"/>
          <rect x="38" y="64" width="130" height="68" rx="14" fill="#0F234B" stroke="#38BDF8" stroke-width="1.5"/>
          <rect x="54" y="82" width="66" height="8" rx="4" fill="#FFFFFF"/>
          <rect x="54" y="100" width="96" height="8" rx="4" fill="#60A5FA"/>
          <rect x="38" y="172" width="130" height="68" rx="14" fill="#0F234B" stroke="#3B82F6" stroke-width="1.5"/>
          <rect x="54" y="190" width="76" height="8" rx="4" fill="#FFFFFF"/>
          <rect x="54" y="208" width="88" height="8" rx="4" fill="#93C5FD"/>
          <rect x="264" y="106" width="178" height="92" rx="16" fill="#FFFFFF"/>
          <rect x="284" y="128" width="96" height="10" rx="5" fill="#1D4ED8"/>
          <rect x="284" y="148" width="138" height="8" rx="4" fill="#94A3B8"/>
          <rect x="284" y="166" width="114" height="8" rx="4" fill="#CBD5E1"/>
          <circle cx="264" cy="152" r="6" fill="#38BDF8"/>
          <circle cx="168" cy="98" r="5" fill="#38BDF8"/>
          <circle cx="168" cy="206" r="5" fill="#3B82F6"/>
        </svg>`
    },
    {
      id: 'velox-commerce',
      category: 'webapp',
      categoryLabel: 'Web App',
      title: 'Velox Headless Storefront',
      shortDesc: 'Edge-rendered luxury product configurator featuring interactive 360° view and instant cart drawer.',
      stack: ['Next.js', 'Edge Middleware', 'GSAP', 'Stripe API', 'GraphQL'],
      metrics: [
        { value: '+31%', label: 'Checkout Conversion' },
        { value: '99', label: 'Performance Score' },
        { value: '85ms', label: 'Edge TTFB' }
      ],
      challenge: 'Heavy product photography and multi-step cart reloads caused high mobile drop-off during flash launches.',
      solution: 'Implemented optimistic cart state, GPU-driven drawer transitions, and edge-cached variant prefetching.',
      liveUrl: 'https://github.com',
      repoUrl: 'https://github.com',
      artwork: `
        <svg viewBox="0 0 480 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="480" height="300" fill="#EFF6FF"/>
          <rect x="40" y="34" width="400" height="232" rx="20" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.5"/>
          <rect x="62" y="58" width="178" height="184" rx="16" fill="#DBEAFE"/>
          <circle cx="151" cy="150" r="52" fill="#2563EB"/>
          <circle cx="151" cy="150" r="32" fill="#FFFFFF" fill-opacity="0.25"/>
          <rect x="264" y="68" width="144" height="14" rx="7" fill="#0F172A"/>
          <rect x="264" y="94" width="84" height="10" rx="5" fill="#2563EB"/>
          <rect x="264" y="122" width="144" height="8" rx="4" fill="#CBD5E1"/>
          <rect x="264" y="138" width="122" height="8" rx="4" fill="#E2E8F0"/>
          <circle cx="278" cy="176" r="10" fill="#2563EB"/>
          <circle cx="308" cy="176" r="10" fill="#0EA5E9"/>
          <circle cx="338" cy="176" r="10" fill="#0F172A"/>
          <rect x="264" y="206" width="148" height="36" rx="18" fill="#2563EB"/>
          <rect x="306" y="220" width="64" height="8" rx="4" fill="#FFFFFF"/>
        </svg>`
    },
    {
      id: 'pulsefin',
      category: 'webapp',
      categoryLabel: 'Web App',
      title: 'PulseFin Wealth Analytics',
      shortDesc: 'Award-winning portfolio allocation & scenario simulator built with accessible keyboard-navigable charts.',
      stack: ['React', 'TypeScript', 'D3.js', 'TanStack Query', 'Vitest'],
      metrics: [
        { value: '1st', label: 'FinTech Hackathon' },
        { value: '0ms', label: 'Filter Feedback' },
        { value: 'AAA', label: 'Contrast & Screen Reader' }
      ],
      challenge: 'Financial dashboards rarely support full keyboard exploration or screen-reader narration for interactive chart series.',
      solution: 'Paired smooth D3 spline transitions with ARIA live data-table synchronization and crisp high-contrast blue/white states.',
      liveUrl: 'https://github.com',
      repoUrl: 'https://github.com',
      artwork: `
        <svg viewBox="0 0 480 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="480" height="300" fill="#F4F8FF"/>
          <rect x="36" y="34" width="408" height="232" rx="18" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.5"/>
          <rect x="62" y="182" width="32" height="58" rx="8" fill="#DBEAFE"/>
          <rect x="110" y="148" width="32" height="92" rx="8" fill="#93C5FD"/>
          <rect x="158" y="122" width="32" height="118" rx="8" fill="#60A5FA"/>
          <rect x="206" y="96" width="32" height="144" rx="8" fill="#2563EB"/>
          <rect x="254" y="76" width="32" height="164" rx="8" fill="#0EA5E9"/>
          <circle cx="364" cy="148" r="46" stroke="#DBEAFE" stroke-width="14"/>
          <circle cx="364" cy="148" r="46" stroke="#2563EB" stroke-width="14" stroke-dasharray="190 290" stroke-linecap="round"/>
          <rect x="62" y="54" width="128" height="12" rx="6" fill="#0F172A"/>
        </svg>`
    },
    {
      id: 'chronos-kit',
      category: 'aimotion',
      categoryLabel: 'AI & Motion',
      title: 'Chronos Motion Kit',
      shortDesc: 'Zero-dependency 3.2KB scroll-timeline & spring physics micro-library with 2.4K+ GitHub stars.',
      stack: ['Vanilla TS', 'IntersectionObserver', 'WAAPI', 'Rollup', 'Docs UI'],
      metrics: [
        { value: '3.2KB', label: 'Gzipped Bundle' },
        { value: '2.4K+', label: 'GitHub Stars' },
        { value: '0', label: 'Runtime Deps' }
      ],
      challenge: 'Teams needed buttery spring physics and reduced-motion safety without shipping 40KB+ animation bundles.',
      solution: 'Authored a clean Web Animations API + spring solver wrapper with automatic prefers-reduced-motion fallbacks.',
      liveUrl: 'https://github.com',
      repoUrl: 'https://github.com',
      artwork: `
        <svg viewBox="0 0 480 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="480" height="300" fill="#0B1938"/>
          <path d="M56 226C116 226 124 84 196 84C268 84 266 186 332 186C378 186 398 112 426 88" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/>
          <path d="M56 226C136 226 172 134 248 134C324 134 352 214 426 154" stroke="#3B82F6" stroke-width="2.5" stroke-dasharray="6 6" stroke-linecap="round"/>
          <circle cx="196" cy="84" r="9" fill="#FFFFFF" stroke="#38BDF8" stroke-width="4"/>
          <circle cx="332" cy="186" r="9" fill="#FFFFFF" stroke="#2563EB" stroke-width="4"/>
          <circle cx="426" cy="88" r="8" fill="#38BDF8"/>
          <rect x="56" y="42" width="124" height="12" rx="6" fill="#FFFFFF"/>
          <rect x="56" y="64" width="84" height="8" rx="4" fill="#60A5FA"/>
        </svg>`
    }
  ];

  const projectsGrid = document.getElementById('projectsGrid');
  const projectModal = document.getElementById('projectModal');
  const projectModalBody = document.getElementById('projectModalBody');
  const closeProjectModal = document.getElementById('closeProjectModal');

  function renderProjects(filter = 'all') {
    if (!projectsGrid) return;
    const filtered =
      filter === 'all' ? projectsData : projectsData.filter((p) => p.category === filter);

    projectsGrid.innerHTML = filtered
      .map(
        (proj) => `
      <article class="project-card" tabindex="0" data-project-id="${proj.id}" aria-label="View case study for ${proj.title}">
        <div class="project-card__thumb">
          ${proj.artwork}
          <span class="project-card__category">${proj.categoryLabel}</span>
        </div>
        <div class="project-card__body">
          <h3 class="project-card__title">${proj.title}</h3>
          <p class="project-card__desc">${proj.shortDesc}</p>
          <div class="tag-row">
            ${proj.stack.slice(0, 3).map((s) => `<span class="tag">${s}</span>`).join('')}
          </div>
          <div class="project-card__footer">
            <span>Inspect Case Study</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </div>
        </div>
      </article>`
      )
      .join('');
  }

  function openProjectModal(projectId) {
    const proj = projectsData.find((p) => p.id === projectId);
    if (!proj || !projectModal || !projectModalBody) return;

    projectModalBody.innerHTML = `
      <span class="section-eyebrow">${proj.categoryLabel}</span>
      <h2 id="modalTitle" style="font-family: var(--font-display); font-size: 1.75rem; margin-bottom: 0.6rem;">${proj.title}</h2>
      <p style="color: var(--text-secondary); margin-bottom: 1rem;">${proj.shortDesc}</p>
      <div style="border-radius: 16px; overflow: hidden; border: 1px solid var(--border-subtle); margin-bottom: 1rem;">
        ${proj.artwork}
      </div>
      <div class="modal-meta-grid">
        ${proj.metrics
          .map(
            (m) => `
          <div class="modal-metric">
            <strong>${m.value}</strong>
            <span>${m.label}</span>
          </div>`
          )
          .join('')}
      </div>
      <div style="margin-bottom: 1rem;">
        <h4 style="font-family: var(--font-display); margin-bottom: 0.25rem; color: var(--blue-primary);">The Challenge</h4>
        <p style="color: var(--text-secondary); font-size: 0.94rem;">${proj.challenge}</p>
      </div>
      <div style="margin-bottom: 1.25rem;">
        <h4 style="font-family: var(--font-display); margin-bottom: 0.25rem; color: var(--blue-primary);">Architecture &amp; Solution</h4>
        <p style="color: var(--text-secondary); font-size: 0.94rem;">${proj.solution}</p>
      </div>
      <div class="tag-row" style="margin-bottom: 1.4rem;">
        ${proj.stack.map((s) => `<span class="tag">${s}</span>`).join('')}
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
        <a href="${proj.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm">Live Preview</a>
        <a href="${proj.repoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn--secondary btn--sm">View Source</a>
      </div>
    `;

    projectModal.classList.add('is-open');
    projectModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop, .cmd-backdrop').forEach((m) => {
      m.classList.remove('is-open');
      m.setAttribute('aria-hidden', 'true');
    });
    document.body.style.overflow = '';
  }

  renderProjects('all');

  document.querySelectorAll('[data-project-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-project-filter]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderProjects(btn.dataset.projectFilter);
    });
  });

  if (projectsGrid) {
    projectsGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.project-card');
      if (card) openProjectModal(card.dataset.projectId);
    });
    projectsGrid.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest('.project-card');
        if (card) {
          e.preventDefault();
          openProjectModal(card.dataset.projectId);
        }
      }
    });
  }

  if (closeProjectModal) closeProjectModal.addEventListener('click', closeAllModals);
  if (projectModal) {
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) closeAllModals();
    });
  }

  /* -------------------- 10. INTERACTIVE RESUME MODAL -------------------- */
  const resumeModal = document.getElementById('resumeModal');
  const openResumeBtn = document.getElementById('openResumeBtn');
  const mobileResumeBtn = document.getElementById('mobileResumeBtn');
  const closeResumeModal = document.getElementById('closeResumeModal');
  const printResumeBtn = document.getElementById('printResumeBtn');

  function openResume() {
    if (!resumeModal) return;
    setMobileDrawer(false);
    resumeModal.classList.add('is-open');
    resumeModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  if (openResumeBtn) openResumeBtn.addEventListener('click', openResume);
  if (mobileResumeBtn) mobileResumeBtn.addEventListener('click', openResume);
  if (closeResumeModal) closeResumeModal.addEventListener('click', closeAllModals);
  if (resumeModal) {
    resumeModal.addEventListener('click', (e) => {
      if (e.target === resumeModal) closeAllModals();
    });
  }
  if (printResumeBtn) {
    printResumeBtn.addEventListener('click', () => window.print());
  }

  /* -------------------- 11. COMMAND PALETTE (CTRL+K) -------------------- */
  const cmdTrigger = document.getElementById('cmdTrigger');
  const cmdBackdrop = document.getElementById('cmdBackdrop');
  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');

  const commands = [
    { label: 'Go to Introduction & Photo', hint: '#home', action: () => (location.hash = '#home') },
    { label: 'Go to Experience Timeline', hint: '#experience', action: () => (location.hash = '#experience') },
    { label: 'Go to Qualifications & Education', hint: '#qualification', action: () => (location.hash = '#qualification') },
    { label: 'Go to Skills & Tech Stack', hint: '#skills', action: () => (location.hash = '#skills') },
    { label: 'Go to Featured Projects', hint: '#projects', action: () => (location.hash = '#projects') },
    { label: 'Go to Achievements & Certifications', hint: '#achievements', action: () => (location.hash = '#achievements') },
    { label: 'Go to Contact Info', hint: '#contact', action: () => (location.hash = '#contact') },
    { label: 'Open Interactive Resume / CV', hint: 'Modal', action: openResume },
    {
      label: 'Toggle Light / Dark Theme',
      hint: 'Theme',
      action: () => themeToggle && themeToggle.click()
    },
    {
      label: 'Copy Email Address',
      hint: 'Clipboard',
      action: () => copyText('alex.rivera@creativefrontend.dev')
    }
  ];

  function renderCommands(query = '') {
    if (!cmdList) return;
    const q = query.trim().toLowerCase();
    const filtered = commands.filter(
      (c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
    );
    cmdList.innerHTML = filtered
      .map(
        (c, idx) => `
      <li>
        <button type="button" class="cmd-item" data-cmd-idx="${commands.indexOf(c)}">
          <span>${c.label}</span>
          <small>${c.hint}</small>
        </button>
      </li>`
      )
      .join('');
  }

  function openCmdPalette() {
    if (!cmdBackdrop || !cmdInput) return;
    renderCommands('');
    cmdInput.value = '';
    cmdBackdrop.classList.add('is-open');
    cmdBackdrop.setAttribute('aria-hidden', 'false');
    setTimeout(() => cmdInput.focus(), 40);
  }

  if (cmdTrigger) cmdTrigger.addEventListener('click', openCmdPalette);
  if (cmdBackdrop) {
    cmdBackdrop.addEventListener('click', (e) => {
      if (e.target === cmdBackdrop) closeAllModals();
    });
  }
  if (cmdInput) {
    cmdInput.addEventListener('input', (e) => renderCommands(e.target.value));
  }
  if (cmdList) {
    cmdList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cmd-idx]');
      if (!btn) return;
      const cmd = commands[Number(btn.dataset.cmdIdx)];
      closeAllModals();
      if (cmd) cmd.action();
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdBackdrop && cmdBackdrop.classList.contains('is-open')) {
        closeAllModals();
      } else {
        openCmdPalette();
      }
    } else if (e.key === 'Escape') {
      closeAllModals();
      setMobileDrawer(false);
    }
  });

  /* -------------------- 12. CLIPBOARD, CONTACT FORM & FOOTER -------------------- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(`Copied: ${text}`)).catch(() => {});
    } else {
      showToast(text);
    }
  }

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => copyText(btn.dataset.copy || ''));
  });

  let selectedTopic = 'Full-Time Role';
  document.querySelectorAll('.topic-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.topic-pill').forEach((p) => p.classList.remove('is-selected'));
      pill.classList.add('is-selected');
      selectedTopic = pill.dataset.topic || 'General';
    });
  });

  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contactName').value.trim();
      const email = document.getElementById('contactEmail').value.trim();
      const message = document.getElementById('contactMessage').value.trim();

      if (!name || !email || !email.includes('@') || !message) {
        if (formFeedback) formFeedback.textContent = 'Please fill out your name, a valid email, and a brief message.';
        return;
      }

      if (formFeedback) {
        formFeedback.textContent = `Thanks, ${name}! Your "${selectedTopic}" inquiry has been prepared — I’ll respond within 24 hours.`;
      }
      showToast('Message sent successfully!');
      contactForm.reset();
    });
  }

  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* -------------------- 13. AMBIENT BLUE/WHITE PARTICLE CONSTELLATION -------------------- */
  const canvas = document.getElementById('particleCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const pointer = { x: -9999, y: -9999 };

    const count = Math.min(48, Math.floor((width * height) / 28000));
    const nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      r: Math.random() * 2 + 1.2
    }));

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    window.addEventListener(
      'mousemove',
      (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      },
      { passive: true }
    );

    function drawParticles() {
      ctx.clearRect(0, 0, width, height);
      const isDark = root.getAttribute('data-theme') === 'dark';
      const dotColor = isDark ? 'rgba(96, 165, 250, 0.55)' : 'rgba(37, 99, 235, 0.35)';
      const lineBase = isDark ? '56, 189, 248' : '37, 99, 235';

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;

        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${lineBase}, ${((1 - dist / 135) * 0.16).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        const pdx = a.x - pointer.x;
        const pdy = a.y - pointer.y;
        const pdist = Math.hypot(pdx, pdy);
        if (pdist < 160) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(${lineBase}, ${((1 - pdist / 160) * 0.25).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      requestAnimationFrame(drawParticles);
    }

    requestAnimationFrame(drawParticles);
  }
})();
