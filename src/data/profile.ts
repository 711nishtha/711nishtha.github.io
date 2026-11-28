// Every fact here is sourced from Nishtha's resume (Aug 2026), LinkedIn screenshots,
// or her public GitHub repositories. Nothing is inferred or invented.

export const profile = {
  name: 'Nishtha Sharma',
  first: 'Nishtha',
  last: 'Sharma',
  pronouns: 'she/her',
  headline: 'Computer Science undergraduate · Data & ML systems',
  location: 'Gujarat, India',
  timezone: 'Asia/Kolkata',
  email: 'nishthasharma70311@gmail.com',
  education: {
    school: 'Institute of Computer Technology, Ganpat University',
    degree: 'B.Tech, Computer Science & Engineering',
    specialisation: 'Big Data & Analytics (IBM partnership)',
    years: '2025 — 2029',
    grade: 'CGPA 9.21 / 10',
  },
  school: {
    name: 'Tapovan International School',
    detail: 'Class XII, CBSE (PCM) — 89.8% · Award of Excellence',
    years: '2021 — 2025',
  },
  // Her own words, from the LinkedIn About section.
  intro:
    'I build things at the intersection of ML systems and backend engineering — agents, retrieval pipelines, auth infrastructure, and deployed models.',
  creed: 'I care about systems that fail loudly rather than silently.',
  seeking:
    'Open to engineering and research internships in ML infrastructure, agent systems, and applied AI.',
  interests: [
    'Data Science',
    'Artificial Intelligence',
    'Machine Learning',
    'Big Data & Analytics',
    'Software Engineering',
    'UI / UX Design',
  ],
} as const;

export const links = [
  { label: 'GitHub', handle: '711nishtha', href: 'https://github.com/711nishtha' },
  { label: 'LinkedIn', handle: 'in/nishtha711', href: 'https://www.linkedin.com/in/nishtha711/' },
  { label: 'Hugging Face', handle: 'nishtha711', href: 'https://huggingface.co/nishtha711' },
  { label: 'LeetCode', handle: '711nini', href: 'https://leetcode.com/u/711nini/' },
] as const;

export type Experience = {
  org: string;
  role: string;
  kind: string;
  dates: string;
  place: string;
  points: string[];
  link?: { label: string; href: string };
};

export const experience: Experience[] = [
  {
    org: 'GirlScript Summer of Code 2026',
    role: 'Open Source Contributor — AI / Agents track',
    kind: 'Part-time · Remote',
    dates: 'May — Aug 2026',
    place: 'Remote',
    points: [
      'Ranked in the top 2% of 48,000+ contributors (global rank 511) with 13 merged pull requests across critical, advanced and intermediate difficulty levels.',
      'Resolved complex multi-branch merge conflicts in Harmonic Resonance Forest, a physics-inspired ML classification framework — combining vectorised NumPy broadcasting with O(N) argpartition to speed up KNN distance computation in _predict_proba_cpu.',
      'Identified and reported a silent prediction-corruption bug affecting every CPU-only deployment.',
      'Implemented new units (GoldenPhiUnit, GravityPotentialUnit) for the HRF-Engine extension under active maintainer review.',
    ],
  },
  {
    org: 'FLAME Research Foundation',
    role: 'Research Assistant — Literature Review & Editorial Support',
    kind: 'Internship · Remote',
    dates: 'Jun 2026',
    place: 'Gujarat, India',
    points: [
      'Ran systematic literature screening and full-text verification for a PRISMA-ScR review on continuous chelation in endodontic irrigation — 90+ records evaluated, 24 studies included.',
      'Built structured evidence-extraction matrices, bibliographic audits and PRISMA reconciliation documentation for journal submission.',
      'Verified references (DOIs / PMIDs), audited duplicates and handled editorial QA across multiple manuscript revisions, working directly with the Principal Investigator.',
    ],
  },
  {
    org: 'Centre for Advanced Research Studies, Ganpat University',
    role: 'Research Intern — AI Music Generation',
    kind: 'Internship · Hybrid',
    dates: 'Jan — Apr 2026',
    place: 'Gujarat, India',
    points: [
      'Reviewed 100+ research papers on generative music, spanning Transformer-based symbolic models and diffusion-based audio synthesis.',
      'Designed a hybrid Transformer + diffusion architecture with DPO preference alignment and built the full pipeline from text prompt to MIDI to waveform.',
      'Investigated long-range coherence and the architectural trade-offs of working under compute constraints.',
    ],
    link: { label: 'Implementation', href: 'https://github.com/711nishtha/AI-Music-Generation-Hybrid-Framework' },
  },
];

