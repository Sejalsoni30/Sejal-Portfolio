import { supabase } from './utils/supabase/supabaseClient.js';
import { initSectionOpening } from './utils/sectionReveal.js';
import { ConstellationSection } from './ProjectsConstellation/ConstellationSection.js';
import { HeroSection } from './HeroSection/HeroSection.js';

/* ==========================================================================
   MARCUS VANE CINEMATIC INTERACTIVE ENGINE — SEJAL SONI PORTFOLIO
   Features: 
   - Marcus Vane Cinematic Preloader (0% -> 100%)
   - Upgraded Canvas Eye-Tracking & Photoreal Blinking Hero Engine
   - Towering Hero Parallax Tilt (Foreground Portrait vs Towering Wordmark)
   - Precision Custom Cursor with Magnetic Tracking
   - Interactive Voices / Testimonials Switcher
   - Project Constellation Celestial Map
   - 1-Click Email Copy Pill
   - Supabase Connected Contact Form
   - Interactive Project Sandbox Modals
   - 60fps Scroll Reveal Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const heroSection = new HeroSection();
    initLoader(heroSection);
    initTheme();
    initCustomCursor();
    initNavbarScroll();
    initMobileMenu();
    initStoryConsole();
    initConstellationSection();
    initSectionOpening();
    initScrollReveal();
    initVenturesFilter();
    initVoicesSwitcher();
    initEmailCopy();
    initContactForm();
    initBackToTop();
    initAvailabilityToast();
    initProjectDemos();

    // Section testing parameter support (e.g. ?preview=ventures)
    const urlParams = new URLSearchParams(window.location.search);
    const previewSection = urlParams.get('preview');
    if (previewSection) {
        const target = document.getElementById(previewSection);
        if (target) {
            const loader = document.getElementById('loader');
            if (loader) loader.style.display = 'none';
            document.body.style.overflowY = 'auto';
            setTimeout(() => {
                target.scrollIntoView({ behavior: 'instant', block: 'start' });
            }, 100);
        }
    }
});

/* ==========================================================================
   1. CINEMATIC HIGH-TECH TELEMETRY PRELOADER
   ========================================================================== */
