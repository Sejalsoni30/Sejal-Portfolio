/**
 * ==============================================================================
 * PROJECT CONSTELLATION & GALLERY — MAIN SECTION CONTROLLER
 * ==============================================================================
 * Orchestrates:
 *  - Interactive Featured Spotlight Deck (live metrics, benchmark meter, sandbox jump)
 *  - Dual View Mode: Compact 3/2/1 Showcase Grid & Celestial Star Map
 *  - Cross-filtering Category Pills, Tech Stack Chips, Live Search & Sort Combobox
 *  - High-precision Canvas engine (starfield, lines, pulses, magnetic physics)
 *  - Holographic Radar Mini-Map & Mobile Star Trail
 *  - Split-Pane Case Study & Live Sandbox Modal (with Prev/Next navigation)
 * ==============================================================================
 */

import { PROJECTS, CATEGORY_CONFIG, getProjectById } from './projects.data.js';
import { ConstellationCanvas } from './ConstellationCanvas.js';
import { ConstellationNodes } from './ConstellationNodes.js';
import { ConstellationMiniMap } from './ConstellationMiniMap.js';
import { MissionBriefing } from './MissionBriefing.js';

const STACK_TAGS = ['React', 'Node.js', 'TypeScript', 'Python', 'MongoDB', 'AI / LLM', 'Canvas / WebXR'];
const SPOTLIGHT_INTERVAL_MS = 6500;

export class ConstellationSection {
    constructor(sectionElement) {
        this.section = sectionElement;
        this.projects = PROJECTS;
        this.viewMode = 'gallery'; // 'gallery' | 'constellation'
        this.activeCategory = 'all';
        this.activeTag = null;
        this.searchQuery = '';
        this.sortBy = 'popular'; // 'popular' | 'recent'
        this.activeProjectId = null;
        this.hoveredProjectId = null;

        this.spotlightId = this.projects[0]?.id || null;
        this.spotlightPaused = typeof window !== 'undefined'
            && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        this.spotlightHovered = false;
        this.spotlightTimer = null;

        this.boundDocClick = (e) => {
            const sortWrap = this.section.querySelector('#pm-sort-wrap');
            if (sortWrap && !sortWrap.contains(e.target)) {
                this.closeSortMenu();
            }
        };

        this.init();
    }

    init() {
        this.buildSectionSkeleton();
        this.initEngines();
        this.bindToolbarEvents();
        this.bindMobileStarTrail();
        this.renderGallery();
        this.renderSpotlight();
        this.updateFilterCounts();
        this.applyViewMode();
        this.startSpotlightAutoplay();
        document.addEventListener('click', this.boundDocClick);
    }

