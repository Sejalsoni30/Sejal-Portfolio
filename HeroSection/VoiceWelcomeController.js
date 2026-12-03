/**
 * VoiceWelcomeController.js
 * Synchronized Hero Portrait Voice Welcome & Lip-Sync Engine
 *
 * Features:
 * - Plays spoken greeting: "Welcome to Sejal Soni website" on load or user trigger
 * - Supports optional talking-portrait <video> overlay/swap that plays while speaking and resets on finish
 * - Photorealistic Web Speech API (window.speechSynthesis) lip-sync fallback via EyeTracker canvas
 * - Viseme-aware phoneme + syllable cadence envelope driven by SpeechSynthesisUtterance.onboundary
 * - Graceful autoplay handling: auto-arms first user interaction (click, pointerdown, keydown, touchstart, scroll)
 * - Glassmorphic Mute / Unmute & Replay / Trigger toggle controls
 * - Full resource & listener cleanup via destroy()
 */

const VISEME_MAP = {
    // Bilabial closures (M, B, P)
    m: { open: 0.08, width: 0.99 },
    b: { open: 0.12, width: 0.99 },
    p: { open: 0.10, width: 0.98 },
    // Rounded labials & back vowels (W, O, U)
    w: { open: 0.42, width: 0.89 },
    o: { open: 0.72, width: 0.91 },
    u: { open: 0.56, width: 0.90 },
    q: { open: 0.48, width: 0.91 },
    // Open jaw vowels (A)
    a: { open: 0.90, width: 0.99 },
    // Spread / front vowels (E, I, Y)
    e: { open: 0.58, width: 1.04 },
    i: { open: 0.48, width: 1.05 },
    y: { open: 0.46, width: 1.04 },
    // Dental / labiodental / sibilant consonants
    f: { open: 0.24, width: 1.01 },
    v: { open: 0.28, width: 1.01 },
    s: { open: 0.34, width: 1.03 },
    z: { open: 0.34, width: 1.02 },
    t: { open: 0.38, width: 1.01 },
    d: { open: 0.40, width: 1.00 },
    n: { open: 0.34, width: 1.00 },
    l: { open: 0.48, width: 1.00 },
    r: { open: 0.44, width: 0.96 },
    c: { open: 0.42, width: 1.02 },
    k: { open: 0.46, width: 0.98 },
    g: { open: 0.44, width: 0.98 },
    h: { open: 0.50, width: 0.99 },
    j: { open: 0.44, width: 1.00 }
};

export class VoiceWelcomeController {
    constructor({
        eyeTracker = null,
        portraitStageEl = null,
        videoEl = null,
        controlsEl = null,
        replayBtnEl = null,
        muteBtnEl = null,
        statusLabelEl = null,
        config = {}
    } = {}) {
        this.eyeTracker = eyeTracker;
        this.portraitStageEl = portraitStageEl;
        this.videoEl = videoEl;
        this.controlsEl = controlsEl;
        this.replayBtnEl = replayBtnEl;
        this.muteBtnEl = muteBtnEl;
        this.statusLabelEl = statusLabelEl;

        this.config = Object.assign({
            enabled: true,
            greetingText: 'Welcome to Sejal Soni website',
            talkingVideoSrc: null,
            talkingAudioSrc: null,
            autoPlayOnLoad: true,
            speechRate: 0.95,
            speechPitch: 1.05,
            speechVolume: 0.95,
            preferredLang: 'en'
        }, config);

        // Allow HTML data-talking-video attribute override on #hero-portrait-stage
        const domVideoSrc = this.portraitStageEl?.dataset?.talkingVideo?.trim();
        if (domVideoSrc) {
            this.config.talkingVideoSrc = domVideoSrc;
        }
        const domAudioSrc = this.portraitStageEl?.dataset?.talkingAudio?.trim();
        if (domAudioSrc) {
            this.config.talkingAudioSrc = domAudioSrc;
        }

        this.isDestroyed = false;
        this.isMuted = false;
        this.isSpeaking = false;
        this.awaitingInteraction = false;
        this.hasPlayedOnce = false;

        this.videoAvailable = false;
        this.audioEl = null;
        this.currentUtterance = null;
        this.preferredVoice = null;

        // Lip-sync animation timing state
        this.speechStartTime = 0;
        this.lastBoundaryTime = 0;
        this.boundaryOpenTarget = 0.45;
        this.boundaryWidthTarget = 1.0;
        this.currentWordCharOffset = 0;

        // Timers & Observers
        this.lipRafId = null;
        this.startTimeoutId = null;
        this.watchdogTimerId = null;
        this.safetyEndTimerId = null;
        this.loaderObserver = null;

        // Bound handlers for guaranteed cleanup
        this.boundOnReplayClick = (e) => {
            e.stopPropagation();
            this.replay();
        };
        this.boundOnMuteClick = (e) => {
            e.stopPropagation();
            this.toggleMute();
        };
        this.boundOnFirstInteraction = (e) => this.handleFirstInteraction(e);
        this.boundOnVoicesChanged = () => this.selectPreferredVoice();
        this.boundOnVideoEnded = () => this.handleMediaFinish();
        this.boundOnVideoError = () => {
            this.videoAvailable = false;
            this.hideVideoOverlay();
        };
        this.boundOnExternalTrigger = () => this.replay();

        this.init();
    }