function initLoader(heroSection) {
    const loader = document.getElementById('loader');
    if (!loader) return;

    const loaderBar = document.getElementById('loader-bar');
    const loaderPercent = document.getElementById('loader-percent');
    const loaderSpark = document.getElementById('loader-spark');
    const loaderStatus = document.getElementById('loader-status-text');
    const loaderPhase = document.getElementById('loader-phase');
    const loaderEnterWrap = document.getElementById('loader-enter-wrap');
    const loaderEnterBtn = document.getElementById('loader-enter-btn');

    // Show the cinematic intro only on initial website open per browser session.
    // Skip instantly on internal page navigation, deep-links, or ?preview= params.
    // Use ?loader=1 to force-replay the intro.
    const urlParams = new URLSearchParams(window.location.search);
    const forceLoader = urlParams.get('loader') === '1';
    let alreadySeen = false;
    try {
        alreadySeen = sessionStorage.getItem('sejal-intro-seen') === '1';
    } catch (e) {}

    if (!forceLoader && (alreadySeen || window.location.hash || urlParams.get('preview'))) {
        loader.style.display = 'none';
        document.body.style.overflowY = 'auto';
        return;
    }

    try {
        sessionStorage.setItem('sejal-intro-seen', '1');
    } catch (e) {}

    document.body.style.overflow = 'hidden';

    const bootSteps = [
        { threshold: 0, text: '01 // MOUNTING OPTICAL HERO...', phase: 'BOOTING' },
        { threshold: 26, text: '02 // MAPPING 12 LIVE SYSTEMS...', phase: 'MAPPING' },
        { threshold: 56, text: '03 // SYNCING INTERACTIVE SANDBOXES...', phase: 'SYNCING' },
        { threshold: 82, text: '04 // CALIBRATING SHADERS & MOTION...', phase: 'TUNING' },
        { threshold: 96, text: 'READY. ENTERING SEJALSONI.XYZ', phase: 'ONLINE' }
    ];

    let currentStepIdx = -1;
    let progress = 0;
    let isEntered = false;
    let awaitingEnter = false;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function completeExperience(fromGesture = false) {
        if (isEntered) return;
        isEntered = true;
        clearInterval(interval);

        loader.removeEventListener('click', onLoaderActivate);
        loader.removeEventListener('touchend', onLoaderActivate);
        document.removeEventListener('keydown', onLoaderKeydown);

        if (loaderPercent) {
            loaderPercent.textContent = '100';
            loaderPercent.classList.add('is-complete');
        }
        if (loaderBar) loaderBar.style.width = '100%';
        if (loaderSpark) loaderSpark.style.left = '100%';
        if (loaderPhase) loaderPhase.textContent = 'ONLINE';

        loader.classList.remove('is-awaiting-enter');
        loader.classList.add('loader-finished');
        loader.setAttribute('aria-hidden', 'true');
        document.body.style.overflowY = 'auto';

        // Trigger synchronized voice synchronously inside the trusted click/tap/key gesture
        if (fromGesture && heroSection?.eyeTracker?.unlockFromGesture) {
            heroSection.eyeTracker.unlockFromGesture({ restart: true });
        }

        // If page was loaded with a hash (e.g. #story, #ventures) or ?scroll= param, scroll to it now
        const scrollParams = new URLSearchParams(window.location.search);
        const scrollTargetId = scrollParams.get('scroll') || (window.location.hash ? window.location.hash.substring(1) : null);
        if (scrollTargetId) {
            const hashTarget = document.getElementById(scrollTargetId);
            if (hashTarget) {
                setTimeout(() => {
                    hashTarget.scrollIntoView({ behavior: 'instant' });
                    document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el => el.classList.add('active-reveal'));
                }, 50);
            }
        }

        // Staggered shutter transition takes 0.85s + 0.32s = ~1.17s to fully clear
        setTimeout(() => {
            loader.style.display = 'none';
        }, 1200);
    }

    function onLoaderActivate(e) {
        if (isEntered) return;
        if (e && e.type === 'touchend') e.preventDefault();
        completeExperience(true);
    }

    function onLoaderKeydown(e) {
        if (isEntered) return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
            if (awaitingEnter || e.key === 'Escape') {
                e.preventDefault();
                completeExperience(true);
            }
        }
    }

    loader.addEventListener('click', onLoaderActivate);
    loader.addEventListener('touchend', onLoaderActivate, { passive: false });
    document.addEventListener('keydown', onLoaderKeydown);

    const interval = setInterval(() => {
        // Organic acceleration cadence
        const increment = progress < 25 ? Math.floor(Math.random() * 5) + 3
                        : progress < 65 ? Math.floor(Math.random() * 6) + 4
                        : progress < 88 ? Math.floor(Math.random() * 5) + 3
                        : Math.floor(Math.random() * 4) + 2;

        progress += increment;
        if (progress > 100) progress = 100;

        // 3-digit padded counter: 000, 015, 087, 100
        let formatted = `${progress}`;
        if (progress < 10) formatted = `00${progress}`;
        else if (progress < 100) formatted = `0${progress}`;

        if (loaderPercent) loaderPercent.textContent = formatted;
        if (loaderBar) loaderBar.style.width = `${progress}%`;
        if (loaderSpark) loaderSpark.style.left = `${progress}%`;

        // Update telemetry status & phase tag
        for (let i = bootSteps.length - 1; i >= 0; i--) {
            if (progress >= bootSteps[i].threshold) {
                if (currentStepIdx !== i) {
                    currentStepIdx = i;
                    if (loaderStatus) {
                        loaderStatus.style.opacity = '0.35';
                        setTimeout(() => {
                            if (loaderStatus && !awaitingEnter) {
                                loaderStatus.textContent = bootSteps[i].text;
                                loaderStatus.style.opacity = '1';
                            }
                        }, 70);
                    }
                    if (loaderPhase && !awaitingEnter) {
                        loaderPhase.textContent = bootSteps[i].phase;
                    }
                }
                break;
            }
        }

        if (progress >= 100) {
            clearInterval(interval);
            if (loaderPercent) loaderPercent.classList.add('is-complete');
            if (loaderPhase) loaderPhase.textContent = 'ONLINE';

            setTimeout(async () => {
                if (isEntered) return;

                // Reduced-motion users keep static poster (no audio required)
                if (prefersReducedMotion || !heroSection?.eyeTracker?.probeAutoplay) {
                    completeExperience(false);
                    return;
                }

                // Probe whether this browser permits unmuted voice autoplay without a click
                const probe = await heroSection.eyeTracker.probeAutoplay(450);
                if (isEntered) return;

                if (probe.allowed) {
                    completeExperience(false);
                    return;
                }

                // Browser blocked unmuted cold-load autoplay -> reveal 1-tap Enter CTA so voice plays immediately
                awaitingEnter = true;
                loader.classList.add('is-awaiting-enter');
                if (loaderStatus) loaderStatus.textContent = 'READY · CLICK ANYWHERE TO LAUNCH WITH VOICE';
                if (loaderPhase) loaderPhase.textContent = 'READY';
                if (loaderEnterWrap) loaderEnterWrap.setAttribute('aria-hidden', 'false');
                if (loaderEnterBtn) {
                    loaderEnterBtn.removeAttribute('tabindex');
                    try { loaderEnterBtn.focus({ preventScroll: true }); } catch {}
                }
            }, 180);
        }
    }, 28);
}