    buildSectionSkeleton() {
        this.section.innerHTML = `
            <!-- Background Cosmic Grid & Nebula Dust -->
            <div class="constellation-bg-glow" aria-hidden="true"></div>
            <div class="constellation-grid-pattern" aria-hidden="true"></div>

            <div class="container constellation-header-container">
                <div class="section-head-split">
                    <div class="section-head-copy">
                        <div class="eyebrow-badge">
                            <span class="eyebrow-dot">•</span>
                            <span>SELECTED VENTURES</span>
                        </div>
                        <h2 class="cinematic-section-title">THE WORK THAT SHAPES TOMORROW.</h2>
                        <p class="constellation-subtitle">
                            Explore live full-stack architectures, AI engines, and interactive sandboxes. Click any preview to inspect architecture notes or jump straight into its live sandbox.
                        </p>
                    </div>
                    <div class="ventures-header-controls">
                        <div class="ventures-view-switcher" role="tablist" aria-label="Ventures Display Mode">
                            <button type="button" class="view-switch-btn active" data-view-mode="gallery" role="tab" aria-selected="true">
                                <i class="fa-solid fa-grip" aria-hidden="true"></i>
                                <span>Showcase</span>
                            </button>
                            <button type="button" class="view-switch-btn" data-view-mode="constellation" role="tab" aria-selected="false">
                                <i class="fa-solid fa-diagram-project" aria-hidden="true"></i>
                                <span>Star Map</span>
                            </button>
                        </div>
                        <div class="constellation-telemetry-badge">
                            <span class="pulse-beacon" aria-hidden="true"></span>
                            <span class="badge-text" id="ventures-active-count">12 SYSTEMS ACTIVE</span>
                        </div>
                    </div>
                </div>

                <!-- Streamlined 2-Row Command Deck -->
                <div class="pm-filter-shell" id="pm-filter-shell">
                    <div class="pm-filter-row-top">
                        <div class="pm-filter-group" role="radiogroup" aria-label="Filter by Category">
                            <button type="button" class="constellation-filter-pill active" data-filter="all" role="radio" aria-checked="true">
                                <span class="filter-dot" style="background: #ff3b1f;"></span>
                                <span class="filter-label">All</span>
                                <span class="filter-count" data-cat-count="all">12</span>
                            </button>
                            <button type="button" class="constellation-filter-pill" data-filter="ai" role="radio" aria-checked="false">
                                <span class="filter-dot" style="background: #00f0ff;"></span>
                                <span class="filter-label">AI Systems</span>
                                <span class="filter-count" data-cat-count="ai">4</span>
                            </button>
                            <button type="button" class="constellation-filter-pill" data-filter="fullstack" role="radio" aria-checked="false">
                                <span class="filter-dot" style="background: #ff3b1f;"></span>
                                <span class="filter-label">Full Stack</span>
                                <span class="filter-count" data-cat-count="fullstack">3</span>
                            </button>
                            <button type="button" class="constellation-filter-pill" data-filter="ecommerce" role="radio" aria-checked="false">
                                <span class="filter-dot" style="background: #10b981;"></span>
                                <span class="filter-label">E-Commerce</span>
                                <span class="filter-count" data-cat-count="ecommerce">2</span>
                            </button>
                            <button type="button" class="constellation-filter-pill" data-filter="research" role="radio" aria-checked="false">
                                <span class="filter-dot" style="background: #c084fc;"></span>
                                <span class="filter-label">Research</span>
                                <span class="filter-count" data-cat-count="research">1</span>
                            </button>
                            <button type="button" class="constellation-filter-pill" data-filter="spatial" role="radio" aria-checked="false">
                                <span class="filter-dot" style="background: #f59e0b;"></span>
                                <span class="filter-label">Spatial / XR</span>
                                <span class="filter-count" data-cat-count="spatial">2</span>
                            </button>
                        </div>

                        <div class="pm-toolbar-right">
                            <div class="pm-sort-wrap" id="pm-sort-wrap">
                                <button type="button" class="pm-sort-trigger" id="pm-sort-trigger" role="combobox" aria-expanded="false" aria-controls="pm-sort-menu">
                                    <span class="pm-sort-prefix">Sort</span>
                                    <span class="pm-sort-val" id="pm-sort-val">Popular</span>
                                    <i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
                                </button>
                                <div class="pm-sort-menu" id="pm-sort-menu" role="listbox" aria-label="Sort projects">
                                    <button type="button" class="pm-sort-option active" role="option" aria-selected="true" data-sort="popular">
                                        <span>Popular</span>
                                        <i class="fa-solid fa-check" aria-hidden="true"></i>
                                    </button>
                                    <button type="button" class="pm-sort-option" role="option" aria-selected="false" data-sort="recent">
                                        <span>Recent</span>
                                        <i class="fa-solid fa-check" aria-hidden="true"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="pm-filter-row-tags">
                        <div class="pm-tags-track" id="pm-tags-track" role="radiogroup" aria-label="Contains technology tag">
                            <span class="pm-filter-prefix">Stack:</span>
                            ${STACK_TAGS.map(tag => `
                                <button type="button" class="pm-tag-pill" data-tag="${tag}" role="radio" aria-checked="false">
                                    <span class="pm-tag-label">${tag}</span>
                                    <span class="pm-tag-count" data-tag-count="${tag}">0</span>
                                </button>
                            `).join('')}
                        </div>

                        <div class="pm-search-group">
                            <label class="pm-search-box" aria-label="Search projects">
                                <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                                <input type="search" id="pm-search-input" class="pm-search-input" placeholder="Search systems..." autocomplete="off">
                                <button type="button" id="pm-search-clear" class="pm-search-clear is-hidden" aria-label="Clear search">
                                    <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                                </button>
                            </label>
                            <button type="button" id="pm-reset-all-btn" class="pm-reset-btn is-hidden">
                                <i class="fa-solid fa-rotate-left" aria-hidden="true"></i>
                                <span>Reset</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Interactive Showcase View: Featured Spotlight Deck + Compact 3/2/1 Grid -->
            <div class="container pm-gallery-wrap" id="pm-gallery-wrap">
                <div class="pm-spotlight-stage" id="pm-spotlight-stage" aria-label="Featured Venture Spotlight"></div>
                <div class="pm-gallery-grid" id="pm-gallery-grid"></div>
            </div>

            <!-- Main Interactive Desktop Constellation Canvas Viewport -->
            <div class="constellation-stage is-hidden-view" id="constellation-stage" role="region" aria-label="Interactive Project Constellation Canvas">
                <canvas class="constellation-canvas" id="constellation-canvas"></canvas>
                <div class="constellation-nodes-layer" id="constellation-nodes-layer"></div>
                <div class="constellation-minimap-container" id="constellation-minimap-container"></div>

                <div class="constellation-hint-bar" aria-hidden="true">
                    <span><i class="fa-solid fa-arrows-to-dot"></i> Hover to inspect</span>
                    <span><i class="fa-solid fa-crosshairs"></i> Click orb to zoom &amp; open briefing</span>
                    <span><i class="fa-solid fa-keyboard"></i> Tab / Esc / Arrow navigation</span>
                </div>
            </div>

            <!-- Mobile Star Trail Sequence (< 768px fallback when Star Map is active) -->
            <div class="constellation-mobile-trail is-hidden-view" id="constellation-mobile-trail" aria-label="Mobile Project Sequence">
                <div class="trail-central-beam" aria-hidden="true"></div>
                <div class="trail-nodes-list" id="trail-nodes-list"></div>
            </div>
        `;
    }

