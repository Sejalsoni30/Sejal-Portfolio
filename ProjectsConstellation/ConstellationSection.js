/**
 * ==============================================================================
 * PROJECT CONSTELLATION & GALLERY — MAIN SECTION CONTROLLER
 * ==============================================================================
 * Orchestrates:
 *  - Dual View Mode: Prompt Motion-inspired Interactive Gallery Grid & Celestial Star Map
 *  - Cross-filtering Category Pills + Tech Stack "Contains" Tag Pills with live counts
 *  - Interactive Sort Combobox (Popular / Recent) & Pause Previews Toggle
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

const REEL_SCENES = [
    { id: 'intro', label: 'INTRO' },
    { id: 'feature', label: 'FEATURE' },
    { id: 'metrics', label: 'METRICS' },
    { id: 'benchmark', label: 'BENCHMARK' },
    { id: 'wall', label: '3D WALL' }
];

export class ConstellationSection {
    constructor(sectionElement) {
        this.section = sectionElement;
        this.projects = PROJECTS;
        this.viewMode = 'gallery'; // 'gallery' | 'constellation'
        this.activeCategory = 'all';
        this.activeTag = null;
        this.sortBy = 'popular'; // 'popular' | 'recent'
        this.previewsPaused = false;
        this.activeProjectId = null;
        this.hoveredProjectId = null;

        // Interactive Reel Stage state (demo.mp4 inspired)
        this.reelProjectIdx = 0;
        this.reelSceneIdx = 1; // Start on the signature 2-col Feature scene
        this.reelPaused = false;
        this.reelTimer = null;
        this.reelFeatureCardIdx = 0;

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
        this.bindReelEvents();
        this.bindMobileStarTrail();
        this.renderReelStage();
        this.startReelAutoplay();
        this.renderGallery();
        this.updateFilterCounts();
        this.applyViewMode();
        document.addEventListener('click', this.boundDocClick);
    }

    buildSectionSkeleton() {
        this.section.innerHTML = `
            <!-- Background Cosmic Grid & Nebula Dust -->
            <div class="constellation-bg-glow" aria-hidden="true"></div>
            <div class="constellation-grid-pattern" aria-hidden="true"></div>

            <div class="container constellation-header-container">
                <div class="section-head-split">
                    <div>
                        <div class="eyebrow-badge">
                            <span class="eyebrow-dot">•</span>
                            <span>SELECTED VENTURES</span>
                        </div>
                        <h2 class="cinematic-section-title">THE WORK THAT SHAPES TOMORROW.</h2>
                        <p class="constellation-subtitle">
                            Explore live full-stack architectures, AI engines, and interactive sandboxes. Filter by stack, inspect live demos, or switch to the celestial star map.
                        </p>
                    </div>
                    <div class="ventures-header-controls">
                        <div class="ventures-view-switcher" role="tablist" aria-label="Ventures Display Mode">
                            <button type="button" class="view-switch-btn active" data-view-mode="gallery" role="tab" aria-selected="true">
                                <i class="fa-solid fa-grip"></i>
                                <span>Gallery</span>
                            </button>
                            <button type="button" class="view-switch-btn" data-view-mode="constellation" role="tab" aria-selected="false">
                                <i class="fa-solid fa-diagram-project"></i>
                                <span>Star Map</span>
                            </button>
                        </div>
                        <div class="constellation-telemetry-badge">
                            <span class="pulse-beacon"></span>
                            <span class="badge-text" id="ventures-active-count">12 SYSTEMS ACTIVE</span>
                        </div>
                    </div>
                </div>

                <!-- Prompt Motion-Style Dual Filter, Tag & Sort Bar -->
                <div class="pm-filter-shell" id="pm-filter-shell">
                    <div class="pm-filter-row-top">
                        <div class="pm-filter-group" role="radiogroup" aria-label="Filter by Category">
                            <span class="pm-filter-prefix">Filter:</span>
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
                                    <i class="fa-solid fa-chevron-down"></i>
                                </button>
                                <div class="pm-sort-menu" id="pm-sort-menu" role="listbox" aria-label="Sort projects">
                                    <button type="button" class="pm-sort-option active" role="option" aria-selected="true" data-sort="popular">
                                        <span>Popular</span>
                                        <i class="fa-solid fa-check"></i>
                                    </button>
                                    <button type="button" class="pm-sort-option" role="option" aria-selected="false" data-sort="recent">
                                        <span>Recent</span>
                                        <i class="fa-solid fa-check"></i>
                                    </button>
                                </div>
                            </div>

                            <button type="button" class="pm-pause-btn" id="pm-pause-previews-btn" aria-pressed="false" title="Pause card hover/ambient previews">
                                <i class="fa-solid fa-pause"></i>
                                <span>Pause previews</span>
                            </button>
                        </div>
                    </div>

                    <div class="pm-filter-row-tags" role="radiogroup" aria-label="Contains technology tag">
                        <span class="pm-filter-prefix">Contains:</span>
                        <div class="pm-tags-track" id="pm-tags-track">
                            ${STACK_TAGS.map(tag => `
                                <button type="button" class="pm-tag-pill" data-tag="${tag}" role="radio" aria-checked="false">
                                    <span class="pm-tag-label">${tag}</span>
                                    <span class="pm-tag-count" data-tag-count="${tag}">0</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>

            <!-- Gallery Grid View (Interactive Motion Reel + Editorial Cards + Featured Card) -->
            <div class="container pm-gallery-wrap" id="pm-gallery-wrap">
                <!-- Demo.mp4-Inspired Interactive Multi-Scene Project Reel -->
                <div class="pm-reel-stage" id="pm-reel-stage" aria-label="Interactive Project Showcase Stage">
                    <div class="pm-reel-grid-bg" aria-hidden="true"></div>
                    <div class="pm-reel-hud-top">
                        <div class="pm-reel-brand">
                            <span class="pm-reel-brand-name">SEJAL SONI // LIVE REEL</span>
                            <div class="pm-reel-proj-tabs" id="pm-reel-proj-tabs" role="tablist" aria-label="Featured Reel Project">
                                ${this.projects.slice(0, 5).map((p, idx) => `
                                    <button type="button" class="pm-reel-proj-tab ${idx === 0 ? 'active' : ''}" data-reel-proj="${idx}" role="tab" aria-selected="${idx === 0}">
                                        ${p.title.split(' ')[0]}
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                        <div class="pm-reel-hud-right">
                            <span class="pm-reel-clock" id="pm-reel-clock">02 / 05</span>
                            <button type="button" class="pm-reel-inspect-btn" id="pm-reel-inspect-btn">
                                <span>Open Sandbox</span>
                                <i class="fa-solid fa-arrow-up-right-from-square"></i>
                            </button>
                        </div>
                    </div>

                    <div class="pm-reel-viewport" id="pm-reel-viewport"></div>

                    <div class="pm-reel-hud-bottom">
                        <button type="button" class="pm-reel-play-btn" id="pm-reel-play-btn" aria-label="Pause showcase reel">
                            <i class="fa-solid fa-pause"></i>
                        </button>
                        <div class="pm-reel-chapters" role="tablist" aria-label="Showcase Scenes">
                            ${REEL_SCENES.map((s, idx) => `
                                <button type="button" class="pm-reel-chapter ${idx === 1 ? 'active' : ''}" data-reel-scene="${idx}" role="tab" aria-selected="${idx === 1}">
                                    <span class="pm-ch-num">0${idx + 1}</span>
                                    <span class="pm-ch-label">${s.label}</span>
                                </button>
                            `).join('')}
                        </div>
                        <div class="pm-reel-progress-bar" aria-hidden="true">
                            <span class="pm-reel-progress-fill" id="pm-reel-progress-fill"></span>
                        </div>
                    </div>
                </div>

                <div class="pm-gallery-grid" id="pm-gallery-grid"></div>
            </div>

            <!-- Main Interactive Desktop Constellation Canvas Viewport -->
            <div class="constellation-stage is-hidden-view" id="constellation-stage" role="region" aria-label="Interactive Project Constellation Canvas">
                <canvas class="constellation-canvas" id="constellation-canvas"></canvas>
                <div class="constellation-nodes-layer" id="constellation-nodes-layer"></div>
                <div class="constellation-minimap-container" id="constellation-minimap-container"></div>

                <!-- Navigation Controls Help Hint -->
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
        // 1. View switcher (Gallery vs Star Map)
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
                // Clicking an active non-'all' pill toggles back to 'all' (Prompt Motion pattern)
                this.activeCategory = (this.activeCategory === clicked && clicked !== 'all') ? 'all' : clicked;

                catPills.forEach(p => {
                    const active = p.getAttribute('data-filter') === this.activeCategory;
                    p.classList.toggle('active', active);
                    p.setAttribute('aria-checked', String(active));
                });

                this.filterMobileTrail(this.activeCategory);
                this.renderGallery();
                this.updateFilterCounts();
            });
        });

        // 3. Contains Tag pills
        const tagPills = this.section.querySelectorAll('.pm-tag-pill');
        tagPills.forEach(pill => {
            pill.addEventListener('click', () => {
                if (pill.disabled) return;
                const clickedTag = pill.dataset.tag;
                this.activeTag = (this.activeTag === clickedTag) ? null : clickedTag;

                tagPills.forEach(p => {
                    const active = p.dataset.tag === this.activeTag;
                    p.classList.toggle('active', active);
                    p.setAttribute('aria-checked', String(active));
                });

                this.renderGallery();
                this.updateFilterCounts();
            });
        });

        // 4. Sort Combobox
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
                    this.renderGallery();
                });
            });
        }

        // 5. Pause Previews Toggle
        const pauseBtn = this.section.querySelector('#pm-pause-previews-btn');
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => {
                this.previewsPaused = !this.previewsPaused;
                this.reelPaused = this.previewsPaused;
                pauseBtn.setAttribute('aria-pressed', String(this.previewsPaused));
                pauseBtn.classList.toggle('is-paused', this.previewsPaused);
                pauseBtn.innerHTML = this.previewsPaused
                    ? '<i class="fa-solid fa-play"></i><span>Resume previews</span>'
                    : '<i class="fa-solid fa-pause"></i><span>Pause previews</span>';
                const galleryWrap = this.section.querySelector('#pm-gallery-wrap');
                if (galleryWrap) {
                    galleryWrap.classList.toggle('previews-paused', this.previewsPaused);
                }
                this.syncReelPlayIcon();
            });
        }
    }

    bindReelEvents() {
        const projTabs = this.section.querySelectorAll('[data-reel-proj]');
        projTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                this.reelProjectIdx = Number(tab.dataset.reelProj) || 0;
                this.reelFeatureCardIdx = 0;
                projTabs.forEach(t => {
                    const active = t === tab;
                    t.classList.toggle('active', active);
                    t.setAttribute('aria-selected', String(active));
                });
                this.renderReelStage();
            });
        });

        const chapterBtns = this.section.querySelectorAll('[data-reel-scene]');
        chapterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.reelSceneIdx = Number(btn.dataset.reelScene) || 0;
                this.syncReelChapterTabs();
                this.renderReelStage();
            });
        });

        const playBtn = this.section.querySelector('#pm-reel-play-btn');
        playBtn?.addEventListener('click', () => {
            this.reelPaused = !this.reelPaused;
            this.syncReelPlayIcon();
        });

        const inspectBtn = this.section.querySelector('#pm-reel-inspect-btn');
        inspectBtn?.addEventListener('click', () => {
            const p = this.projects[this.reelProjectIdx] || this.projects[0];
            if (p) {
                this.selectProject(p);
                this.briefing?.setStageMode('sandbox');
            }
        });
    }

    syncReelPlayIcon() {
        const playBtn = this.section.querySelector('#pm-reel-play-btn');
        const stage = this.section.querySelector('#pm-reel-stage');
        if (playBtn) {
            playBtn.innerHTML = this.reelPaused
                ? '<i class="fa-solid fa-play"></i>'
                : '<i class="fa-solid fa-pause"></i>';
            playBtn.setAttribute('aria-label', this.reelPaused ? 'Play showcase reel' : 'Pause showcase reel');
        }
        if (stage) {
            stage.classList.toggle('is-reel-paused', this.reelPaused);
        }
    }

    syncReelChapterTabs() {
        const chapterBtns = this.section.querySelectorAll('[data-reel-scene]');
        chapterBtns.forEach(btn => {
            const active = Number(btn.dataset.reelScene) === this.reelSceneIdx;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-selected', String(active));
        });
        const clock = this.section.querySelector('#pm-reel-clock');
        if (clock) {
            clock.textContent = `0${this.reelSceneIdx + 1} / 0${REEL_SCENES.length}`;
        }
        const fill = this.section.querySelector('#pm-reel-progress-fill');
        if (fill) {
            fill.style.width = `${((this.reelSceneIdx + 1) / REEL_SCENES.length) * 100}%`;
        }
    }

    startReelAutoplay() {
        this.stopReelAutoplay();
        this.syncReelChapterTabs();
        this.reelTimer = setInterval(() => {
            if (this.reelPaused || this.viewMode !== 'gallery' || this.briefing?.isOpen) return;
            this.reelSceneIdx = (this.reelSceneIdx + 1) % REEL_SCENES.length;
            this.syncReelChapterTabs();
            this.renderReelStage();
        }, 4600);
    }

    stopReelAutoplay() {
        if (this.reelTimer) {
            clearInterval(this.reelTimer);
            this.reelTimer = null;
        }
    }

    renderReelStage() {
        const viewport = this.section.querySelector('#pm-reel-viewport');
        if (!viewport) return;

        const project = this.projects[this.reelProjectIdx] || this.projects[0];
        const catConfig = CATEGORY_CONFIG[project.category] || CATEGORY_CONFIG.all;
        const sceneId = REEL_SCENES[this.reelSceneIdx]?.id || 'feature';

        if (sceneId === 'intro') {
            viewport.innerHTML = `
                <div class="reel-scene reel-scene-intro">
                    <div class="reel-diag-ticker reel-ticker-top">
                        <div class="reel-ticker-track">
                            <span>BLINKIT OPS • 10-MIN SLA ANALYZER &nbsp;•&nbsp; SHOPSMART AI • 80% FASTER POS &nbsp;•&nbsp; VISIONAI • +50% EXPORTS &nbsp;•&nbsp; QUIZWAR • &lt;50MS SYNC &nbsp;•&nbsp;</span>
                            <span>BLINKIT OPS • 10-MIN SLA ANALYZER &nbsp;•&nbsp; SHOPSMART AI • 80% FASTER POS &nbsp;•&nbsp; VISIONAI • +50% EXPORTS &nbsp;•&nbsp; QUIZWAR • &lt;50MS SYNC &nbsp;•&nbsp;</span>
                        </div>
                    </div>
                    <div class="reel-intro-center">
                        <span class="reel-intro-eyebrow">${project.handle} • ${catConfig.label.toUpperCase()}</span>
                        <h3 class="reel-rgb-headline" data-text="${project.title.toUpperCase()}">${project.title.toUpperCase()}</h3>
                        <p class="reel-intro-sub">${project.tagline}</p>
                    </div>
                    <div class="reel-diag-ticker reel-ticker-bottom">
                        <div class="reel-ticker-track reverse">
                            <span>${(project.techStack || []).join(' • ')} &nbsp;•&nbsp; ${project.badgeText || project.status} &nbsp;•&nbsp;</span>
                            <span>${(project.techStack || []).join(' • ')} &nbsp;•&nbsp; ${project.badgeText || project.status} &nbsp;•&nbsp;</span>
                        </div>
                    </div>
                </div>
            `;
            return;
        }

        if (sceneId === 'feature') {
            const notes = [
                { tag: 'PROBLEM', text: project.problem },
                { tag: 'ARCHITECTURE', text: project.solution },
                { tag: 'IMPACT', text: project.impact }
            ];
            viewport.innerHTML = `
                <div class="reel-scene reel-scene-feature">
                    <div class="reel-feature-left">
                        <div class="reel-kicker-row">
                            <span class="reel-kicker-line"></span>
                            <span class="reel-kicker-text">0${this.reelProjectIdx + 1} ${catConfig.label.toUpperCase()}</span>
                        </div>
                        <h3 class="reel-feature-headline">
                            <span>${project.headlineTop || project.title}</span>
                            <span class="reel-headline-accent">${project.headlineAccent || 'built to scale.'}</span>
                        </h3>
                        <div class="reel-live-pill-row">
                            <span class="reel-live-pill"><span class="reel-live-dot"></span> ${project.status.toUpperCase()}</span>
                            <span class="reel-live-sub">${project.badgeText || 'Interactive Architecture'}</span>
                        </div>
                        <div class="reel-stacked-cards">
                            ${notes.map((n, idx) => `
                                <button type="button" class="reel-mini-card ${idx === this.reelFeatureCardIdx ? 'active' : ''}" data-reel-note="${idx}">
                                    <span class="reel-mini-tag">${n.tag}</span>
                                    <span class="reel-mini-text">${n.text}</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    <div class="reel-feature-right">
                        <div class="reel-tilted-frame" data-open-reel-proj="${project.id}">
                            <div class="reel-frame-topbar">
                                <span class="reel-frame-title">${project.title}</span>
                                <span class="reel-frame-btn">${project.badgeText || 'Explore'}</span>
                            </div>
                            <div class="reel-frame-img-wrap">
                                <img src="${project.image}" alt="${project.title} interactive preview">
                            </div>
                            <div class="reel-frame-caption">${notes[this.reelFeatureCardIdx].text}</div>
                        </div>
                    </div>
                </div>
            `;
            viewport.querySelectorAll('[data-reel-note]').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.reelFeatureCardIdx = Number(btn.dataset.reelNote) || 0;
                    this.renderReelStage();
                });
            });
            viewport.querySelector('[data-open-reel-proj]')?.addEventListener('click', () => {
                this.selectProject(project);
            });
            return;
        }

        if (sceneId === 'metrics') {
            const metrics = project.metrics || [];
            viewport.innerHTML = `
                <div class="reel-scene reel-scene-metrics">
                    <div class="reel-telemetry-card">
                        <div class="reel-tel-head">
                            <div class="reel-tel-id">
                                <span class="reel-tel-avatar" style="background: ${catConfig.color};">${project.title.charAt(0)}</span>
                                <div>
                                    <strong>${project.title}</strong>
                                    <span>${project.handle} • ${project.dateLabel}</span>
                                </div>
                            </div>
                            <span class="reel-beat-pill">${project.badgeText || 'VERIFIED'}</span>
                        </div>
                        <div class="reel-tel-stack">
                            ${(project.techStack || []).slice(0, 5).map(t => `<span class="reel-tel-chip">${t}</span>`).join('')}
                        </div>
                    </div>
                    <div class="reel-big-metrics-row">
                        ${metrics.map((m, i) => `
                            <div class="reel-big-metric" style="animation-delay: ${i * 90}ms">
                                <span class="reel-bm-label">${m.label}</span>
                                <strong class="reel-bm-val">${m.value}</strong>
                                <span class="reel-bm-sub">${m.sub}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
            return;
        }

        if (sceneId === 'benchmark') {
            const bm = project.benchmark || {
                fromLabel: 'BEFORE', nowLabel: 'AFTER', deltaLabel: 'Verified Improvement',
                fromPct: 22, nowPct: 78, ticks: ['0', '25', '50', '75', '100']
            };
            viewport.innerHTML = `
                <div class="reel-scene reel-scene-benchmark">
                    <div class="reel-bench-left">
                        <div class="reel-kicker-row">
                            <span class="reel-kicker-line"></span>
                            <span class="reel-kicker-text">04 PERFORMANCE BENCHMARK</span>
                        </div>
                        <h3 class="reel-feature-headline">
                            <span>Benchmarks,</span>
                            <span class="reel-headline-accent">decoded.</span>
                        </h3>
                        <div class="reel-scale-wrap">
                            <div class="reel-scale-now-badge" style="left: ${bm.nowPct}%;">
                                <span>${bm.nowLabel}</span>
                                <strong>${project.badgeText || 'TARGET'}</strong>
                            </div>
                            <div class="reel-scale-track">
                                <div class="reel-scale-fill" style="left: ${bm.fromPct}%; width: ${Math.max(8, bm.nowPct - bm.fromPct)}%;"></div>
                                <span class="reel-scale-dot from" style="left: ${bm.fromPct}%;" title="${bm.fromLabel}"></span>
                                <span class="reel-scale-dot now" style="left: ${bm.nowPct}%;" title="${bm.nowLabel}"></span>
                            </div>
                            <div class="reel-scale-ticks">
                                ${(bm.ticks || []).map(t => `<span>${t}</span>`).join('')}
                            </div>
                            <div class="reel-scale-labels">
                                <span>${bm.fromLabel}</span>
                                <strong class="reel-delta-green">${bm.deltaLabel}</strong>
                            </div>
                        </div>
                    </div>
                    <div class="reel-bench-right">
                        <div class="reel-takeaways-card">
                            <div class="reel-tk-head">
                                <span>KEY TAKEAWAYS • ${project.title.toUpperCase()}</span>
                                <button type="button" class="reel-tk-btn" data-open-bench="${project.id}">Try Demo →</button>
                            </div>
                            <ul class="reel-tk-list">
                                <li><strong>Challenge:</strong> ${project.problem}</li>
                                <li><strong>Architecture:</strong> ${project.solution}</li>
                                <li><strong>Result:</strong> ${project.impact}</li>
                            </ul>
                        </div>
                    </div>
                </div>
            `;
            viewport.querySelector('[data-open-bench]')?.addEventListener('click', () => {
                this.selectProject(project);
                this.briefing?.setStageMode('sandbox');
            });
            return;
        }

        // Scene 4: Angled 3D Perspective Wall (frame_06.png style)
        viewport.innerHTML = `
            <div class="reel-scene reel-scene-wall">
                <div class="reel-wall-3d">
                    ${this.projects.concat(this.projects.slice(0, 4)).map(p => `
                        <button type="button" class="reel-wall-tile" data-wall-proj="${p.id}" title="Open ${p.title}">
                            <img src="${p.image}" alt="${p.title}">
                            <span class="reel-wall-label">${p.title}</span>
                        </button>
                    `).join('')}
                </div>
                <div class="reel-wall-cta-overlay">
                    <span>Click any live project card to launch its interactive sandbox</span>
                </div>
            </div>
        `;
        viewport.querySelectorAll('[data-wall-proj]').forEach(tile => {
            tile.addEventListener('click', () => {
                const p = getProjectById(tile.dataset.wallProj);
                if (p) this.selectProject(p);
            });
        });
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
        if (galleryWrap) galleryWrap.classList.toggle('is-hidden-view', !isGallery);
        if (stageEl) stageEl.classList.toggle('is-hidden-view', isGallery);
        if (mobileTrail) mobileTrail.classList.toggle('is-hidden-view', isGallery);
        if (tagRow) tagRow.classList.toggle('is-hidden-view', !isGallery);
        if (toolbarRight) toolbarRight.classList.toggle('is-hidden-view', !isGallery);

        if (!isGallery && this.canvasEngine) {
            // Ensure canvas sizes accurately when revealed from display:none
            requestAnimationFrame(() => {
                this.canvasEngine.resize();
            });
        }
    }

    getFilteredProjects() {
        const filtered = this.projects.filter(p => {
            const catMatch = this.activeCategory === 'all' || p.category === this.activeCategory;
            const tagMatch = !this.activeTag || (p.tags || []).includes(this.activeTag);
            return catMatch && tagMatch;
        });

        return filtered.sort((a, b) => {
            if (this.sortBy === 'recent') {
                return Number(b.dateLabel || 0) - Number(a.dateLabel || 0) || (b.popularity || 0) - (a.popularity || 0);
            }
            return (b.popularity || 0) - (a.popularity || 0);
        });
    }

    updateFilterCounts() {
        // Recalculate category counts given the active tag
        const catPills = this.section.querySelectorAll('.constellation-filter-pill');
        catPills.forEach(pill => {
            const cat = pill.getAttribute('data-filter');
            const count = this.projects.filter(p => {
                const catMatch = cat === 'all' || p.category === cat;
                const tagMatch = !this.activeTag || (p.tags || []).includes(this.activeTag);
                return catMatch && tagMatch;
            }).length;

            const badge = pill.querySelector(`[data-cat-count="${cat}"]`);
            if (badge) badge.textContent = String(count);
            pill.disabled = count === 0 && cat !== 'all';
        });

        // Recalculate tag counts given the active category
        const tagPills = this.section.querySelectorAll('.pm-tag-pill');
        tagPills.forEach(pill => {
            const tag = pill.dataset.tag;
            const count = this.projects.filter(p => {
                const catMatch = this.activeCategory === 'all' || p.category === this.activeCategory;
                const tagMatch = (p.tags || []).includes(tag);
                return catMatch && tagMatch;
            }).length;

            const badge = pill.querySelector(`[data-tag-count="${tag}"]`);
            if (badge) badge.textContent = String(count);
            pill.disabled = count === 0;
        });

        const totalBadge = this.section.querySelector('#ventures-active-count');
        if (totalBadge) {
            const shown = this.getFilteredProjects().length;
            totalBadge.textContent = `${String(shown).padStart(2, '0')} SYSTEMS MATCHING`;
        }
    }

    renderGallery() {
        const grid = this.section.querySelector('#pm-gallery-grid');
        if (!grid) return;

        const items = this.getFilteredProjects();

        const cardsMarkup = items.map((project, idx) => {
            const catConfig = CATEGORY_CONFIG[project.category] || CATEGORY_CONFIG.all;
            const statusClass = project.status.toLowerCase().replace(/\s+/g, '-');
            return `
                <article class="pm-gallery-card" data-project-id="${project.id}" tabindex="0" role="button" aria-label="Inspect ${project.title}" style="animation-delay: ${idx * 40}ms">
                    <div class="pm-card-media">
                        <img src="${project.image}" alt="${project.title} preview" loading="lazy">
                        <div class="pm-card-media-overlay">
                            <span class="pm-card-category-pill" style="border-color: ${catConfig.color}; color: ${catConfig.color};">
                                <span class="filter-dot" style="background: ${catConfig.color};"></span>
                                ${catConfig.label}
                            </span>
                            <span class="pm-card-inspect-hint">Inspect <i class="fa-solid fa-arrow-up-right-from-square"></i></span>
                        </div>
                    </div>
                    <div class="pm-card-body">
                        <h3 class="pm-card-title">${project.title}</h3>
                        <p class="pm-card-tagline">${project.tagline}</p>
                    </div>
                    <div class="pm-card-footer">
                        <div class="pm-card-creator">
                            <span class="pm-creator-avatar" style="background: ${catConfig.color};">${project.title.charAt(0)}</span>
                            <span class="pm-creator-handle">${project.handle || '@' + project.id}</span>
                        </div>
                        <div class="pm-card-badges">
                            <span class="pm-card-year">${project.dateLabel || '2026'}</span>
                            <span class="pm-type-badge status-${statusClass}">${project.status}</span>
                        </div>
                    </div>
                </article>
            `;
        }).join('');

        // Featured dashed collaboration slot (Prompt Motion pattern)
        const featuredSlot = `
            <a href="#contact" class="pm-gallery-card pm-featured-card" aria-label="Collaborate with Sejal on your next product">
                <div class="pm-featured-inner">
                    <div class="pm-featured-top">
                        <span class="pm-featured-pill"><i class="fa-solid fa-circle-dot"></i> Available</span>
                        <span class="pm-featured-meta">2 project slots / mo</span>
                    </div>
                    <div class="pm-featured-center">
                        <span class="pm-featured-icon"><i class="fa-solid fa-sparkles"></i></span>
                        <h3 class="pm-featured-title">Your next product here</h3>
                        <p class="pm-featured-desc">Need a MERN + AI platform engineered from scratch with crisp motion &amp; speed?</p>
                    </div>
                    <div class="pm-featured-bottom">
                        <span class="pm-featured-cta">Start a build ↗</span>
                        <span class="pm-featured-open">Open</span>
                    </div>
                </div>
            </a>
        `;

        grid.innerHTML = cardsMarkup + featuredSlot;

        grid.querySelectorAll('.pm-gallery-card[data-project-id]').forEach(card => {
            const openProject = () => {
                const proj = getProjectById(card.dataset.projectId);
                if (proj) this.selectProject(proj);
            };
            card.addEventListener('click', openProject);
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openProject();
                }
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
                        <div class="trail-step-num">0${idx + 1}</div>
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
            const id = item.dataset.id;
            const project = getProjectById(id);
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
        this.stopReelAutoplay();
        document.removeEventListener('click', this.boundDocClick);
        if (this.canvasEngine) this.canvasEngine.destroy();
        if (this.nodesOverlay) this.nodesOverlay.destroy();
        if (this.miniMap) this.miniMap.destroy();
        if (this.briefing) this.briefing.destroy();
    }
}
