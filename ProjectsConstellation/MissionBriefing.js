/**
 * ==============================================================================
 * PROJECT CONSTELLATION — PROMPT MOTION SPLIT-PANE CASE-STUDY MODAL
 * ==============================================================================
 * Centered Split-Pane Inspector Dialog (desktop) & clean sheet (mobile):
 *  - Left Pane: Framed 16:9 Media Stage + Hover Scrub/Telemetry Bar + Live Interactive Sandbox Tab
 *  - Right Pane: Creator/Project Header, Clickable Stack Pills, Warm GitHub Banner,
 *                Copyable Architecture Spec with "Show all" Expand Toggle, Metadata Table,
 *                and Pinned Circular Prev/Next Stepper Buttons
 *  - Keyboard accessible (Esc, ArrowLeft, ArrowRight) + 200ms content fade transitions
 * ==============================================================================
 */

import { CATEGORY_CONFIG, getAdjacentProjects } from './projects.data.js';

export class MissionBriefing {
    constructor(containerElement, options = {}) {
        this.container = containerElement;
        this.projects = options.projects || [];
        this.onNavigate = options.onNavigate || (() => {});
        this.onClose = options.onClose || (() => {});

        this.currentProject = null;
        this.isOpen = false;
        this.lastFocusedElement = null;
        this.activeStageMode = 'preview'; // 'preview' | 'sandbox'
        this.isPreviewPaused = false;
        this.previewSweepTimer = null;
        this.previewStep = 0;

        this.init();
    }

    init() {
        this.createMarkup();
        this.bindEvents();
    }