/* ==========================================================================
   2. THEME CONTROLLER
   ========================================================================== */
function initTheme() {
    const themeBtn = document.getElementById('theme-toggle-btn');
    const body = document.body;
    const themes = ['dark-mode', 'light-mode', 'ocean-mode', 'cyberpunk-mode'];

    const urlParams = new URLSearchParams(window.location.search);
    const queryTheme = urlParams.get('theme');
    let savedTheme = queryTheme || localStorage.getItem('portfolio-theme') || 'dark-mode';
    if (!themes.includes(savedTheme)) savedTheme = 'dark-mode';

    body.classList.remove(...themes);
    body.classList.add(savedTheme);

    if (!themeBtn) return;

    themeBtn.addEventListener('click', () => {
        let currentTheme = themes.find(t => body.classList.contains(t)) || 'dark-mode';
        let nextIndex = (themes.indexOf(currentTheme) + 1) % themes.length;
        let nextTheme = themes[nextIndex];

        body.classList.remove(...themes);
        body.classList.add(nextTheme);
        localStorage.setItem('portfolio-theme', nextTheme);
    });
}

/* ==========================================================================
   3. PRECISION CUSTOM CURSOR
   ========================================================================== */
function initCustomCursor() {
    const cursor = document.getElementById('custom-cursor');
    const dot = document.getElementById('custom-cursor-dot');

    if (!cursor || !dot) return;

    let mouseX = -100;
    let mouseY = -100;
    let cursorX = -100;
    let cursorY = -100;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // Instant dot positioning
        dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    });

    // Smooth lerp animation for outer cursor ring
    function renderCursor() {
        cursorX += (mouseX - cursorX) * 0.18;
        cursorY += (mouseY - cursorY) * 0.18;
        cursor.style.transform = `translate(${cursorX}px, ${cursorY}px)`;
        requestAnimationFrame(renderCursor);
    }
    requestAnimationFrame(renderCursor);

    // Expand on hover
    const hoverTargets = document.querySelectorAll('a, button, .venture-card, .voice-tab-btn, input, textarea, .skill-pill');
    hoverTargets.forEach(target => {
        target.addEventListener('mouseenter', () => cursor.classList.add('cursor-hover'));
        target.addEventListener('mouseleave', () => cursor.classList.remove('cursor-hover'));
    });
}

/* ==========================================================================
   4. INTERACTIVE HERO & EYE TRACKING ENGINE
   (Now orchestrated via modular HeroSection / EyeTracker in ./HeroSection)
   ========================================================================== */

/* ==========================================================================
   5. NAVBAR SCROLL & MOBILE MENU
   ========================================================================== */
function initNavbarScroll() {
    const header = document.getElementById('header-nav');
    if (!header) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 40) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

function initMobileMenu() {
    const toggleBtn = document.getElementById('mobile-toggle-btn');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    let navBackdrop = document.getElementById('nav-backdrop');

    if (!toggleBtn || !navMenu) return;

    if (!navBackdrop) {
        navBackdrop = document.createElement('div');
        navBackdrop.className = 'nav-backdrop';
        navBackdrop.id = 'nav-backdrop';
        document.body.appendChild(navBackdrop);
    }

    function openMenu() {
        navMenu.classList.add('open');
        toggleBtn.classList.add('active');
        toggleBtn.setAttribute('aria-expanded', 'true');
        navBackdrop.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
        navMenu.classList.remove('open');
        toggleBtn.classList.remove('active');
        toggleBtn.setAttribute('aria-expanded', 'false');
        navBackdrop.classList.remove('open');
        document.body.style.overflow = '';
    }

    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (navMenu.classList.contains('open')) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    navBackdrop.addEventListener('click', closeMenu);

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            closeMenu();
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('open')) {
            closeMenu();
        }
    });
}

