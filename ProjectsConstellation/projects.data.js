/**
 * ==============================================================================
 * PROJECT CONSTELLATION — DATA SOURCE
 * ==============================================================================
 * Centralized dataset for Sejal Soni's portfolio projects.
 * Easily editable: add, modify, or re-order projects here.
 * 
 * Fields for each project:
 *  - id: unique slug
 *  - title: display title
 *  - tagline: one-line summary
 *  - category: 'ai' | 'fullstack' | 'research' | 'ecommerce' | 'spatial'
 *  - status: 'Live' | 'In Progress' | 'Research'
 *  - techStack: string[] of primary tools/technologies
 *  - problem: 2-3 lines explaining the core pain point
 *  - solution: 2-3 lines on the architectural fix
 *  - impact: 2-3 lines on metrics and results
 *  - liveUrl: live deployment URL
 *  - githubUrl: GitHub repository link
 *  - image: relative path to preview image
 *  - size: 'flagship' (large orb) | 'large' | 'medium'
 *  - coords: normalized desktop coordinates { x: 0..1, y: 0..1 }
 *  - connections: string[] of other project IDs to link with star lines
 * ==============================================================================
 */

export const CATEGORY_CONFIG = {
    all: {
        label: 'All Constellations',
        color: '#ff3b1f',
        glow: 'rgba(255, 59, 31, 0.45)',
        badge: 'ALL SYSTEMS'
    },
    ai: {
        label: 'AI Systems',
        color: '#00f0ff',
        glow: 'rgba(0, 240, 255, 0.55)',
        badge: 'ARTIFICIAL INTELLIGENCE'
    },
    fullstack: {
        label: 'Full Stack',
        color: '#ff3b1f',
        glow: 'rgba(255, 59, 31, 0.55)',
        badge: 'SYSTEMS ARCHITECTURE'
    },
    research: {
        label: 'Research',
        color: '#c084fc',
        glow: 'rgba(192, 132, 252, 0.55)',
        badge: 'SCIENTIFIC R&D'
    },
    ecommerce: {
        label: 'E-Commerce',
        color: '#10b981',
        glow: 'rgba(16, 185, 129, 0.55)',
        badge: 'SMART COMMERCE'
    },
    spatial: {
        label: 'Spatial / WebXR',
        color: '#f59e0b',
        glow: 'rgba(245, 158, 11, 0.55)',
        badge: 'SPATIAL COMPUTING'
    }
};

