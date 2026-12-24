/**
 * HeroHeadingTriangles.js
 * Responsive 60fps Triangle Typography Engine layered over the semantic <h1>
 * - Keeps real DOM <h1> for SEO, screen readers, no-JS fallback, and reduced motion
 * - Samples actual rendered typography lines via Range.getClientRects() + offscreen canvas
 * - Fills glyphs with dense, slightly rotated small royal/electric blue triangles
 * - Default/Idle/Leave: triangles smoothly drift & scatter outward with gentle rotation
 * - Hover/Active: triangles spring briskly back into home coordinates to form the heading
 */

const SQRT3_HALF = 0.86602540378;

const DEFAULT_CONFIG = {
    particleGap: 1.85,
    mobileParticleGap: 1.55,
    maxParticles: 4200,
    triangleRadiusMin: 0.88,
    triangleRadiusMax: 1.26,
    palette: ['#2b44b8', '#3b5bdb', '#4c6ef5', '#5c7cfa', '#748ffc'],
    springStiffness: 0.24,
    springDamping: 0.68,
    scatterStiffness: 0.024,
    scatterDamping: 0.87,
    scatterDistanceMin: 68,
    scatterDistanceMax: 195,
    padX: 52,
    padY: 56
};

export class HeroHeadingTriangles {
    /**
     * @param {HTMLElement|null} headingEl
     * @param {Object} [options]
     */
    constructor(headingEl, options = {}) {
        this.headingEl = headingEl;
        this.config = { ...DEFAULT_CONFIG, ...options };
        this.palette = Array.isArray(this.config.palette) && this.config.palette.length
            ? this.config.palette
            : DEFAULT_CONFIG.palette;

        this.canvas = null;
        this.ctx = null;
        this.buckets = this.palette.map(() => []);
        this.particles = [];
        this.stageW = 0;
        this.stageH = 0;
        this.dpr = 1;

        this.isHovered = false;
        this.isInView = true;
        this.isDestroyed = false;
        this.rafId = null;
        this.resizeTimer = null;
        this.touchTimer = null;
        this.startTime = performance.now();
        this.lastTickTime = this.startTime;

        this.motionQuery = typeof window !== 'undefined' && window.matchMedia
            ? window.matchMedia('(prefers-reduced-motion: reduce)')
            : null;

        this.onPointerEnter = () => this.setHovered(true);
        this.onPointerLeave = () => this.setHovered(false);
        this.onPointerMove = () => {
            if (!this.isHovered) this.setHovered(true);
        };
        this.onTouchStart = () => {
            // Allow mobile touch users to tap-toggle assembled state cleanly
            this.setHovered(!this.isHovered);
            clearTimeout(this.touchTimer);
            if (this.isHovered) {
                this.touchTimer = setTimeout(() => {
                    this.setHovered(false);
                }, 4800);
            }
        };
        this.onVisibilityChange = () => {
            if (document.hidden) this.stopLoop();
            else if (this.isInView && !this.shouldDisable()) this.startLoop();
        };
        this.onMotionChange = () => {
            if (this.shouldDisable()) {
                this.disableVisuals();
            } else {
                this.setupAndSample();
            }
        };
        this.onResize = () => this.scheduleRebuild();

        this.init();
    }

    shouldDisable() {
        return Boolean(this.motionQuery && this.motionQuery.matches);
    }