    init() {
        if (!this.config.enabled || this.isDestroyed) return;

        // 1. Setup optional talking-portrait video overlay
        this.setupTalkingVideo();

        // 2. Setup Web Speech API voices
        if ('speechSynthesis' in window) {
            this.selectPreferredVoice();
            window.speechSynthesis.addEventListener('voiceschanged', this.boundOnVoicesChanged);
        }

        // 3. Wire UI buttons & external trigger hook
        if (this.replayBtnEl) {
            this.replayBtnEl.addEventListener('click', this.boundOnReplayClick);
        }
        if (this.muteBtnEl) {
            this.muteBtnEl.addEventListener('click', this.boundOnMuteClick);
        }
        window.addEventListener('portfolio:voice-welcome', this.boundOnExternalTrigger);

        this.updateControlsUI('idle');

        // 4. Trigger greeting after preloader exits (or immediately if bypassed)
        if (this.config.autoPlayOnLoad) {
            this.waitForPreloaderThenStart();
        }
    }

    setupTalkingVideo() {
        if (!this.videoEl || !this.config.talkingVideoSrc) {
            this.videoAvailable = false;
            return;
        }

        this.videoEl.src = this.config.talkingVideoSrc;
        this.videoEl.playsInline = true;
        this.videoEl.preload = 'auto';
        this.videoEl.addEventListener('ended', this.boundOnVideoEnded);
        this.videoEl.addEventListener('error', this.boundOnVideoError);
        this.videoAvailable = true;

        if (this.config.talkingAudioSrc) {
            this.audioEl = new Audio(this.config.talkingAudioSrc);
            this.audioEl.preload = 'auto';
        }
    }

    selectPreferredVoice() {
        if (!('speechSynthesis' in window)) return;
        const voices = window.speechSynthesis.getVoices() || [];
        if (voices.length === 0) return;

        const langPrefix = (this.config.preferredLang || 'en').toLowerCase();
        const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
        const pool = englishVoices.length > 0 ? englishVoices : voices;

        const femalePattern = /(female|samantha|victoria|karen|zira|aria|jenny|natasha|neerja|aditi|raveena|heera|google uk english female|google us english|natural)/i;
        this.preferredVoice = pool.find((v) => femalePattern.test(v.name)) || pool[0];
    }

    waitForPreloaderThenStart() {
        const loader = document.getElementById('loader');
        const isLoaderHidden = !loader
            || loader.style.display === 'none'
            || loader.classList.contains('loader-finished');

        if (isLoaderHidden) {
            this.startTimeoutId = setTimeout(() => {
                this.attemptAutoplayGreeting();
            }, 350);
            return;
        }

        // Observe preloader completion cleanly
        this.loaderObserver = new MutationObserver(() => {
            const done = loader.style.display === 'none' || loader.classList.contains('loader-finished');
            if (done) {
                if (this.loaderObserver) {
                    this.loaderObserver.disconnect();
                    this.loaderObserver = null;
                }
                this.startTimeoutId = setTimeout(() => {
                    this.attemptAutoplayGreeting();
                }, 260);
            }
        });
        this.loaderObserver.observe(loader, { attributes: true, attributeFilter: ['class', 'style'] });
    }