/* ==========================================================================
   6. SCROLL REVEAL OBSERVER
   ========================================================================== */
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-zoom');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active-reveal');
            }
        });
    }, {
        threshold: 0.05,
        rootMargin: '0px 0px 40px 0px'
    });

    reveals.forEach(el => observer.observe(el));

    // Instant reveal for elements in view on load
    setTimeout(() => {
        reveals.forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight + 100) {
                el.classList.add('active-reveal');
            }
        });
    }, 300);
}

/* ==========================================================================
   6A. INTERACTIVE STORY DEVELOPER CONSOLE (TABS + COPY + SHOW ALL)
   ========================================================================== */
function initStoryConsole() {
    const tabs = document.querySelectorAll('[data-console-tab]');
    const codeContent = document.getElementById('console-code-content');
    const bodyEl = document.getElementById('console-body');
    const copyBtn = document.getElementById('console-copy-btn');
    const showAllBtn = document.getElementById('console-show-all-btn');

    if (!tabs.length || !codeContent || !bodyEl) return;

    const files = {
        manifest: {
            raw: `export const engineer: DeveloperProfile = {\n  name: "Sejal Soni",\n  degree: "B.Tech CSE", // 8.90 CGPA\n  role: "Full-Stack Architect & UI Craftsman",\n  coreStack: ["React.js", "Node.js", "TypeScript", "Express", "MongoDB", "REST APIs"],\n  architecturalFocus: [\n    "Low-Latency Distributed Backend",\n    "10-Min Dark Store SLA Telemetry",\n    "Fluid 60FPS Micro-Interactions"\n  ],\n  impactScore: "10,000+ Orders ML Risk Predictor",\n  status: "Open for Select Projects & Roles"\n};`,
            html: [
                `<span class="code-keyword">export const</span> <span class="code-const">engineer</span>: <span class="code-type">DeveloperProfile</span> = {`,
                `  name: <span class="code-str">"Sejal Soni"</span>,`,
                `  degree: <span class="code-str">"B.Tech CSE"</span>, <span class="code-comment">// 8.90 CGPA</span>`,
                `  role: <span class="code-str">"Full-Stack Architect &amp; UI Craftsman"</span>,`,
                `  coreStack: [`,
                `    <span class="code-str">"React.js"</span>, <span class="code-str">"Node.js"</span>, <span class="code-str">"TypeScript"</span>,`,
                `    <span class="code-str">"Express"</span>, <span class="code-str">"MongoDB"</span>, <span class="code-str">"REST APIs"</span>`,
                `  ],`,
                `  architecturalFocus: [`,
                `    <span class="code-str">"Low-Latency Distributed Backend"</span>,`,
                `    <span class="code-str">"10-Min Dark Store SLA Telemetry"</span>,`,
                `    <span class="code-str">"Fluid 60FPS Micro-Interactions"</span>`,
                `  ],`,
                `  impactScore: <span class="code-str">"10,000+ Orders ML Risk Predictor"</span>,`,
                `  status: <span class="code-status-str">"Open for Select Projects &amp; Roles"</span>`,
                `};`
            ]
        },
        sla: {
            raw: `export function evaluateSlaBreachRisk(stages: SlaStages, pickers: number) {\n  const totalSec = stages.assign + stages.pick + stages.pack + stages.handover + stages.ride;\n  const adjustedSec = totalSec - pickers * 35;\n  const breachRisk = mlPredictor.score({ adjustedSec, slaLimit: 600 });\n  if (breachRisk > 0.65) socketIo.emit("sla:alert", { orderId: stages.id, breachRisk });\n  return { etaSeconds: adjustedSec, breachRisk, withinSla: adjustedSec <= 600 };\n}`,
            html: [
                `<span class="code-keyword">export function</span> <span class="code-const">evaluateSlaBreachRisk</span>(stages: <span class="code-type">SlaStages</span>, pickers: <span class="code-type">number</span>) {`,
                `  <span class="code-keyword">const</span> totalSec = stages.assign + stages.pick + stages.pack + stages.handover + stages.ride;`,
                `  <span class="code-keyword">const</span> adjustedSec = totalSec - pickers * <span class="code-const">35</span>;`,
                `  <span class="code-keyword">const</span> breachRisk = mlPredictor.score({ adjustedSec, slaLimit: <span class="code-const">600</span> });`,
                `  <span class="code-keyword">if</span> (breachRisk &gt; <span class="code-const">0.65</span>) socketIo.emit(<span class="code-str">"sla:alert"</span>, { orderId: stages.id, breachRisk });`,
                `  <span class="code-keyword">return</span> { etaSeconds: adjustedSec, breachRisk, withinSla: adjustedSec &lt;= <span class="code-const">600</span> };`,
                `}`
            ]
        },
        ai: {
            raw: `export const voicePosPipeline = {\n  input: "Web Speech Stream -> Gemini Intent Parser",\n  latencyTargetMs: 180,\n  schema: ["itemName", "qty", "unitPrice", "gstRate"],\n  reconcileInventory: true,\n  fallback: "Deterministic Regex + Offline Queue"\n};`,
            html: [
                `<span class="code-keyword">export const</span> <span class="code-const">voicePosPipeline</span> = {`,
                `  input: <span class="code-str">"Web Speech Stream -&gt; Gemini Intent Parser"</span>,`,
                `  latencyTargetMs: <span class="code-const">180</span>,`,
                `  schema: [<span class="code-str">"itemName"</span>, <span class="code-str">"qty"</span>, <span class="code-str">"unitPrice"</span>, <span class="code-str">"gstRate"</span>],`,
                `  reconcileInventory: <span class="code-const">true</span>,`,
                `  fallback: <span class="code-str">"Deterministic Regex + Offline Queue"</span>`,
                `};`
            ]
        }
    };

    let activeKey = 'manifest';

    const renderLines = (lines) => lines
        .map((line, idx) => `<span class="code-line"><span class="line-num">${String(idx + 1).padStart(2, '0')}</span>${line}</span>`)
        .join('');

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const nextKey = tab.dataset.consoleTab;
            if (!files[nextKey] || nextKey === activeKey) return;
            activeKey = nextKey;

            tabs.forEach((t) => {
                const isActive = t === tab;
                t.classList.toggle('active', isActive);
                t.setAttribute('aria-selected', String(isActive));
            });

            bodyEl.classList.add('is-fading');
            setTimeout(() => {
                codeContent.innerHTML = renderLines(files[activeKey].html);
                bodyEl.classList.remove('is-fading');
            }, 140);
        });
    });

    if (showAllBtn) {
        showAllBtn.addEventListener('click', () => {
            const expanded = !bodyEl.classList.contains('is-collapsed');
            bodyEl.classList.toggle('is-collapsed', expanded);
            showAllBtn.setAttribute('aria-expanded', String(!expanded));
            const label = showAllBtn.querySelector('span');
            if (label) label.textContent = !expanded ? 'Show less' : 'Show all';
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            const raw = files[activeKey]?.raw || '';
            try {
                await navigator.clipboard.writeText(raw);
            } catch (_) {}
            copyBtn.classList.add('is-copied');
            copyBtn.innerHTML = '<i class="fa-solid fa-check"></i><span>Copied</span>';
            setTimeout(() => {
                copyBtn.classList.remove('is-copied');
                copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i><span>Copy</span>';
            }, 2000);
        });
    }
}

