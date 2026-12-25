/**
 * HeroVideoPlayer.js
 * Renders a stacked-alpha transparent video (top RGB, bottom alpha matte)
 * onto the hero canvas using WebGL with a 2D-canvas software fallback.
 * Preserves instant poster first-paint, mouse parallax depth, viewport
 * pause/resume, and prefers-reduced-motion accessibility.
 */

const VERTEX_SHADER = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
        gl_Position = vec4(a_pos, 0.0, 1.0);
        v_uv = vec2((a_pos.x + 1.0) * 0.5, 1.0 - (a_pos.y + 1.0) * 0.5);
    }
`;

const FRAGMENT_SHADER = `
    precision mediump float;
    uniform sampler2D u_tex;
    varying vec2 v_uv;
    void main() {
        vec3 rgb = texture2D(u_tex, vec2(v_uv.x, v_uv.y * 0.5)).rgb;
        float rawA = texture2D(u_tex, vec2(v_uv.x, 0.5 + v_uv.y * 0.5)).r;
        float a = smoothstep(0.14, 0.94, rawA);
        gl_FragColor = vec4(rgb * a, a);
    }
`;

export class HeroVideoPlayer {
    constructor(canvasEl, videoEl, stageEl, portraitWrapEl, wordmarkEl, config = {}) {
        this.canvas = canvasEl;
        this.video = videoEl;
        this.stage = stageEl;
        this.portraitWrap = portraitWrapEl;
        this.wordmark = wordmarkEl;
        this.config = config;

        this.rafId = null;
        this.destroyed = false;
        this.isInView = true;
        this.hasDrawnFirstFrame = false;

        this.gl = null;
        this.tex = null;
        this.ctx2d = null;
        this.offscreen = null;
        this.offCtx = null;

        this.mouseNormX = 0;
        this.mouseNormY = 0;
        this.tiltX = 0;
        this.tiltY = 0;
        this.gazeOverride = null;

        this.motionQuery = typeof window !== 'undefined'
            ? window.matchMedia('(prefers-reduced-motion: reduce)')
            : null;

        this.boundMouseMove = this.onMouseMove.bind(this);
        this.boundMouseLeave = this.onMouseLeave.bind(this);
        this.boundMotionChange = this.onMotionChange.bind(this);

        this.init();
    }

    init() {
        if (!this.canvas || !this.video) return;

        this.bindParallax();

        if (this.motionQuery?.matches) {
            this.showPosterOnly();
            return;
        }

        if (typeof this.motionQuery?.addEventListener === 'function') {
            this.motionQuery.addEventListener('change', this.boundMotionChange);
        }

        const rendererReady = this.initWebGL() || this.init2DFallback();
        if (!rendererReady) {
            this.showPosterOnly();
            return;
        }

        this.observeVisibility();

        this.video.muted = true;
        this.video.loop = true;
        this.video.playsInline = true;

        this.video.addEventListener('error', () => this.showPosterOnly(), { once: true });

        const tryPlay = () => {
            if (this.destroyed || this.motionQuery?.matches || !this.isInView) return;
            const p = this.video.play?.();
            if (p && typeof p.catch === 'function') {
                p.catch(() => {
                    // Keep poster visible cleanly if autoplay is blocked by browser policy
                    if (!this.hasDrawnFirstFrame) this.showPosterOnly();
                });
            }
        };

        if (this.video.readyState >= 2) {
            tryPlay();
        } else {
            this.video.addEventListener('loadeddata', tryPlay, { once: true });
            this.video.addEventListener('canplay', tryPlay, { once: true });
        }

        this.rafId = requestAnimationFrame(() => this.loop());
    }

    initWebGL() {
        const opts = { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance' };
        const gl = this.canvas.getContext('webgl', opts) || this.canvas.getContext('experimental-webgl', opts);
        if (!gl) return false;

        const compile = (type, src) => {
            const sh = gl.createShader(type);
            gl.shaderSource(sh, src);
            gl.compileShader(sh);
            if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
                gl.deleteShader(sh);
                return null;
            }
            return sh;
        };

        const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
        const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
        if (!vs || !fs) return false;

        const prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

        gl.useProgram(prog);

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
            -1, -1,  1, -1, -1,  1,
            -1,  1,  1, -1,  1,  1
        ]), gl.STATIC_DRAW);

        const posLoc = gl.getAttribLocation(prog, 'a_pos');
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.viewport(0, 0, this.canvas.width, this.canvas.height);

        this.gl = gl;
        this.tex = tex;
        return true;
    }

    init2DFallback() {
        const ctx = this.canvas.getContext('2d');
        if (!ctx) return false;
        this.ctx2d = ctx;
        this.offscreen = document.createElement('canvas');
        this.offscreen.width = this.canvas.width;
        this.offscreen.height = this.canvas.height * 2;
        this.offCtx = this.offscreen.getContext('2d', { willReadFrequently: true });
        return Boolean(this.offCtx);
    }

    drawFrame() {
        if (!this.video || this.video.readyState < 2 || this.video.videoWidth === 0) {
            return false;
        }

        if (this.gl) {
            const gl = this.gl;
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.bindTexture(gl.TEXTURE_2D, this.tex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.video);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            return true;
        }

        if (this.ctx2d && this.offCtx) {
            const w = this.canvas.width;
            const h = this.canvas.height;
            this.offCtx.drawImage(this.video, 0, 0, w, h * 2);
            const full = this.offCtx.getImageData(0, 0, w, h * 2);
            const out = this.ctx2d.createImageData(w, h);
            const src = full.data;
            const dst = out.data;
            const halfOffset = w * h * 4;
            for (let i = 0; i < halfOffset; i += 4) {
                let a = src[halfOffset + i] / 255;
                a = Math.max(0, Math.min(1, (a - 0.14) / 0.80));
                a = a * a * (3 - 2 * a);
                dst[i] = src[i];
                dst[i + 1] = src[i + 1];
                dst[i + 2] = src[i + 2];
                dst[i + 3] = Math.round(a * 255);
            }
            this.ctx2d.putImageData(out, 0, 0);
            return true;
        }

        return false;
    }

    showPosterOnly() {
        if (this.video) {
            try { this.video.pause(); } catch {}
        }
        this.stage?.classList.remove('video-ready');
    }

    observeVisibility() {
        if (typeof IntersectionObserver === 'undefined' || !this.stage) return;
        this.observer = new IntersectionObserver((entries) => {
            const entry = entries[0];
            if (!entry) return;
            this.isInView = entry.isIntersecting;
            if (this.motionQuery?.matches) return;
            if (this.isInView) {
                this.video?.play?.().catch(() => {});
            } else {
                this.video?.pause?.();
            }
        }, { threshold: 0.05 });
        this.observer.observe(this.stage);
    }

    bindParallax() {
        if (typeof window === 'undefined') return;
        window.addEventListener('mousemove', this.boundMouseMove, { passive: true });
        document.addEventListener('mouseleave', this.boundMouseLeave, { passive: true });
    }

    onMouseMove(e) {
        this.mouseNormX = ((e.clientX / Math.max(window.innerWidth, 1)) - 0.5) * 2;
        this.mouseNormY = ((e.clientY / Math.max(window.innerHeight, 1)) - 0.5) * 2;
    }

    onMouseLeave() {
        this.mouseNormX = 0;
        this.mouseNormY = 0;
    }

    onMotionChange(e) {
        if (e.matches) {
            this.showPosterOnly();
        } else if (this.isInView) {
            this.video?.play?.().catch(() => {});
        }
    }

    lookAt(el) {
        if (!el || !this.stage) return;
        const sr = this.stage.getBoundingClientRect();
        const er = el.getBoundingClientRect();
        const sx = sr.left + sr.width / 2;
        const sy = sr.top + sr.height * 0.4;
        const tx = er.left + er.width / 2;
        const ty = er.top + er.height / 2;
        this.gazeOverride = {
            x: Math.max(-1, Math.min(1, (tx - sx) / (window.innerWidth * 0.35))),
            y: Math.max(-1, Math.min(1, (ty - sy) / (window.innerHeight * 0.35)))
        };
    }

    releaseLookAt() {
        this.gazeOverride = null;
    }

    updateParallax() {
        if (this.motionQuery?.matches) return;
        const targetX = this.gazeOverride ? this.gazeOverride.x : this.mouseNormX;
        const targetY = this.gazeOverride ? this.gazeOverride.y : this.mouseNormY;
        const damp = this.config.headDamping ?? 0.05;
        this.tiltX += (targetX - this.tiltX) * damp;
        this.tiltY += (targetY - this.tiltY) * damp;

        const maxPx = this.config.headTiltMaxPx ?? 6;
        const maxDeg = this.config.headTiltMaxDeg ?? 2.2;
        if (this.portraitWrap) {
            const tx = (this.tiltX * maxPx).toFixed(2);
            const ty = (this.tiltY * (maxPx * 0.5)).toFixed(2);
            const rotY = (this.tiltX * maxDeg).toFixed(2);
            this.portraitWrap.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotateY(${rotY}deg)`;
        }
        if (this.wordmark) {
            const wx = (-this.tiltX * (maxPx * 1.4)).toFixed(2);
            const wy = (-this.tiltY * (maxPx * 0.7)).toFixed(2);
            this.wordmark.style.transform = `translate3d(${wx}px, ${wy}px, 0)`;
        }
    }

    loop() {
        if (this.destroyed) return;
        if (this.isInView && !this.motionQuery?.matches) {
            const drawn = this.drawFrame();
            if (drawn && !this.hasDrawnFirstFrame) {
                this.hasDrawnFirstFrame = true;
                this.stage?.classList.add('video-ready');
            }
        }
        this.updateParallax();
        this.rafId = requestAnimationFrame(() => this.loop());
    }

    stop() {
        this.destroyed = true;
        if (this.rafId) cancelAnimationFrame(this.rafId);
        if (this.observer) this.observer.disconnect();
        if (typeof window !== 'undefined') {
            window.removeEventListener('mousemove', this.boundMouseMove);
            document.removeEventListener('mouseleave', this.boundMouseLeave);
        }
        if (typeof this.motionQuery?.removeEventListener === 'function') {
            this.motionQuery.removeEventListener('change', this.boundMotionChange);
        }
        if (this.video) {
            try { this.video.pause(); } catch {}
        }
    }
}