    attemptAutoplayGreeting() {
        if (this.isDestroyed || this.isMuted || this.hasPlayedOnce) return;

        // If browser strictly requires user activation and user hasn't interacted yet,
        // arm first-interaction listeners smoothly while still trying if video or permissive browser allows
        const hasActivation = typeof navigator !== 'undefined'
            && navigator.userActivation
            ? navigator.userActivation.hasBeenActive
            : true;

        if (!hasActivation && !this.videoAvailable) {
            this.armFirstInteractionListeners();
            this.updateControlsUI('awaiting-interaction');
            return;
        }

        this.speak({ isAutoplay: true });
    }

    armFirstInteractionListeners() {
        if (this.isDestroyed || this.isMuted) return;
        this.awaitingInteraction = true;
        this.updateControlsUI('awaiting-interaction');

        const opts = { passive: true };
        window.addEventListener('click', this.boundOnFirstInteraction, opts);
        window.addEventListener('pointerdown', this.boundOnFirstInteraction, opts);
        window.addEventListener('keydown', this.boundOnFirstInteraction, opts);
        window.addEventListener('touchstart', this.boundOnFirstInteraction, opts);
        window.addEventListener('scroll', this.boundOnFirstInteraction, opts);
        window.addEventListener('wheel', this.boundOnFirstInteraction, opts);
    }

    disarmFirstInteractionListeners() {
        this.awaitingInteraction = false;
        window.removeEventListener('click', this.boundOnFirstInteraction);
        window.removeEventListener('pointerdown', this.boundOnFirstInteraction);
        window.removeEventListener('keydown', this.boundOnFirstInteraction);
        window.removeEventListener('touchstart', this.boundOnFirstInteraction);
        window.removeEventListener('scroll', this.boundOnFirstInteraction);
        window.removeEventListener('wheel', this.boundOnFirstInteraction);
    }

    handleFirstInteraction(event) {
        if (this.isDestroyed || this.isMuted || !this.awaitingInteraction) return;

        // Do not intercept direct clicks on the voice controls bar
        if (this.controlsEl && event.target instanceof Node && this.controlsEl.contains(event.target)) {
            return;
        }

        // Scroll does not grant Chrome UserActivation on its own, so only treat scroll as
        // a valid trigger if speech/video actually starts; otherwise keep gesture listeners armed
        this.speak({
            isAutoplay: event.type === 'scroll' || event.type === 'wheel'
        });
    }

    speak({ isAutoplay = false } = {}) {
        if (this.isDestroyed) return;

        this.stopSpeechAndReset({ keepAwaitingState: isAutoplay });

        // Prefer talking-portrait video overlay/swap when provided
        if (this.videoAvailable && this.videoEl) {
            this.startTalkingVideo({ isAutoplay });
            return;
        }

        // Fallback: Web Speech API + synchronized EyeTracker canvas lip-sync
        this.startWebSpeechWithLipSync({ isAutoplay });
    }

    startTalkingVideo({ isAutoplay = false } = {}) {
        if (!this.videoEl) return;

        this.videoEl.currentTime = 0;
        this.videoEl.muted = this.isMuted;
        this.videoEl.volume = this.config.speechVolume;

        const playPromise = this.videoEl.play();
        if (playPromise && typeof playPromise.then === 'function') {
            playPromise.then(() => {
                if (this.isDestroyed) {
                    this.hideVideoOverlay();
                    return;
                }
                this.disarmFirstInteractionListeners();
                this.hasPlayedOnce = true;
                this.isSpeaking = true;
                this.showVideoOverlay();
                this.updateControlsUI('speaking');

                if (this.audioEl) {
                    this.audioEl.currentTime = 0;
                    this.audioEl.volume = this.config.speechVolume;
                    this.audioEl.play().catch(() => {});
                }
            }).catch((err) => {
                this.hideVideoOverlay();
                if (err && err.name === 'NotAllowedError') {
                    this.armFirstInteractionListeners();
                    return;
                }
                // If video cannot play for non-permission reason, fall back seamlessly to Web Speech
                this.videoAvailable = false;
                this.startWebSpeechWithLipSync({ isAutoplay });
            });
        }
    }