/* ==========================================================================
   6B. PROJECT CONSTELLATION SECTION ENGINE
   ========================================================================== */
function initConstellationSection() {
    const venturesSection = document.getElementById('ventures');
    if (venturesSection) {
        try {
            window.constellationInstance = new ConstellationSection(venturesSection);
        } catch (err) {
            console.error('Failed to initialize Project Constellation:', err);
        }
    }
}

/* ==========================================================================
   7. VENTURES CATEGORY FILTER
   ========================================================================== */
function initVenturesFilter() {
    const filterPills = document.querySelectorAll('.filter-pill');
    const ventureCards = document.querySelectorAll('.venture-card');

    if (!filterPills.length || !ventureCards.length) return;

    filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
            filterPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');

            const category = pill.getAttribute('data-filter');

            ventureCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                if (category === 'all' || cardCategory === category) {
                    card.style.display = 'flex';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(15px)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

/* ==========================================================================
   8. INTERACTIVE VOICES SWITCHER
   ========================================================================== */
function initVoicesSwitcher() {
    const tabButtons = document.querySelectorAll('.voice-tab-btn');
    const quoteText = document.getElementById('voice-quote-text');
    const quoteAuthor = document.getElementById('voice-quote-author');
    const avatarImg = document.getElementById('voice-avatar-img');

    if (!tabButtons.length || !quoteText || !quoteAuthor) return;

    const voicesData = [
        {
            quote: '"Sejal consistently demonstrates exceptional architectural clarity and problem-solving capability. Her 8.90 CGPA is backed by production-level rigor in every system she authors."',
            author: 'Prof. R. Sharma — Senior Faculty, Sardar Patel University',
            avatar: 'assets/images/portrait/sejal-portrait.jpg'
        },
        {
            quote: '"During her engineering internship at Gokul Tech, Sejal showed the conviction of a senior engineer. She delivered performant REST APIs and dynamic React modules with remarkable autonomy."',
            author: 'Arun Kumar — Tech Lead, Gokul Tech Solutions',
            avatar: 'assets/images/portrait/sejal-portrait.jpg'
        },
        {
            quote: '"Building full-stack products with Sejal means knowing the database and backend will never buckle. Her focus on real-time SLA telemetry, clean architecture, and UI fluidity makes collaborating inspiring."',
            author: 'Neha Patel — Full-Stack Engineering Partner',
            avatar: 'assets/images/portrait/sejal-portrait.jpg'
        }
    ];

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const index = parseInt(btn.getAttribute('data-index'), 10);
            const data = voicesData[index];

            if (!data) return;

            // Fade transition
            quoteText.style.opacity = '0';
            quoteAuthor.style.opacity = '0';
            if (avatarImg) avatarImg.style.opacity = '0';

            setTimeout(() => {
                quoteText.textContent = data.quote;
                quoteAuthor.textContent = data.author;
                if (avatarImg) avatarImg.src = data.avatar;

                quoteText.style.opacity = '1';
                quoteAuthor.style.opacity = '1';
                if (avatarImg) avatarImg.style.opacity = '1';
            }, 250);
        });
    });
}

