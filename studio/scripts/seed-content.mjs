#!/usr/bin/env node
// Seed script — migrates the portfolio's hardcoded content (index.html) into Sanity.
//
// Idempotent: deterministic _ids + createOrReplace, so re-runs never duplicate.
// NOTE: createOrReplace OVERWRITES any Studio edits to these seeded docs on re-run.
//
// Usage (from the studio/ directory):
//   1. Create a write token: Sanity dashboard → API → Tokens → "+ Add API token"
//      (Editor permissions) → copy it.
//   2. Add it to studio/.env:   SANITY_API_WRITE_TOKEN=sk...
//   3. Run:
//        node --env-file=.env scripts/seed-content.mjs
//   Dry-run (build + print the payload, no writes):
//        node scripts/seed-content.mjs --dry-run
//
// Resume content is reflected in experience, education, certification, skills
// and projects. Skipped on purpose: photo (Unsplash placeholders are not real
// assets — upload your own in Studio), adventureHighlight.

const DRY_RUN = process.argv.includes('--dry-run');

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'z67e015r';
const dataset = process.env.SANITY_STUDIO_DATASET || 'production';
const apiVersion = process.env.SANITY_API_VERSION || '2025-01-01';
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!DRY_RUN && !token) {
  console.error('✖ Missing SANITY_API_WRITE_TOKEN.\n  Add it to studio/.env (Sanity dashboard → API → Tokens), then run:\n  node --env-file=.env scripts/seed-content.mjs');
  process.exit(1);
}

// --- helpers -------------------------------------------------------------
let key = 0;
// Portable-text block. (Content uses plain paragraphs; the frontend renderer
// only emits <p>/<h2-4>, so bold/links are intentionally flattened.)
const pt = (text, style = 'normal') => ({
  _type: 'block',
  _key: `k${key++}`,
  style,
  markDefs: [],
  children: [{ _type: 'span', _key: `k${key++}`, text, marks: [] }],
});
const slug = (s) => ({ _type: 'slug', current: s });