    showVideoOverlay() {
        if (this.videoEl) {
            this.videoEl.classList.add('is-talking-video-active');
        }
        if (this.portraitStageEl) {
            this.portraitStageEl.classList.add('is-speaking');
        }
    }

    hideVideoOverlay() {
        if (this.videoEl) {
            this.videoEl.classList.remove('is-talking-video-active');
            try {
                this.videoEl.pause();
                this.videoEl.currentTime = 0;
            } catch (_) {}
        }
        if (this.audioEl) {
            try {
                this.audioEl.pause();
                this.audioEl.currentTime = 0;
            } catch (_) {}
        }
        if (this.portraitStageEl) {
            this.portraitStageEl.classList.remove('is-speaking');
        }
    }

    startWebSpeechWithLipSync({ isAutoplay = false } = {}) {
        if (!('speechSynthesis' in window)) {
            this.disarmFirstInteractionListeners();
            this.updateControlsUI('unsupported');
            return;
        }

        const synth = window.speechSynthesis;
        try {
            synth.cancel();
        } catch (_) {}

        const utterance = new SpeechSynthesisUtterance(this.config.greetingText);
        this.currentUtterance = utterance;

        if (!this.preferredVoice) {
            this.selectPreferredVoice();
        }
        if (this.preferredVoice) {
            utterance.voice = this.preferredVoice;
        }
        utterance.lang = this.preferredVoice?.lang || 'en-US';
        utterance.rate = this.config.speechRate;
        utterance.pitch = this.config.speechPitch;
        utterance.volume = this.isMuted ? 0 : this.config.speechVolume;

        let didStart = false;

        utterance.onstart = () => {
            if (this.isDestroyed || this.currentUtterance !== utterance) return;
            didStart = true;
            this.clearWatchdogTimers();
            this.disarmFirstInteractionListeners();

            this.hasPlayedOnce = true;
            this.isSpeaking = true;
            this.speechStartTime = performance.now();
            this.lastBoundaryTime = this.speechStartTime;
            this.boundaryOpenTarget = 0.52;
            this.boundaryWidthTarget = 0.90; // "W" opening in "Welcome"

            if (this.portraitStageEl) {
                this.portraitStageEl.classList.add('is-speaking');
            }
            this.updateControlsUI('speaking');
            this.startMouthSyncLoop();

            // Safety upper bound in case a browser speech engine drops onend
            this.safetyEndTimerId = setTimeout(() => {
                if (this.currentUtterance === utterance && this.isSpeaking) {
                    this.handleMediaFinish();
                }
            }, 9000);
        };

        utterance.onboundary = (event) => {
            if (!this.isSpeaking || this.isDestroyed) return;
            this.lastBoundaryTime = performance.now();
            const text = this.config.greetingText;
            const charIdx = Math.max(0, Math.min(text.length - 1, event.charIndex || 0));
            const segment = text.slice(charIdx, charIdx + (event.charLength || 4)).toLowerCase();
            this.applySegmentViseme(segment);
        };

        utterance.onend = () => {
            if (this.currentUtterance !== utterance) return;
            this.handleMediaFinish();
        };

        utterance.onerror = (event) => {
            if (this.currentUtterance !== utterance) return;
            const errType = event?.error || '';
            this.clearWatchdogTimers();

            if (!didStart && (errType === 'not-allowed' || isAutoplay)) {
                this.currentUtterance = null;
                this.armFirstInteractionListeners();
                return;
            }
            this.handleMediaFinish();
        };

        try {
            synth.speak(utterance);
        } catch (_) {
            this.currentUtterance = null;
            this.armFirstInteractionListeners();
            return;
        }

        // If autoplay was attempted without gesture and Chrome silently queued/dropped onstart:
        if (isAutoplay) {
            this.watchdogTimerId = setTimeout(() => {
                if (!didStart && !this.isDestroyed && this.currentUtterance === utterance) {
                    try {
                        synth.cancel();
                    } catch (_) {}
                    this.currentUtterance = null;
                    this.armFirstInteractionListeners();
                }
            }, 420);
        } else {
            // If user explicitly triggered Replay/Welcome in an environment without an active TTS daemon,
            // run timed syllable lip-sync envelope and cleanly reset at end so UI never hangs.
            this.watchdogTimerId = setTimeout(() => {
                if (!didStart && !this.isDestroyed && this.currentUtterance === utterance) {
                    try {
                        synth.cancel();
                    } catch (_) {}
                    this.currentUtterance = null;
                    this.startTimedFallbackLipSync(2400);
                }
            }, 550);
        }
    }