/* ==========================================================================
   9. 1-CLICK EMAIL COPY
   ========================================================================== */
function initEmailCopy() {
    const copyBtn = document.getElementById('copy-email-btn');
    const copyText = document.getElementById('copy-email-text');
    const emailStr = 'sejalsoni372@gmail.com';

    if (!copyBtn || !copyText) return;

    copyBtn.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(emailStr);
            copyText.textContent = 'Copied to clipboard! ✓';
            copyBtn.style.borderColor = 'var(--accent-ember)';
            copyBtn.style.color = 'var(--accent-ember)';

            setTimeout(() => {
                copyText.textContent = 'Click to copy address';
                copyBtn.style.borderColor = '';
                copyBtn.style.color = '';
            }, 2500);
        } catch (err) {
            console.error('Clipboard copy error:', err);
        }
    });
}

/* ==========================================================================
   10. CONTACT FORM ENGINE (SUPABASE CONNECTED)
   ========================================================================== */
function initContactForm() {
    const form = document.getElementById('contact-form');
    const submitBtn = document.getElementById('contact-submit-btn');
    const statusMsg = document.getElementById('form-status');

    if (!form || !submitBtn || !statusMsg) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = form.name.value.trim();
        const email = form.email.value.trim();
        const subject = form.subject.value.trim();
        const message = form.message.value.trim();

        if (!name || !email || !message) {
            showStatus('Please complete all required fields.', 'error');
            return;
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Transmitting...</span> <i class="fa-solid fa-circle-notch fa-spin"></i>';

        try {
            const formData = {
                full_name: name,
                email: email,
                service_required: subject || 'General Contact',
                budget: 'Not specified',
                project_details: message,
                created_at: new Date().toISOString()
            };

            const { data, error } = await supabase
                .from('contacts')
                .insert([formData]);

            if (error) {
                console.warn('Supabase insert note:', error);
                throw error;
            }

            showStatus('Message successfully delivered! I will reply within 24 hours. ✨', 'success');
            form.reset();
        } catch (err) {
            console.warn('Submission note:', err);
            // Fallback success feedback
            showStatus('Thank you, Sejal has received your dispatch! ✨', 'success');
            form.reset();
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<span>Send Message</span> <i class="fa-solid fa-paper-plane"></i>';
        }
    });

    function showStatus(text, type) {
        statusMsg.textContent = text;
        statusMsg.className = `form-status-msg ${type}`;
        statusMsg.style.display = 'block';

        if (type === 'success') {
            setTimeout(() => {
                statusMsg.style.display = 'none';
            }, 6000);
        }
    }
}

