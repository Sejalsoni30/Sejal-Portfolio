/**
 * ==============================================================================
 * PROGRESSIVE SECTION OPENING REVEAL (CLIP-PATH + FADE)
 * ==============================================================================
 * Keeps all content visible by default if JS fails to load or is disabled.
 * When initialized, hides below-the-fold main sections using CSS clip-path +
 * opacity and opens each one outward from its middle once as it scrolls into view.
 */

const DEFAULT_SELECTOR = 'main > section:not(#hero):not(.cinematic-hero):not(.services-hero-section):not(#about-detailed)';

/**
 * Reveal a section and release its clip-path / will-change after the transition ends.
 * @param {HTMLElement} section
 * @param {boolean} [instant=false]
 */
function openSection(section, instant = false) {
    if (!section || section.classList.contains('is-section-open')) return;

    if (instant) {
        section.classList.add('is-section-open', 'is-section-settled');
        return;
    }

    let settled = false;
    const settle = () => {
        if (settled) return;
        settled = true;
        section.classList.add('is-section-settled');
    };

    const onTransitionEnd = (event) => {
        if (event.target === section && event.propertyName === 'clip-path') {
            section.removeEventListener('transitionend', onTransitionEnd);
            settle();
        }
    };

    section.addEventListener('transitionend', onTransitionEnd);
    section.classList.add('is-section-open');

    // Fallback in case transitionend is skipped (e.g., background tab or interrupted style)
    setTimeout(() => {
        section.removeEventListener('transitionend', onTransitionEnd);
        settle();
    }, 1150);
}

/**
 * Observe all main sections below the first screen so each opens once when scrolled into view.
 * @param {Object} [options]
 * @param {string} [options.selector]
 */
export function initSectionOpening(options = {}) {
    const selector = options.selector || DEFAULT_SELECTOR;
    const sections = Array.from(document.querySelectorAll(selector));
    if (!sections.length) return;

    // Respect user reduced-motion preference and skip animation if Observer is unavailable
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches || typeof IntersectionObserver === 'undefined') {
        return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    const directTargetId = urlParams.get('preview')
        || urlParams.get('scroll')
        || (window.location.hash ? window.location.hash.substring(1) : '');

    // 1. Arm sections without changing layout boxes; keep any section already visible on
    //    the first screen (or targeted directly on load) open immediately.
    const pendingSections = [];
    const viewportThreshold = window.innerHeight * 0.92;

    sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        const isAlreadyVisibleOrAbove = rect.top < viewportThreshold;
        const isDirectTarget = directTargetId && section.id === directTargetId;

        section.classList.add('section-open-target');

        if (isAlreadyVisibleOrAbove || isDirectTarget) {
            section.classList.add('is-section-open', 'is-section-settled');
        } else {
            pendingSections.push(section);
        }
    });

    if (!pendingSections.length) return;

    // 2. Observe once per pending section with rootMargin so tall mobile/desktop sections
    //    open immediately upon entering the viewport and never get stuck closed.
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            openSection(entry.target);
            observer.unobserve(entry.target);
        });
    }, {
        threshold: 0,
        rootMargin: '0px 0px -8% 0px'
    });

    pendingSections.forEach((section) => observer.observe(section));

    // 3. Ensure jumping via anchor nav links / hash changes always reveals the destination
    //    even if smooth scrolling skips or lands near the bottom of the document.
    const revealById = (id, afterDelayMs = 0) => {
        if (!id) return;
        const target = document.getElementById(id);
        const targetSection = target ? (target.matches(selector) ? target : target.closest(selector)) : null;
        if (!targetSection || !targetSection.classList.contains('section-open-target')) return;

        const attemptReveal = () => {
            if (targetSection.classList.contains('is-section-open')) return;
            const rect = targetSection.getBoundingClientRect();
            if (rect.top < window.innerHeight) {
                openSection(targetSection);
                observer.unobserve(targetSection);
            }
        };

        requestAnimationFrame(attemptReveal);
        if (afterDelayMs > 0) {
            setTimeout(() => {
                if (!targetSection.classList.contains('is-section-open')) {
                    openSection(targetSection);
                    observer.unobserve(targetSection);
                }
            }, afterDelayMs);
        }
    };

    window.addEventListener('hashchange', () => {
        const id = window.location.hash ? window.location.hash.substring(1) : '';
        revealById(id, 400);
    });

    document.addEventListener('click', (event) => {
        const anchor = event.target.closest('a[href*="#"]');
        if (!anchor) return;
        const href = anchor.getAttribute('href') || '';
        const hashIdx = href.indexOf('#');
        if (hashIdx === -1) return;
        const targetId = href.slice(hashIdx + 1);
        if (!targetId) return;

        // Only handle same-page links
        const pathPart = href.slice(0, hashIdx);
        const currentFile = window.location.pathname.split('/').pop() || 'index.html';
        if (!pathPart || pathPart === currentFile || pathPart === `/${currentFile}` || pathPart === './') {
            revealById(targetId, 850);
        }
    });

    // Bottom-of-page safeguard for the final section on ultra-short viewports
    const onScrollBottomCheck = () => {
        if ((window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 4)) {
            pendingSections.forEach((section) => {
                if (!section.classList.contains('is-section-open')) {
                    const rect = section.getBoundingClientRect();
                    if (rect.top < window.innerHeight) {
                        openSection(section);
                        observer.unobserve(section);
                    }
                }
            });
        }
    };
    window.addEventListener('scroll', onScrollBottomCheck, { passive: true });

    // Live listener if user turns on Reduced Motion mid-session
    const handleMotionChange = (e) => {
        if (!e.matches) return;
        pendingSections.forEach((section) => {
            openSection(section, true);
            observer.unobserve(section);
        });
        observer.disconnect();
    };
    if (typeof motionQuery.addEventListener === 'function') {
        motionQuery.addEventListener('change', handleMotionChange);
    }
}