    createMarkup() {
        this.overlay = document.createElement('div');
        this.overlay.className = 'mission-briefing-overlay';
        this.overlay.setAttribute('aria-hidden', 'true');

        this.panel = document.createElement('div');
        this.panel.className = 'mission-briefing-panel pm-split-modal';
        this.panel.setAttribute('role', 'dialog');
        this.panel.setAttribute('aria-modal', 'true');
        this.panel.setAttribute('aria-labelledby', 'briefing-title');
        this.panel.tabIndex = -1;

        this.panel.innerHTML = `
            <div class="briefing-drag-bar" aria-hidden="true"></div>

            <!-- LEFT PANE: Framed Stage + Hover Control Bar + Interactive Live Sandbox -->
            <div class="pm-modal-stage-pane">
                <div class="pm-stage-topbar">
                    <div class="pm-stage-mode-pills" role="tablist" aria-label="Stage Mode">
                        <button type="button" class="pm-stage-tab active" data-stage-mode="preview" role="tab" aria-selected="true">
                            <i class="fa-solid fa-play"></i>
                            <span>Preview</span>
                        </button>
                        <button type="button" class="pm-stage-tab" data-stage-mode="sandbox" role="tab" aria-selected="false">
                            <i class="fa-solid fa-flask"></i>
                            <span>Interactive Sandbox</span>
                        </button>
                    </div>
                    <span class="pm-stage-code" id="briefing-code">PRJ-01 // TELEMETRY</span>
                </div>

                <div class="pm-stage-canvas-wrap" id="pm-stage-preview-wrap">
                    <div class="pm-stage-frame">
                        <div class="media-viewport" id="pm-media-viewport">
                            <img src="" alt="" id="briefing-img" class="briefing-image" loading="lazy">
                            <div class="media-scanline" aria-hidden="true"></div>
                            <div class="pm-stage-callout-overlay" id="pm-stage-callout">
                                <span class="pm-callout-kicker" id="pm-callout-kicker">[01] PROBLEM</span>
                                <p class="pm-callout-text" id="pm-callout-text"></p>
                                <div class="pm-callout-dynamic" id="pm-callout-dynamic"></div>
                            </div>
                            <!-- Prompt Motion-style Hover Bottom Player Controls -->
                            <div class="pm-video-controls" id="pm-video-controls">
                                <button type="button" class="pm-vc-btn" id="pm-vc-play-btn" aria-label="Pause stage walkthrough">
                                    <i class="fa-solid fa-pause"></i>
                                </button>
                                <input type="range" min="0" max="2" step="1" value="0" class="pm-vc-scrubber" id="pm-vc-scrubber" aria-label="Scrub case study stage">
                                <span class="pm-vc-time" id="pm-vc-step-label">01 / 03</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Live Interactive Sandbox Viewport -->
                <div class="pm-sandbox-wrap is-hidden" id="pm-sandbox-wrap">
                    <div class="pm-sandbox-shell" id="pm-sandbox-viewport"></div>
                </div>
            </div>

            <!-- RIGHT PANE: Prompt Motion-Style Metadata, Copyable Spec & Prev/Next Steppers -->
            <div class="pm-modal-sidebar">
                <div class="pm-sidebar-scroll" id="pm-sidebar-content">
                    <!-- Creator / Repo Header + Floating Close -->
                    <div class="pm-sidebar-top">
                        <div class="pm-creator-row">
                            <span class="pm-creator-dot" id="pm-modal-avatar">S</span>
                            <div class="pm-creator-meta">
                                <span class="pm-creator-name">Sejal Soni</span>
                                <span class="pm-creator-sub" id="pm-modal-handle">@Sejalsoni30</span>
                            </div>
                        </div>
                        <div class="pm-top-actions">
                            <a href="#" target="_blank" rel="noopener noreferrer" class="pm-view-live-link" id="briefing-live-btn">
                                <span>Live Demo</span>
                                <i class="fa-solid fa-arrow-up-right-from-square"></i>
                            </a>
                            <button type="button" class="briefing-close-btn pm-modal-close" id="briefing-close-btn" aria-label="Close (Esc)">
                                <i class="fa-solid fa-xmark"></i>
                            </button>
                        </div>
                    </div>

                    <!-- Title & Tagline -->
                    <div class="pm-title-block">
                        <h3 class="briefing-title" id="briefing-title">Project Title</h3>
                        <p class="briefing-tagline" id="briefing-tagline">Project summary.</p>
                    </div>

                    <!-- Clickable Rounded Stack Pills -->
                    <div class="briefing-tech-chips" id="briefing-tech-chips"></div>

                    <!-- Warm Callout Banner (Prompt Motion "stronger version" style link) -->
                    <a href="#" target="_blank" rel="noopener noreferrer" class="pm-warm-callout" id="briefing-github-btn">
                        <span>Inspect full source &amp; architecture on GitHub</span>
                        <i class="fa-solid fa-arrow-right"></i>
                    </a>

                    <!-- Copyable Case-Study Brief Box with Show All Expand Toggle -->
                    <div class="pm-prompt-block">
                        <div class="pm-prompt-header">
                            <span class="pm-prompt-label">Architecture Brief</span>
                            <div class="pm-prompt-actions">
                                <button type="button" class="pm-sandbox-jump" id="pm-jump-sandbox-btn">Try Demo</button>
                                <button type="button" class="pm-copy-btn" id="pm-spec-copy-btn" aria-label="Copy architecture brief">
                                    <i class="fa-regular fa-copy"></i>
                                    <span>Copy</span>
                                </button>
                            </div>
                        </div>
                        <div class="pm-spec-box is-collapsed" id="pm-spec-box">
                            <div class="pm-spec-item">
                                <strong class="spec-kicker kicker-problem">[01] Problem</strong>
                                <p id="briefing-problem"></p>
                            </div>
                            <div class="pm-spec-item">
                                <strong class="spec-kicker kicker-solution">[02] Solution</strong>
                                <p id="briefing-solution"></p>
                            </div>
                            <div class="pm-spec-item">
                                <strong class="spec-kicker kicker-impact">[03] Impact</strong>
                                <p id="briefing-impact"></p>
                            </div>
                        </div>
                        <button type="button" class="pm-show-all-btn" id="pm-spec-show-all" aria-expanded="false">
                            <span>Show all</span>
                            <i class="fa-solid fa-chevron-down"></i>
                        </button>
                    </div>

                    <!-- Clean Metadata Table -->
                    <div class="pm-meta-table">
                        <div class="pm-meta-row">
                            <span class="pm-meta-key">Category</span>
                            <span class="pm-meta-val" id="briefing-category-tag">AI SYSTEMS</span>
                        </div>
                        <div class="pm-meta-row">
                            <span class="pm-meta-key">Status</span>
                            <span class="briefing-status-pill" id="briefing-status">LIVE</span>
                        </div>
                        <div class="pm-meta-row">
                            <span class="pm-meta-key">Year</span>
                            <span class="pm-meta-val" id="pm-meta-year">2026</span>
                        </div>
                    </div>
                </div>

                <!-- Pinned Bottom Stepper Footer (Circular Prev/Next + Dots) -->
                <div class="pm-sidebar-footer">
                    <div class="briefing-nav-dots" id="briefing-nav-dots" aria-hidden="true"></div>
                    <div class="pm-stepper-btns">
                        <button type="button" class="pm-circle-step-btn" id="briefing-prev-btn" aria-label="Previous entry" title="Previous entry (←)">
                            <i class="fa-solid fa-chevron-left"></i>
                        </button>
                        <button type="button" class="pm-circle-step-btn" id="briefing-next-btn" aria-label="Next entry" title="Next entry (→)">
                            <i class="fa-solid fa-chevron-right"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(this.overlay);
        document.body.appendChild(this.panel);
    }

    bindEvents() {
        this.panel.querySelector('#briefing-close-btn')?.addEventListener('click', () => this.close());
        this.overlay.addEventListener('click', () => this.close());

        this.panel.querySelector('#briefing-prev-btn')?.addEventListener('click', () => this.navigateAdjacent('prev'));
        this.panel.querySelector('#briefing-next-btn')?.addEventListener('click', () => this.navigateAdjacent('next'));

        // Stage mode switcher (Preview vs Interactive Sandbox)
        this.panel.querySelectorAll('[data-stage-mode]').forEach(btn => {
            btn.addEventListener('click', () => this.setStageMode(btn.dataset.stageMode));
        });

        this.panel.querySelector('#pm-jump-sandbox-btn')?.addEventListener('click', () => {
            this.setStageMode(this.activeStageMode === 'sandbox' ? 'preview' : 'sandbox');
        });

        // Video-like scrubber & play/pause for case study stages
        const playBtn = this.panel.querySelector('#pm-vc-play-btn');
        const scrubber = this.panel.querySelector('#pm-vc-scrubber');

        playBtn?.addEventListener('click', () => {
            this.isPreviewPaused = !this.isPreviewPaused;
            playBtn.innerHTML = this.isPreviewPaused
                ? '<i class="fa-solid fa-play"></i>'
                : '<i class="fa-solid fa-pause"></i>';
            playBtn.setAttribute('aria-label', this.isPreviewPaused ? 'Play stage walkthrough' : 'Pause stage walkthrough');
        });

        scrubber?.addEventListener('input', (e) => {
            this.previewStep = Number(e.target.value) || 0;
            this.updatePreviewCallout();
        });

        // Copy spec button
        const copyBtn = this.panel.querySelector('#pm-spec-copy-btn');
        copyBtn?.addEventListener('click', async () => {
            if (!this.currentProject) return;
            const text = `${this.currentProject.title} — ${this.currentProject.tagline}\n\nProblem: ${this.currentProject.problem}\nSolution: ${this.currentProject.solution}\nImpact: ${this.currentProject.impact}\nStack: ${(this.currentProject.techStack || []).join(', ')}`;
            try {
                await navigator.clipboard.writeText(text);
            } catch (_) {}
            copyBtn.classList.add('is-copied');
            copyBtn.innerHTML = '<i class="fa-solid fa-check"></i><span>Copied</span>';
            setTimeout(() => {
                copyBtn.classList.remove('is-copied');
                copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i><span>Copy</span>';
            }, 2000);
        });

        // Show all toggle
        const showAllBtn = this.panel.querySelector('#pm-spec-show-all');
        const specBox = this.panel.querySelector('#pm-spec-box');
        showAllBtn?.addEventListener('click', () => {
            const collapsed = specBox.classList.contains('is-collapsed');
            specBox.classList.toggle('is-collapsed', !collapsed);
            showAllBtn.setAttribute('aria-expanded', String(collapsed));
            const label = showAllBtn.querySelector('span');
            if (label) label.textContent = collapsed ? 'Show less' : 'Show all';
        });

        this.handleKeyDown = (e) => {
            if (!this.isOpen) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                this.close();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                this.navigateAdjacent('prev');
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                this.navigateAdjacent('next');
            }
        };
        window.addEventListener('keydown', this.handleKeyDown);
    }

    setStageMode(mode) {
        this.activeStageMode = mode === 'sandbox' ? 'sandbox' : 'preview';
        this.panel.querySelectorAll('[data-stage-mode]').forEach(btn => {
            const active = btn.dataset.stageMode === this.activeStageMode;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-selected', String(active));
        });

        const previewWrap = this.panel.querySelector('#pm-stage-preview-wrap');
        const sandboxWrap = this.panel.querySelector('#pm-sandbox-wrap');
        const jumpBtn = this.panel.querySelector('#pm-jump-sandbox-btn');

        const isSandbox = this.activeStageMode === 'sandbox';
        previewWrap?.classList.toggle('is-hidden', isSandbox);
        sandboxWrap?.classList.toggle('is-hidden', !isSandbox);
        if (jumpBtn) jumpBtn.textContent = isSandbox ? 'Show Preview' : 'Try Demo';

        if (isSandbox && this.currentProject) {
            this.renderSandbox(this.currentProject);
        }
    }

    startPreviewSweep() {
        this.stopPreviewSweep();
        this.previewStep = 0;
        this.updatePreviewCallout();
        this.previewSweepTimer = setInterval(() => {
            if (!this.isOpen || this.isPreviewPaused || this.activeStageMode !== 'preview') return;
            this.previewStep = (this.previewStep + 1) % 3;
            this.updatePreviewCallout();
        }, 3200);
    }

    stopPreviewSweep() {
        if (this.previewSweepTimer) {
            clearInterval(this.previewSweepTimer);
            this.previewSweepTimer = null;
        }
    }

    updatePreviewCallout() {
        if (!this.currentProject) return;
        const p = this.currentProject;
        const stages = [
            { kicker: '[01] PROBLEM & CONTEXT', text: p.problem, mode: 'problem' },
            { kicker: '[02] TELEMETRY & ARCHITECTURE', text: p.solution, mode: 'metrics' },
            { kicker: '[03] BEFORE → AFTER BENCHMARK', text: p.impact, mode: 'benchmark' }
        ];
        const s = stages[this.previewStep] || stages[0];
        const kickerEl = this.panel.querySelector('#pm-callout-kicker');
        const textEl = this.panel.querySelector('#pm-callout-text');
        const dynEl = this.panel.querySelector('#pm-callout-dynamic');
        const scrubber = this.panel.querySelector('#pm-vc-scrubber');
        const stepLbl = this.panel.querySelector('#pm-vc-step-label');

        if (kickerEl) kickerEl.textContent = s.kicker;
        if (textEl) textEl.textContent = s.text;
        if (scrubber) scrubber.value = String(this.previewStep);
        if (stepLbl) stepLbl.textContent = `0${this.previewStep + 1} / 03`;

        if (dynEl) {
            if (s.mode === 'metrics' && p.metrics) {
                dynEl.innerHTML = `<div class="pm-mini-metrics">${p.metrics.map(m =>
                    `<div class="pm-mm-item"><span>${m.label}</span><strong>${m.value}</strong></div>`
                ).join('')}</div>`;
            } else if (s.mode === 'benchmark' && p.benchmark) {
                const bm = p.benchmark;
                dynEl.innerHTML = `
                    <div class="pm-mini-bench">
                        <div class="pm-mb-labels"><span>${bm.fromLabel}</span><strong class="reel-delta-green">${bm.nowLabel} (${bm.deltaLabel})</strong></div>
                        <div class="pm-mb-bar"><span style="left: ${bm.fromPct}%; width: ${Math.max(10, bm.nowPct - bm.fromPct)}%;"></span></div>
                    </div>
                `;
            } else {
                dynEl.innerHTML = `<div class="pm-mini-tags">${(p.techStack || []).slice(0, 4).map(t => `<span>${t}</span>`).join('')}</div>`;
            }
        }
    }

    open(project) {
        if (!project) return;
        this.lastFocusedElement = document.activeElement;
        this.currentProject = project;
        this.isOpen = true;
        this.isPreviewPaused = false;
        this.setStageMode('preview');
        this.renderProject(project);
        this.startPreviewSweep();

        this.overlay.classList.add('open');
        this.panel.classList.add('open');
        this.overlay.setAttribute('aria-hidden', 'false');
        this.panel.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        setTimeout(() => {
            this.panel.querySelector('#briefing-close-btn')?.focus();
        }, 140);
    }

    renderProject(project) {
        const catConfig = CATEGORY_CONFIG[project.category] || CATEGORY_CONFIG.all;
        const projectIndex = this.projects.findIndex(p => p.id === project.id) + 1;

        this.panel.querySelector('#briefing-code').textContent =
            `PRJ-0${projectIndex} // ${project.id.toUpperCase()}`;

        const avatarEl = this.panel.querySelector('#pm-modal-avatar');
        if (avatarEl) {
            avatarEl.textContent = project.title.charAt(0);
            avatarEl.style.background = catConfig.color;
        }
        const handleEl = this.panel.querySelector('#pm-modal-handle');
        if (handleEl) handleEl.textContent = project.handle || `@${project.id}`;

        const statusEl = this.panel.querySelector('#briefing-status');
        statusEl.textContent = project.status.toUpperCase();
        statusEl.className = `briefing-status-pill status-${project.status.toLowerCase().replace(/\s+/g, '-')}`;

        this.panel.querySelector('#briefing-title').textContent = project.title;
        this.panel.querySelector('#briefing-tagline').textContent = project.tagline;

        const imgEl = this.panel.querySelector('#briefing-img');
        imgEl.src = project.image || 'assets/images/projects/blinkit-ops.jpg';
        imgEl.alt = `${project.title} screenshot`;

        const catTagEl = this.panel.querySelector('#briefing-category-tag');
        catTagEl.textContent = catConfig.label;
        catTagEl.style.color = catConfig.color;

        const yearEl = this.panel.querySelector('#pm-meta-year');
        if (yearEl) yearEl.textContent = project.dateLabel || '2026';

        this.panel.querySelector('#briefing-problem').textContent = project.problem;
        this.panel.querySelector('#briefing-solution').textContent = project.solution;
        this.panel.querySelector('#briefing-impact').textContent = project.impact;

        const chipsContainer = this.panel.querySelector('#briefing-tech-chips');
        chipsContainer.innerHTML = (project.techStack || []).map(t =>
            `<span class="briefing-chip">${t}</span>`
        ).join('');

        const liveBtn = this.panel.querySelector('#briefing-live-btn');
        if (project.liveUrl) {
            liveBtn.href = project.liveUrl;
            liveBtn.style.display = 'inline-flex';
        } else {
            liveBtn.style.display = 'none';
        }

        const githubBtn = this.panel.querySelector('#briefing-github-btn');
        if (githubBtn) {
            githubBtn.href = project.githubUrl || 'https://github.com/Sejalsoni30';
        }

        // Reset collapsible spec box on project change
        const specBox = this.panel.querySelector('#pm-spec-box');
        const showAllBtn = this.panel.querySelector('#pm-spec-show-all');
        specBox?.classList.add('is-collapsed');
        if (showAllBtn) {
            showAllBtn.setAttribute('aria-expanded', 'false');
            const lbl = showAllBtn.querySelector('span');
            if (lbl) lbl.textContent = 'Show all';
        }

        const dotsContainer = this.panel.querySelector('#briefing-nav-dots');
        if (dotsContainer) {
            dotsContainer.innerHTML = this.projects.map(p =>
                `<span class="briefing-dot ${p.id === project.id ? 'active' : ''}"></span>`
            ).join('');
        }

        this.updatePreviewCallout();
        if (this.activeStageMode === 'sandbox') {
            this.renderSandbox(project);
        }
    }