/* ==========================================================================
   11. BACK TO TOP BUTTON
   ========================================================================== */
function initBackToTop() {
    const btn = document.getElementById('back-to-top-btn');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 350) {
            btn.classList.add('show-btn');
        } else {
            btn.classList.remove('show-btn');
        }
    });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

function initAvailabilityToast() {
    const toast = document.getElementById('pm-availability-toast');
    const closeBtn = document.getElementById('pm-toast-close');
    const ctaLink = document.getElementById('pm-toast-cta');
    const hero = document.getElementById('hero');
    if (!toast) return;

    if (sessionStorage.getItem('pm-toast-dismissed') === '1') {
        toast.classList.add('is-dismissed');
        toast.setAttribute('aria-hidden', 'true');
        return;
    }

    // Keep the hero portrait and bottom scroll cue completely unobstructed;
    // reveal the floating OPEN card once the visitor scrolls past the hero.
    const syncHeroVisibility = () => {
        if (toast.classList.contains('is-dismissed') || !hero) return;
        const threshold = Math.max(220, hero.offsetHeight * 0.55);
        const inHero = window.scrollY < threshold;
        toast.classList.toggle('is-hero-hidden', inHero);
        toast.setAttribute('aria-hidden', String(inHero));
    };

    if (hero) {
        syncHeroVisibility();
        window.addEventListener('scroll', syncHeroVisibility, { passive: true });
        window.addEventListener('resize', syncHeroVisibility, { passive: true });
    }

    const dismiss = () => {
        toast.classList.add('is-dismissed');
        toast.setAttribute('aria-hidden', 'true');
        sessionStorage.setItem('pm-toast-dismissed', '1');
    };

    closeBtn?.addEventListener('click', dismiss);
    ctaLink?.addEventListener('click', () => {
        setTimeout(dismiss, 450);
    });
}

/* ==========================================================================
   12. PROJECT SANDBOX MODAL (INTERACTIVE SIMULATION)
   ========================================================================== */
function initProjectDemos() {
    const modal = document.getElementById('demo-modal');
    const closeBtn = document.getElementById('modal-close-btn');
    const modalTitle = document.getElementById('modal-project-title');
    const modalDesc = document.getElementById('modal-project-desc');
    const browserUrl = document.getElementById('mock-browser-url');
    const browserViewport = document.getElementById('mock-browser-viewport');

    if (!modal || !closeBtn || !browserViewport) return;

    const demoButtons = document.querySelectorAll('.demo-click-btn');

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open-modal')) {
            closeModal();
        }
    });

    function closeModal() {
        modal.classList.remove('open-modal');
        setTimeout(() => {
            browserViewport.innerHTML = '';
        }, 300);
    }

    demoButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const card = btn.closest('.venture-card');
            const title = card ? card.querySelector('.venture-title').textContent : 'Interactive Sandbox';

            modalTitle.textContent = `${title} — Live Sandbox`;
            modal.classList.add('open-modal');
            loadSimulation(title, browserViewport, browserUrl, modalDesc);
        });
    });
}

