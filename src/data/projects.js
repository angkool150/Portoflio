import portfolioDarkBackdrop from '../assets/Images/dark-mountain.jpg'
import portfolioLightBackdrop from '../assets/Images/light-mountain.jpg'

export const FEATURED_PROJECTS = [
    {
        slug: 'parish-montevista-portal',
        repoName: 'Sain-Joseph-The-Worker-Parish-Montevista-Diocess-of-Tagum',
        name: 'Saint Joseph the Worker Parish Portal',
        category: 'Web Application',
        shortDescription:
            'A seasonal community web portal for Saint Joseph the Worker Parish in Montevista, Diocese of Tagum.',
        githubUrl: 'https://github.com/angkool150/Sain-Joseph-The-Worker-Parish-Montevista-Diocess-of-Tagum',
        liveUrl: 'https://angkool150.github.io/Sain-Joseph-The-Worker-Parish-Montevista-Diocess-of-Tagum/',
        thumbnail:
            'https://raw.githubusercontent.com/angkool150/Sain-Joseph-The-Worker-Parish-Montevista-Diocess-of-Tagum/main/Parokya.jpg',
        overview:
            'A warm, community-oriented parish web portal created for Saint Joseph the Worker Parish in Montevista under the Diocese of Tagum. Designed with seasonal Christmas and New Year themes, local parish photography, and ambient festive audio, the site provides an inviting digital greeting and community showcase for parishioners.',
        challenge:
            'Balancing rich visual atmosphere—seasonal CSS styling, church photography, and festive audio toggles—with fast static page loads and clean readability across mobile devices used by local community members.',
        features: [
            'Dedicated Christmas and New Year seasonal views with custom themed stylesheets.',
            'Authentic local parish photography and emblem branding for Montevista parishioners.',
            'Interactive seasonal audio and festive visual touches written with lightweight JavaScript.',
            'Published live via GitHub Pages for effortless community sharing.',
        ],
        technologies: ['HTML5', 'CSS3', 'JavaScript', 'GitHub Pages'],
        previews: [
            {
                src: 'https://raw.githubusercontent.com/angkool150/Sain-Joseph-The-Worker-Parish-Montevista-Diocess-of-Tagum/main/Parokya.jpg',
                caption: 'Saint Joseph the Worker Parish — Montevista',
            },
            {
                src: 'https://raw.githubusercontent.com/angkool150/Sain-Joseph-The-Worker-Parish-Montevista-Diocess-of-Tagum/main/IMAGE.jpg',
                caption: 'Community Showcase Banner',
            },
        ],
    },
    {
        slug: 'warp-esports-streaming',
        repoName: 'WarpWebsite_EsportsStreaming',
        name: 'WARP — University Esports Streaming Hub',
        category: 'Web Application',
        shortDescription:
            'A multi-page esports streaming and tournament showcase platform built for university gaming communities and faculties.',
        githubUrl: 'https://github.com/angkool150/WarpWebsite_EsportsStreaming',
        liveUrl: 'https://angkool150.github.io/WarpWebsite_EsportsStreaming/landing_page.html',
        thumbnail:
            'https://raw.githubusercontent.com/angkool150/WarpWebsite_EsportsStreaming/main/ASSETS/Dorsu%20Esports%20Streaming%20platform%20Cropped.jpg',
        overview:
            'WARP is a dedicated esports streaming web experience tailored for university gaming tournaments and campus faculty teams (FALS, FBM, FCJE, and FTED). It brings together live stream viewing pages, game category hubs for titles like CODM, MLBB, Tekken, and Dota 2, user dashboards, and notification feeds into one cohesive dark-styled streaming interface.',
        challenge:
            'Organizing dozens of tournament thumbnails, game-specific category pages, faculty channels, and interactive stream views using pure HTML, CSS, and JavaScript without a SPA bundler required consistent layout architecture, shared navigation styling, and careful asset management so every section felt unified.',
        features: [
            'Dedicated game category hubs for Call of Duty: Mobile, Mobile Legends: Bang Bang, Tekken, and Dota 2.',
            'Campus faculty showcase pages (FALS, FBM, FCJE, FTED) with custom cover art and match clips.',
            'Interactive landing page, sign-in interface, viewer dashboard, stream viewing room, and notification panel.',
            'Live static deployment hosted on GitHub Pages with custom esports branding and visual assets.',
        ],
        technologies: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Layout', 'GitHub Pages'],
        previews: [
            {
                src: 'https://raw.githubusercontent.com/angkool150/WarpWebsite_EsportsStreaming/main/ASSETS/Dorsu%20Esports%20Streaming%20platform%20Cropped.jpg',
                caption: 'WARP — DOrSU Esports Streaming Platform Banner',
            },
            {
                src: 'https://raw.githubusercontent.com/angkool150/WarpWebsite_EsportsStreaming/main/ASSETS/MASTS%20Header.jpg',
                caption: 'Tournament & MASTS Event Header Artwork',
            },
            {
                src: 'https://raw.githubusercontent.com/angkool150/WarpWebsite_EsportsStreaming/main/ASSETS/ACES%20Cover%20Photo.jpg',
                caption: 'ACES Community Esports Showcase Visual',
            },
        ],
    },
    {
        slug: 'legends-of-ingkumhan',
        repoName: 'Text-Game-Ingkumhan',
        name: 'Legends of Ingkumhan',
        category: 'Game Development',
        shortDescription:
            'A narrative-driven Java console adventure RPG featuring branching encounters, turn-based combat, and modular OOP systems.',
        githubUrl: 'https://github.com/angkool150/Text-Game-Ingkumhan',
        liveUrl: null,
        thumbnail: null,
        overview:
            'Legends of Ingkumhan is an interactive text-based adventure game developed in Java as a comprehensive first-year programming capstone project. Designed to deliver atmospheric storytelling and strategic combat inside a terminal interface, the game lets players explore lore-rich locations, manage character stats, and battle distinct enemies through structured command choices.',
        challenge:
            'Maintaining readable game state, branching narrative flow, and balanced combat mechanics across a large console codebase (440+ KB of Java source) without a visual game engine demanded strict input validation, clear state transitions, and modular class hierarchies to prevent bugs during unexpected player inputs.',
        features: [
            'Turn-based combat mechanics with player stats, enemy behaviors, and tactical action choices.',
            'Branching console storytelling and encounter progression built around original fantasy lore.',
            'Object-oriented character, inventory, and encounter architecture written purely in Java.',
            'Resilient terminal input handling and formatted text presentation for clear gameplay pacing.',
        ],
        technologies: ['Java', 'Object-Oriented Programming', 'Console Game Engine', 'State Management'],
        previews: [],
    },
    {
        slug: 'decrypt-me',
        repoName: 'DecryptME',
        name: 'DecryptMe — CTF Cybersecurity Platform',
        category: 'Web Application',
        shortDescription:
            'A multi-role Forensics and Cryptography Capture-the-Flag training platform built for multimedia and IT students.',
        githubUrl: 'https://github.com/angkool150/DecryptME',
        liveUrl: 'https://decrypt-me-inky.vercel.app',
        thumbnail:
            'https://raw.githubusercontent.com/angkool150/DecryptME/main/docs/screenshots/dashboard.jpg',
        overview:
            'DecryptMe is a full-stack Capture-the-Flag (CTF) learning platform designed to help students practice digital forensics, cipher analysis, and cryptography in an interactive, gamified environment. Built with Next.js App Router, React 19, an Express 5 API layer, and PostgreSQL via Supabase, it gives instructors and administrators full control over challenges, user roles, and student progress tracking.',
        challenge:
            'Designing a secure multi-role platform meant enforcing strict access boundaries across students, instructors, and administrators while protecting downloadable challenge artifacts. Implementing 52 PostgreSQL Row Level Security (RLS) policies alongside private Supabase Storage signed URLs, JWT-authenticated Express route handlers, and real-time leaderboard scoring required careful schema design and end-to-end validation.',
        features: [
            'Multi-role authentication supporting email/username login, Google OAuth, email verification, and password recovery.',
            'Structured forensics and cryptography challenge modules with flag verification and protected file downloads via signed URLs.',
            'Live student dashboard, score progression tracking, and competitive leaderboard rankings.',
            'Dedicated Admin Console for managing challenges, student accounts, and user-submitted issue reports.',
            'Relational PostgreSQL schema with 13 tables, SQL views, PL/pgSQL triggers, and 52 Row Level Security policies.',
        ],
        technologies: [
            'Next.js 16',
            'React 19',
            'Tailwind CSS v4',
            'Express 5',
            'PostgreSQL',
            'Supabase Auth & RLS',
            'JavaScript',
            'PL/pgSQL',
        ],
        previews: [
            {
                src: 'https://raw.githubusercontent.com/angkool150/DecryptME/main/docs/screenshots/dashboard.jpg',
                caption: 'Student Dashboard & Activity Overview',
            },
            {
                src: 'https://raw.githubusercontent.com/angkool150/DecryptME/main/docs/screenshots/challenges.jpg',
                caption: 'Forensics & Cryptography Challenges Catalog',
            },
            {
                src: 'https://raw.githubusercontent.com/angkool150/DecryptME/main/docs/screenshots/leaderboard.jpg',
                caption: 'Live CTF Leaderboard Rankings',
            },
            {
                src: 'https://raw.githubusercontent.com/angkool150/DecryptME/main/docs/screenshots/admin-console.jpg',
                caption: 'Administrator Management Console',
            },
            {
                src: 'https://raw.githubusercontent.com/angkool150/DecryptME/main/docs/screenshots/login.jpg',
                caption: 'Multi-Provider Sign-In Interface',
            },
            {
                src: 'https://raw.githubusercontent.com/angkool150/DecryptME/main/docs/screenshots/report-problem.jpg',
                caption: 'Built-in Issue & Bug Reporting Workflow',
            },
        ],
    },
    {
        slug: 'frame-of-mind',
        repoName: 'Frame-Of-Mind',
        name: 'Frame of Mind — Film & Series Archive',
        category: 'Web Application',
        shortDescription:
            'A curated single-page archive of influential films, TV series, and anime with deep-linked story reflections.',
        githubUrl: 'https://github.com/angkool150/Frame-Of-Mind',
        liveUrl: 'https://angkool150.github.io/Frame-Of-Mind/',
        thumbnail:
            'https://raw.githubusercontent.com/angkool150/Frame-Of-Mind/main/images/hero-backdrop.svg',
        overview:
            'Frame of Mind ("Stories don\'t end at the credits.") is a lightweight, zero-build single-page editorial archive showcasing films, television series, and anime that shaped my creative perspective. Each entry captures memorable characters, pivotal scenes, lessons learned, and personal takeaways in a distraction-free reading experience.',
        challenge:
            'Delivering smooth SPA-like navigation, category filtering, featured highlights, and shareable deep links (#story/<id>) without any frontend framework, backend, or build toolchain required writing clean state-driven vanilla JavaScript and structuring all catalog content into a single maintainable data module.',
        features: [
            'Category browsing across Movies, TV Shows, and Anime with featured spotlight curation.',
            'Hash-based deep linking (#story/<id>) allowing direct sharing of individual story entries.',
            'Zero-build static architecture powered by a single modular JavaScript data store (data/media.js).',
            'Draft/published status controls and graceful SVG poster fallbacks for smooth publishing.',
        ],
        technologies: ['HTML5', 'CSS3', 'Vanilla JavaScript', 'SPA Deep Linking', 'SVG Graphics', 'GitHub Pages'],
        previews: [
            {
                src: 'https://raw.githubusercontent.com/angkool150/Frame-Of-Mind/main/images/hero-backdrop.svg',
                caption: 'Atmospheric Editorial Hero Backdrop',
            },
            {
                src: 'https://raw.githubusercontent.com/angkool150/Frame-Of-Mind/main/images/about-still.svg',
                caption: 'Curated Archive Story Visual',
            },
        ],
    },
    {
        slug: 'angkool-portfolio',
        repoName: 'Portoflio',
        name: 'Angkool Creative & Developer Portfolio',
        category: 'Web Application',
        shortDescription:
            'My interactive Glassmorphism portfolio featuring WebGL2 mountain depth parallax, real-time 3D physics ID badge, and live GitHub activity.',
        githubUrl: 'https://github.com/angkool150/Portoflio',
        liveUrl: 'https://angkool-tagupa-portfolio.denzelle-tagupa.workers.dev/',
        thumbnail: portfolioDarkBackdrop,
        overview:
            'An interactive personal portfolio showcasing my software engineering projects, video edits, graphic designs, sublimation layouts, and certifications. Built with React 19, Tailwind CSS v4, custom WebGL2 shaders, React Three Fiber, and Rapier 3D physics, it combines a cohesive monochrome Glassmorphism visual identity with real-time 3D interactivity.',
        challenge:
            'Delivering smooth 60fps WebGL2 2.5D parallax transitions between light and dark alpine mountain scenes alongside a suspended 3D physics lanyard ID card—while keeping page loads responsive, accessible for reduced-motion users, and resilient to WebGL context loss—required careful GPU resource management and performance profiling.',
        features: [
            'Persistent WebGL2 2.5D relief-parallax mountain backdrop with cloud-morph light/dark theme transitions.',
            'Interactive hanging 3D ACES Media ID card powered by React Three Fiber and Rapier rigid-body physics.',
            'Dedicated multi-page architecture with smooth client-side navigation, dynamic project case studies, and live GitHub contribution heatmaps.',
            'Responsive Glassmorphism showcase for graphic design pubmats, sublimation apparel layouts, video edits, and certificates.',
        ],
        technologies: [
            'React 19',
            'Vite',
            'Tailwind CSS v4',
            'Three.js',
            'React Three Fiber',
            'WebGL2 Shaders',
            'Framer Motion',
            'Rapier Physics',
        ],
        previews: [
            {
                src: portfolioDarkBackdrop,
                caption: 'Dark Mode Monochrome Alpine 2.5D Environment',
            },
            {
                src: portfolioLightBackdrop,
                caption: 'Light Mode Ethereal Alpine Mountain Environment',
            },
        ],
    },
]

export function getProjectBySlug(slug) {
    if (!slug) return null
    return FEATURED_PROJECTS.find((p) => p.slug === slug) || null
}
