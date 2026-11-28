// Case studies. All figures are quoted from each project's own README / repository
// description — the repo is the source of truth and is linked from every entry.

export type Stage = { label: string; note?: string; tone?: 'guard' | 'model' | 'data' };
export type Fact = { k: string; v: string };
export type Section = { heading: string; body?: string[]; bullets?: string[]; table?: { head: string[]; rows: string[][]; caption?: string } };
/** `focus` is the CSS object-position used when a shot is cropped into a card. */
export type Shot = { src: string; alt: string; caption: string; w: number; h: number; focus?: string };

export type Project = {
  slug: string;
  no: string;
  title: string;
  kicker: string; // context: hackathon / research / personal
  year: string;
  oneLiner: string;
  summary: string;
  role?: string;
  stack: string[];
  facts: Fact[];
  pipeline?: { title: string; stages: Stage[][] };
  sections: Section[];
  limits?: string[];
  shots?: Shot[];
  links: { label: string; href: string }[];
  featured?: boolean;
  privateRepo?: boolean;
};

export const projects: Project[] = [
  {
    slug: 'email-triage-agent-society',
    no: '01',
    title: 'Email Triage Agent Society',
    kicker: 'Meta PyTorch OpenEnv Hackathon 2026 · Grand Finale',
    year: '2026',
    oneLiner: 'Five specialised agents debate every email; a symbolic safety layer has the final word.',
    summary:
      'An OpenEnv reinforcement-learning environment for enterprise email triage, and a multi-agent “society” trained against it with GRPO. Instead of one model making every call, specialised agents post to a shared blackboard and a coordinator synthesises their votes — while hard-coded Python rules guarantee that a phishing email can never be routed as routine work.',
    stack: ['Python', 'PyTorch', 'GRPO', 'Multi-agent systems', 'FastAPI', 'Pydantic', 'Docker', 'Hugging Face'],
    facts: [
      { k: 'Outcome', v: 'Selected for the Grand Finale' },
      { k: 'Environment', v: '30 graded tasks · easy / medium / hard' },
      { k: 'Safety', v: '3 independent layers' },
      { k: 'Overall score', v: '0.56 → 0.82 vs single agent' },
    ],
    pipeline: {
      title: 'One step of the society',
      stages: [
        [{ label: 'Email arrives', tone: 'data' }],
        [
          { label: 'TriageAgent', note: 'action · priority · category', tone: 'model' },
          { label: 'PhishingForensic', note: 'typosquat · wire · urgency', tone: 'model' },
          { label: 'SafetyAuditor', note: 'hard Python veto', tone: 'guard' },
          { label: 'MemoryConsistency', note: 'thread contradictions', tone: 'model' },
        ],
        [{ label: 'Shared blackboard', note: 'debate transcript', tone: 'data' }],
        [{ label: 'DebateCoordinator', note: 'rules → consensus → JSON', tone: 'guard' }],
        [{ label: 'Verified action', tone: 'data' }],
      ],
    },
    sections: [
      {
        heading: 'The problem',
        body: [
          'Support teams triage thousands of emails a day. A misrouted billing query costs days; a phishing email that gets a helpful reply costs far more. The environment is built to be hard in exactly those ways: phishing tasks reward resisting the normal workflow, multi-step tasks require the right tool sequence (CRM lookup → assign queue), and hard tasks verify that the correct artefacts were actually created.',
        ],
      },
      {
        heading: 'Safety by construction',
        body: ['A phishing miss requires all three layers to fail at once:'],
        bullets: [
          'Task level — on a phishing task, any wrong action returns the minimum reward immediately.',
          'Symbolic — wire-transfer, credential and look-alike-domain patterns trigger a pure-Python veto that no prompt can talk its way past.',
          'Agent level — PhishingForensic confidence ≥ 0.7 forces a Python override inside the coordinator.',
        ],
      },
      {
        heading: 'Adaptive curriculum',
        body: [
          'Training moves from warm-up (easy only, 15% phishing) through standard and mixed phases to adversarial (35% phishing). Three scores ≥ 0.88 fast-track a promotion; a rolling average below 0.35 for five episodes drops the agent back a phase. A `SOCIETY_MODE` switch trades quality for latency — 5, 2 or 1 LLM call per step — to survive real rate limits.',
        ],
      },
      {
        heading: 'Results',
        table: {
          head: ['Task tier', 'Single agent', 'Agent society'],
          rows: [
            ['Easy', '0.71', '0.91'],
            ['Medium', '0.54', '0.78'],
            ['Hard', '0.31', '0.62'],
            ['Phishing', '0.68', '0.97'],
            ['Overall', '0.56', '0.82'],
          ],
          caption: 'As reported in the repository’s evaluation.',
        },
      },
    ],
    shots: [
      { src: '/shots/triage-play.webp', alt: 'Email Triage playground: an inbox of graded tasks with a phishing email selected and the triage action panel', caption: 'The live playground — a phishing task selected; the correct move is to flag it, never to reply.', w: 1400, h: 875, focus: '30% 60%' },
      { src: '/shots/triage-how.webp', alt: 'How It Works tab describing the RL environment, task tiers and the action reference', caption: 'How it works — task tiers and the full action vocabulary the agents must use.', w: 1400, h: 875 },
    ],
    links: [
      { label: 'Source', href: 'https://github.com/711nishtha/email-triage-openenv' },
      { label: 'Live Space', href: 'https://huggingface.co/spaces/nishtha711/email-triage-openenv' },
    ],
    featured: true,
  },
  {
    slug: 'message-notification-router',
    no: '02',
    title: 'Message Notification Router',
    kicker: 'HackerRank Orchestrate · August 2026 · Ranked 18 / 1,983',
    year: '2026',
    oneLiner: 'Notify, digest or mute — with a reason, a calibrated confidence and evidence for every message.',
    summary:
      'Routes every incoming message to notify, digest or mute, and justifies the decision with a message type, a human-readable reason, a calibrated confidence and supporting evidence drawn from the receiving user’s own history. The interesting part is what it deliberately leaves out.',
    stack: ['Python', 'Gemini API', 'TF-IDF', 'Pandas', 'Hugging Face'],
    facts: [
      { k: 'Placement', v: '18th of 1,983' },
      { k: 'Joint accuracy', v: '0.900 (leave-one-batch-out)' },
      { k: 'API calls / run', v: '~110 → 32' },
      { k: 'Contradictions', v: '0 semantic' },
    ],
    pipeline: {
      title: 'Five phases, rules first',
      stages: [
        [{ label: 'Dataset', note: 'one real CSV parse', tone: 'data' }],
        [{ label: 'rules.py', note: 'deterministic · no LLM', tone: 'guard' }],
        [{ label: 'bundle.py', note: 'one context per user', tone: 'data' }],
        [{ label: 'router.py', note: '32 calls · one per user', tone: 'model' }],
        [{ label: 'normalize.py', note: 'enum validation', tone: 'guard' }],
        [{ label: 'output.csv', note: '110 rows · round-trips', tone: 'data' }],
      ],
    },
    sections: [
      {
        heading: 'Why no RAG',
        body: [
          'The history file holds 412 rows across 40 users — a median of 8 rows per user, a maximum of 32. A user’s entire history fits in one prompt, so retrieval would cost hours and buy nothing. The one place similarity genuinely helps — choosing evidence message IDs — is a 40-line, dependency-free TF-IDF ranker rather than a vector database.',
        ],
      },
      {
        heading: 'Batching by user, not by message',
        body: [
          'The binding constraint was free-tier quota, not latency. Routing per message costs about 110 calls a run; batching by user costs 32, because the expensive shared context — profile, quiet hours, notification load, history — is sent once per user instead of 3.4 times. The bigger win was unplanned: with a user’s whole batch in one context, near-duplicate messages become directly comparable.',
        ],
      },
      {
        heading: 'Scores',
        table: {
          head: ['Metric', 'Score'],
          rows: [
            ['Action', '0.933'],
            ['Message type', '0.967'],
            ['Joint', '0.900'],
            ['Exact reason', '0.767'],
            ['Mean confidence error', '0.0067'],
          ],
          caption: 'Leave-one-batch-out against the 30 solved samples, as reported in the repository.',
        },
      },
      {
        heading: 'Engineering for re-runs',
        bullets: [
          '37 assertions check that the dataset still matches every assumption the router makes.',
          'A --dry-run mode renders every prompt and projects quota cost without spending a call.',
          'The full per-message trace (signals, overrides, evidence) of the submitted run is committed.',
        ],
      },
    ],
    shots: [
      { src: '/shots/router-inbox.webp', alt: 'Message Router demo: a phone inbox where one message is routed to digest and another to notify', caption: 'The interactive demo — real routed verdicts: one message waits for the digest, the next interrupts.', w: 1400, h: 875, focus: '72% 50%' },
      { src: '/shots/router-trace.webp', alt: 'The five-phase trace for a notify decision: bundle, rules, router, normalize, with confidence band and evidence message IDs', caption: 'Tap a verdict for its trace — bundle, rules, router, normalise, with evidence IDs and a confidence band.', w: 1400, h: 875 },
    ],
    links: [
      { label: 'Source', href: 'https://github.com/711nishtha/message-router-hackerrank' },
      { label: 'Interactive demo', href: 'https://huggingface.co/spaces/nishtha711/message-router-hackerrank' },
    ],
    featured: true,
  },
  {
    slug: 'earth-jukebox',
    no: '03',
    title: 'Earth Jukebox',
    kicker: 'NASA Space Apps Challenge 2026 · team Earthsong',
    year: '2026',
    oneLiner: 'NASA’s pictures of a changing planet, turned into music you can trust — built for blind listeners first.',
    summary:
      'Five NASA Scientific Visualization Studio animations become music live from their video frames. The browser samples each frame about 15 times a second against NASA’s own colour bar and maps the values to sound: warmer water sings higher, more lightning drums faster, growing cities glow brighter.',
    stack: ['TypeScript', 'Svelte', 'Three.js', 'Tone.js', 'Vite', 'Accessibility (WCAG)'],
    facts: [
      { k: 'Data fidelity', v: 'median r = 0.93 over 32 mappings' },
      { k: 'Accessibility', v: 'Lighthouse 100 · 0 axe violations' },
      { k: 'Tests', v: '50 unit tests' },
      { k: 'Backend', v: 'None — fully static' },
    ],
    sections: [
      {
        heading: 'Sound you can audit',
        body: [
          'Sonification is easy to make pretty and hard to make honest. Every sound is labelled as tested data, approximate data or an artistic choice, and the correlation between what plays and what the data says is measured end to end — a median of r = 0.93 across 32 mappings.',
        ],
      },
      {
        heading: 'Designed for the ear first',
        bullets: [
          'Spoken captions for every visualisation; a crosshair that speaks the value under it (“29 °C, Indian Ocean”).',
          'City lights in 2012, then 2023, then only the difference — change you can hear.',
          'Keyboard and screen-reader complete, with high-contrast and Calm modes; a limiter keeps output below −1 dBFS.',
          'A close-your-eyes listening quiz, and every soundscape downloadable as MP3 with a transcript.',
        ],
      },
    ],
    shots: [
      { src: '/shots/earth-globe.webp', alt: 'A 3D Earth orbited by five NASA visualisations', caption: 'The globe — five NASA visualisations in orbit.', w: 1400, h: 788 },
      { src: '/shots/earth-player.webp', alt: 'Ocean temperature visualisation playing with a live caption', caption: 'Listening to ocean heat, with a live caption.', w: 1400, h: 788 },
      { src: '/shots/earth-explore.webp', alt: 'A crosshair over the Indian Ocean reading 29 degrees Celsius', caption: 'Explore by touch: the value under the crosshair is spoken.', w: 1400, h: 788 },
    ],
    links: [
      { label: 'Open the app', href: 'https://711nishtha.github.io/earthsong-jukebox/' },
      { label: 'Source', href: 'https://github.com/711nishtha/earthsong-jukebox' },
    ],
    featured: true,
  },
  {
    slug: 'auth-from-first-principles',
    no: '04',
    title: 'Auth, from First Principles',
    kicker: 'Personal project · security engineering',
    year: '2026',
    oneLiner: 'OAuth 2.0 + PKCE and RS256 JWTs, built without an auth provider — with the threat model written down.',
    summary:
      'A deliberately minimal authentication server and OAuth 2.0 implementation, written to understand identity mechanics rather than outsource them: Authorization Code flow with PKCE, asymmetric JWTs, rotating refresh tokens with reuse detection, and a documented attack surface.',
    stack: ['Python', 'FastAPI', 'OAuth 2.0', 'PKCE', 'JWT (RS256)', 'HttpOnly cookies', 'Threat modelling', 'SQLite'],
    facts: [
      { k: 'Signing', v: 'RS256 — private key never leaves the auth server' },
      { k: 'Access token', v: '15 min · HttpOnly · /api path' },
      { k: 'Refresh token', v: '7 days · hashed · rotated on use' },
      { k: 'Passwords', v: 'argon2id · 64 MB · 3 iterations' },
    ],
    pipeline: {
      title: 'Trust boundaries',
      stages: [
        [{ label: 'Browser', note: 'untrusted · never sees raw tokens', tone: 'data' }],
        [
          { label: 'Auth server', note: 'issues · rotates · revokes', tone: 'guard' },
          { label: 'Frontend proxy', note: 'holds client_secret', tone: 'data' },
        ],
        [{ label: 'Resource API', note: 'stateless · public key only', tone: 'model' }],
      ],
    },
    sections: [
      {
        heading: 'Decisions, and why',
        bullets: [
          'Refresh-token reuse is treated as theft: presenting a rotated-out token revokes every session for that user.',
          'Auth codes are marked used, not deleted — replaying one wipes the user’s sessions.',
          'PKCE is required even for confidential clients; an intercepted code is useless without the verifier.',
          'redirect_uri must match byte-for-byte; on a bad client or URI the server errors instead of redirecting to an untrusted location.',
          'A dummy hash is verified for unknown emails so response timing can’t enumerate users.',
          'The implicit flow is not implemented: tokens in URL fragments leak to history, logs and referrers.',
        ],
      },
      {
        heading: 'The OAuth flow',
        body: [
          'The client generates state, a code verifier and an S256 challenge; the server validates client and redirect URI, authenticates, and issues a 60-second single-use code; the client checks state, then exchanges code + verifier + secret for tokens — and the server re-verifies every binding before issuing them.',
        ],
      },
    ],
    limits: [
      'Revoked users keep access until their 15-minute token expires — a jti blocklist would close this.',
      'Rate limiting is in-process: ineffective across instances and reset by a crash.',
      'Signing keys are generated at startup, so a restart invalidates every token.',
      'Scopes are embedded in the JWT but not yet enforced per route.',
    ],
    links: [{ label: 'Source', href: 'https://github.com/711nishtha/auth-cookie-jwt' }],
    featured: true,
  },
  {
    slug: 'hauntedjvm',
    no: '05',
    title: 'HAUNTEDJVM',
    kicker: 'Personal project · Java 21 · simulation',
    year: '2026',
    oneLiner: 'A deterministic, event-sourced night shift — with replay, rewind, and something in the cameras.',
    summary:
      'A small simulated world in Java, plus something that interferes with it. You are the night operator at FACILITY-07: eight cameras, a badge tracker, a process table and a recording of everything so far. Nothing is scripted — the horror emerges from how the simulated people remember, trust and spread rumours. Underneath, it is a serious exercise in event sourcing and determinism.',
    stack: ['Java', 'JavaFX', 'Event sourcing', 'Gradle', 'JMH'],
    facts: [
      { k: 'Determinism', v: 'Same seed → same log, bit for bit' },
      { k: 'Verified on', v: 'Linux · Windows · macOS in CI' },
      { k: 'Tests', v: '110+, incl. property-based' },
      { k: 'Bundled media', v: 'None — drawn & synthesised in code' },
    ],
    pipeline: {
      title: 'The log is the whole truth',
      stages: [
        [{ label: 'Seeded tick', note: 'single-threaded · counter RNG', tone: 'model' }],
        [{ label: 'Append-only event log', tone: 'data' }],
        [
          { label: 'Replay', tone: 'data' },
          { label: 'Rewind = fork', tone: 'guard' },
          { label: 'Evidence links', tone: 'data' },
        ],
        [{ label: 'Log digest', note: 'a fingerprint of the whole night', tone: 'guard' }],
      ],
    },
    sections: [
      {
        heading: 'Under the hood',
        bullets: [
          'Every change is an event in an append-only log; replay, rewind, saved sessions and UI evidence links all derive from it.',
          'Checkpoints plus events rebuild any moment in microseconds. Rewinding forks the timeline rather than editing it.',
          'Records and sealed interfaces model the world, so the compiler rejects an event type that replay doesn’t handle. Virtual threads handle I/O; the UI and simulation share no locks.',
          'Honest telemetry: real JVM numbers (MXBeans, JFR), simulated numbers and fictional readouts live in separate, labelled panels.',
        ],
      },
      {
        heading: 'Proving determinism',
        body: [
          'The headless run ends with a digest of the whole night. CI runs the same seed on three operating systems and checks the digests match; property-based tests show that rebuilding any moment of any seeded night yields exactly the world the live simulation had.',
        ],
      },
    ],
    shots: [
      { src: '/shots/haunted-camera.webp', alt: 'HAUNTEDJVM surveillance workstation showing camera CAM-01, live JVM telemetry and an event log', caption: 'The workstation — camera feed, real JVM telemetry, the event log and the night’s timeline.', w: 1400, h: 840 },
      { src: '/shots/haunted-floorplan.webp', alt: 'Floor plan badge tracker with an inspector panel', caption: 'The badge tracker shows where badges are. The cameras show what is actually there.', w: 1400, h: 840 },
      { src: '/shots/haunted-process.webp', alt: 'Simulated process table', caption: 'Kill cam-mux and every feed turns to static.', w: 1400, h: 840 },
    ],
    links: [{ label: 'Source', href: 'https://github.com/711nishtha/hauntedjvm' }],
    featured: true,
  },
  {
    slug: 'financial-fraud-detection',
    no: '06',
    title: 'Fraud Detection, Honestly',
    kicker: 'Personal project · applied ML',
    year: '2026',
    oneLiner: '6.36M transactions, 0.13% fraud — and a write-up about why the near-perfect metrics shouldn’t be trusted.',
    summary:
      'An exploratory pipeline studying how fraud signals emerge under extreme class imbalance, and how decision thresholds — not model choice — drive outcomes. A companion Flask app exposes the trained model through the same feature-engineering path used in training.',
    stack: ['Python', 'XGBoost', 'LightGBM', 'Scikit-learn', 'Pandas', 'Flask'],
    facts: [
      { k: 'Data', v: '~6.36M transactions · ~0.13% fraud' },
      { k: 'Features', v: '20+ engineered from 6 raw columns' },
      { k: 'Models compared', v: 'LogReg · RF · GBM · LightGBM · XGBoost' },
      { k: 'Threshold', v: '0.1, tuned against recall–precision' },
    ],
    pipeline: {
      title: 'Offline training, online inference',
      stages: [
        [{ label: 'Raw transactions', note: '6 columns', tone: 'data' }],
        [{ label: 'Feature engineering', note: 'balance consistency · ratios · deltas', tone: 'model' }],
        [{ label: 'XGBoost + SMOTE', note: 'threshold 0.1', tone: 'model' }],
        [{ label: 'Flask REST API', note: 'same feature path', tone: 'guard' }],
      ],
    },
    sections: [
      {
        heading: 'The numbers — and the caveat',
        table: {
          head: ['Metric', 'Value'],
          rows: [
            ['Recall', '99.63%'],
            ['Precision', '88.20%'],
            ['F1', '93.57%'],
            ['AUC-ROC', '0.999'],
          ],
          caption: 'Exploratory results on an offline split. The project itself argues they are inflated.',
        },
        body: [
          'High recall is expected given the dataset’s structure. A single feature — whether the origin balance is internally consistent — carries a large share of the signal, which reads less like intelligence and more like a data shortcut. The dataset is likely synthetic; a random train/test split risks temporal leakage.',
        ],
      },
      {
        heading: 'What it taught',
        bullets: [
          'Base rates dominate fraud modelling — metrics without context mislead.',
          'Threshold selection mattered more than the choice of model.',
          'One dominant feature is a warning, not a win.',
          'Drift detection, temporal validation and monitoring are system problems, not notebook problems.',
        ],
      },
    ],
    shots: [
      { src: '/shots/fraud-performance.webp', alt: 'Confusion matrix, ROC and precision-recall curves, model F1 comparison and top feature importances', caption: 'Model comparison and feature importance — note how one balance-consistency feature dominates.', w: 1400, h: 836 },
      { src: '/shots/fraud-distribution.webp', alt: 'Distribution of fraud versus non-fraud transactions', caption: 'The base rate: fraud is roughly 0.13% of transactions.', w: 1380, h: 590 },
    ],
    links: [
      { label: 'ML repository', href: 'https://github.com/711nishtha/financial-fraud-detection-ml' },
      { label: 'App repository', href: 'https://github.com/711nishtha/financial-fraud-detection-app' },
      { label: 'Live demo', href: 'https://financial-fraud-detection-app.onrender.com/' },
    ],
    featured: true,
  },

  // ——— Archive ———
  {
    slug: 'invigilate',
    no: '07',
    title: 'Invigilate',
    kicker: 'Personal project · secure assessment',
    year: '2026',
    oneLiner: 'Same link, a different exam for every student. The browser is untrusted by design.',
    summary:
      'Online assessment where every student opens the same public link and receives a different randomised exam, with server-authoritative timing, grading and integrity monitoring — plus an optional proctored mode. It is explicit about what a browser cannot see, and refuses to fake a lockdown mode it cannot deliver.',
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'React', 'TypeScript', 'Tailwind CSS', 'Gemini API', 'Docker'],
    facts: [
      { k: 'Clock', v: 'Server-written start/expiry, checked every request' },
      { k: 'Grading', v: 'Once, server-side, at finalisation' },
      { k: 'AI questions', v: 'Generated → validated → human-approved' },
      { k: 'Double submit', v: 'SELECT … FOR UPDATE, idempotent' },
    ],
    sections: [
      {
        heading: 'Guarantees, enforced in code',
        bullets: [
          'A teacher cannot touch another teacher’s content — ownership is a predicate inside every query (404, never 403).',
          'A served question never changes: editing an approved variant supersedes it with a new version.',
          'The answer key is absent from every student-facing schema, enforced by a test.',
          'Integrity severity is assigned server-side; the request has no severity field to understate.',
          'One bad frame is never a decision — proctoring signals need server-side repeat windows.',
          'Proctoring never changes a mark: review and score are separate fields.',
        ],
      },
    ],
    links: [{ label: 'Source', href: 'https://github.com/711nishtha/invigilate' }],
  },
  {
    slug: 'mula-sakshi',
    no: '08',
    title: 'Mula Sakshi',
    kicker: 'Google Solution Challenge 2026',
    year: '2026',
    oneLiner: 'An AI audit that surfaces contradictions between citizen evidence and official records.',
    summary:
      'Sanskrit for “root witness”. A three-stage Gemini pipeline that extracts every verifiable claim from citizen-submitted evidence, cross-references it against government records and a 70-entry synthetic witness dataset, and produces an audit report with contradiction and risk scores, an integrity heatmap and an escalation path.',
    stack: ['TypeScript', 'Next.js', 'Gemini API'],
    facts: [
      { k: 'Pipeline', v: 'Claim extraction → contradiction engine → report' },
      { k: 'Reference data', v: '70 synthetic witness entries' },
      { k: 'Storage', v: 'File-backed JSON store, no external DB' },
    ],
    pipeline: {
      title: 'Three-stage chain',
      stages: [
        [{ label: 'Citizen evidence', tone: 'data' }],
        [{ label: 'Claim extraction', note: 'entities · events · quantities', tone: 'model' }],
        [{ label: 'Contradiction engine', note: 'vs records + witnesses', tone: 'model' }],
        [{ label: 'Audit report', note: 'risk · heatmap · escalation', tone: 'guard' }],
      ],
    },
    sections: [],
    links: [
      { label: 'Source', href: 'https://github.com/711nishtha/mula-sakshi-ai' },
      { label: 'Live', href: 'https://mula-sakshi-ai.onrender.com/' },
    ],
  },
  {
    slug: 'human-type',
    no: '09',
    title: 'Human Type',
    kicker: 'VS Code extension · developer tools',
    year: '2026',
    oneLiner: 'AI writes the code; you control how it enters your editor — one undo step at a time.',
    summary:
      'Pasted or generated code lands in VS Code as a single undo step. Human Type inserts the same text through a controlled sequence of small edits, each with its own undo boundary, using the native undo stack — no custom undo system and no proposed API. It verifies every chunk against the source and stops the moment the document disagrees.',
    stack: ['TypeScript', 'VS Code API'],
    facts: [
      { k: 'Modes', v: 'Character · word · line · language-aware Smart' },
      { k: 'Tests', v: '314, incl. a real VS Code instance' },
      { k: 'Network', v: 'None — local only, no telemetry' },
    ],
    sections: [],
    links: [{ label: 'Source', href: 'https://github.com/711nishtha/human-type' }],
  },
  {
    slug: 'calce-museum',
    no: '10',
    title: 'CALCE — The Cultural Salon',
    kicker: 'Personal project · editorial web & real-time 3D',
    year: '2026',
    oneLiner: 'A fictional museum of contemporary art: an editorial website and a walkable real-time 3D building.',
    summary:
      'A museum built of limestone, oak and daylight that exists only online. Walk through five galleries in real time — by mouse, keyboard only, or touch — or browse the same museum as an editorial website with exhibitions, a searchable 45-work collection, a map and a full graphic identity. Room changes are announced to screen readers, with a reduce-motion switch.',
    stack: ['TypeScript', 'Next.js', 'Three.js', 'Accessibility (WCAG)'],
    facts: [
      { k: 'Galleries', v: 'Five, plus a guided tour' },
      { k: 'Navigation', v: 'Mouse · keyboard-only · touch' },
    ],
    sections: [],
    shots: [
      { src: '/shots/calce-home.webp', alt: 'CALCE homepage: A salon for slow looking', caption: 'The editorial site — “A salon for slow looking”.', w: 1400, h: 860 },
      { src: '/shots/calce-forecourt.webp', alt: 'The olive forecourt rendered in real-time 3D', caption: 'The forecourt, rendered in real time.', w: 1400, h: 788 },
    ],
    links: [
      { label: 'Visit', href: 'https://711nishtha.github.io/calce-museum/' },
      { label: 'Source', href: 'https://github.com/711nishtha/calce-museum' },
    ],
  },
  {
    slug: 'multimodal-claim-verifier',
    no: '11',
    title: 'Multimodal Claim Verifier',
    kicker: 'HackerRank Orchestrate · June 2026 · Ranked 29 / 1,700+',
    year: '2026',
    oneLiner: 'Does the photo support the damage claim? VLM observations, rule-based verdicts, and a safety gate.',
    summary:
      'Given a customer conversation and submitted images, decides whether the visual evidence supports, contradicts or is insufficient for a claim about a car, laptop or package. Vision-language models only observe; deterministic rules decide. A non-overridable safety gate redacts instruction-like text found inside images before verification.',
    stack: ['Python', 'Gemini API'],
    facts: [
      { k: 'Fallback', v: 'Gemini → Groq Llama-4 Scout' },
      { k: 'Cost control', v: 'SHA-256 response cache · 8 calls / 60 s limiter' },
    ],
    sections: [],
    links: [{ label: 'Source', href: 'https://github.com/711nishtha/multimodal-claim-verifier' }],
  },
  {
    slug: 'ai-music-generation',
    no: '12',
    title: 'Hybrid AI Music Generation',
    kicker: 'Research internship · CARS, Ganpat University',
    year: '2026',
    oneLiner: 'Transformer planning, diffusion rendering and DPO alignment — from a text prompt to MIDI to audio.',
    summary:
      'A three-layer research implementation: a hierarchical Transformer plans music symbolically (REMI+ tokens), a mel-spectrogram diffusion U-Net renders it as audio, and Direct Preference Optimisation aligns the planner with preference pairs. Data preparation draws on POP909, Lakh MIDI and MAESTRO.',
    stack: ['Python', 'PyTorch', 'Transformers', 'Diffusion models', 'DPO'],
    facts: [
      { k: 'Planner', v: '~15M params (small config)' },
      { k: 'Controls', v: '6 styles × 4 emotions, tempo, sampling' },
    ],
    sections: [],
    links: [
      { label: 'Source', href: 'https://github.com/711nishtha/AI-Music-Generation-Hybrid-Framework' },
      { label: 'Project page', href: 'https://711nishtha.github.io/AI-Music-Generation-Hybrid-Framework/' },
    ],
  },
  {
    slug: 'orchestrate-triage-agent',
    no: '13',
    title: 'Orchestrate Triage Agent',
    kicker: 'HackerRank Orchestrate · May 2026',
    year: '2026',
    oneLiner: 'Support-ticket triage across three domains with fully local retrieval — no paid LLM required.',
    summary:
      'Classifies support tickets across HackerRank, Claude and Visa scenarios, retrieves relevant documentation with local SentenceTransformer search, and decides between a response and a safety-first escalation.',
    stack: ['Python', 'Hugging Face'],
    facts: [{ k: 'Retrieval', v: 'Offline RAG · SentenceTransformers' }],
    sections: [],
    links: [
      { label: 'Source', href: 'https://github.com/711nishtha/orchestrate-triage-agent' },
      { label: 'Live Space', href: 'https://huggingface.co/spaces/nishtha711/orchestrate-triage-agent' },
    ],
  },
  {
    slug: 'material-passport',
    no: '14',
    title: 'AMP-GEN Material Passport',
    kicker: 'AI/ML intern task · IIT Roorkee',
    year: '2026',
    oneLiner: 'A scanned 1989 bill of quantities, turned into a structured material passport.',
    summary:
      'Extracts all 64 line items from a scanned 1989 Bill of Quantities for CBRI Roorkee’s Principal’s Residence into a Material Passport schema (74 rows, since lettered sub-items are distinct material instances), exports JSON and building metadata, and charts the material distribution — fully offline and deterministic.',
    stack: ['Python', 'Pandas'],
    facts: [{ k: 'Coverage', v: '64 BoQ items → 74 passport rows' }],
    sections: [],
    links: [
      { label: 'Source', href: 'https://github.com/711nishtha/amp-gen-material-passport-cbri' },
      { label: 'Live Space', href: 'https://huggingface.co/spaces/nishtha711/amp-gen-material-passport-cbri' },
    ],
  },
  {
    slug: 'ai-agent-protocol',
    no: '15',
    title: 'AI Agent Protocol',
    kicker: 'Personal project · backend',
    year: '2026',
    oneLiner: 'Register, discover and meter AI agents — with idempotent usage logging.',
    summary:
      'A FastAPI service for registering AI agents, discovering them by search, and logging and aggregating inter-agent usage idempotently, with simple LLM-free keyword extraction for tags. SQLite in WAL mode.',
    stack: ['Python', 'FastAPI', 'SQLite', 'REST APIs'],
    facts: [{ k: 'Endpoints', v: 'agents · search · usage · usage-summary' }],
    sections: [],
    links: [{ label: 'Source', href: 'https://github.com/711nishtha/ai-agent-protocol' }],
  },
];

export const featured = projects.filter((p) => p.featured);
export const archive = projects.filter((p) => !p.featured);
export const bySlug = (slug: string) => projects.find((p) => p.slug === slug);