    init() {
        if (!this.headingEl || typeof window === 'undefined') return;

        if (this.shouldDisable()) {
            this.disableVisuals();
            this.bindMotionListener();
            return;
        }

        this.ensureCanvas();
        this.bindEvents();
        this.bindMotionListener();

        // Wait for custom display font (Anton) before sampling exact glyph metrics
        const boot = () => {
            if (this.isDestroyed || this.shouldDisable()) return;
            requestAnimationFrame(() => {
                if (!this.isDestroyed) {
                    this.setupAndSample();
                }
            });
        };

        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(boot);
        } else {
            boot();
        }
    }

    ensureCanvas() {
        if (this.canvas) return;
        const canvas = document.createElement('canvas');
        canvas.className = 'hero-heading-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        this.headingEl.appendChild(canvas);
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d', { alpha: true });
    }

    bindMotionListener() {
        if (this.motionQuery && typeof this.motionQuery.addEventListener === 'function') {
            this.motionQuery.addEventListener('change', this.onMotionChange);
        }
    }

    bindEvents() {
        const el = this.headingEl;
        el.addEventListener('mouseenter', this.onPointerEnter);
        el.addEventListener('mouseleave', this.onPointerLeave);
        el.addEventListener('mousemove', this.onPointerMove, { passive: true });
        el.addEventListener('touchstart', this.onTouchStart, { passive: true });

        document.addEventListener('visibilitychange', this.onVisibilityChange);
        window.addEventListener('resize', this.onResize, { passive: true });

        if (typeof ResizeObserver !== 'undefined') {
            this.resizeObserver = new ResizeObserver(() => this.scheduleRebuild());
            this.resizeObserver.observe(el);
        }

        if (typeof IntersectionObserver !== 'undefined') {
            const target = el.closest('#hero') || el;
            this.viewObserver = new IntersectionObserver((entries) => {
                const entry = entries[0];
                if (!entry) return;
                this.isInView = entry.isIntersecting;
                if (this.isInView && !document.hidden && !this.shouldDisable()) {
                    this.startLoop();
                } else {
                    this.stopLoop();
                }
            }, { threshold: 0.02 });
            this.viewObserver.observe(target);
        }
    }

    setHovered(hovered) {
        if (this.isHovered === hovered) return;
        this.isHovered = hovered;
        if (this.headingEl) {
            this.headingEl.classList.toggle('is-triangle-hovered', hovered);
        }
    }

    /**
     * Public setter to update sampling density dynamically and rebuild.
     * @param {number} gap
     */
    setParticleGap(gap) {
        const parsed = Number(gap);
        if (!Number.isFinite(parsed) || parsed < 1.5) return;
        this.config.particleGap = parsed;
        this.setupAndSample();
    }

    scheduleRebuild() {
        clearTimeout(this.resizeTimer);
        this.resizeTimer = setTimeout(() => {
            if (!this.isDestroyed && !this.shouldDisable()) {
                this.setupAndSample();
            }
        }, 120);
    }

    disableVisuals() {
        this.stopLoop();
        if (this.headingEl) {
            this.headingEl.classList.remove('is-triangle-ready', 'is-triangle-hovered');
        }
        if (this.ctx && this.stageW && this.stageH) {
            this.ctx.clearRect(0, 0, this.stageW, this.stageH);
        }
    }

    /**
     * Measure each word of the real <h1> typography using Range rects
     * so canvas glyphs match exact DOM word placement across any breakpoint.
     */
    collectVisualWords(headRect) {
        const spans = Array.from(this.headingEl.querySelectorAll('.role-line'));
        const targets = spans.length ? spans : [this.headingEl];
        const wordBoxes = [];

        targets.forEach((span) => {
            const cs = getComputedStyle(span);
            let offsetX = 0;
            let offsetY = 0;
            if (cs.transform && cs.transform !== 'none' && typeof DOMMatrixReadOnly !== 'undefined') {
                try {
                    const mat = new DOMMatrixReadOnly(cs.transform);
                    offsetX = mat.m41 || 0;
                    offsetY = mat.m42 || 0;
                } catch (_) {}
            }

            const walker = document.createTreeWalker(span, NodeFilter.SHOW_TEXT);
            const textNode = walker.nextNode();
            if (!textNode || !textNode.nodeValue) return;

            const raw = textNode.nodeValue;
            const range = document.createRange();
            const wordRegex = /\S+/g;
            let match;

            while ((match = wordRegex.exec(raw)) !== null) {
                range.setStart(textNode, match.index);
                range.setEnd(textNode, match.index + match[0].length);
                const r = range.getBoundingClientRect();
                if (!r || r.width === 0 || r.height === 0) continue;

                wordBoxes.push({
                    word: match[0],
                    left: r.left - offsetX - headRect.left,
                    top: r.top - offsetY - headRect.top,
                    bottom: r.bottom - offsetY - headRect.top,
                    cs
                });
            }
        });

        return wordBoxes;
    }

    setupAndSample() {
        if (!this.headingEl || !this.canvas || !this.ctx || this.shouldDisable()) return;

        const headRect = this.headingEl.getBoundingClientRect();
        const boxW = Math.ceil(headRect.width);
        const boxH = Math.ceil(headRect.height);
        if (boxW < 16 || boxH < 16) return;

        const isNarrow = window.innerWidth <= 768;
        const padX = isNarrow ? Math.min(24, this.config.padX) : this.config.padX;
        const padY = isNarrow ? Math.min(34, this.config.padY) : this.config.padY;

        this.padX = padX;
        this.padY = padY;
        this.stageW = boxW + padX * 2;
        this.stageH = boxH + padY * 2;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);

        this.canvas.style.left = `${-padX}px`;
        this.canvas.style.top = `${-padY}px`;
        this.canvas.style.width = `${this.stageW}px`;
        this.canvas.style.height = `${this.stageH}px`;
        this.canvas.width = Math.round(this.stageW * this.dpr);
        this.canvas.height = Math.round(this.stageH * this.dpr);
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

        const offCanvas = document.createElement('canvas');
        offCanvas.width = boxW;
        offCanvas.height = boxH;
        const offCtx = offCanvas.getContext('2d');
        if (!offCtx) return;

        const words = this.collectVisualWords(headRect);
        if (!words.length) return;

        offCtx.clearRect(0, 0, boxW, boxH);
        offCtx.fillStyle = '#ffffff';
        offCtx.textBaseline = 'alphabetic';

        words.forEach((item) => {
            const { cs } = item;
            const fontSize = parseFloat(cs.fontSize) || 32;
            const isUpper = cs.textTransform === 'uppercase';
            const text = isUpper ? item.word.toUpperCase() : item.word;

            offCtx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
            if ('letterSpacing' in offCtx && cs.letterSpacing && cs.letterSpacing !== 'normal') {
                offCtx.letterSpacing = cs.letterSpacing;
            }

            const refMetrics = offCtx.measureText('HIJKLMNOPQRSUVWX');
            const ascent = refMetrics.actualBoundingBoxAscent || fontSize * 0.74;
            const descent = refMetrics.actualBoundingBoxDescent || 0;
            const glyphH = ascent + descent;
            const lineH = Math.max(1, item.bottom - item.top);
            const baselineY = item.top + (lineH - glyphH) * 0.5 + ascent;

            offCtx.fillText(text, item.left, baselineY);
        });

        const imgData = offCtx.getImageData(0, 0, boxW, boxH).data;
        const configuredGap = isNarrow
            ? (this.config.mobileParticleGap || this.config.particleGap)
            : this.config.particleGap;

        let gap = Math.max(1.4, Number(configuredGap) || 1.85);
        const sampleAtGap = (step) => {
            const pts = [];
            for (let py = step * 0.5; py < boxH; py += step) {
                const iy = Math.min(boxH - 1, Math.round(py));
                const rowOffset = iy * boxW;
                for (let px = step * 0.5; px < boxW; px += step) {
                    const ix = Math.min(boxW - 1, Math.round(px));
                    const alpha = imgData[(rowOffset + ix) * 4 + 3];
                    if (alpha >= 165) {
                        const jx = (Math.random() - 0.5) * step * 0.16;
                        const jy = (Math.random() - 0.5) * step * 0.16;
                        pts.push({ x: px + jx, y: py + jy });
                    }
                }
            }
            return pts;
        };

        let sampled = sampleAtGap(gap);
        if (sampled.length > this.config.maxParticles) {
            gap = gap * Math.sqrt(sampled.length / this.config.maxParticles);
            sampled = sampleAtGap(gap);
        }

        const rMin = this.config.triangleRadiusMin;
        const rMax = this.config.triangleRadiusMax;
        const primaryFontPx = parseFloat(words[0]?.cs?.fontSize) || 38;
        const scaleR = Math.max(0.62, Math.min(1.04, primaryFontPx / 38));
        const cx = boxW * 0.5 + padX;
        const cy = boxH * 0.5 + padY;
        const minSafeX = Math.max(8, padX - headRect.left + 8);
        const maxSafeX = this.stageW - 8;
        const distMin = isNarrow ? Math.min(38, this.config.scatterDistanceMin) : this.config.scatterDistanceMin;
        const distMax = isNarrow ? Math.min(110, this.config.scatterDistanceMax) : this.config.scatterDistanceMax;

        this.buckets = this.palette.map(() => []);
        this.particles = sampled.map((pt, idx) => {
            const homeX = pt.x + padX;
            const homeY = pt.y + padY;

            const dx = homeX - cx;
            const dy = homeY - cy;
            const baseAngle = (dx === 0 && dy === 0)
                ? Math.random() * Math.PI * 2
                : Math.atan2(dy, dx);
            const angle = baseAngle + (Math.random() - 0.5) * 1.65;
            const dist = distMin + Math.random() * (distMax - distMin);

            let sx = homeX + Math.cos(angle) * dist * 1.25;
            let sy = homeY + Math.sin(angle) * dist * 0.95;
            if (sx < minSafeX || sx > maxSafeX) {
                sx = minSafeX + Math.random() * Math.max(16, maxSafeX - minSafeX);
            }
            if (sy < 10 || sy > this.stageH - 10) {
                sy = 10 + Math.random() * Math.max(16, this.stageH - 20);
            }

            const homeRot = ((idx % 2 === 0 ? 1 : -1) * (0.12 + Math.random() * 0.28)) - Math.PI * 0.5;
            const scatterRot = homeRot + (Math.random() - 0.5) * Math.PI * 2.4;
            const colorIdx = Math.floor(Math.random() * this.palette.length);
            const radius = (rMin + Math.random() * (rMax - rMin)) * scaleR;

            const startX = this.isHovered ? homeX : sx;
            const startY = this.isHovered ? homeY : sy;
            const startRot = this.isHovered ? homeRot : scatterRot;

            const particle = {
                x: startX,
                y: startY,
                vx: 0,
                vy: 0,
                homeX,
                homeY,
                scatterX: sx,
                scatterY: sy,
                rot: startRot,
                homeRot,
                scatterRot,
                radius,
                colorIdx,
                phase: Math.random() * Math.PI * 2,
                phaseY: Math.random() * Math.PI * 2,
                driftSpeed: 0.45 + Math.random() * 0.65,
                driftAmpX: 8 + Math.random() * 14,
                driftAmpY: 6 + Math.random() * 12,
                spinSpeed: (Math.random() - 0.5) * 0.55
            };
            this.buckets[colorIdx].push(particle);
            return particle;
        });

        if (this.particles.length > 0) {
            this.headingEl.classList.add('is-triangle-ready');
            this.startLoop();
        }
    }

    startLoop() {
        if (this.rafId !== null || this.isDestroyed || this.shouldDisable()) return;
        this.lastTickTime = performance.now();
        const tick = (now) => {
            if (this.isDestroyed || !this.isInView || document.hidden || this.shouldDisable()) {
                this.rafId = null;
                return;
            }
            const dtFrames = Math.min(2.6, Math.max(0.5, (now - this.lastTickTime) / 16.667));
            this.lastTickTime = now;
            this.updateAndDraw((now - this.startTime) * 0.001, dtFrames);
            this.rafId = requestAnimationFrame(tick);
        };
        this.rafId = requestAnimationFrame(tick);
    }

    stopLoop() {
        if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    updateAndDraw(elapsedSec, dtFrames = 1) {
        const ctx = this.ctx;
        if (!ctx || !this.particles.length) return;

        ctx.clearRect(0, 0, this.stageW, this.stageH);

        const hovered = this.isHovered;
        const kSpring = (hovered ? this.config.springStiffness : this.config.scatterStiffness) * dtFrames;
        const damping = Math.pow(hovered ? this.config.springDamping : this.config.scatterDamping, dtFrames);
        const rotRate = Math.min(0.45, (hovered ? 0.24 : 0.05) * dtFrames);

        // Batch rendering into 5 fill calls total (1 per blue shade) for crisp 60fps
        for (let b = 0; b < this.buckets.length; b++) {
            const list = this.buckets[b];
            if (!list.length) continue;

            ctx.beginPath();
            for (let i = 0; i < list.length; i++) {
                const p = list[i];

                let tx;
                let ty;
                let tRot;
                if (hovered) {
                    tx = p.homeX;
                    ty = p.homeY;
                    tRot = p.homeRot;
                } else {
                    const driftT = elapsedSec * p.driftSpeed;
                    tx = p.scatterX + Math.sin(driftT + p.phase) * p.driftAmpX;
                    ty = p.scatterY + Math.cos(driftT * 0.88 + p.phaseY) * p.driftAmpY;
                    tRot = p.scatterRot + Math.sin(driftT * 0.6 + p.phase) * 0.45 + elapsedSec * p.spinSpeed * 0.35;
                }

                p.vx = (p.vx + (tx - p.x) * kSpring) * damping;
                p.vy = (p.vy + (ty - p.y) * kSpring) * damping;
                p.x += p.vx;
                p.y += p.vy;
                p.rot += (tRot - p.rot) * rotRate;

                const r = p.radius;
                const ca = Math.cos(p.rot) * r;
                const sa = Math.sin(p.rot) * r;
                const halfCa = 0.5 * ca;
                const halfSa = 0.5 * sa;
                const isoCa = SQRT3_HALF * ca;
                const isoSa = SQRT3_HALF * sa;

                const x0 = p.x + ca;
                const y0 = p.y + sa;
                const x1 = p.x - halfCa - isoSa;
                const y1 = p.y - halfSa + isoCa;
                const x2 = p.x - halfCa + isoSa;
                const y2 = p.y - halfSa - isoCa;

                ctx.moveTo(x0, y0);
                ctx.lineTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.closePath();
            }

            ctx.fillStyle = this.palette[b];
            ctx.fill();
        }
    }

    destroy() {
        this.isDestroyed = true;
        this.stopLoop();
        clearTimeout(this.resizeTimer);
        clearTimeout(this.touchTimer);

        if (this.headingEl) {
            this.headingEl.removeEventListener('mouseenter', this.onPointerEnter);
            this.headingEl.removeEventListener('mouseleave', this.onPointerLeave);
            this.headingEl.removeEventListener('mousemove', this.onPointerMove);
            this.headingEl.removeEventListener('touchstart', this.onTouchStart);
            this.headingEl.classList.remove('is-triangle-ready', 'is-triangle-hovered');
        }

        document.removeEventListener('visibilitychange', this.onVisibilityChange);
        window.removeEventListener('resize', this.onResize);

        if (this.motionQuery && typeof this.motionQuery.removeEventListener === 'function') {
            this.motionQuery.removeEventListener('change', this.onMotionChange);
        }
        if (this.resizeObserver) this.resizeObserver.disconnect();
        if (this.viewObserver) this.viewObserver.disconnect();
        if (this.canvas && this.canvas.parentNode) {
            this.canvas.parentNode.removeChild(this.canvas);
        }
        this.canvas = null;
        this.ctx = null;
        this.particles = [];
    }
}