    startTimedFallbackLipSync(durationMs = 2400) {
        if (this.isDestroyed || this.isMuted) return;
        this.clearWatchdogTimers();
        this.disarmFirstInteractionListeners();

        this.hasPlayedOnce = true;
        this.isSpeaking = true;
        this.speechStartTime = performance.now();
        this.lastBoundaryTime = this.speechStartTime - 300;

        if (this.portraitStageEl) {
            this.portraitStageEl.classList.add('is-speaking');
        }
        this.updateControlsUI('speaking');
        this.startMouthSyncLoop();

        this.safetyEndTimerId = setTimeout(() => {
            if (this.isSpeaking && !this.isDestroyed) {
                this.handleMediaFinish();
            }
        }, durationMs);
    }

    applySegmentViseme(segment) {
        const clean = segment.replace(/[^a-z]/g, '');
        if (!clean) {
            this.boundaryOpenTarget = 0.14;
            this.boundaryWidthTarget = 1.0;
            return;
        }

        // Prefer vowel inside short word/syllable slice for realistic jaw aperture
        const vowelMatch = clean.match(/[aeiouyw]/);
        const key = vowelMatch ? vowelMatch[0] : clean[0];
        const viseme = VISEME_MAP[key] || { open: 0.45, width: 1.0 };

        this.boundaryOpenTarget = viseme.open;
        this.boundaryWidthTarget = viseme.width;
    }

    startMouthSyncLoop() {
        if (this.lipRafId) {
            cancelAnimationFrame(this.lipRafId);
        }

        const tick = (now) => {
            if (!this.isSpeaking || this.isDestroyed) {
                if (this.eyeTracker) {
                    this.eyeTracker.setSpeaking(false, 0, 1.0);
                }
                this.lipRafId = null;
                return;
            }

            const elapsedSec = (now - this.speechStartTime) / 1000;
            const timeSinceBoundaryMs = now - this.lastBoundaryTime;

            // Multi-harmonic natural syllable cadence (ensures smooth lip articulation even
            // on speech engines that fire sparse onboundary events)
            const wordCadence = 0.5 + 0.5 * Math.sin(elapsedSec * 14.5 + Math.sin(elapsedSec * 5.2));
            const microPause = Math.max(0.18, 0.58 + 0.42 * Math.sin(elapsedSec * 3.8));

            let openTarget;
            let widthTarget;

            if (timeSinceBoundaryMs < 240) {
                // Directly articulated by onboundary phoneme viseme + organic decay
                const blend = 1.0 - (timeSinceBoundaryMs / 240) * 0.45;
                openTarget = this.boundaryOpenTarget * blend * (0.72 + 0.28 * wordCadence);
                widthTarget = this.boundaryWidthTarget;
            } else {
                // Continuous syllable synthesis aligned to "Welcome to Sejal Soni website"
                openTarget = (0.14 + 0.68 * wordCadence) * microPause;
                widthTarget = 0.94 + 0.10 * Math.cos(elapsedSec * 9.2);
            }

            if (this.eyeTracker) {
                this.eyeTracker.setSpeaking(true, openTarget, widthTarget);
            }

            this.lipRafId = requestAnimationFrame(tick);
        };

        this.lipRafId = requestAnimationFrame(tick);
    }

    handleMediaFinish() {
        this.clearWatchdogTimers();
        this.isSpeaking = false;
        this.currentUtterance = null;

        if (this.lipRafId) {
            cancelAnimationFrame(this.lipRafId);
            this.lipRafId = null;
        }
        if (this.eyeTracker) {
            this.eyeTracker.setSpeaking(false, 0, 1.0);
        }
        this.hideVideoOverlay();

        if (!this.isDestroyed) {
            this.updateControlsUI(this.isMuted ? 'muted' : 'ready');
        }
    }