    initEngines() {
        const canvasEl = this.section.querySelector('#constellation-canvas');
        const stageEl = this.section.querySelector('#constellation-stage');
        const nodesLayer = this.section.querySelector('#constellation-nodes-layer');
        const minimapContainer = this.section.querySelector('#constellation-minimap-container');

        this.canvasEngine = new ConstellationCanvas(canvasEl, {
            container: stageEl,
            projects: this.projects,
            getActiveCategory: () => this.activeCategory,
            getActiveProjectId: () => this.activeProjectId,
            getHoveredProjectId: () => this.hoveredProjectId
        });

        this.nodesOverlay = new ConstellationNodes(nodesLayer, {
            projects: this.projects,
            canvasEngine: this.canvasEngine,
            getActiveCategory: () => this.activeCategory,
            getActiveProjectId: () => this.activeProjectId,
            onNodeClick: (project) => this.selectProject(project),
            onNodeHover: (projectId) => {
                this.hoveredProjectId = projectId;
            }
        });

        this.miniMap = new ConstellationMiniMap(minimapContainer, {
            projects: this.projects,
            getActiveProjectId: () => this.activeProjectId,
            onSelectProject: (project) => this.selectProject(project)
        });

        this.briefing = new MissionBriefing(this.section, {
            projects: this.projects,
            onNavigate: (project) => {
                this.selectProject(project, false);
            },
            onClose: () => {
                this.activeProjectId = null;
                this.canvasEngine?.resetCamera();
            }
        });
    }