    renderSandbox(project) {
        const container = this.panel.querySelector('#pm-sandbox-viewport');
        if (!container) return;

        if (project.id === 'blinkit-ops') {
            container.innerHTML = `
                <div class="sb-header">
                    <span class="sb-title"><i class="fa-solid fa-stopwatch"></i> Blinkit 10-Min SLA &amp; What-If Simulator</span>
                    <span class="sb-badge">ML BREACH RISK • SOCKET.IO</span>
                </div>
                <div class="sb-meter-row">
                    <div class="sb-meter-labels">
                        <span>Predicted Order Fulfillment (10m SLA)</span>
                        <strong id="sb-sla-val">10m 42s • HIGH RISK (78%)</strong>
                    </div>
                    <div class="sb-progress-track">
                        <div class="sb-progress-fill" id="sb-sla-bar" style="width: 84%; background: #f43f5e;"></div>
                    </div>
                </div>
                <div class="sb-rows" id="sb-sla-rows">
                    <div class="sb-row"><span>01. Assign → 02. Pick → 03. Pack</span><span class="sb-tag-warn" id="sb-pick-tag">320s (Pick Bottleneck)</span></div>
                    <div class="sb-row"><span>04. Handover → 05. Ride</span><span class="sb-tag-warn" id="sb-ride-tag">322s (Rider Queue)</span></div>
                </div>
                <div class="sb-sliders" style="grid-template-columns: repeat(2, minmax(0, 1fr));">
                    <label><span>Extra Store Pickers (+<strong id="sb-pickers-n">0</strong>)</span>
                        <input type="range" min="0" max="4" value="0" id="sb-pickers-range">
                    </label>
                    <label><span>Extra Dispatch Riders (+<strong id="sb-riders-n">0</strong>)</span>
                        <input type="range" min="0" max="4" value="0" id="sb-riders-range">
                    </label>
                </div>
                <button type="button" class="btn btn-primary sb-action-btn" id="sb-run-sla">
                    <i class="fa-solid fa-wand-magic-sparkles"></i> Apply Recommended Shift (+2 Pickers, +2 Riders)
                </button>
            `;
            const pickRange = container.querySelector('#sb-pickers-range');
            const rideRange = container.querySelector('#sb-riders-range');
            const updateSla = () => {
                const p = Number(pickRange?.value || 0);
                const r = Number(rideRange?.value || 0);
                container.querySelector('#sb-pickers-n').textContent = String(p);
                container.querySelector('#sb-riders-n').textContent = String(r);

                const pickSec = Math.max(150, 320 - p * 38);
                const rideSec = Math.max(185, 322 - r * 30);
                const total = pickSec + rideSec;
                const mins = Math.floor(total / 60);
                const secs = String(total % 60).padStart(2, '0');
                const risk = Math.max(8, Math.min(92, Math.round((total - 440) / 2.6)));
                const onTime = total <= 570;

                const valEl = container.querySelector('#sb-sla-val');
                const barEl = container.querySelector('#sb-sla-bar');
                const pickTag = container.querySelector('#sb-pick-tag');
                const rideTag = container.querySelector('#sb-ride-tag');

                if (valEl) valEl.textContent = `${mins}m ${secs}s • ${onTime ? 'ON-TIME SLA' : 'BREACH RISK'} (${risk}%)`;
                if (barEl) {
                    barEl.style.width = `${Math.min(100, Math.round((total / 720) * 100))}%`;
                    barEl.style.background = onTime ? '#10b981' : '#f43f5e';
                }
                if (pickTag) {
                    pickTag.textContent = `${pickSec}s (${p >= 2 ? 'Healthy' : 'Pick Bottleneck'})`;
                    pickTag.className = p >= 2 ? 'sb-tag-ok' : 'sb-tag-warn';
                }
                if (rideTag) {
                    rideTag.textContent = `${rideSec}s (${r >= 2 ? 'Clear' : 'Rider Queue'})`;
                    rideTag.className = r >= 2 ? 'sb-tag-ok' : 'sb-tag-warn';
                }
            };
            pickRange?.addEventListener('input', updateSla);
            rideRange?.addEventListener('input', updateSla);
            container.querySelector('#sb-run-sla')?.addEventListener('click', () => {
                if (pickRange) pickRange.value = '2';
                if (rideRange) rideRange.value = '2';
                updateSla();
            });
            return;
        }

        if (project.id === 'shopsmart-ai') {
            container.innerHTML = `
                <div class="sb-header">
                    <span class="sb-title"><i class="fa-solid fa-wand-magic-sparkles"></i> ShopSmart AI — Natural-Language Basket Finder</span>
                    <span class="sb-badge">ASK AI • COMPARE</span>
                </div>
                <p class="sb-hint">Try a budget or product prompt (just like the live Ask AI bar) to curate a smart basket:</p>
                <div class="sb-chip-actions">
                    <button type="button" class="sb-voice-chip" data-voice="weekly500">"Weekly groceries under ₹500"</button>
                    <button type="button" class="sb-voice-chip" data-voice="essentials">"Best shampoo &amp; breakfast combo"</button>
                </div>
                <div class="sb-rows" id="sb-pos-bill">
                    <div class="sb-row"><span>Select an Ask AI query above to generate results...</span><span class="sb-tag-ok">Ready</span></div>
                </div>
            `;
            const itemsMap = {
                weekly500: [
                    { name: 'Fresh Farm Tomatoes + Onions (2kg)', price: 118 },
                    { name: 'Whole Wheat Atta (5kg) + Toor Dal', price: 295 },
                    { name: 'Organic Brown Eggs (6 pcs)', price: 72 }
                ],
                essentials: [
                    { name: 'Herbal Anti-Hairfall Shampoo (340ml)', price: 249 },
                    { name: 'Rolled Oats + Almond Milk Pack', price: 310 }
                ]
            };
            container.querySelectorAll('.sb-voice-chip').forEach(chip => {
                chip.addEventListener('click', () => {
                    const list = itemsMap[chip.dataset.voice] || [];
                    const total = list.reduce((s, x) => s + x.price, 0);
                    const billEl = container.querySelector('#sb-pos-bill');
                    if (billEl) {
                        billEl.innerHTML = list.map(i =>
                            `<div class="sb-row"><span>✓ ${i.name}</span><span>₹${i.price}.00</span></div>`
                        ).join('') + `<div class="sb-row sb-row-total"><strong>AI Curated Basket (${list.length} items)</strong><strong class="sb-tag-ok">₹${total}.00</strong></div>`;
                    }
                });
            });
            return;
        }

        if (project.id === 'visionai') {
            container.innerHTML = `
                <div class="sb-header">
                    <span class="sb-title"><i class="fa-solid fa-sliders"></i> VisionAI Live Shader &amp; LUT Studio</span>
                    <span class="sb-badge">REAL-TIME FILTER</span>
                </div>
                <div class="sb-shader-stage">
                    <img src="${project.image}" alt="Shader preview" id="sb-shader-img">
                </div>
                <div class="sb-sliders">
                    <label>Brightness <input type="range" min="70" max="140" value="100" id="sb-bright"></label>
                    <label>Contrast <input type="range" min="80" max="150" value="105" id="sb-contrast"></label>
                    <label>Warmth <input type="range" min="0" max="60" value="10" id="sb-sepia"></label>
                </div>
            `;
            const img = container.querySelector('#sb-shader-img');
            const updateFilter = () => {
                const b = container.querySelector('#sb-bright')?.value || 100;
                const c = container.querySelector('#sb-contrast')?.value || 105;
                const s = container.querySelector('#sb-sepia')?.value || 10;
                if (img) img.style.filter = `brightness(${b}%) contrast(${c}%) sepia(${s}%)`;
            };
            container.querySelectorAll('input[type="range"]').forEach(r => r.addEventListener('input', updateFilter));
            updateFilter();
            return;
        }

        if (project.id === 'quizwar') {
            container.innerHTML = `
                <div class="sb-header">
                    <span class="sb-title"><i class="fa-solid fa-bolt"></i> QuizWar Real-Time Duel Sync</span>
                    <span class="sb-badge">SOCKET.IO + REDIS</span>
                </div>
                <div class="sb-meter-row">
                    <div class="sb-meter-labels">
                        <span>Live WebSocket Round-Trip Latency</span>
                        <strong id="sb-rtt-val">38 ms (60 FPS Synced)</strong>
                    </div>
                    <div class="sb-progress-track">
                        <div class="sb-progress-fill" id="sb-rtt-bar" style="width: 18%; background: #10b981;"></div>
                    </div>
                </div>
                <div class="sb-rows" id="sb-quiz-rows">
                    <div class="sb-row"><span>Player A (You) — Streak ×2</span><span class="sb-tag-ok" id="sb-score-a">1,240 pts</span></div>
                    <div class="sb-row"><span>Player B (Opponent)</span><span class="sb-tag-warn" id="sb-score-b">1,100 pts</span></div>
                </div>
                <button type="button" class="btn btn-primary sb-action-btn" id="sb-duel-ping">
                    <i class="fa-solid fa-paper-plane"></i> Simulate Next Question Answer
                </button>
            `;
            let scoreA = 1240;
            let scoreB = 1100;
            container.querySelector('#sb-duel-ping')?.addEventListener('click', () => {
                const rtt = 28 + Math.floor(Math.random() * 19);
                scoreA += 220;
                scoreB += 150;
                const valEl = container.querySelector('#sb-rtt-val');
                const barEl = container.querySelector('#sb-rtt-bar');
                const aEl = container.querySelector('#sb-score-a');
                const bEl = container.querySelector('#sb-score-b');
                if (valEl) valEl.textContent = `${rtt} ms (Hash Verified)`;
                if (barEl) barEl.style.width = `${Math.min(40, rtt)}%`;
                if (aEl) aEl.textContent = `${scoreA.toLocaleString()} pts`;
                if (bEl) bEl.textContent = `${scoreB.toLocaleString()} pts`;
            });
            return;
        }

        if (project.id === 'aetheris') {
            container.innerHTML = `
                <div class="sb-header">
                    <span class="sb-title"><i class="fa-solid fa-cube"></i> Aetheris v4.2 — Spatial Intent Console</span>
                    <span class="sb-badge">60 FPS • 0.8ms RAYCAST</span>
                </div>
                <p class="sb-hint">Switch between Aetheris Nexus modules or tune the 3D shader bloom intensity:</p>
                <div class="sb-pipeline">
                    <button type="button" class="sb-pipe-step active" data-mode="studio">Studio (3)</button>
                    <button type="button" class="sb-pipe-step" data-mode="heatmap">Heatmap</button>
                    <button type="button" class="sb-pipe-step" data-mode="swarm">Swarm</button>
                    <button type="button" class="sb-pipe-step" data-mode="roi">ROI Model</button>
                </div>
                <div class="sb-sliders">
                    <label>3D Shader Glow <input type="range" min="90" max="145" value="110" id="sb-aeth-glow"></label>
                </div>
                <div class="sb-rows" id="sb-aeth-telemetry">
                    <div class="sb-row"><span>Active Viewport</span><span class="sb-tag-ok" id="sb-aeth-mode">Neural Sphere &amp; Orbit Ring</span></div>
                    <div class="sb-row"><span>Raycast Telemetry</span><span class="sb-tag-ok" id="sb-aeth-perf">0.8 ms • 60 FPS Locked</span></div>
                </div>
            `;
            const modes = {
                studio: ['Neural Sphere & Orbit Ring', '0.8 ms • 60 FPS Locked'],
                heatmap: ['Spatial Intent Hotspots (4 Clusters)', '1.1 ms • High-Conversion Zone'],
                swarm: ['Autonomous Trajectory Agents (24 Nodes)', '0.9 ms • Live Touchpoints'],
                roi: ['Attributed Conversion Lift (+34%)', '0.7 ms • Real-Time ROI Calc']
            };
            container.querySelectorAll('.sb-pipe-step').forEach(btn => {
                btn.addEventListener('click', () => {
                    container.querySelectorAll('.sb-pipe-step').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    const [viewLabel, perfLabel] = modes[btn.dataset.mode] || modes.studio;
                    const modeEl = container.querySelector('#sb-aeth-mode');
                    const perfEl = container.querySelector('#sb-aeth-perf');
                    if (modeEl) modeEl.textContent = viewLabel;
                    if (perfEl) perfEl.textContent = perfLabel;
                });
            });
            container.querySelector('#sb-aeth-glow')?.addEventListener('input', (e) => {
                const v = Number(e.target.value || 110);
                const perfEl = container.querySelector('#sb-aeth-perf');
                if (perfEl) perfEl.textContent = `Shader Gain ${v}% • 0.8 ms Raycast`;
            });
            return;
        }

        if (project.id === 'digikhata') {
            container.innerHTML = `
                <div class="sb-header">
                    <span class="sb-title"><i class="fa-solid fa-book-open"></i> DigiKhata — Multilingual WhatsApp Ledger</span>
                    <span class="sb-badge">SQLITE + GENIFFY</span>
                </div>
                <p class="sb-hint">Tap a customer message (Hinglish or Hindi) to preview deterministic extraction &amp; Geniffy memory:</p>
                <div class="sb-chip-actions">
                    <button type="button" class="sb-voice-chip" data-msg="sharma">"Sharma ji: 2kg atta, 1L tel likha lena"</button>
                    <button type="button" class="sb-voice-chip" data-msg="rekha">"रेखा दीदी: ₹200 UPI जमा किया"</button>
                </div>
                <div class="sb-rows" id="sb-khata-output">
                    <div class="sb-row"><span>Customer (Geniffy Memory)</span><span class="sb-tag-ok">R.K. Sharma (alias: Sharma ji)</span></div>
                    <div class="sb-row"><span>Extracted Items</span><span class="sb-tag-ok">2kg Atta + 1L Oil (Confirm ₹240)</span></div>
                    <div class="sb-row"><span>SQLite Ledger Action</span><span class="sb-tag-warn">Udhaar Debit • Confirm Card</span></div>
                </div>
            `;
            const samples = {
                sharma: [
                    ['R.K. Sharma (alias: Sharma ji)', 'sb-tag-ok'],
                    ['2kg Atta + 1L Oil (Confirm ₹240)', 'sb-tag-ok'],
                    ['Udhaar Debit • Confirm Card', 'sb-tag-warn']
                ],
                rekha: [
                    ['Rekha Didi (pref: UPI Payment)', 'sb-tag-ok'],
                    ['Payment Credit -₹200.00', 'sb-tag-ok'],
                    ['SQLite Balance Settled (+Reminder Ready)', 'sb-tag-ok']
                ]
            };
            container.querySelectorAll('[data-msg]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const [c, i, a] = samples[btn.dataset.msg] || samples.sharma;
                    const rows = container.querySelector('#sb-khata-output');
                    if (rows) {
                        rows.innerHTML = `
                            <div class="sb-row"><span>Customer (Geniffy Memory)</span><span class="${c[1]}">${c[0]}</span></div>
                            <div class="sb-row"><span>Extracted Entry</span><span class="${i[1]}">${i[0]}</span></div>
                            <div class="sb-row"><span>SQLite Ledger Action</span><span class="${a[1]}">${a[0]}</span></div>
                        `;
                    }
                });
            });
            return;
        }

        if (project.id === 'railpulse-ai') {
            container.innerHTML = `
                <div class="sb-header">
                    <span class="sb-title"><i class="fa-solid fa-train-subway"></i> RailPulse AI — Metro Crowd Route Guide</span>
                    <span class="sb-badge">COMFORT 79/100</span>
                </div>
                <p class="sb-hint">Compare route modes for Hauz Khas (Yellow) → Noida City Centre (Blue):</p>
                <div class="sb-pipeline">
                    <button type="button" class="sb-pipe-step" data-route="fastest">Fastest</button>
                    <button type="button" class="sb-pipe-step" data-route="least">Least-Crowded</button>
                    <button type="button" class="sb-pipe-step active" data-route="balanced">Balanced</button>
                </div>
                <div class="sb-rows" id="sb-rail-output">
                    <div class="sb-row"><span>Trip Recommendation</span><span class="sb-tag-ok" id="sb-rail-rec">Go Now • 1.05 p/m² Optimal</span></div>
                    <div class="sb-row"><span>Route Strategy</span><span class="sb-tag-ok" id="sb-rail-strat">43 min • 79/100 Comfort via Yamuna Bank</span></div>
                </div>
            `;
            const routes = {
                fastest: ['Go Now • 1.05 p/m² Density', '43 min minimum transit across 5 stations'],
                least: ['Comfort 79/100 • Bypass Congested Core', 'Avoids Rajiv Chowk peak crowd (1.05 p/m² avg)'],
                balanced: ['Go Now • 1.05 p/m² Optimal', '43 min • 79/100 Comfort via Yamuna Bank']
            };
            container.querySelectorAll('[data-route]').forEach(btn => {
                btn.addEventListener('click', () => {
                    container.querySelectorAll('[data-route]').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    const [rec, strat] = routes[btn.dataset.route] || routes.balanced;
                    const recEl = container.querySelector('#sb-rail-rec');
                    const stratEl = container.querySelector('#sb-rail-strat');
                    if (recEl) recEl.textContent = rec;
                    if (stratEl) stratEl.textContent = strat;
                });
            });
            return;
        }

        if (project.id === 'united-coffee') {
            container.innerHTML = `
                <div class="sb-header">
                    <span class="sb-title"><i class="fa-solid fa-mug-hot"></i> United Coffee — 6-Stage 3D Craft Ritual</span>
                    <span class="sb-badge">R3F • GSAP SCROLL</span>
                </div>
                <p class="sb-hint">Step through the 3D espresso pipeline from green seed to rosetta latte art:</p>
                <div class="sb-pipeline">
                    <button type="button" class="sb-pipe-step" data-craft="roast">02. Roasting</button>
                    <button type="button" class="sb-pipe-step" data-craft="grind">03. Grinding</button>
                    <button type="button" class="sb-pipe-step active" data-craft="extract">04. Extraction</button>
                    <button type="button" class="sb-pipe-step" data-craft="rosetta">05. Latte Art</button>
                </div>
                <div class="sb-rows" id="sb-coffee-out">
                    <div class="sb-row"><span>3D Scene State</span><span class="sb-tag-ok" id="sb-coffee-scene">Walnut Portafilter • Golden Crema Stream</span></div>
                    <div class="sb-row"><span>Live Telemetry</span><span class="sb-tag-ok" id="sb-coffee-metric">93°C • 28s Shot • 36g Double Espresso</span></div>
                </div>
            `;
            const craft = {
                roast: ['Drum Roaster (Green → Dark Arabica)', '208°C Drum Temp • First Crack + Smoke FX'],
                grind: ['Spinning 64mm Flat Burrs + Hopper', '18.2g Dose • Conical Fine Grind Mound'],
                extract: ['Walnut Portafilter • Golden Crema Stream', '93°C • 28s Shot • 36g Double Espresso'],
                rosetta: ['Steamed Microfoam Pitcher Tilt & Pour', '62°C Silky Milk • Procedural Rosetta Art']
            };
            container.querySelectorAll('[data-craft]').forEach(btn => {
                btn.addEventListener('click', () => {
                    container.querySelectorAll('[data-craft]').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    const [s, m] = craft[btn.dataset.craft] || craft.extract;
                    const sceneEl = container.querySelector('#sb-coffee-scene');
                    const metricEl = container.querySelector('#sb-coffee-metric');
                    if (sceneEl) sceneEl.textContent = s;
                    if (metricEl) metricEl.textContent = m;
                });
            });
            return;
        }

        if (project.id === 'celebrate-ai') {
            container.innerHTML = `
                <div class="sb-header">
                    <span class="sb-title"><i class="fa-solid fa-wand-sparkles"></i> CelebrateAI — 60s Event Orchestrator</span>
                    <span class="sb-badge">81/81 TESTS • 98 A11Y</span>
                </div>
                <p class="sb-hint">Choose an event preset to synthesize deterministic budgets, hourly runsheet &amp; RSVPs:</p>
                <div class="sb-pipeline">
                    <button type="button" class="sb-pipe-step active" data-ev="conf">Tech Conference</button>
                    <button type="button" class="sb-pipe-step" data-ev="launch">Product Launch</button>
                    <button type="button" class="sb-pipe-step" data-ev="gala">Wedding Gala</button>
                </div>
                <div class="sb-rows" id="sb-ev-out">
                    <div class="sb-row"><span>Budget Allocation</span><span class="sb-tag-ok" id="sb-ev-budget">Venue 42% · AV/Stage 28% · Catering 30%</span></div>
                    <div class="sb-row"><span>Command Center Status</span><span class="sb-tag-ok" id="sb-ev-rsvp">180 RSVPs Tracked • 14h Hourly Runsheet Ready</span></div>
                </div>
            `;
            const presets = {
                conf: ['Venue 42% · AV/Stage 28% · Catering 30%', '180 RSVPs Tracked • 14h Hourly Runsheet Ready'],
                launch: ['Production 40% · Press Kit 25% · Hospitality 35%', '95 VIP Guests • Live Demo Countdown & Seating Set'],
                gala: ['Decor 38% · Catering 37% · Entertainment 25%', '240 RSVPs Synced • Invitation Card Studio Exported']
            };
            container.querySelectorAll('[data-ev]').forEach(btn => {
                btn.addEventListener('click', () => {
                    container.querySelectorAll('[data-ev]').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    const [bgt, rsvp] = presets[btn.dataset.ev] || presets.conf;
                    const bEl = container.querySelector('#sb-ev-budget');
                    const rEl = container.querySelector('#sb-ev-rsvp');
                    if (bEl) bEl.textContent = bgt;
                    if (rEl) rEl.textContent = rsvp;
                });
            });
            return;
        }

        if (project.id === 'practo-tracker') {
            container.innerHTML = `
                <div class="sb-header">
                    <span class="sb-title"><i class="fa-solid fa-stethoscope"></i> Practo Tracker — Clinic Priority Analyzer</span>
                    <span class="sb-badge">SUPABASE • JWT</span>
                </div>
                <p class="sb-hint">Switch triage queues to inspect smart priority scoring &amp; recommended clinic actions:</p>
                <div class="sb-pipeline">
                    <button type="button" class="sb-pipe-step active" data-triage="followup">Urgent Follow-Ups</button>
                    <button type="button" class="sb-pipe-step" data-triage="missed">Missed Appts</button>
                    <button type="button" class="sb-pipe-step" data-triage="tickets">Tickets Queue</button>
                </div>
                <div class="sb-rows" id="sb-practo-out">
                    <div class="sb-row"><span>Priority Flagged</span><span class="sb-tag-warn" id="sb-practo-flag">4 Overdue Post-Op Follow-Ups (Score 94)</span></div>
                    <div class="sb-row"><span>Suggested Next Action</span><span class="sb-tag-ok" id="sb-practo-act">Send Priority Reschedule SMS • Assign Dr. Mehta</span></div>
                </div>
            `;
            const views = {
                followup: ['4 Overdue Post-Op Follow-Ups (Score 94)', 'Send Priority Reschedule SMS • Assign Dr. Mehta'],
                missed: ['7 No-Show Appointments Flagged Today', 'Auto-Reopen Slots & Trigger 1-Tap Callback'],
                tickets: ['2 Open Patient Feedback Tickets (High SLA)', 'Escalate to Front Desk Supervisor • Target <2h']
            };
            container.querySelectorAll('[data-triage]').forEach(btn => {
                btn.addEventListener('click', () => {
                    container.querySelectorAll('[data-triage]').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    const [flg, act] = views[btn.dataset.triage] || views.followup;
                    const fEl = container.querySelector('#sb-practo-flag');
                    const aEl = container.querySelector('#sb-practo-act');
                    if (fEl) fEl.textContent = flg;
                    if (aEl) aEl.textContent = act;
                });
            });
            return;
        }

        if (project.id === 'shiftguard-6g') {
            container.innerHTML = `
                <div class="sb-header">
                    <span class="sb-title"><i class="fa-solid fa-shield-halved"></i> ShiftGuard-6G — Compound Shift Benchmark</span>
                    <span class="sb-badge">CONFORMAL UQ • 6G</span>
                </div>
                <p class="sb-hint">Compare how each ML paradigm responds under compound 6G surge, handover &amp; interference shifts:</p>
                <div class="sb-pipeline">
                    <button type="button" class="sb-pipe-step" data-uq="baseline">HistGradient</button>
                    <button type="button" class="sb-pipe-step" data-uq="conformal">Conformal UQ</button>
                    <button type="button" class="sb-pipe-step active" data-uq="shiftguard">ShiftGuard Defer</button>
                </div>
                <div class="sb-rows" id="sb-uq-out">
                    <div class="sb-row"><span>Uncertainty Detection</span><span class="sb-tag-ok" id="sb-uq-det">Interval W(x) + IsolationForest U(x) Triggered</span></div>
                    <div class="sb-row"><span>Safety Decision</span><span class="sb-tag-ok" id="sb-uq-dec">Selective Deferral Engaged • Silent Fail Prevented</span></div>
                </div>
            `;
            const models = {
                baseline: ['Point Forecast Emitted (Zero Warning)', 'Overconfident Prediction Under Shift (Unsafe)', 'sb-tag-warn'],
                conformal: ['Normalized Split Conformal Dispersion σ̂(x)', '90% Calibrated Coverage Intervals Active', 'sb-tag-ok'],
                shiftguard: ['Interval W(x) + IsolationForest U(x) Triggered', 'Selective Deferral Engaged • Silent Fail Prevented', 'sb-tag-ok']
            };
            container.querySelectorAll('[data-uq]').forEach(btn => {
                btn.addEventListener('click', () => {
                    container.querySelectorAll('[data-uq]').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    const [det, dec, cls] = models[btn.dataset.uq] || models.shiftguard;
                    const detEl = container.querySelector('#sb-uq-det');
                    const decEl = container.querySelector('#sb-uq-dec');
                    if (detEl) { detEl.textContent = det; detEl.className = cls; }
                    if (decEl) { decEl.textContent = dec; decEl.className = cls; }
                });
            });
            return;
        }

        if (project.id === 'sourceflow-ai') {
            container.innerHTML = `
                <div class="sb-header">
                    <span class="sb-title"><i class="fa-solid fa-scale-balanced"></i> SourceFlow 2.4 — Pareto Order-Split Simulator</span>
                    <span class="sb-badge">FASTAPI • RISK RADAR</span>
                </div>
                <p class="sb-hint">Choose an optimization priority to compute the hedged supplier split &amp; savings delta:</p>
                <div class="sb-pipeline">
                    <button type="button" class="sb-pipe-step" data-sf="cost">Lowest Cost</button>
                    <button type="button" class="sb-pipe-step active" data-sf="balanced">Balanced Pareto</button>
                    <button type="button" class="sb-pipe-step" data-sf="sla">Zero Risk SLA</button>
                </div>
                <div class="sb-rows" id="sb-sf-out">
                    <div class="sb-row"><span>Optimal Allocation</span><span class="sb-tag-ok" id="sb-sf-split">60% Alpha Components · 40% Nimbus Logistics</span></div>
                    <div class="sb-row"><span>Explainable Rationale</span><span class="sb-tag-ok" id="sb-sf-why">23% Cost Saved • 98% On-Time SLA Hedge</span></div>
                </div>
            `;
            const modes = {
                cost: ['75% ValueFab Co. · 25% Alpha Components', '26% Unit Savings • 4.2x Faster Approval (Med Risk)'],
                balanced: ['60% Alpha Components · 40% Nimbus Logistics', '23% Cost Saved • 98% On-Time SLA Hedge'],
                sla: ['50% Apex Certified · 50% Nimbus Logistics', '99.4% On-Time Assurance • Port Delay Buffered']
            };
            container.querySelectorAll('[data-sf]').forEach(btn => {
                btn.addEventListener('click', () => {
                    container.querySelectorAll('[data-sf]').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    const [sp, why] = modes[btn.dataset.sf] || modes.balanced;
                    const spEl = container.querySelector('#sb-sf-split');
                    const wEl = container.querySelector('#sb-sf-why');
                    if (spEl) spEl.textContent = sp;
                    if (wEl) wEl.textContent = why;
                });
            });
            return;
        }

        // Default interactive architecture telemetry walkthrough for any other project
        container.innerHTML = `
            <div class="sb-header">
                <span class="sb-title"><i class="fa-solid fa-diagram-next"></i> ${project.title} — System Telemetry</span>
                <span class="sb-badge">${project.status.toUpperCase()}</span>
            </div>
            <div class="sb-pipeline">
                <button type="button" class="sb-pipe-step active" data-pipe="0">01. Input &amp; Ingestion</button>
                <button type="button" class="sb-pipe-step" data-pipe="1">02. Core Engine</button>
                <button type="button" class="sb-pipe-step" data-pipe="2">03. Verified Output</button>
            </div>
            <div class="sb-rows">
                <div class="sb-row" id="sb-pipe-detail"><span>${project.problem}</span></div>
            </div>
            <div class="sb-chip-actions">
                ${(project.techStack || []).map(t => `<span class="briefing-chip">${t}</span>`).join('')}
            </div>
        `;
        const details = [project.problem, project.solution, project.impact];
        container.querySelectorAll('.sb-pipe-step').forEach(btn => {
            btn.addEventListener('click', () => {
                container.querySelectorAll('.sb-pipe-step').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const detailEl = container.querySelector('#sb-pipe-detail');
                if (detailEl) detailEl.innerHTML = `<span>${details[Number(btn.dataset.pipe) || 0]}</span>`;
            });
        });
    }

    navigateAdjacent(direction) {
        if (!this.currentProject) return;
        const { prev, next } = getAdjacentProjects(this.currentProject.id);
        const target = direction === 'prev' ? prev : next;

        const sidebarContent = this.panel.querySelector('#pm-sidebar-content');
        if (sidebarContent) {
            sidebarContent.classList.add('is-fading');
            setTimeout(() => {
                this.currentProject = target;
                this.renderProject(target);
                sidebarContent.classList.remove('is-fading');
                this.onNavigate(target);
            }, 160);
        } else {
            this.currentProject = target;
            this.renderProject(target);
            this.onNavigate(target);
        }
    }

    close() {
        if (!this.isOpen) return;
        this.isOpen = false;
        this.stopPreviewSweep();

        this.overlay.classList.remove('open');
        this.panel.classList.remove('open');
        this.overlay.setAttribute('aria-hidden', 'true');
        this.panel.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';

        if (this.lastFocusedElement && typeof this.lastFocusedElement.focus === 'function') {
            this.lastFocusedElement.focus();
        }
        this.onClose();
    }

    destroy() {
        this.stopPreviewSweep();
        window.removeEventListener('keydown', this.handleKeyDown);
        if (this.overlay?.parentNode) this.overlay.parentNode.removeChild(this.overlay);
        if (this.panel?.parentNode) this.panel.parentNode.removeChild(this.panel);
    }
}