    stopSpeechAndReset({ keepAwaitingState = false } = {}) {
        this.clearWatchdogTimers();
        this.isSpeaking = false;
        this.currentUtterance = null;

        if (!keepAwaitingState) {
            this.awaitingInteraction = false;
        }

        if (this.lipRafId) {
            cancelAnimationFrame(this.lipRafId);
            this.lipRafId = null;
        }

        if ('speechSynthesis' in window) {
            try {
                window.speechSynthesis.cancel();
            } catch (_) {}
        }

        this.hideVideoOverlay();

        if (this.eyeTracker) {
            this.eyeTracker.setSpeaking(false, 0, 1.0);
        }
    }

    toggleMute() {
        if (this.isDestroyed) return;
        this.isMuted = !this.isMuted;

        if (this.isMuted) {
            this.disarmFirstInteractionListeners();
            this.stopSpeechAndReset();
            this.updateControlsUI('muted');
        } else {
            this.replay();
        }
    }

    replay() {
        if (this.isDestroyed) return;
        this.isMuted = false;
        this.disarmFirstInteractionListeners();
        this.updateControlsUI('speaking');
        this.speak({ isAutoplay: false });
    }

    updateControlsUI(state) {
        if (this.controlsEl) {
            this.controlsEl.dataset.voiceState = state;
            this.controlsEl.classList.toggle('is-speaking', state === 'speaking');
            this.controlsEl.classList.toggle('is-muted', state === 'muted');
            this.controlsEl.classList.toggle('is-awaiting', state === 'awaiting-interaction');
        }

        if (this.muteBtnEl) {
            this.muteBtnEl.setAttribute('aria-pressed', String(this.isMuted));
            this.muteBtnEl.setAttribute('title', this.isMuted ? 'Unmute Voice Welcome' : 'Mute Voice Welcome');
            const muteIcon = this.muteBtnEl.querySelector('i');
            if (muteIcon) {
                muteIcon.className = this.isMuted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high';
            }
        }

        if (this.replayBtnEl) {
            const labelMap = {
                speaking: 'Speaking Welcome...',
                'awaiting-interaction': 'Hear Voice Welcome',
                muted: 'Voice Muted',
                unsupported: 'Voice Unavailable',
                ready: 'Replay Welcome',
                idle: 'Voice Welcome'
            };
            const label = labelMap[state] || 'Replay Welcome';
            this.replayBtnEl.setAttribute('aria-label', label);
            if (this.statusLabelEl) {
                this.statusLabelEl.textContent = label;
            }
        }
    }

    clearWatchdogTimers() {
        if (this.startTimeoutId) {
            clearTimeout(this.startTimeoutId);
            this.startTimeoutId = null;
        }
        if (this.watchdogTimerId) {
            clearTimeout(this.watchdogTimerId);
            this.watchdogTimerId = null;
        }
        if (this.safetyEndTimerId) {
            clearTimeout(this.safetyEndTimerId);
            this.safetyEndTimerId = null;
        }
    }

    destroy() {
        this.isDestroyed = true;
        this.disarmFirstInteractionListeners();
        this.stopSpeechAndReset();

        if (this.loaderObserver) {
            this.loaderObserver.disconnect();
            this.loaderObserver = null;
        }

        if ('speechSynthesis' in window) {
            window.speechSynthesis.removeEventListener('voiceschanged', this.boundOnVoicesChanged);
        }

        if (this.replayBtnEl) {
            this.replayBtnEl.removeEventListener('click', this.boundOnReplayClick);
        }
        if (this.muteBtnEl) {
            this.muteBtnEl.removeEventListener('click', this.boundOnMuteClick);
        }
        if (this.videoEl) {
            this.videoEl.removeEventListener('ended', this.boundOnVideoEnded);
            this.videoEl.removeEventListener('error', this.boundOnVideoError);
        }
        window.removeEventListener('portfolio:voice-welcome', this.boundOnExternalTrigger);
    }
}