export const PROJECTS = [
    {
        id: 'blinkit-ops',
        title: 'Blinkit Dark Store Analyzer',
        tagline: '10-minute SLA analytics & ML breach-risk platform tracking Assign, Pick, Pack, Handover & Ride.',
        shortTagline: '10-min SLA & ML breach-risk analytics',
        category: 'ai',
        status: 'Live',
        techStack: ['React.js', 'Node.js', 'Socket.IO', 'Python ML', 'MongoDB', 'Role-Based Auth'],
        problem: 'Quick-commerce dark stores operate on razor-thin 10-minute delivery SLAs where hidden bottlenecks across Assign, Pick, Pack, Handover, or Ride stages cause cascading order breaches.',
        solution: 'Engineered a full-stack 10-minute SLA analyzer across 10,000+ seeded orders—instrumenting every fulfillment milestone in real time with ML risk scoring, Socket.IO live alerts, What-If capacity simulation, and role-based store views.',
        impact: 'Pinpoints stage-level fulfillment delays before SLA breach occurs, enabling store operators to simulate picker/rider capacity changes and protect 10-minute delivery promises.',
        liveUrl: 'https://blinkit-eosin-eight.vercel.app/',
        githubUrl: 'https://github.com/Sejalsoni30',
        image: 'assets/images/projects/blinkit-ops.jpg',
        handle: '@blinkit-ops',
        dateLabel: '2026',
        popularity: 99,
        tags: ['React', 'Node.js', 'Python', 'MongoDB', 'AI / LLM'],
        headlineTop: 'Every SLA second,',
        headlineAccent: 'instrumented live.',
        badgeText: '10-MIN SLA',
        metrics: [
            { label: 'ORDERS SEEDED', value: '10,000+', sub: '5-stage milestone trace' },
            { label: 'ML PREDICTOR', value: 'Breach Risk', sub: 'Assign → Ride scoring' },
            { label: 'LIVE ENGINE', value: 'Socket.IO', sub: 'What-If capacity sim' }
        ],
        benchmark: {
            fromLabel: 'UNTRACKED 12.8m',
            nowLabel: 'OPTIMIZED 8.4m',
            deltaLabel: '34% faster SLA resolution',
            fromPct: 22,
            nowPct: 80,
            ticks: ['14m', '12m', '10m SLA', '8.4m', '6m']
        },
        size: 'flagship',
        coords: { x: 0.28, y: 0.48 },
        connections: ['shopsmart-ai', 'visionai', 'united-coffee', 'railpulse-ai']
    },
    {
        id: 'shopsmart-ai',
        title: 'ShopSmart AI',
        tagline: 'AI-powered smart grocery & essentials store with natural-language Ask AI search and price compare.',
        shortTagline: 'Smart grocery store with Ask AI search',
        category: 'ecommerce',
        status: 'Live',
        techStack: ['React.js', 'Node.js', 'Express', 'MongoDB', 'Gemini AI', 'Smart Compare'],
        problem: 'Online shoppers waste time hunting across cluttered category menus, manually comparing prices, and trying to fit weekly essentials into a strict budget.',
        solution: 'Built ShopSmart AI, a full-stack smart commerce platform with natural-language "Ask AI" discovery (e.g., "weekly groceries under ₹500"), side-by-side product comparison, curated categories, and an AI shopping assistant.',
        impact: 'Transforms plain-language budget prompts into instant curated grocery & electronics baskets, accelerating product discovery and smart comparison.',
        liveUrl: 'https://shop-smart-ai-murex.vercel.app/',
        githubUrl: 'https://github.com/Sejalsoni30/ShopSmart-Ai',
        image: 'assets/images/projects/shopsmart-ai.jpg',
        handle: '@shopsmart-ai',
        dateLabel: '2026',
        popularity: 96,
        tags: ['React', 'Node.js', 'MongoDB', 'AI / LLM'],
        headlineTop: 'Smart grocery,',
        headlineAccent: 'found by Ask AI.',
        badgeText: 'ASK AI SEARCH',
        metrics: [
            { label: 'QUERY ENGINE', value: 'Ask AI', sub: 'natural-language budgets' },
            { label: 'COMPARE VIEW', value: 'Instant', sub: 'side-by-side pricing' },
            { label: 'AI ASSISTANT', value: 'Gemini', sub: 'curated smart baskets' }
        ],
        benchmark: {
            fromLabel: 'MANUAL SEARCH 4.5m',
            nowLabel: 'ASK AI 8s',
            deltaLabel: 'Instant budget-matched baskets',
            fromPct: 18,
            nowPct: 84,
            ticks: ['5m', '3.5m', '2m', '45s', '8s']
        },
        size: 'flagship',
        coords: { x: 0.68, y: 0.44 },
        connections: ['blinkit-ops', 'visionai', 'celebrate-ai', 'quizwar']
    },
    {
        id: 'visionai',
        title: 'VisionAI Video Editor',
        tagline: 'Frame-accurate cloud media studio with direct Google Drive rendering.',
        shortTagline: 'In-browser video studio with Drive export',
        category: 'ai',
        status: 'Live',
        techStack: ['React.js', 'Node.js', 'Express.js', 'Google Drive API', 'HTML5 Canvas', 'Web Audio'],
        problem: 'Browser-based video editing platforms frequently choke on multi-track timelines, suffering from frame desynchronization and sluggish export queues.',
        solution: 'Constructed an in-browser frame-accurate video editor with WebGL-accelerated filter shaders, precise timeline slicing, and direct cloud pipeline integration with Google Drive.',
        impact: 'Boosted client export throughput by 50% with sub-frame playback synchronization, eliminating the need for bulky workstation software.',
        liveUrl: 'https://vision-ai-video-editor.vercel.app/',
        githubUrl: 'https://github.com/Sejalsoni30/VisionAI-Editor',
        image: 'assets/images/projects/videoedit.png',
        handle: '@visionai-studio',
        dateLabel: '2025',
        popularity: 94,
        tags: ['React', 'Node.js', 'AI / LLM', 'Canvas / WebXR'],
        headlineTop: 'Frame-accurate,',
        headlineAccent: 'in the browser.',
        badgeText: '+50% EXPORT',
        metrics: [
            { label: 'EXPORT SPEED', value: '+50%', sub: 'cloud pipeline' },
            { label: 'TIMELINE SYNC', value: '60 FPS', sub: 'sub-frame render' },
            { label: 'CLOUD TARGET', value: 'Drive API', sub: 'direct export' }
        ],
        benchmark: {
            fromLabel: 'LEGACY 20 FPS',
            nowLabel: 'NOW 60 FPS',
            deltaLabel: '+50% export throughput',
            fromPct: 24,
            nowPct: 84,
            ticks: ['15fps', '24fps', '30fps', '48fps', '60fps']
        },
        size: 'large',
        coords: { x: 0.48, y: 0.24 },
        connections: ['blinkit-ops', 'shopsmart-ai', 'aetheris', 'railpulse-ai']
    },
    {
        id: 'quizwar',
        title: 'QuizWar Arena',
        tagline: 'Real-time competitive algorithmic battleground with instant state sync.',
        shortTagline: 'Real-time 1v1 duel arena over WebSockets',
        category: 'fullstack',
        status: 'Live',
        techStack: ['HTML5', 'CSS3', 'Vanilla JS', 'Node.js', 'Socket.io', 'Redis'],
        problem: 'Educational challenge platforms lack competitive urgency and often introduce latency discrepancies between opposing participants during timed tests.',
        solution: 'Engineered a low-latency real-time duel engine with sub-50ms WebSocket synchronization, dynamic score multipliers, and cryptographically hashed session scoring.',
        impact: 'Maintained 60fps responsive client animations under concurrent tournament load with zero recorded desynchronization events.',
        liveUrl: 'https://quiz-war-livid.vercel.app/',
        githubUrl: 'https://github.com/Sejalsoni30/Quiz-War',
        image: 'assets/images/projects/quizwar.png',
        handle: '@quizwar-arena',
        dateLabel: '2025',
        popularity: 90,
        tags: ['Node.js', 'Canvas / WebXR'],
        headlineTop: 'Real-time duels,',
        headlineAccent: 'zero desync.',
        badgeText: '<50MS RTT',
        metrics: [
            { label: 'SOCKET SYNC', value: '<50ms', sub: 'Redis pub/sub' },
            { label: 'FRAME RATE', value: '60 FPS', sub: 'under load' },
            { label: 'INTEGRITY', value: 'Hashed', sub: 'verified scores' }
        ],
        benchmark: {
            fromLabel: 'POLLING 420ms',
            nowLabel: 'WS <45ms',
            deltaLabel: '9x faster state sync',
            fromPct: 20,
            nowPct: 80,
            ticks: ['500ms', '300ms', '150ms', '80ms', '45ms']
        },
        size: 'medium',
        coords: { x: 0.84, y: 0.68 },
        connections: ['shopsmart-ai', 'celebrate-ai']
    },
    {
        id: 'aetheris',
        title: 'Aetheris Spatial Intent Engine',
        tagline: '60 FPS spatial growth & intent engine with neural raycasting, 3D shaders, and swarm heatmaps.',
        shortTagline: '60 FPS WebGL spatial marketing & shaders',
        category: 'spatial',
        status: 'Live',
        techStack: ['Three.js', 'WebGL / GLSL', 'JavaScript', 'Spatial Raycasting', 'Swarm Telemetry', 'Canvas 3D'],
        problem: 'Flat 2D marketing dashboards hide multi-dimensional consumer intent trajectories, failing to surface real-time touchpoint clusters and conversion velocity.',
        solution: 'Engineered Aetheris Nexus v4.2 — a 60 FPS WebGL spatial marketing engine combining Studio scenes, Heatmap overlays, Swarm intelligence, ROI modeling, and a live 3D Shader Sandbox with 0.8ms neural raycasting.',
        impact: 'Renders interactive particle fields and spatial intent models at a locked 60 FPS with sub-millisecond (0.8ms) raycast response directly in the browser.',
        liveUrl: 'https://sejalsoni30.github.io/Aetheris/',
        githubUrl: 'https://github.com/Sejalsoni30/Aetheris',
        image: 'assets/images/projects/aetheris.jpg',
        handle: '@aetheris-nexus',
        dateLabel: '2026',
        popularity: 95,
        tags: ['Canvas / WebXR', 'AI / LLM'],
        headlineTop: 'Spatial intent,',
        headlineAccent: 'mapped at 60 FPS.',
        badgeText: '0.8MS RAYCAST',
        metrics: [
            { label: 'RENDER ENGINE', value: '60 FPS', sub: 'WebGL & 3D shaders' },
            { label: 'RAYCAST SPEED', value: '0.8 ms', sub: 'neural touchpoints' },
            { label: 'LIVE MODULES', value: '5 Modes', sub: 'Studio · Heatmap · Swarm' }
        ],
        benchmark: {
            fromLabel: '2D FUNNEL 16ms',
            nowLabel: 'RAYCAST 0.8ms',
            deltaLabel: '20x faster spatial query',
            fromPct: 22,
            nowPct: 88,
            ticks: ['16ms', '8ms', '4ms', '1.5ms', '0.8ms']
        },
        size: 'large',
        coords: { x: 0.76, y: 0.18 },
        connections: ['visionai', 'shopsmart-ai', 'blinkit-ops']
    },
    {
        id: 'digikhata',
        title: 'DigiKhata',
        tagline: 'AI digital khata turning multilingual WhatsApp messages into a deterministic SQLite ledger.',
        shortTagline: 'Multilingual AI khata with SQLite ledger',
        category: 'fullstack',
        status: 'Live',
        techStack: ['Python', 'JavaScript', 'SQLite', 'Geniffy Memory', 'Gemini AI', 'Confirm Loop'],
        problem: 'Kirana shopkeepers lose customer udhaar balances, item prices, and aliases across cluttered WhatsApp chats in English, Hindi, Hinglish, Marathi, and Gujarati.',
        solution: 'Built DigiKhata combining an immutable SQLite double-entry ledger with isolated Geniffy shopkeeper memory and a multilingual parser that triggers Confirm Cards before saving uncertain prices.',
        impact: 'Parses orders and payments across 5 Indian languages with zero LLM balance hallucination, drafting one-tap polite payment reminders for neighbourhood retailers.',
        liveUrl: 'https://digikhata-tan.vercel.app/',
        githubUrl: 'https://github.com/Sejalsoni30/DigiKhata',
        image: 'assets/images/projects/digikhata.jpg',
        handle: '@digikhata-ledger',
        dateLabel: '2026',
        popularity: 94.5,
        tags: ['Python', 'AI / LLM'],
        headlineTop: 'WhatsApp orders,',
        headlineAccent: 'zero-error khata.',
        badgeText: '5 LANGUAGES',
        metrics: [
            { label: 'LANGUAGES', value: '5 Scripts', sub: 'EN · HI · Hinglish · MR · GU' },
            { label: 'LEDGER MATH', value: 'SQLite', sub: 'immutable audit entries' },
            { label: 'SHOP MEMORY', value: 'Geniffy', sub: 'isolated customer habits' }
        ],
        benchmark: {
            fromLabel: 'PAPER KHATA',
            nowLabel: '1-TAP PARSE',
            deltaLabel: 'Zero balance drift',
            fromPct: 20,
            nowPct: 86,
            ticks: ['Paper', 'Chat', 'Extract', 'Confirm', 'Ledger']
        },
        size: 'large',
        coords: { x: 0.50, y: 0.54 },
        connections: ['blinkit-ops', 'shopsmart-ai', 'aetheris']
    },
    {
        id: 'railpulse-ai',
        title: 'RailPulse AI',
        tagline: 'Real-time Delhi Metro crowd intelligence with 15–45 min congestion forecasting and comfort-scored routing.',
        shortTagline: 'Live Delhi Metro crowd & comfort routing',
        category: 'ai',
        status: 'Live',
        techStack: ['TypeScript', 'Next.js', 'Gemini AI', 'COCO-SSD Vision', 'Firestore', 'Vertex AI'],
        problem: 'Metro commuters face overcrowded interchange bottlenecks like Rajiv Chowk without live platform density telemetry or crowd-aware alternative routes.',
        solution: 'Engineered RailPulse AI across Control Room, CCTV Platform Vision, Forecast Engine, and Public Passenger App—scoring Fastest, Least-Crowded, and Balanced routes across 12 stations on Blue, Yellow, and Red lines.',
        impact: 'Pairs 15–45 min crowd forecasting with Gemini multi-agent mitigation plans, EN/HI announcements, and live comfort scores (p/m² density) for commuters and operators.',
        liveUrl: 'https://railpulse-ai-silk.vercel.app/',
        githubUrl: 'https://github.com/Sejalsoni30/RailPulse_AI',
        image: 'assets/images/projects/railpulse-ai.jpg',
        handle: '@railpulse-ai',
        dateLabel: '2026',
        popularity: 94.2,
        tags: ['TypeScript', 'AI / LLM'],
        headlineTop: 'Metro density,',
        headlineAccent: 'routed for comfort.',
        badgeText: '15–45M FORECAST',
        metrics: [
            { label: 'FORECAST HORIZON', value: '15–45m', sub: 'station congestion ML' },
            { label: 'CROWD DETECTION', value: 'COCO-SSD', sub: 'live platform p/m²' },
            { label: 'SMART ROUTES', value: '3 Modes', sub: 'Fastest · Least · Balanced' }
        ],
        benchmark: {
            fromLabel: 'BLIND INTERCHANGE',
            nowLabel: 'COMFORT 79/100',
            deltaLabel: '1.05 p/m² optimal density',
            fromPct: 24,
            nowPct: 84,
            ticks: ['2.4 p/m²', '1.8', '1.4', '1.05', 'Go Now']
        },
        size: 'large',
        coords: { x: 0.14, y: 0.22 },
        connections: ['blinkit-ops', 'visionai', 'digikhata']
    },
    {
        id: 'united-coffee',
        title: 'United Coffee',
        tagline: 'Interactive 3D specialty coffee flagship guiding visitors from green seed to poured rosetta latte art.',
        shortTagline: '3D specialty coffee craft in Three.js',
        category: 'spatial',
        status: 'Live',
        techStack: ['React 19', 'Three.js / R3F', 'GSAP ScrollTrigger', 'Framer Motion', 'Lenis', 'Tailwind v4'],
        problem: 'Static food & beverage landing pages fail to convey artisan craft, roast progression, and sensory storytelling.',
        solution: 'Engineered an interactive 3D coffee flagship using React Three Fiber, glossy espresso ribbons with 130 droplets, and a 6-stage scroll-scrubbed pipeline from bean selection & 64mm burr grinding to extraction and rosetta pouring.',
        impact: 'Delivers fluid WebGL scene choreography synchronized with Lenis smooth scroll and an interactive custom cup brewer on both desktop and mobile.',
        liveUrl: 'https://sejalsoni30.github.io/United_Coffee/',
        githubUrl: 'https://github.com/Sejalsoni30/United_Coffee',
        image: 'assets/images/projects/united-coffee.jpg',
        handle: '@united-coffee',
        dateLabel: '2026',
        popularity: 94.1,
        tags: ['React', 'Canvas / WebXR'],
        headlineTop: 'A slow ritual,',
        headlineAccent: 'poured in 3D.',
        badgeText: '6-STAGE 3D',
        metrics: [
            { label: 'CRAFT STAGES', value: '6 Scenes', sub: 'Seed → Rosetta pour' },
            { label: '3D ENGINE', value: 'R3F + GSAP', sub: '130-droplet espresso rig' },
            { label: 'UI MOTION', value: 'Lenis', sub: 'scroll-scrubbed pipeline' }
        ],
        benchmark: {
            fromLabel: 'STATIC HERO',
            nowLabel: '3D RITUAL 60FPS',
            deltaLabel: '6 scroll-synced 3D stages',
            fromPct: 18,
            nowPct: 86,
            ticks: ['Seed', 'Roast', 'Grind', 'Extract', 'Latte']
        },
        size: 'large',
        coords: { x: 0.18, y: 0.74 },
        connections: ['blinkit-ops', 'celebrate-ai', 'aetheris']
    },
    {
        id: 'celebrate-ai',
        title: 'CelebrateAI',
        tagline: 'AI event orchestrator automating budgets, hourly itineraries, guest RSVPs & seating charts in under 60s.',
        shortTagline: 'AI event planner for budgets & RSVPs',
        category: 'ai',
        status: 'Live',
        techStack: ['React 19', 'TypeScript', 'Gemini 2.0 Flash', 'Framer Motion', 'Tailwind v4', 'Vite 8'],
        problem: 'Event organizers juggle fragmented spreadsheets, chaotic vendor threads, and guesswork budgets right up to the day of an event.',
        solution: 'Built CelebrateAI — combining deterministic financial modeling, Gemini 2.0 Flash itinerary synthesis, RSVP & seating chart management, and a bespoke invitation card export studio.',
        impact: 'Ships with 81/81 passing Vitest suites (100%) and a 98/100 WCAG 2.1 AA accessibility score, generating complete event command centers in under 60 seconds.',
        liveUrl: 'https://sejalsoni30.github.io/EventPlanner/',
        githubUrl: 'https://github.com/Sejalsoni30/EventPlanner',
        image: 'assets/images/projects/celebrate-ai.jpg',
        handle: '@celebrate-ai',
        dateLabel: '2026',
        popularity: 94.05,
        tags: ['React', 'TypeScript', 'AI / LLM'],
        headlineTop: 'Plan events,',
        headlineAccent: 'like a legend.',
        badgeText: '81/81 TESTS',
        metrics: [
            { label: 'ORCHESTRATION', value: '<60s', sub: 'budget + hourly plan' },
            { label: 'TEST SUITE', value: '81/81', sub: '100% Vitest passing' },
            { label: 'ACCESSIBILITY', value: '98/100', sub: 'WCAG 2.1 AA score' }
        ],
        benchmark: {
            fromLabel: 'SPREADSHEETS 4h',
            nowLabel: 'CELEBRATEAI <60s',
            deltaLabel: '98/100 accessibility',
            fromPct: 18,
            nowPct: 90,
            ticks: ['4h', '2h', '45m', '10m', '<60s']
        },
        size: 'large',
        coords: { x: 0.48, y: 0.78 },
        connections: ['blinkit-ops', 'shopsmart-ai', 'quizwar', 'united-coffee', 'practo-tracker']
    },
    {
        id: 'practo-tracker',
        title: 'Practo Tracker',
        tagline: 'Clinic appointment & follow-up analyzer automating missed visit triage, tickets, and priority scoring.',
        shortTagline: 'Clinic appointment & follow-up analyzer',
        category: 'fullstack',
        status: 'Live',
        techStack: ['React.js', 'Node.js', 'Express.js', 'Supabase', 'PostgreSQL', 'JWT Auth'],
        problem: 'Clinics struggle with missed patient appointments, overdue critical follow-ups, and untracked complaint tickets spread across manual logs.',
        solution: 'Engineered Practo Tracker with React, Node.js, and Supabase PostgreSQL—automatically surfacing missed appointments, scoring urgent follow-ups, managing doctor/patient records, and suggesting next actions.',
        impact: 'Centralizes daily clinic triage with role-secured JWT access, real-time analytics, complaint resolution workflows, and proactive follow-up alerts.',
        liveUrl: 'https://practo-tracker.vercel.app/',
        githubUrl: 'https://github.com/Sejalsoni30/Practo_Tracker',
        image: 'assets/images/projects/practo-tracker.jpg',
        handle: '@practo-tracker',
        dateLabel: '2026',
        popularity: 94.02,
        tags: ['React', 'Node.js'],
        headlineTop: 'Clinic triage,',
        headlineAccent: 'scored & automated.',
        badgeText: 'PRIORITY SCORING',
        metrics: [
            { label: 'TRIAGE ENGINE', value: 'Auto-Score', sub: 'urgent follow-up queue' },
            { label: 'DATABASE', value: 'Supabase', sub: 'PostgreSQL + JWT Auth' },
            { label: 'OPERATIONS', value: 'All-in-1', sub: 'appts · tickets · doctors' }
        ],
        benchmark: {
            fromLabel: 'MANUAL LOGS',
            nowLabel: 'SMART TRIAGE',
            deltaLabel: 'Automated next-action cues',
            fromPct: 22,
            nowPct: 86,
            ticks: ['Missed', 'Flagged', 'Scored', 'Assigned', 'Resolved']
        },
        size: 'large',
        coords: { x: 0.34, y: 0.64 },
        connections: ['blinkit-ops', 'celebrate-ai', 'digikhata', 'shiftguard-6g']
    },
    {
        id: 'shiftguard-6g',
        title: 'ShiftGuard-6G (NetSentry)',
        tagline: 'Reproducible 6G AI reliability benchmark for network predictions under compound shifts and missing telemetry.',
        shortTagline: '6G AI reliability & conformal benchmark',
        category: 'research',
        status: 'Live',
        techStack: ['Python', 'FastAPI', 'Conformal UQ', 'IsolationForest', 'React 19', 'Three.js / R3F'],
        problem: 'Conventional AI network predictors fail silently when 6G links face compound traffic surges, handovers, and incomplete telemetry.',
        solution: 'Built ShiftGuard-6G combining Normalized Split Conformal Prediction and IsolationForest unfamiliarity scoring to selectively defer high-risk forecasts—paired with a 3D Three.js/R3F observatory.',
        impact: 'Guarantees 90% calibrated in-distribution prediction intervals while exposing silent failure modes across compound shift stress tests.',
        liveUrl: 'https://net-sentry-6-g.vercel.app/',
        githubUrl: 'https://github.com/Sejalsoni30/NetSentry-6G',
        image: 'assets/images/projects/shiftguard-6g.jpg',
        handle: '@shiftguard-6g',
        dateLabel: '2026',
        popularity: 94.01,
        tags: ['Python', 'TypeScript', 'AI / LLM', 'Canvas / WebXR'],
        headlineTop: 'When networks shift,',
        headlineAccent: 'AI knows when to defer.',
        badgeText: '90% CALIBRATED',
        metrics: [
            { label: 'UQ GUARANTEE', value: '90% Cov', sub: 'split conformal intervals' },
            { label: 'SHIFT GUARD', value: 'W(x)+U(x)', sub: 'IsolationForest deferral' },
            { label: 'OBSERVATORY', value: 'R3F 3D', sub: '10-stage FastAPI trace' }
        ],
        benchmark: {
            fromLabel: 'POINT FORECAST',
            nowLabel: 'CONFORMAL + DEFER',
            deltaLabel: 'Zero silent shift failures',
            fromPct: 20,
            nowPct: 90,
            ticks: ['Nominal', 'Surge', 'Handover', 'Interf.', 'Compound']
        },
        size: 'large',
        coords: { x: 0.78, y: 0.78 },
        connections: ['aetheris', 'railpulse-ai', 'practo-tracker', 'sourceflow-ai']
    },
    {
        id: 'sourceflow-ai',
        title: 'SourceFlow AI',
        tagline: 'FastAPI Pareto multi-supplier optimizer scoring vendors, splitting orders & explaining trade-offs.',
        shortTagline: 'FastAPI Pareto multi-supplier optimizer',
        category: 'ecommerce',
        status: 'Live',
        techStack: ['React.js', 'FastAPI', 'Pareto Solver', 'Canvas Physics', 'Explainable AI', 'CSS Glass UI'],
        problem: 'SMB procurement teams waste hours reconciling fragmented vendor quotes and risk cascading delays by single-sourcing bulk orders.',
        solution: 'Engineered SourceFlow 2.4 with real-time supplier radar scoring, Pareto-optimal multi-vendor order splitting, what-if margin sliders, Risk Radar alerts, and plain-language trade-off reasoning.',
        impact: 'Delivers an average 23% procurement cost reduction, 4.2x faster sourcing decisions, and 98% on-time delivery through hedged order splits.',
        liveUrl: 'https://source-flow-53fm.vercel.app/',
        githubUrl: 'https://github.com/Sejalsoni30/SourceFlow',
        image: 'assets/images/projects/sourceflow-ai.jpg',
        handle: '@sourceflow-ai',
        dateLabel: '2026',
        popularity: 94.005,
        tags: ['React', 'Python', 'AI / LLM'],
        headlineTop: 'Source smarter,',
        headlineAccent: 'split every order.',
        badgeText: '-23% COST SAVED',
        metrics: [
            { label: 'COST SAVINGS', value: '23%', sub: 'avg procurement delta' },
            { label: 'DECISION SPEED', value: '4.2x', sub: 'Pareto vendor split' },
            { label: 'DELIVERY SLA', value: '98%', sub: 'hedged on-time rate' }
        ],
        benchmark: {
            fromLabel: 'SINGLE VENDOR',
            nowLabel: 'PARETO SPLIT 60/40',
            deltaLabel: '23% avg procurement savings',
            fromPct: 22,
            nowPct: 88,
            ticks: ['Quotes', 'Score', 'Risk', 'Split', 'Saved']
        },
        size: 'large',
        coords: { x: 0.62, y: 0.62 },
        connections: ['blinkit-ops', 'shopsmart-ai', 'shiftguard-6g']
    }
];

/**
 * Utility lookup functions
 */
export function getProjectById(id) {
    return PROJECTS.find(p => p.id === id) || null;
}

export function getAdjacentProjects(currentId) {
    const currentIndex = PROJECTS.findIndex(p => p.id === currentId);
    if (currentIndex === -1) {
        return { prev: PROJECTS[PROJECTS.length - 1], next: PROJECTS[0] };
    }
    const prevIndex = (currentIndex - 1 + PROJECTS.length) % PROJECTS.length;
    const nextIndex = (currentIndex + 1) % PROJECTS.length;
    return {
        prev: PROJECTS[prevIndex],
        next: PROJECTS[nextIndex]
    };
}