// --- content (transcribed from index.html) -------------------------------
const docs = [
  // Site settings
  {
    _id: 'site-settings',
    _type: 'siteSettings',
    name: 'Simon Musa Imbeka',
    professionalTagline: 'Fullstack Developer | AI & Data Science | Mathematics & Computer Science Graduate',
    developerTagline: 'Hello my fellow dev 🌤 Let\'s build something awesome together!',
    about: 'When I\'m not coding, you\'ll find me exploring the world or pursuing my next adventure.',
    email: 'imbeka06@gmail.com',
    phone: '+254 757 059 907',
    githubUrl: 'https://github.com/imbeka06',
    linkedinUrl: 'https://www.linkedin.com/in/imbeka-musa-09a4ba277',
    instagramUrl: 'https://www.instagram.com/imbeka_musa',
  },

  // Professional experience (from resume)
  {
    _id: 'experience-1',
    _type: 'experience',
    title: 'IT & Marketing Lead',
    company: 'TamTech Tools Limited',
    startDate: 'June 2026',
    endDate: 'October 2026',
    highlights: [
      'Directed digital infrastructure and technical systems while bridging core software development with commercial operations',
      'Architected scalable backend services, designed and modeled relational database schemas, and engineered high-performance APIs for secure transactions',
      'Built, tested, and deployed responsive cross-platform web and mobile applications to power internal workflows and user interfaces',
      'Managed end-to-end website deployment, continuous feature updates, and routine maintenance to ensure platform uptime and security standards',
      'Structured product catalogs and digital assets to guarantee data consistency across systems',
      'Integrated digital marketing lead capture workflows that streamlined customer onboarding and software product adoption',
      'Engineered an offline-first admin dashboard with a cache-first strategy using Supabase + TanStack Query + Zustand, ensuring data consistency across screens and reducing DB reads by ~80%',
    ],
    order: 1,
  },
  {
    _id: 'experience-2',
    _type: 'experience',
    title: 'Machine Learning Engineer Intern',
    company: 'Future Interns',
    startDate: 'December 2025',
    endDate: 'February 2026',
    highlights: [
      'Assisted in developing and implementing machine learning models to analyze data and generate predictive insights',
      'Cleaned, preprocessed, and performed exploratory data analysis (EDA) on large datasets using Python and standard ML libraries',
      'Supported the training, testing, evaluation, and performance optimization of machine learning models',
      'Collaborated with teams to visualize research findings and document data-driven solutions for real-world problems',
    ],
    order: 2,
  },
  {
    _id: 'experience-3',
    _type: 'experience',
    title: 'Data Science & Analytics Intern',
    company: 'Future Interns',
    startDate: 'October 2025',
    endDate: 'December 2025',
    highlights: [
      'Collected, cleaned, and organized multi-source datasets to support organizational decision-making processes',
      'Conducted statistical analysis and built data visualizations to uncover actionable trends and operational patterns',
      'Developed executive dashboards and performance reports for both technical and non-technical stakeholders',
      'Evaluated predictive data models and supported database queries and pipeline workflows',
    ],
    order: 3,
  },
  {
    _id: 'experience-4',
    _type: 'experience',
    title: 'Software Development Intern',
    company: 'Agile Business Solutions',
    startDate: 'June 2025',
    endDate: 'August 2025',
    highlights: [
      'Analyzed and developed enterprise resource planning (ERP) systems utilizing C/AL and Microsoft Dynamics 365 Business Central',
      'Conducted system testing and quality assurance (QA) on custom enterprise software applications',
      'Engineered bespoke software solutions tailored to customer business requirements',
    ],
    order: 4,
  },
  {
    _id: 'experience-5',
    _type: 'experience',
    title: 'Clerical Officer & Teaching Assistant',
    company: 'Thika Road Baptist College',
    startDate: 'May 2022',
    endDate: 'July 2022',
    highlights: [
      'Managed document filing systems, general clerical workflows, and department communications',
      'Provided instructional and operational support to teaching staff in a fast-paced environment',
    ],
    order: 5,
  },

  // Education
  {
    _id: 'education-1',
    _type: 'education',
    degree: 'Bachelor of Science in Mathematics and Computer Science',
    institution: 'Jomo Kenyatta University of Agriculture and Technology (JKUAT)',
    startDate: '2022',
    endDate: '2026',
    notes: 'Specialization: Computer Science & Applied Mathematics',
    order: 1,
  },
  {
    _id: 'education-2',
    _type: 'education',
    degree: 'Kenya Certificate of Secondary Education (K.C.S.E)',
    institution: 'Lenana School',
    startDate: '2018',
    endDate: '2021',
    notes: 'Activities: Baseball player, sports enthusiast',
    order: 2,
  },

  // Certification
  {
    _id: 'certification-1',
    _type: 'certification',
    name: 'Certificate in Computer Assembly and Hardware Repair',
    issuer: 'JKUAT',
    date: '2022 – 2023',
    order: 1,
  },

  // Skill categories — recruiter (from resume)
  { _id: 'skill-recruiter-languages', _type: 'skillCategory', title: 'Languages', skills: ['Python', 'JavaScript', 'TypeScript', 'C', 'C++', 'R', 'SQL', 'AL (Application Language)'], group: 'recruiter', order: 1 },
  { _id: 'skill-recruiter-web', _type: 'skillCategory', title: 'Web & Frameworks', skills: ['React.js', 'Next.js 14 (App Router)', 'Node.js', 'Express.js', 'FastAPI', 'HTML5', 'CSS3', 'Tailwind CSS', 'D3.js'], group: 'recruiter', order: 2 },
  { _id: 'skill-recruiter-backend', _type: 'skillCategory', title: 'Backend & BaaS', skills: ['Supabase (PostgreSQL, Auth, Realtime, Storage)', 'RESTful APIs', 'Node.js API Routes'], group: 'recruiter', order: 3 },
  { _id: 'skill-recruiter-state', _type: 'skillCategory', title: 'State & Data Fetching', skills: ['Zustand', 'TanStack Query (React Query)', 'Offline-First Caching', 'Stale-while-revalidate'], group: 'recruiter', order: 4 },
  { _id: 'skill-recruiter-ai', _type: 'skillCategory', title: 'AI & Data Science', skills: ['PyTorch', 'Graph Neural Networks (GNN)', 'YOLOv8', 'Temporal Modeling', 'EDA'], group: 'recruiter', order: 5 },
  { _id: 'skill-recruiter-tools', _type: 'skillCategory', title: 'Databases & Tools', skills: ['PostgreSQL', 'MySQL', 'Neo4j', 'Git', 'GitHub', 'Linux', 'MATLAB'], group: 'recruiter', order: 6 },
  { _id: 'skill-recruiter-practices', _type: 'skillCategory', title: 'Engineering Practices', skills: ['Agile/Scrum', 'TDD', 'System Architecture', 'RESTful API Design', 'Performance Optimization & Caching'], group: 'recruiter', order: 7 },

  // Skill categories — developer
  { _id: 'skill-developer-frontend', _type: 'skillCategory', title: 'Frontend', skills: ['React.js', 'Next.js 14 (App Router)', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'D3.js'], group: 'developer', order: 1 },
  { _id: 'skill-developer-backend', _type: 'skillCategory', title: 'Backend', skills: ['Node.js', 'Express.js', 'FastAPI', 'RESTful APIs', 'Supabase', 'C', 'C++', 'Python', 'R'], group: 'developer', order: 2 },
  { _id: 'skill-developer-databases', _type: 'skillCategory', title: 'Databases', skills: ['PostgreSQL', 'MySQL', 'Neo4j', 'Supabase', 'SQL'], group: 'developer', order: 3 },
  { _id: 'skill-developer-devops', _type: 'skillCategory', title: 'DevOps & Tools', skills: ['Git', 'GitHub', 'Linux', 'MATLAB', 'Zustand', 'TanStack Query', 'Agile/Scrum', 'TDD'], group: 'developer', order: 4 },
  { _id: 'skill-developer-ai', _type: 'skillCategory', title: 'AI & Data', skills: ['PyTorch', 'Graph Neural Networks (GNN)', 'YOLOv8', 'Temporal Modeling', 'EDA', 'AL (Application Language)'], group: 'developer', order: 5 },

  // Featured projects
  {
    _id: 'project-hybrid-gnn-fraud-intel', _type: 'project',
    title: 'Hybrid GNN Fraud Intel',
    technologies: ['PyTorch Geometric', 'Neo4j', 'FastAPI', 'Graph Neural Networks'],
    description: 'A real-time hybrid GNN and ML framework to detect organized fraud rings and synthetic identities in mobile money ecosystems. Features a dynamic transaction graph engine. ⭐ 2 · 🍴 4',
    githubUrl: 'https://github.com/imbeka06/hybrid-gnn-fraud-intel',
    liveUrl: 'https://hybrid-gnn-fraud-intel.netlify.app/',
    image: {_type: 'image', asset: {_ref: 'image-95a397c55ebd606bd39132f72ab611e9d89a4738-1280x800-png'}},
    featured: true, order: 1,
  },
  {
    _id: 'project-civic-lens', _type: 'project',
    title: 'CIVIC LENS',
    technologies: ['FastAPI', 'React.js', 'D3.js', 'Graph Theory', 'Temporal Modeling'],
    description: 'An elite-tier, AI-powered political influence laboratory. Uses graph theory and temporal modeling to detect hidden funding alliances, measure political entrenchment, and simulate influence. ⭐ 1 · 🍴 3',
    githubUrl: 'https://github.com/imbeka06/CIVIC_LENS',
    liveUrl: 'https://civic-lenswatch.netlify.app/',
    image: {_type: 'image', asset: {_ref: 'image-a253f831781a9984914cc0717218ce0f0b4bee0a-1280x800-png'}},
    featured: true, order: 2,
  },
  {
    _id: 'project-research-assistant-system', _type: 'project',
    title: 'Research Assistant System',
    technologies: ['Python', 'AI Workflow Automation'],
    description: 'A Universal Research Assistant & Defense Simulator — an AI-powered research workflow system that helps students and researchers think, structure, and defend academic work without ghostwriting. ⭐ 1',
    githubUrl: 'https://github.com/imbeka06/Research-Assistant-System',
    liveUrl: 'https://imbeka-research-assistant-system.streamlit.app/',
    image: {_type: 'image', asset: {_ref: 'image-9bb0f2fd39c30b58db3ea23349931cdd6e59207a-1280x800-png'}},
    featured: true, order: 3,
  },
  {
    _id: 'project-equimeter', _type: 'project',
    title: 'Equimeter',
    technologies: ['Python', 'AI', 'Data Science'],
    description: 'AI that fixes unfair electricity billing by going beyond raw consumption. Uses smart data to separate rich from vulnerable households and identifies old, power-hungry appliances for fairer billing.',
    githubUrl: 'https://github.com/imbeka06/Equimeter',
    liveUrl: 'https://equimeter-ai.streamlit.app/',
    image: {_type: 'image', asset: {_ref: 'image-b434560d184335a42c6b03fd03f76c5884e510fa-1280x800-png'}},
    featured: true, order: 4,
  },
  {
    _id: 'project-atlas', _type: 'project',
    title: 'ATLAS',
    technologies: ['TypeScript', 'AI', 'Software Architecture'],
    description: 'An AI system architect that turns vague ideas into clear, structured, and buildable software systems. Reasons about design, generates documentation and code step-by-step. 🍴 4',
    githubUrl: 'https://github.com/imbeka06/ATLAS',
    liveUrl: '',
    image: {_type: 'image', asset: {_ref: 'image-6707de0a9b54b336fe5d235b58cfc8811602b8eb-1280x800-png'}},
    featured: true, order: 5,
  },
  {
    _id: 'project-neurovision-assist', _type: 'project',
    title: 'NeuroVision Assist',
    technologies: ['YOLOv8', 'Computer Vision', 'Edge AI', 'Python'],
    description: 'An offline AI mobility assistant for visually impaired pedestrians. Uses Tethered Edge Computing (YOLOv8 + standard smartphones) to provide real-time, step-based spatial navigation.',
    githubUrl: 'https://github.com/imbeka06/neurovision-assist',
    liveUrl: '',
    image: {_type: 'image', asset: {_ref: 'image-b0bbb55aafe1ab282b537308ae4f57895d98a61a-1280x800-png'}},
    featured: true, order: 6,
  },
  {
    _id: 'project-b2b-web-platform', _type: 'project',
    title: 'B2B Web Platform',
    technologies: ['Web Development', 'E-commerce'],
    description: 'An e-commerce transaction engine designed for business-to-business commerce.',
    githubUrl: '',
    liveUrl: 'https://spirospares.com/',
    image: {_type: 'image', asset: {_ref: 'image-08d98bb03adfa843972b23fbe54007049dc67028-1280x800-png'}},
    featured: true, order: 7,
  },
  {
    _id: 'project-hospital-patient-record-system', _type: 'project',
    title: 'Hospital Patient Record System',
    technologies: ['C', 'Data Encryption'],
    description: 'A C-based record management system featuring data encryption, updating, and corrupt data handling.',
    githubUrl: '',
    liveUrl: '',
    image: {_type: 'image', asset: {_ref: 'image-6f1fba92dd8339b51e58c823ebc9f30b096a79d8-1280x800-png'}},
    featured: true, order: 8,
  },
  {
    _id: 'project-smart-city-traffic-light-controller', _type: 'project',
    title: 'Smart City Traffic Light Controller',
    technologies: ['C', 'Embedded Systems'],
    description: 'A C application built to handle traffic flow logic and buffer overflow scenarios from faulty sensors.',
    githubUrl: '',
    liveUrl: '',
    image: {_type: 'image', asset: {_ref: 'image-548e85b269b77140243a45eddaec412b7f52763c-1280x800-png'}},
    featured: true, order: 9,
  },

  // Blog posts
  {
    _id: 'post-karura-is-my-heart', _type: 'post',
    title: 'Karura is My Heart',
    slug: slug('karura-is-my-heart'),
    excerpt: 'More than just a forest, Karura is a sanctuary in the heart of the bustling city...',
    publishedAt: '2025-10-25T00:00:00.000Z',
    category: 'blog',
    body: [
      pt('Nairobi pulses with an undeniable energy, a relentless rhythm. But sometimes, when the demands pile up, when challenges feel like mountains to climb, or simply when the soul craves quiet, I find my sanctuary. Not on a distant peak, but nestled right within the city\'s embrace: Karura Forest.'),
      pt('I\'ve lost count of how many times I\'ve walked its shaded trails – certainly more than thrice. Each visit feels like coming home. The air shifts, growing cooler, carrying the scent of damp earth and eucalyptus. The city\'s roar fades, replaced by the chatter of monkeys, the rustle of leaves underfoot, and the gentle murmur of the streams weaving through the green.'),
      pt('There\'s a unique serenity here. Whether I\'m navigating the well-trodden paths or exploring a quieter, less-traveled route, the forest offers a profound sense of peace. It\'s a place to disconnect from the digital, to let the mind wander freely, to simply be. In Karura, the weight lifts, the perspective shifts. It\'s more than just a park; it\'s a vital counterpoint to urban life, a green heart beating steadily, reminding me of the peace that exists even amidst the chaos. It truly is my favorite place in this city.'),
    ],
  },
  {
    _id: 'post-photography-tips', _type: 'post',
    title: 'Photography Tips for Outdoor Adventures',
    slug: slug('photography-tips-for-outdoor-adventures'),
    excerpt: 'Capturing the perfect shot during hikes and adventures, featuring my trusty mini silver Sony...',
    publishedAt: '2023-05-03T00:00:00.000Z',
    category: 'blog',
    body: [
      pt('There\'s something magical about capturing the grandeur of the outdoors – the sweep of a valley, the texture of moss on a tree, the fleeting light of sunrise. But getting that perfect shot during a hike or adventure requires more than just pointing and clicking. Here are a few tips I\'ve picked up, often with my trusty mini silver Sony camera in hand:'),
      pt('1. Light is Everything', 'h3'),
      pt('The "golden hours" – shortly after sunrise and before sunset – offer the most dramatic and flattering light. Midday sun can be harsh, washing out colors and creating hard shadows. If you must shoot midday, look for shaded areas or focus on details and textures.'),
      pt('2. Composition Matters', 'h3'),
      pt('Think about the Rule of Thirds (placing key elements off-center), leading lines (using paths or rivers to draw the eye in), and framing (using branches or rocks to frame your subject). Don\'t just center the mountain; look for interesting foreground elements to add depth.'),
      pt('3. Pack Light, Be Ready', 'h3'),
      pt('My mini silver Sony is perfect because it\'s compact and capable. You don\'t need the heaviest gear. A versatile lens, extra batteries, and a lightweight tripod (if you\'re serious about low light or long exposures) are key. Keep your camera accessible – the best moments are often fleeting.'),
      pt('4. Capture the Details', 'h3'),
      pt('While grand landscapes are stunning, don\'t forget the small things: the pattern on a leaf, the texture of bark, raindrops on a flower. These details tell a different, more intimate story of the place.'),
      pt('5. Tell a Story', 'h3'),
      pt('Think about what you want your photos to convey. Is it the challenge of the climb? The tranquility of the forest? The scale of nature? Try to capture elements that evoke that feeling. Include people (if appropriate) to add scale and emotion.'),
      pt('Most importantly, enjoy the process! Photography shouldn\'t detract from the adventure itself, but rather enhance your appreciation of the beauty around you.'),
    ],
  },
  {
    _id: 'post-finding-balance', _type: 'post',
    title: 'Finding Balance: Code, Creativity & Calm',
    slug: slug('finding-balance-code-creativity-calm'),
    excerpt: 'How I navigate the equilibrium between a demanding tech career and a rich tapestry of hobbies...',
    publishedAt: '2023-04-18T00:00:00.000Z',
    category: 'blog',
    body: [
      pt('The world of code is immersive, logical, demanding. It requires focus, problem-solving, and often, long hours staring at a screen. It\'s easy to get lost in the digital currents, letting the waves of tasks and projects pull you under until the lines between work and life blur into a single, pixelated landscape.'),
      pt('But a life lived solely through the lens of code feels incomplete. Maintaining equilibrium requires conscious effort – a deliberate cultivation of interests and activities that engage different facets of the self. For me, finding balance isn\'t a static state but a dynamic process, nurtured through a tapestry of diverse passions.'),
      pt('The Analog Antidotes', 'h3'),
      pt('When the logic gates feel overloaded, I turn to other forms of creation and contemplation. Photography forces me to observe the world differently, to find beauty in light and shadow, composition and moment. It pulls me outdoors, away from the desk and into the tangible world.'),
      pt('The strategic depth of chess offers a different kind of mental workout – pattern recognition, foresight, calculated risk – yet played on a physical board, often face-to-face, it\'s a welcome break from solitary coding.'),
      pt('Sometimes, the precise language of code gives way to the more evocative flow of poetry. Writing verse allows for ambiguity, emotion, and rhythm in a way that programming rarely does. Similarly, diving into philosophy and psychology texts provides broader contexts, exploring the \'why\' behind the \'what\' that technology often focuses on.'),
      pt('And then there are the simple, grounding acts. The focus required for cooking a new recipe, the patient chemistry of baking, the tactile satisfaction of creating something delicious – these activities engage the senses and provide immediate, tangible results, a satisfying contrast to long-term software projects.'),
      pt('Weaving it Together', 'h3'),
      pt('These aren\'t just hobbies; they are essential counterweights. They prevent burnout, spark creativity (often in unexpected ways that feed back into my coding), and foster a richer, more well-rounded perspective. The key is intentionality – scheduling time for these pursuits just as seriously as scheduling work tasks. It\'s about recognizing that the programmer is also a photographer, a strategist, a poet, a reader, a cook – a whole person, finding harmony between the digital and the analog.'),
    ],
  },

  // Writings (external OneNote links)
  {
    _id: 'writing-architects-dilemma', _type: 'post',
    title: 'An Architect\'s Dilemma',
    slug: slug('an-architects-dilemma'),
    excerpt: 'A short story on the burden of creation and the ethics of building intelligent systems.',
    publishedAt: '2023-03-15T00:00:00.000Z',
    category: 'writing',
    externalUrl: 'https://onedrive.live.com/view.aspx?resid=YOUR_SHARE_ID_HERE_ARCHITECT&authkey=!YOUR_AUTHKEY_HERE',
  },
  {
    _id: 'writing-digital-scribe', _type: 'post',
    title: 'The Digital Scribe: On Code and Creation',
    slug: slug('the-digital-scribe-on-code-and-creation'),
    excerpt: 'Exploring the parallels between writing prose and writing code and how they both shape reality.',
    publishedAt: '2023-03-10T00:00:00.000Z',
    category: 'writing',
    externalUrl: 'https://1drv.ms/o/c/3358671f826696f0/EvzAr3c4eRZMqob8ZC1SRsQBnsC_ZCT4sQWWrwpFLNXtzg?e=KfhRcO',
  },
  {
    _id: 'writing-algorithm-of-love', _type: 'post',
    title: 'Algorithm of Love: The Cognitive Heart',
    slug: slug('algorithm-of-love-the-cognitive-heart'),
    excerpt: 'A philosophical odyssey where mathematics, computations, and love converge...',
    publishedAt: '2023-03-05T00:00:00.000Z',
    category: 'writing',
    externalUrl: 'https://onedrive.live.com/view.aspx?resid=YOUR_SHARE_ID_HERE_LOVE&authkey=!YOUR_AUTHKEY_HERE',
  },

  // Philosophy — random fact cards
  {
    _id: 'fact-daily-routine', _type: 'fact',
    title: 'Daily Routine',
    items: ['Wake up by 4:30am', 'First coffee: pure black', 'Check emails during breakfast', 'University lectures according to timetable', 'Work on personal projects after classes'],
    order: 1,
  },
  {
    _id: 'fact-tech-preferences', _type: 'fact',
    title: 'Tech Preferences',
    items: ['Favourite Editor: VS Code with Dark theme', 'Terminal: PowerShell with custom setup', 'Keyboard: Mechanical with brown switches', 'OS: Windows with WSL for development'],
    order: 2,
  },
  {
    _id: 'fact-personal-interests', _type: 'fact',
    title: 'Personal Interests',
    items: ['Writing and philosophy', 'Psychology enthusiast', 'Nature trails and hiking', 'Photography', 'Baseball'],
    order: 3,
  },

  // Philosophy — "Life Outside Code" (musing)
  {
    _id: 'musings-life-outside-code', _type: 'musings',
    title: 'Life Outside Code',
    body: [
      pt('Height: 178 cm'),
      pt('Philosophy: Believes in lifelong learning, blending technology with philosophy'),
      pt('Fun Fact: The Lenana School is the only national school in Kenya with a 9-hole golf course'),
    ],
    order: 1,
  },

  // Hall of Fame
  {
    _id: 'fame-24hour-debug', _type: 'fame',
    title: 'The 24-hour Debug',
    description: 'Spent a full day debugging only to realize I was comparing strings with == in JavaScript.',
    order: 1,
  },
  {
    _id: 'fame-production-disaster', _type: 'fame',
    title: 'Production Disaster',
    description: 'Accidentally dropped the users table during a live demo. Had to restore from backup.',
    order: 2,
  },
  {
    _id: 'fame-git-catastrophe', _type: 'fame',
    title: 'Git Catastrophe',
    description: 'Force pushed to main branch, wiping out a week of team\'s work. Learned about --force-with-lease.',
    order: 3,
  },

  // Adventure bucket list
  {
    _id: 'bucket-mount-kenya', _type: 'bucketItem',
    title: 'Hiking Mount Kenya',
    description: 'Planned for 202..something hahaha',
    category: 'upcoming', order: 1,
  },
  {
    _id: 'bucket-maasai-mara', _type: 'bucketItem',
    title: 'Visit Maasai Mara National Reserve',
    description: '',
    category: 'upcoming', order: 2,
  },
  {
    _id: 'bucket-northern-lights', _type: 'bucketItem',
    title: 'Northern Lights in Iceland',
    description: '',
    category: 'dream', order: 3,
  },
  {
    _id: 'bucket-serengeti', _type: 'bucketItem',
    title: 'Safari in Serengeti National Park, Tanzania',
    description: '',
    category: 'dream', order: 4,
  },
  {
    _id: 'bucket-ethiopia', _type: 'bucketItem',
    title: 'Historical tour of Ethiopia\'s ancient sites',
    description: '',
    category: 'dream', order: 5,
  },
];