export type Recognition = { figure: string; unit: string; title: string; detail: string; href?: string };

export const recognition: Recognition[] = [
  {
    figure: 'Finalist',
    unit: 'Grand Finale',
    title: 'Meta PyTorch OpenEnv Hackathon 2026',
    detail: 'Email-triage agent society selected for the Grand Finale.',
    href: 'https://github.com/711nishtha/email-triage-openenv',
  },
  {
    figure: '18',
    unit: '/ 1,983',
    title: 'HackerRank Orchestrate — August 2026',
    detail: 'Message notification router.',
    href: 'https://github.com/711nishtha/message-router-hackerrank',
  },
  {
    figure: 'Top 2%',
    unit: 'rank 511',
    title: 'GirlScript Summer of Code 2026',
    detail: 'Of 48,000+ contributors · 13 merged PRs.',
  },
  {
    figure: '29',
    unit: '/ 1,700+',
    title: 'HackerRank Orchestrate — June 2026',
    detail: 'Multimodal claim verifier.',
    href: 'https://github.com/711nishtha/multimodal-claim-verifier',
  },
];

export type Cert = { title: string; issuer: string; date: string; href?: string };

export const certifications: Cert[] = [
  { title: 'Introduction to Red Hat OpenShift AI (AI262F)', issuer: 'Red Hat', date: 'Aug 2025', href: 'https://www.credly.com/badges/d67fb2d2-bac9-4be9-873a-99f1e91f2749/public_url' },
  { title: 'Red Hat System Administration II (RH134)', issuer: 'Red Hat', date: 'Aug 2025', href: 'https://www.credly.com/badges/e4955add-8a41-451a-b4bd-e90de7275fb0/public_url' },
  { title: 'Red Hat System Administration I (RH124)', issuer: 'Red Hat', date: 'Aug 2025', href: 'https://www.credly.com/badges/09bac9a5-edb9-4517-b163-62b44af72549/public_url' },
  { title: 'Getting Started with Linux Fundamentals (RH104)', issuer: 'Red Hat', date: 'Aug 2025', href: 'https://www.credly.com/badges/a87de530-b9c5-4f7f-88ae-b89459b32bec/public_url' },
  { title: 'Big Data Foundations — Level 1', issuer: 'IBM', date: 'Aug 2025', href: 'https://www.credly.com/badges/796dfeaa-2a2d-44c6-917a-6bc2beb3d8bd/public_url' },
  { title: 'Data Science Foundations — Level 1', issuer: 'IBM', date: 'Sep 2025', href: 'https://www.credly.com/badges/5ebe9eb1-354f-4c77-a523-183ebf65a0f5/public_url' },
  { title: 'IBM Cloud Essentials', issuer: 'IBM', date: 'Sep 2025', href: 'https://www.credly.com/badges/4ddcc9d4-964d-4561-be3b-b432f95d0901/public_url' },
  { title: 'Computer Vision App with Azure Cognitive Services', issuer: 'Microsoft', date: 'Aug 2025' },
];

// Grouping follows the resume's Technical Skills block.
export const toolkit: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'Java', 'C++', 'C', 'SQL'] },
  { group: 'ML & AI', items: ['PyTorch', 'Scikit-learn', 'XGBoost', 'LightGBM', 'Transformers', 'Diffusion models', 'DPO', 'GRPO', 'Multi-agent systems', 'Gemini API'] },
  { group: 'Backend & systems', items: ['FastAPI', 'Flask', 'Node.js', 'REST APIs', 'SQLite', 'PostgreSQL'] },
  { group: 'Auth & security', items: ['OAuth 2.0', 'PKCE', 'JWT (RS256)', 'Threat modelling', 'HttpOnly cookies'] },
  { group: 'Data & tooling', items: ['Pandas', 'NumPy', 'Jupyter', 'Docker', 'Git', 'Hugging Face'] },
  { group: 'Interface', items: ['React', 'Next.js', 'Svelte', 'Three.js', 'Tailwind CSS', 'Accessibility (WCAG)'] },
];