    bindToolbarEvents() {
        // 1. View switcher (Showcase vs Star Map)
        const viewBtns = this.section.querySelectorAll('[data-view-mode]');
        viewBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.dataset.viewMode;
                if (!mode || mode === this.viewMode) return;
                this.viewMode = mode;
                viewBtns.forEach(b => {
                    const active = b === btn;
                    b.classList.toggle('active', active);
                    b.setAttribute('aria-selected', String(active));
                });
                this.applyViewMode();
            });
        });

        // 2. Category pills
        const catPills = this.section.querySelectorAll('.constellation-filter-pill');
        catPills.forEach(pill => {
            pill.addEventListener('click', () => {
                if (pill.disabled) return;
                const clicked = pill.getAttribute('data-filter') || 'all';
                this.activeCategory = (this.activeCategory === clicked && clicked !== 'all') ? 'all' : clicked;

                this.syncFilterPillUI();
                this.filterMobileTrail(this.activeCategory);
                this.refreshShowcase();
            });
        });

        // 3. Contains Tag pills
        const tagPills = this.section.querySelectorAll('.pm-tag-pill');
        tagPills.forEach(pill => {
            pill.addEventListener('click', () => {
                if (pill.disabled) return;
                const clickedTag = pill.dataset.tag;
                this.activeTag = (this.activeTag === clickedTag) ? null : clickedTag;

                this.syncFilterPillUI();
                this.refreshShowcase();
            });
        });

        // 4. Live Search + Clear + Reset All
        const searchInput = this.section.querySelector('#pm-search-input');
        const searchClear = this.section.querySelector('#pm-search-clear');
        const resetBtn = this.section.querySelector('#pm-reset-all-btn');

        searchInput?.addEventListener('input', () => {
            this.searchQuery = searchInput.value.trim().toLowerCase();
            this.refreshShowcase();
        });

        searchClear?.addEventListener('click', () => {
            this.searchQuery = '';
            if (searchInput) searchInput.value = '';
            searchInput?.focus();
            this.refreshShowcase();
        });

        resetBtn?.addEventListener('click', () => this.resetAllFilters());

        // 5. Sort Combobox
        const sortTrigger = this.section.querySelector('#pm-sort-trigger');
        const sortMenu = this.section.querySelector('#pm-sort-menu');
        const sortValEl = this.section.querySelector('#pm-sort-val');
        const sortOptions = this.section.querySelectorAll('.pm-sort-option');

        if (sortTrigger && sortMenu) {
            sortTrigger.addEventListener('click', (e) => {
                e.stopPropagation();
                const isOpen = sortMenu.classList.contains('open');
                sortMenu.classList.toggle('open', !isOpen);
                sortTrigger.setAttribute('aria-expanded', String(!isOpen));
            });

            sortOptions.forEach(opt => {
                opt.addEventListener('click', () => {
                    this.sortBy = opt.dataset.sort || 'popular';
                    if (sortValEl) sortValEl.textContent = opt.querySelector('span')?.textContent || 'Popular';
                    sortOptions.forEach(o => {
                        const active = o === opt;
                        o.classList.toggle('active', active);
                        o.setAttribute('aria-selected', String(active));
                    });
                    this.closeSortMenu();
                    this.refreshShowcase();
                });
            });
        }

        // 6. Pause Spotlight autoplay while hovered
        const spotEl = this.section.querySelector('#pm-spotlight-stage');
        spotEl?.addEventListener('mouseenter', () => { this.spotlightHovered = true; });
        spotEl?.addEventListener('mouseleave', () => { this.spotlightHovered = false; });
    }

    syncFilterPillUI() {
        this.section.querySelectorAll('.constellation-filter-pill').forEach(p => {
            const active = p.getAttribute('data-filter') === this.activeCategory;
            p.classList.toggle('active', active);
            p.setAttribute('aria-checked', String(active));
        });
        this.section.querySelectorAll('.pm-tag-pill').forEach(p => {
            const active = p.dataset.tag === this.activeTag;
            p.classList.toggle('active', active);
            p.setAttribute('aria-checked', String(active));
        });
    }

    resetAllFilters() {
        this.activeCategory = 'all';
        this.activeTag = null;
        this.searchQuery = '';
        const searchInput = this.section.querySelector('#pm-search-input');
        if (searchInput) searchInput.value = '';
        this.syncFilterPillUI();
        this.filterMobileTrail('all');
        this.refreshShowcase();
    }

    refreshShowcase() {
        this.renderGallery();
        this.renderSpotlight();
        this.updateFilterCounts();
    }

    closeSortMenu() {
        const sortTrigger = this.section.querySelector('#pm-sort-trigger');
        const sortMenu = this.section.querySelector('#pm-sort-menu');
        if (sortMenu) sortMenu.classList.remove('open');
        if (sortTrigger) sortTrigger.setAttribute('aria-expanded', 'false');
    }

    applyViewMode() {
        const galleryWrap = this.section.querySelector('#pm-gallery-wrap');
        const stageEl = this.section.querySelector('#constellation-stage');
        const mobileTrail = this.section.querySelector('#constellation-mobile-trail');
        const tagRow = this.section.querySelector('.pm-filter-row-tags');
        const toolbarRight = this.section.querySelector('.pm-toolbar-right');

        const isGallery = this.viewMode === 'gallery';
        galleryWrap?.classList.toggle('is-hidden-view', !isGallery);
        stageEl?.classList.toggle('is-hidden-view', isGallery);
        mobileTrail?.classList.toggle('is-hidden-view', isGallery);
        tagRow?.classList.toggle('is-hidden-view', !isGallery);
        toolbarRight?.classList.toggle('is-hidden-view', !isGallery);

        if (!isGallery && this.canvasEngine) {
            requestAnimationFrame(() => this.canvasEngine.resize());
        }
    }

    matchesSearch(project) {
        if (!this.searchQuery) return true;
        const haystack = [
            project.title,
            project.tagline,
            project.shortTagline,
            project.badgeText,
            ...(project.techStack || []),
            ...(project.tags || [])
        ].join(' ').toLowerCase();
        return haystack.includes(this.searchQuery);
    }

    getFilteredProjects() {
        const filtered = this.projects.filter(p => {
            const catMatch = this.activeCategory === 'all' || p.category === this.activeCategory;
            const tagMatch = !this.activeTag || (p.tags || []).includes(this.activeTag);
            return catMatch && tagMatch && this.matchesSearch(p);
        });

        return filtered.sort((a, b) => {
            if (this.sortBy === 'recent') {
                return Number(b.dateLabel || 0) - Number(a.dateLabel || 0) || (b.popularity || 0) - (a.popularity || 0);
            }
            return (b.popularity || 0) - (a.popularity || 0);
        });
    }

    updateFilterCounts() {
        const catPills = this.section.querySelectorAll('.constellation-filter-pill');
        catPills.forEach(pill => {
            const cat = pill.getAttribute('data-filter');
            const count = this.projects.filter(p => {
                const catMatch = cat === 'all' || p.category === cat;
                const tagMatch = !this.activeTag || (p.tags || []).includes(this.activeTag);
                return catMatch && tagMatch && this.matchesSearch(p);
            }).length;

            const badge = pill.querySelector(`[data-cat-count="${cat}"]`);
            if (badge) badge.textContent = String(count);
            pill.disabled = count === 0 && cat !== 'all';
        });

        const tagPills = this.section.querySelectorAll('.pm-tag-pill');
        tagPills.forEach(pill => {
            const tag = pill.dataset.tag;
            const count = this.projects.filter(p => {
                const catMatch = this.activeCategory === 'all' || p.category === this.activeCategory;
                const tagMatch = (p.tags || []).includes(tag);
                return catMatch && tagMatch && this.matchesSearch(p);
            }).length;

            const badge = pill.querySelector(`[data-tag-count="${tag}"]`);
            if (badge) badge.textContent = String(count);
            pill.disabled = count === 0;
        });

        const totalBadge = this.section.querySelector('#ventures-active-count');
        const shown = this.getFilteredProjects().length;
        if (totalBadge) {
            totalBadge.textContent = `${String(shown).padStart(2, '0')} SYSTEMS MATCHING`;
        }

        const hasFilters = this.activeCategory !== 'all' || Boolean(this.activeTag) || Boolean(this.searchQuery);
        this.section.querySelector('#pm-search-clear')?.classList.toggle('is-hidden', !this.searchQuery);
        this.section.querySelector('#pm-reset-all-btn')?.classList.toggle('is-hidden', !hasFilters);
    }

    startSpotlightAutoplay() {
        this.stopSpotlightAutoplay();
        this.spotlightTimer = setInterval(() => {
            if (this.spotlightPaused || this.spotlightHovered || this.viewMode !== 'gallery' || this.briefing?.isOpen) {
                return;
            }
            const items = this.getFilteredProjects();
            if (items.length <= 1) return;
            const currentIdx = items.findIndex(p => p.id === this.spotlightId);
            const nextIdx = (currentIdx + 1) % items.length;
            this.spotlightId = items[nextIdx].id;
            this.renderSpotlight();
        }, SPOTLIGHT_INTERVAL_MS);
    }

    stopSpotlightAutoplay() {
        if (this.spotlightTimer) {
            clearInterval(this.spotlightTimer);
            this.spotlightTimer = null;
        }
    }

    renderSpotlight() {
        const container = this.section.querySelector('#pm-spotlight-stage');
        if (!container) return;

        const items = this.getFilteredProjects();
        if (!items.length) {
            container.classList.add('is-hidden');
            return;
        }
        container.classList.remove('is-hidden');

        let idx = items.findIndex(p => p.id === this.spotlightId);
        if (idx === -1) {
            idx = 0;
            this.spotlightId = items[0].id;
        }

        const project = items[idx];
        const catConfig = CATEGORY_CONFIG[project.category] || CATEGORY_CONFIG.all;
        const bm = project.benchmark || {
            fromLabel: 'BASELINE', nowLabel: 'LIVE', deltaLabel: 'Production ready',
            fromPct: 22, nowPct: 84
        };
        const metrics = (project.metrics || []).slice(0, 3);

        container.style.setProperty('--spot-accent', catConfig.color);
        container.style.setProperty('--spot-glow', catConfig.glow);

        container.innerHTML = `
            <div class="pm-spot-shell">
                <button type="button" class="pm-spot-media-btn" aria-label="Launch interactive sandbox for ${project.title}">
                    <div class="pm-spot-chrome" aria-hidden="true">
                        <div class="pm-chrome-dots"><span></span><span></span><span></span></div>
                        <span class="pm-chrome-handle">${project.handle || '@sejalsoni'}</span>
                        <span class="pm-spot-cat-pill" style="--cat-c: ${catConfig.color};">
                            <span class="pm-cat-dot"></span>${catConfig.label}
                        </span>
                    </div>
                    <div class="pm-spot-img-box">
                        <img src="${project.image}" alt="${project.title} preview" loading="lazy">
                        <span class="pm-spot-media-cta">
                            <i class="fa-solid fa-flask" aria-hidden="true"></i>
                            <span>Try Interactive Sandbox</span>
                            <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                        </span>
                    </div>
                </button>

                <div class="pm-spot-info">
                    <div class="pm-spot-toprow">
                        <div class="pm-spot-kicker">
                            <span class="pm-spot-index">SPOTLIGHT · ${String(idx + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}</span>
                            ${project.badgeText ? `<span class="pm-spot-badge">${project.badgeText}</span>` : ''}
                        </div>
                        <div class="pm-spot-nav" aria-label="Spotlight navigation">
                            <button type="button" class="pm-spot-nav-btn" data-spot-nav="prev" aria-label="Previous featured project">
                                <i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
                            </button>
                            <button type="button" class="pm-spot-nav-btn ${this.spotlightPaused ? 'is-paused' : ''}" data-spot-nav="toggle" aria-label="${this.spotlightPaused ? 'Play spotlight rotation' : 'Pause spotlight rotation'}" aria-pressed="${this.spotlightPaused}">
                                <i class="fa-solid ${this.spotlightPaused ? 'fa-play' : 'fa-pause'}" aria-hidden="true"></i>
                            </button>
                            <button type="button" class="pm-spot-nav-btn" data-spot-nav="next" aria-label="Next featured project">
                                <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
                            </button>
                        </div>
                    </div>

                    <div class="pm-spot-heading-block">
                        <h3 class="pm-spot-headline">
                            <span>${project.headlineTop || project.title}</span>
                            <span class="pm-spot-accent">${project.headlineAccent || 'engineered to scale.'}</span>
                        </h3>
                        <p class="pm-spot-desc">${project.tagline}</p>
                    </div>

                    <div class="pm-spot-metrics">
                        ${metrics.map(m => `
                            <div class="pm-spot-metric">
                                <span class="pm-sm-val">${m.value}</span>
                                <span class="pm-sm-lbl">${m.label}</span>
                            </div>
                        `).join('')}
                    </div>

                    <div class="pm-spot-bench">
                        <div class="pm-sb-head">
                            <span>${bm.fromLabel}</span>
                            <strong class="pm-sb-delta">${bm.deltaLabel}</strong>
                            <span>${bm.nowLabel}</span>
                        </div>
                        <div class="pm-sb-track" aria-hidden="true">
                            <div class="pm-sb-fill" style="left: ${bm.fromPct}%; width: ${Math.max(12, bm.nowPct - bm.fromPct)}%;"></div>
                        </div>
                    </div>

                    <div class="pm-spot-actions">
                        <button type="button" class="pm-spot-btn pm-spot-btn-primary" id="pm-spot-sandbox-btn">
                            <i class="fa-solid fa-flask" aria-hidden="true"></i>
                            <span>Launch Sandbox</span>
                        </button>
                        <button type="button" class="pm-spot-btn pm-spot-btn-ghost" id="pm-spot-briefing-btn">
                            <span>Case Study</span>
                        </button>
                        ${project.liveUrl ? `
                            <a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" class="pm-spot-btn pm-spot-btn-link">
                                <span>Live Demo</span>
                                <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                            </a>
                        ` : ''}
                    </div>
                </div>
            </div>

            ${items.length > 1 ? `
                <div class="pm-spot-dots" role="tablist" aria-label="Choose spotlight project">
                    ${items.map((p, i) => `
                        <button type="button" class="pm-spot-dot ${p.id === project.id ? 'active' : ''}" data-spot-id="${p.id}" role="tab" aria-selected="${p.id === project.id}" title="${p.title}" aria-label="Spotlight ${i + 1}: ${p.title}"></button>
                    `).join('')}
                </div>
            ` : ''}
        `;

        const launchSandbox = () => {
            this.selectProject(project);
            this.briefing?.setStageMode('sandbox');
        };
        const launchPreview = () => {
            this.selectProject(project);
            this.briefing?.setStageMode('preview');
        };

        container.querySelector('.pm-spot-media-btn')?.addEventListener('click', launchSandbox);
        container.querySelector('#pm-spot-sandbox-btn')?.addEventListener('click', launchSandbox);
        container.querySelector('#pm-spot-briefing-btn')?.addEventListener('click', launchPreview);

        container.querySelector('[data-spot-nav="prev"]')?.addEventListener('click', () => {
            const prevIdx = (idx - 1 + items.length) % items.length;
            this.spotlightId = items[prevIdx].id;
            this.renderSpotlight();
        });
        container.querySelector('[data-spot-nav="next"]')?.addEventListener('click', () => {
            const nextIdx = (idx + 1) % items.length;
            this.spotlightId = items[nextIdx].id;
            this.renderSpotlight();
        });
        container.querySelector('[data-spot-nav="toggle"]')?.addEventListener('click', () => {
            this.spotlightPaused = !this.spotlightPaused;
            this.renderSpotlight();
        });
        container.querySelectorAll('[data-spot-id]').forEach(dot => {
            dot.addEventListener('click', () => {
                this.spotlightId = dot.dataset.spotId;
                this.renderSpotlight();
            });
        });
    }

    renderGallery() {
        const grid = this.section.querySelector('#pm-gallery-grid');
        if (!grid) return;

        const items = this.getFilteredProjects();

        if (!items.length) {
            grid.innerHTML = `
                <div class="pm-empty-state" role="status">
                    <i class="fa-solid fa-layer-group" aria-hidden="true"></i>
                    <h3>No systems match this filter combination</h3>
                    <p>Try clearing the search query or switching category filters to view all 12 projects.</p>
                    <button type="button" class="pm-spot-btn pm-spot-btn-primary" id="pm-empty-reset-btn">
                        <i class="fa-solid fa-rotate-left" aria-hidden="true"></i>
                        <span>Show All 12 Systems</span>
                    </button>
                </div>
            `;
            grid.querySelector('#pm-empty-reset-btn')?.addEventListener('click', () => this.resetAllFilters());
            return;
        }

        grid.innerHTML = items.map((project) => {
            const catConfig = CATEGORY_CONFIG[project.category] || CATEGORY_CONFIG.all;
            const tags = (project.techStack || []).slice(0, 3);
            const summary = project.tagline || project.shortTagline;

            const liveLink = project.liveUrl
                ? `<a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" class="pm-card-link pm-link-live" aria-label="Open ${project.title} live demo">
                        <span>Live Demo</span>
                        <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                   </a>`
                : '';
            const codeLink = project.githubUrl
                ? `<a href="${project.githubUrl}" target="_blank" rel="noopener noreferrer" class="pm-card-link pm-link-code" aria-label="View ${project.title} source code on GitHub">
                        <i class="fa-brands fa-github" aria-hidden="true"></i>
                        <span>Code</span>
                   </a>`
                : '';

            return `
                <article class="pm-gallery-card" data-project-id="${project.id}" style="--card-accent: ${catConfig.color}; --card-glow: ${catConfig.glow};">
                    <button type="button" class="pm-card-media" aria-label="Open ${project.title} preview and interactive sandbox">
                        <div class="pm-media-top-badges" aria-hidden="true">
                            ${project.badgeText ? `<span class="pm-media-metric-pill">${project.badgeText}</span>` : '<span></span>'}
                            <span class="pm-media-live-pill"><span class="pm-live-dot"></span>${project.status || 'Live'}</span>
                        </div>
                        <img src="${project.image}" alt="${project.title} screenshot" loading="lazy">
                        <span class="pm-media-hover-cta" aria-hidden="true">
                            <i class="fa-solid fa-flask"></i>
                            <span>Open Case Study &amp; Sandbox</span>
                        </span>
                    </button>
                    <div class="pm-card-body">
                        <div class="pm-card-kicker-row">
                            <span class="pm-card-cat"><span class="pm-cat-dot" aria-hidden="true"></span>${catConfig.label}</span>
                            <span class="pm-card-year">${project.dateLabel || '2026'}</span>
                        </div>
                        <h3 class="pm-card-title">${project.title}</h3>
                        <p class="pm-card-tagline" title="${project.tagline}">${summary}</p>
                        <div class="pm-card-tags" aria-label="Technologies used">
                            ${tags.map(tag => `<span class="pm-card-tag">${tag}</span>`).join('')}
                        </div>
                    </div>
                    <div class="pm-card-footer">
                        <div class="pm-card-links">
                            ${liveLink}
                            ${codeLink}
                            <button type="button" class="pm-card-link pm-link-sandbox" data-open-sandbox aria-label="Launch interactive sandbox for ${project.title}" title="Open Interactive Sandbox">
                                <i class="fa-solid fa-flask" aria-hidden="true"></i>
                                <span>Sandbox</span>
                            </button>
                        </div>
                    </div>
                </article>
            `;
        }).join('');

        grid.querySelectorAll('.pm-gallery-card[data-project-id]').forEach(card => {
            const proj = getProjectById(card.dataset.projectId);
            if (!proj) return;

            card.querySelector('.pm-card-media')?.addEventListener('click', () => {
                this.selectProject(proj);
            });
            card.querySelector('[data-open-sandbox]')?.addEventListener('click', () => {
                this.selectProject(proj);
                this.briefing?.setStageMode('sandbox');
            });
            card.addEventListener('click', (e) => {
                if (e.target.closest('a, button')) return;
                this.selectProject(proj);
            });
        });
    }

    bindMobileStarTrail() {
        const list = this.section.querySelector('#trail-nodes-list');
        if (!list) return;

        list.innerHTML = this.projects.map((project, idx) => {
            const catConfig = CATEGORY_CONFIG[project.category] || CATEGORY_CONFIG.all;
            return `
                <article class="trail-item cat-${project.category}" data-id="${project.id}" data-category="${project.category}">
                    <div class="trail-beacon-col">
                        <div class="trail-orb" style="--cat-color: ${catConfig.color}; --cat-glow: ${catConfig.glow};">
                            <span class="orb-core"></span>
                        </div>
                        <div class="trail-step-num">${String(idx + 1).padStart(2, '0')}</div>
                    </div>
                    <div class="trail-card">
                        <div class="trail-card-meta">
                            <span class="trail-cat-badge" style="color: ${catConfig.color}; border-color: ${catConfig.color};">
                                ${catConfig.label}
                            </span>
                            <span class="trail-status-pill status-${project.status.toLowerCase().replace(/\s+/g, '-')}">
                                ${project.status}
                            </span>
                        </div>
                        <h4 class="trail-title">${project.title}</h4>
                        <p class="trail-tagline">${project.tagline}</p>
                        <div class="trail-chips">
                            ${(project.techStack || []).slice(0, 3).map(t => `<span class="trail-chip">${t}</span>`).join('')}
                        </div>
                        <button type="button" class="btn btn-sm btn-outline trail-inspect-btn" aria-label="Open briefing for ${project.title}">
                            <span>Mission Briefing</span>
                            <i class="fa-solid fa-arrow-right"></i>
                        </button>
                    </div>
                </article>
            `;
        }).join('');

        list.querySelectorAll('.trail-item').forEach(item => {
            const project = getProjectById(item.dataset.id);
            item.addEventListener('click', () => {
                this.selectProject(project);
            });
        });
    }

    filterMobileTrail(category) {
        const items = this.section.querySelectorAll('.trail-item');
        items.forEach(item => {
            const itemCat = item.dataset.category;
            const isMatch = category === 'all' || itemCat === category;
            item.style.display = isMatch ? 'flex' : 'none';
        });
    }

    selectProject(project, openDrawer = true) {
        if (!project) return;
        this.activeProjectId = project.id;

        if (this.canvasEngine && this.viewMode === 'constellation') {
            const targetX = (project.coords.x - 0.5) * this.canvasEngine.width * 0.45;
            const targetY = (project.coords.y - 0.5) * this.canvasEngine.height * 0.45;
            this.canvasEngine.setCameraTarget(targetX, targetY, 1.25);
        }

        const activeMobileItem = this.section.querySelector(`.trail-item[data-id="${project.id}"]`);
        if (activeMobileItem) {
            this.section.querySelectorAll('.trail-item').forEach(i => i.classList.remove('active'));
            activeMobileItem.classList.add('active');
        }

        if (openDrawer && this.briefing) {
            this.briefing.open(project);
        }
    }

    destroy() {
        this.stopSpotlightAutoplay();
        document.removeEventListener('click', this.boundDocClick);
        this.canvasEngine?.destroy();
        this.nodesOverlay?.destroy();
        this.miniMap?.destroy();
        this.briefing?.destroy();
    }
}