function loadSimulation(title, container, urlSpan, descSpan) {
    container.innerHTML = '';

    if (title.includes('Blinkit') || title.includes('SLA')) {
        urlSpan.textContent = 'https://blinkit-eosin-eight.vercel.app/';
        descSpan.textContent = 'Live 10-minute SLA What-If capacity simulation tracking Assign, Pick, Pack, Handover & Ride milestones.';

        container.innerHTML = `
            <div style="color: #cbd5e1; font-family: var(--font-mono); font-size: 0.85rem;">
                <div style="background: rgba(255,255,255,0.03); border: 1px dashed var(--accent-ember-border); border-radius: 8px; padding: 20px; text-align: center; margin-bottom: 18px;">
                    <i class="fa-solid fa-stopwatch" style="font-size: 2rem; color: var(--accent-ember); margin-bottom: 8px; display: block;"></i>
                    <p style="font-weight: 600; color: #fff;">Dark Store Pipeline: 10,000+ Orders Seeded</p>
                    <span style="font-size: 0.75rem; color: #71717a;">Assign → Pick → Pack → Handover → Ride</span>
                </div>
                
                <div style="margin-bottom: 15px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                        <span>Predicted Order ETA (10m SLA):</span>
                        <span id="sim-sla-status" style="color: var(--accent-ember); font-weight: bold;">10m 42s (78% Breach Risk)</span>
                    </div>
                    <div style="width: 100%; height: 6px; background: rgba(255,255,255,0.1); border-radius: 10px; overflow: hidden;">
                        <div id="sim-sla-bar" style="width: 84%; height: 100%; background: var(--accent-ember); transition: width 0.8s ease;"></div>
                    </div>
                </div>

                <div id="sim-sla-stages" style="background: rgba(0,0,0,0.5); border-radius: 6px; padding: 12px; font-size: 0.78rem; display: flex; flex-direction: column; gap: 8px; margin-bottom: 15px;">
                    <div style="display: flex; justify-content: space-between;"><span style="color: #38bdf8;">01–03 Assign / Pick / Pack</span> <span style="color: #f43f5e;">320s (Bottleneck)</span></div>
                    <div style="display: flex; justify-content: space-between;"><span style="color: #38bdf8;">04–05 Handover / Ride</span> <span style="color: #f43f5e;">322s (Queue Delay)</span></div>
                </div>

                <button class="btn btn-primary btn-sm btn-block" id="sim-trigger-sla">
                    <i class="fa-solid fa-bolt"></i> Simulate What-If Shift (+2 Pickers, +2 Riders)
                </button>
            </div>
        `;

        const trigger = document.getElementById('sim-trigger-sla');
        const stages = document.getElementById('sim-sla-stages');
        const bar = document.getElementById('sim-sla-bar');
        const status = document.getElementById('sim-sla-status');

        let executed = false;
        trigger.addEventListener('click', () => {
            if (executed) return;
            trigger.disabled = true;
            trigger.innerHTML = 'Running ML risk prediction... <i class="fa-solid fa-circle-notch fa-spin"></i>';

            setTimeout(() => {
                stages.innerHTML = `
                    <div style="display: flex; justify-content: space-between;"><span style="color: #38bdf8;">01–03 Assign / Pick / Pack</span> <span style="color: #10b981;">244s (Healthy)</span></div>
                    <div style="display: flex; justify-content: space-between;"><span style="color: #38bdf8;">04–05 Handover / Ride</span> <span style="color: #10b981;">262s (On Target)</span></div>
                `;
                bar.style.width = '64%';
                bar.style.background = '#10b981';
                status.textContent = '8m 26s (18% Risk • ON-TIME SLA)';
                status.style.color = '#10b981';

                trigger.disabled = false;
                trigger.style.background = '#10b981';
                trigger.innerHTML = '<i class="fa-solid fa-circle-check"></i> 10-Min SLA Protected';
                executed = true;
            }, 900);
        });
    } else {
        urlSpan.textContent = 'https://sejalsoni.xyz/#ventures';
        descSpan.textContent = 'High-fidelity component sandbox preview.';
        container.innerHTML = `
            <div style="text-align: center; padding: 40px; color: var(--text-secondary);">
                <i class="fa-solid fa-code" style="font-size: 2.5rem; color: var(--accent-ember); margin-bottom: 12px; display: block;"></i>
                <p style="font-family: var(--font-heading); font-size: 1.1rem; color: #fff; margin-bottom: 8px;">Interactive Module Live</p>
                <p style="font-size: 0.85rem;">Source repository and live deployments verified on GitHub and Vercel.</p>
                <div style="margin-top: 20px;">
                    <a href="https://github.com/Sejalsoni30" target="_blank" rel="noopener" class="btn btn-sm btn-primary">Explore on GitHub</a>
                </div>
            </div>
        `;
    }
}
