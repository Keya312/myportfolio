/* ==========================================================================
   RUCHIT PATEL PORTFOLIO — INTERACTIVE MOTION & LOGIC
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DEFAULT_PORTRAIT_SRC = './ruchit-patel.jpg';
  const LOCAL_FALLBACK_SRC =
    'file:///C:/Users/KEYA/.gemini/antigravity/brain/7cc4f091-0dbc-470b-96f5-8add284cd742/.user_uploaded/media_1796918106636_6866238d.jpg';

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
    transition.ready
      .then(() => {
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
      })
      .catch(() => {});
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

  /* -------------------- 5. PORTRAIT PHOTO & UPLOAD HANDLER -------------------- */
  const photoUploadInput = document.getElementById('photoUploadInput');
  const portraitImg = document.getElementById('portraitImg');
  const fallbackPortraitArt = document.getElementById('fallbackPortraitArt');
  const resetPhotoBtn = document.getElementById('resetPhotoBtn');

  function showFallbackPortrait() {
    if (portraitImg) portraitImg.classList.add('is-hidden');
    if (fallbackPortraitArt) fallbackPortraitArt.classList.remove('is-hidden');
  }

  function showImagePortrait(src, isCustom = false) {
    if (!portraitImg || !fallbackPortraitArt || !resetPhotoBtn) return;
    portraitImg.src = src;
    portraitImg.classList.remove('is-hidden');
    fallbackPortraitArt.classList.add('is-hidden');
    resetPhotoBtn.classList.toggle('is-hidden', !isCustom);
  }

  if (portraitImg) {
    let triedLocalFallback = false;
    portraitImg.addEventListener('error', () => {
      if (!triedLocalFallback && window.location.protocol === 'file:') {
        triedLocalFallback = true;
        portraitImg.src = LOCAL_FALLBACK_SRC;
        return;
      }
      showFallbackPortrait();
    });
  }

  try {
    const savedPhoto = localStorage.getItem('ruchit-custom-photo');
    if (savedPhoto) showImagePortrait(savedPhoto, true);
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
        showImagePortrait(result, true);
        try {
          localStorage.setItem('ruchit-custom-photo', result);
        } catch (err) {
          showToast('Photo applied for this session.');
          return;
        }
        showToast('Portrait photo updated!');
      };
      reader.readAsDataURL(file);
    });
  }

  if (resetPhotoBtn) {
    resetPhotoBtn.addEventListener('click', () => {
      try {
        localStorage.removeItem('ruchit-custom-photo');
      } catch (e) {}
      if (photoUploadInput) photoUploadInput.value = '';
      showImagePortrait(DEFAULT_PORTRAIT_SRC, false);
      showToast("Restored Ruchit's portrait photo");
    });
  }

  /* -------------------- 6. TYPEWRITER ROLE ANIMATION -------------------- */
  const typedRole = document.getElementById('typedRole');
  const roles = [
    'trusted automotive care',
    'high customer satisfaction',
    'precision engine diagnostics',
    'goal-driven service flow'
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

  /* -------------------- 9. SERVICE HIGHLIGHTS DATA & MODAL -------------------- */
  const highlightsData = [
    {
      id: 'workshop-flow',
      category: 'operations',
      categoryLabel: 'Workshop Flow',
      title: 'Service Goal & Task Prioritization',
      shortDesc: 'Streamlined daily job-card scheduling and bay coordination at Achieve Honda to meet service goals reliably.',
      stack: ['Service Goal', 'Task Prioritization', 'Team Guidance', 'DMS Tracking'],
      metrics: [
        { value: '2021–Now', label: 'Achieve Honda' },
        { value: '100%', label: 'Goal Alignment' },
        { value: 'On-Time', label: 'Delivery Focus' }
      ],
      challenge: 'Peak dealership service mornings create bottlenecks across inspection bays, parts requisitions, and customer handovers.',
      solution: 'Implemented structured job-card prioritization, clear morning team coordination, and proactive status updates to keep service outcomes predictable.',
      artwork: `
        <svg viewBox="0 0 480 280" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="480" height="280" fill="#EFF6FF"/>
          <rect x="34" y="28" width="412" height="224" rx="18" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.5"/>
          <rect x="56" y="50" width="140" height="12" rx="6" fill="#1D4ED8"/>
          <rect x="56" y="70" width="90" height="8" rx="4" fill="#93C5FD"/>
          <rect x="56" y="98" width="112" height="62" rx="12" fill="#F8FAFC" stroke="#DBEAFE"/>
          <rect x="184" y="98" width="112" height="62" rx="12" fill="#F8FAFC" stroke="#DBEAFE"/>
          <rect x="312" y="98" width="112" height="62" rx="12" fill="#2563EB"/>
          <rect x="70" y="114" width="60" height="10" rx="5" fill="#2563EB"/>
          <rect x="70" y="132" width="80" height="8" rx="4" fill="#CBD5E1"/>
          <rect x="198" y="114" width="60" height="10" rx="5" fill="#0EA5E9"/>
          <rect x="198" y="132" width="80" height="8" rx="4" fill="#CBD5E1"/>
          <rect x="326" y="114" width="64" height="10" rx="5" fill="#FFFFFF"/>
          <rect x="326" y="132" width="80" height="8" rx="4" fill="#93C5FD"/>
          <path d="M56 226C106 206 140 212 184 188C228 164 268 192 316 174C364 156 392 162 424 140" stroke="#2563EB" stroke-width="3" stroke-linecap="round"/>
          <circle cx="316" cy="174" r="5" fill="#FFFFFF" stroke="#2563EB" stroke-width="3"/>
          <circle cx="424" cy="140" r="5" fill="#0EA5E9" stroke="#FFFFFF" stroke-width="2"/>
        </svg>`
    },
    {
      id: 'engine-brake-qa',
      category: 'technical',
      categoryLabel: 'Diagnostics',
      title: 'Engine Repair & Brake Safety Inspection',
      shortDesc: 'Hands-on mechanical diagnostics combining I.T.I. Tarshali & Sigma University training for reliable repairs.',
      stack: ['Engine Repair', 'Brake Inspection', 'Vehicle Maintenance', 'Quality Check'],
      metrics: [
        { value: '8+ Yrs', label: 'Hands-On Track' },
        { value: 'I.T.I.', label: 'Trade Foundation' },
        { value: 'Diploma', label: 'Automobile Engg.' }
      ],
      challenge: 'Customers often experience recurring engine performance dips or braking wear when root causes are missed during quick check-ins.',
      solution: 'Applied thorough multi-point engine and brake inspection routines from intake to road-test sign-off, ensuring first-time-right repairs.',
      artwork: `
        <svg viewBox="0 0 480 280" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="480" height="280" fill="#06122B"/>
          <circle cx="155" cy="140" r="76" stroke="#1E3A8A" stroke-width="18"/>
          <circle cx="155" cy="140" r="76" stroke="#38BDF8" stroke-width="18" stroke-dasharray="320 480" stroke-linecap="round"/>
          <circle cx="155" cy="140" r="34" fill="#0F234B" stroke="#60A5FA" stroke-width="2"/>
          <rect x="268" y="66" width="166" height="44" rx="12" fill="#0F234B" stroke="#38BDF8" stroke-width="1.5"/>
          <rect x="284" y="82" width="96" height="10" rx="5" fill="#FFFFFF"/>
          <rect x="268" y="124" width="166" height="44" rx="12" fill="#0F234B" stroke="#3B82F6" stroke-width="1.5"/>
          <rect x="284" y="140" width="118" height="10" rx="5" fill="#93C5FD"/>
          <rect x="268" y="182" width="166" height="44" rx="12" fill="#2563EB"/>
          <rect x="284" y="198" width="84" height="10" rx="5" fill="#FFFFFF"/>
        </svg>`
    },
    {
      id: 'customer-care',
      category: 'customer',
      categoryLabel: 'Customer Care',
      title: 'Customer Relations & Problem Resolution',
      shortDesc: 'Knowledgeable, friendly consultations in English, Gujarati, and Hindi turning concerns into lasting trust.',
      stack: ['Customer Relations', 'Problem Resolution', 'Public Speaking', 'Multilingual'],
      metrics: [
        { value: '3', label: 'Fluency Languages' },
        { value: 'Friendly', label: 'Service Approach' },
        { value: 'High CSI', label: 'Satisfaction Focus' }
      ],
      challenge: 'Technical repair jargon and unexpected service findings can create stress and misunderstanding for vehicle owners.',
      solution: 'Explained every inspection finding transparently in the customer’s preferred language with clear cost/time expectations and empathetic follow-through.',
      artwork: `
        <svg viewBox="0 0 480 280" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="480" height="280" fill="#F0F7FF"/>
          <rect x="44" y="42" width="230" height="104" rx="18" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.5"/>
          <circle cx="80" cy="82" r="18" fill="#2563EB"/>
          <rect x="112" y="70" width="128" height="10" rx="5" fill="#0F172A"/>
          <rect x="112" y="90" width="96" height="8" rx="4" fill="#94A3B8"/>
          <rect x="64" y="114" width="180" height="10" rx="5" fill="#DBEAFE"/>
          <rect x="206" y="138" width="230" height="104" rx="18" fill="#1E3A8A"/>
          <rect x="230" y="166" width="142" height="10" rx="5" fill="#FFFFFF"/>
          <rect x="230" y="186" width="176" height="8" rx="4" fill="#93C5FD"/>
          <rect x="230" y="206" width="120" height="12" rx="6" fill="#38BDF8"/>
        </svg>`
    },
    {
      id: 'parts-docs',
      category: 'operations',
      categoryLabel: 'Operations',
      title: 'Parts Ordering, Billing & Documentation',
      shortDesc: 'Accurate parts requisition, DMS data entry, technical documentation, and transparent cash handling.',
      stack: ['Parts Ordering', 'Technical Documentation', 'Data Entry', 'Cash Handling'],
      metrics: [
        { value: 'Zero-Gap', label: 'Job Card Records' },
        { value: 'Fast', label: 'Parts Coordination' },
        { value: 'Accurate', label: 'Billing & Cash' }
      ],
      challenge: 'Delayed spare-part requests or incomplete job-card notes slow down technician handoffs and final customer billing.',
      solution: 'Combined computer skills, precise data entry, and coordinated parts ordering with clear cash-handling checks for smooth deliveries.',
      artwork: `
        <svg viewBox="0 0 480 280" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="480" height="280" fill="#EFF6FF"/>
          <rect x="46" y="32" width="388" height="216" rx="18" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.5"/>
          <rect x="74" y="60" width="150" height="12" rx="6" fill="#0F172A"/>
          <rect x="74" y="92" width="332" height="32" rx="8" fill="#F8FAFC" stroke="#DBEAFE"/>
          <rect x="90" y="104" width="124" height="8" rx="4" fill="#2563EB"/>
          <rect x="336" y="102" width="54" height="12" rx="6" fill="#DBEAFE"/>
          <rect x="74" y="136" width="332" height="32" rx="8" fill="#F8FAFC" stroke="#DBEAFE"/>
          <rect x="90" y="148" width="154" height="8" rx="4" fill="#0EA5E9"/>
          <rect x="336" y="146" width="54" height="12" rx="6" fill="#DBEAFE"/>
          <rect x="74" y="180" width="332" height="32" rx="8" fill="#2563EB"/>
          <rect x="90" y="192" width="138" height="8" rx="4" fill="#FFFFFF"/>
          <rect x="336" y="190" width="54" height="12" rx="6" fill="#38BDF8"/>
        </svg>`
    }
  ];

  const projectsGrid = document.getElementById('projectsGrid');
  const projectModal = document.getElementById('projectModal');
  const projectModalBody = document.getElementById('projectModalBody');
  const closeProjectModal = document.getElementById('closeProjectModal');

  function renderHighlights(filter = 'all') {
    if (!projectsGrid) return;
    const filtered =
      filter === 'all' ? highlightsData : highlightsData.filter((p) => p.category === filter);

    projectsGrid.innerHTML = filtered
      .map(
        (item) => `
      <article class="project-card" tabindex="0" data-project-id="${item.id}" aria-label="View details for ${item.title}">
        <div class="project-card__thumb">
          ${item.artwork}
          <span class="project-card__category">${item.categoryLabel}</span>
        </div>
        <div class="project-card__body">
          <h3 class="project-card__title">${item.title}</h3>
          <p class="project-card__desc">${item.shortDesc}</p>
          <div class="tag-row">
            ${item.stack.slice(0, 3).map((s) => `<span class="tag">${s}</span>`).join('')}
          </div>
          <div class="project-card__footer">
            <span>View Details</span>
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

  function openProjectModal(itemId) {
    const item = highlightsData.find((p) => p.id === itemId);
    if (!item || !projectModal || !projectModalBody) return;

    projectModalBody.innerHTML = `
      <span class="section-eyebrow">${item.categoryLabel}</span>
      <h2 id="modalTitle" style="font-family: var(--font-display); font-size: 1.7rem; margin-bottom: 0.6rem;">${item.title}</h2>
      <p style="color: var(--text-secondary); margin-bottom: 1rem;">${item.shortDesc}</p>
      <div style="border-radius: 16px; overflow: hidden; border: 1px solid var(--border-subtle); margin-bottom: 1rem;">
        ${item.artwork}
      </div>
      <div class="modal-meta-grid">
        ${item.metrics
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
        <h4 style="font-family: var(--font-display); margin-bottom: 0.25rem; color: var(--blue-primary);">Context</h4>
        <p style="color: var(--text-secondary); font-size: 0.94rem;">${item.challenge}</p>
      </div>
      <div style="margin-bottom: 1.25rem;">
        <h4 style="font-family: var(--font-display); margin-bottom: 0.25rem; color: var(--blue-primary);">Execution &amp; Impact</h4>
        <p style="color: var(--text-secondary); font-size: 0.94rem;">${item.solution}</p>
      </div>
      <div class="tag-row">
        ${item.stack.map((s) => `<span class="tag">${s}</span>`).join('')}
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

  renderHighlights('all');

  document.querySelectorAll('[data-project-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-project-filter]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderHighlights(btn.dataset.projectFilter);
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
  const contactResumeBtn = document.getElementById('contactResumeBtn');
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
  if (contactResumeBtn) contactResumeBtn.addEventListener('click', openResume);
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
    { label: 'Go to Work Experience', hint: '#experience', action: () => (location.hash = '#experience') },
    { label: 'Go to Qualifications (ITI & Diploma)', hint: '#qualification', action: () => (location.hash = '#qualification') },
    { label: 'Go to Skills & Competencies', hint: '#skills', action: () => (location.hash = '#skills') },
    { label: 'Go to Service Highlights', hint: '#initiatives', action: () => (location.hash = '#initiatives') },
    { label: 'Go to Achievements & Certifications', hint: '#achievements', action: () => (location.hash = '#achievements') },
    { label: 'Go to Contact Info (8160576999)', hint: '#contact', action: () => (location.hash = '#contact') },
    { label: 'Open Printable Resume / CV', hint: 'Modal', action: openResume },
    {
      label: 'Toggle Light / Dark Theme',
      hint: 'Theme',
      action: () => themeToggle && themeToggle.click()
    },
    {
      label: 'Copy Phone Number (8160576999)',
      hint: 'Clipboard',
      action: () => copyText('8160576999')
    },
    {
      label: 'Copy Email (patelruchit4430@gmail.com)',
      hint: 'Clipboard',
      action: () => copyText('patelruchit4430@gmail.com')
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
        (c) => `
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

  let selectedTopic = 'Career Opportunity';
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
      const contact = document.getElementById('contactEmail').value.trim();
      const message = document.getElementById('contactMessage').value.trim();

      if (!name || !contact || !message) {
        if (formFeedback) {
          formFeedback.textContent = 'Please enter your name, contact detail, and message.';
        }
        return;
      }

      if (formFeedback) {
        formFeedback.textContent = `Thank you, ${name}! Your "${selectedTopic}" message for Ruchit Patel is ready — you can also call 8160576999 directly.`;
      }
      showToast('Message prepared for Ruchit Patel!');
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