// --- build + (optionally) write -----------------------------------------
// Old skill ids that were renamed in the resume update.
const obsoleteIds = ['skill-recruiter-frontend', 'skill-recruiter-databases'];
const mutations = [
  ...obsoleteIds.map((id) => ({ delete: { id } })),
  ...docs.map((doc) => ({ createOrReplace: doc })),
];

const byType = docs.reduce((acc, d) => {
  acc[d._type] = (acc[d._type] || 0) + 1;
  return acc;
}, {});
console.log(`Seeding ${docs.length} documents for project "${projectId}" (${dataset}):`);
for (const [type, count] of Object.entries(byType)) console.log(`  ${type}: ${count}`);

if (DRY_RUN) {
  console.log('\n[DRY RUN] Payload (first doc shown):\n');
  console.log(JSON.stringify({ mutations: [mutations[0]] }, null, 2));
  console.log('\n[DRY RUN] No documents were written.');
  process.exit(0);
}

async function fetchWithRetry(url, options, attempts = 4) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fetch(url, options);
    } catch (err) {
      lastErr = err;
      const delay = 1000 * 2 ** i;
      console.warn(`  ⚠ request failed (${err.message}); retrying in ${delay}ms…`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr;
}

const mutateUrl = `https://${projectId}.api.sanity.io/v${apiVersion}/data/mutate/${dataset}?returnIds=true`;

try {
  const res = await fetchWithRetry(mutateUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ mutations }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Sanity returned HTTP ${res.status}: ${text.slice(0, 500)}`);
  }

  const result = await res.json();
  const results = result.results || [];
  const created = results.filter((r) => r.operation === 'create').length;
  console.log(`\n✓ Done — ${results.length} documents written (${created} created, ${results.length - created} updated).`);
} catch (err) {
  console.error(`\n✖ Seed failed: ${err.message}`);
  process.exit(1);
}

// Verify against the live dataset (non-CDN, immediate consistency).
try {
  const query = encodeURIComponent(`{
    "siteSettings": count(*[_type=="siteSettings"]),
    "experience": count(*[_type=="experience"]),
    "education": count(*[_type=="education"]),
    "certification": count(*[_type=="certification"]),
    "skillCategory": count(*[_type=="skillCategory"]),
    "project": count(*[_type=="project"]),
    "post": count(*[_type=="post"]),
    "fact": count(*[_type=="fact"]),
    "musings": count(*[_type=="musings"]),
    "fame": count(*[_type=="fame"]),
    "bucketItem": count(*[_type=="bucketItem"])
  }`);
  const res = await fetch(`https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${dataset}?query=${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const payload = await res.json();
  console.log('\nLive dataset counts:');
  for (const [type, count] of Object.entries(payload.result || {})) console.log(`  ${type}: ${count}`);
} catch (err) {
  console.warn(`\n⚠ Could not verify counts: ${err.message}`);
}
