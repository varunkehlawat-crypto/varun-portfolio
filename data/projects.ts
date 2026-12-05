export type ProjectIconName = 'globe' | 'truck' | 'heart-pulse' | 'package';

export interface ProjectItem {
  id: string;
  title: string;
  summary: string;
  problem: string;
  role: string;
  techStack: string[];
  features: string[];
  liveUrl?: string;
  repoUrl?: string;
  backendRepoUrl?: string;
  screenshot?: string;
  color: string;
  iconName: ProjectIconName;
  featured: boolean;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'abroadly',
    title: 'Abroadly',
    summary:
      'Study-abroad discovery web app for exploring destinations, browsing universities, and saving a personal shortlist.',
    problem:
      'Prospective international students often juggle scattered spreadsheets and tabs when comparing countries and universities.',
    role: 'Solo Frontend Developer — designed the UI, built routing, search, theming, and persistent wishlist state.',
    techStack: ['React', 'Vite', 'React Router', 'JavaScript', 'CSS3'],
    features: [
      'Explore top study-abroad destinations with dedicated country detail pages',
      'Browse universities with instant search filtering across countries',
      'Wishlist CRUD (save, view, and remove universities) persisted in localStorage',
      'Dark and light theme toggle with Context API state management',
    ],
    liveUrl: 'https://abroadly-peach.vercel.app/',
    repoUrl: 'https://github.com/varunkehlawat-crypto/Abroadly',
    // TODO(varun): Add a 1200x675 screenshot at public/projects/abroadly.png and set screenshot: '/projects/abroadly.png'
    // TODO(varun): Confirm whether https://abroadly-peach.vercel.app/ or https://abroadly-sepia.vercel.app/ is the primary live URL
    screenshot: undefined,
    color: '#7c3aed',
    iconName: 'globe',
    featured: true,
  },
  {
    id: 'shri-balaji-logistics',
    title: 'Shri Balaji Logistics',
    summary:
      'Business website for a local logistics and transport provider showcasing services and handling customer inquiries.',
    problem:
      'A local logistics operator needed a clear, mobile-friendly web presence so prospective clients can review services and request quotes.',
    role: 'Solo Full-Stack Developer — built the responsive site, service catalog, and contact inquiry flow.',
    // TODO(varun): Verify exact tech stack used in Shri Balaji Logistics repository
    techStack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    features: [
      'Responsive service showcase tailored for desktop and mobile visitors',
      'Structured business overview covering transport and logistics offerings',
      'Direct inquiry and contact flow for customer quote requests',
      // TODO(varun): Add 1-2 specific technical details you built (e.g. inquiry API, email delivery, SEO setup)
    ],
    liveUrl: 'https://www.shribalajilogisticsandservices.com/',
    // TODO(varun): Add public GitHub repoUrl if available, or confirm it is a private client repository
    repoUrl: undefined,
    // TODO(varun): Add a 1200x675 screenshot at public/projects/shri-balaji.png and set screenshot: '/projects/shri-balaji.png'
    screenshot: undefined,
    color: '#06b6d4',
    iconName: 'truck',
    featured: true,
  },
  {
    id: 'medicare-app',
    title: 'MediCare Family',
    summary:
      'Full-stack medicine reminder and family health tracker with scheduled doses and read-only family sharing.',
    problem:
      'Families caring for elders or dependents struggle to keep track of daily medication schedules and verify whether doses were taken.',
    role: 'Solo Full-Stack Developer — designed the SQLite schema, Express REST API, JWT auth, and React dashboard.',
    techStack: ['React', 'Vite', 'Tailwind CSS', 'Node.js', 'Express', 'SQLite', 'JWT'],
    features: [
      'Patient profiles with customizable medicine schedules and daily dose times',
      'Daily dashboard to mark scheduled doses as Taken or Missed',
      'Invite-code family sharing so relatives can join with a read-only view',
      'JWT authentication with bcryptjs password hashing and built-in node:sqlite storage',
    ],
    // TODO(varun): Add liveUrl once medicare-app is deployed (e.g. Render/Railway/Vercel)
    liveUrl: undefined,
    repoUrl: 'https://github.com/varunkehlawat-crypto/medicare-app',
    // TODO(varun): Add a 1200x675 screenshot at public/projects/medicare.png and set screenshot: '/projects/medicare.png'
    screenshot: undefined,
    color: '#10b981',
    iconName: 'heart-pulse',
    featured: true,
  },
  {
    id: 'wares-ledger',
    title: 'Wares Ledger (Product Shelf)',
    summary:
      'Full-stack CRUD product catalog demonstrating decoupled React frontend and Express REST API workflows.',
    problem:
      'Built to practice and demonstrate clean client-server separation, RESTful CRUD operations, and form validation.',
    role: 'Solo Full-Stack Developer — implemented the Express API endpoints and the React inventory UI.',
    techStack: ['React', 'Vite', 'Node.js', 'Express', 'REST API', 'JavaScript'],
    features: [
      'Full Create, Read, Update, and Delete lifecycle for product inventory items',
      'Tracks product name, category, price, stock level, color tag, and rating',
      'Express REST API with CORS configuration, input validation, and proper HTTP status codes',
      'Decoupled frontend and backend repositories for independent deployment',
    ],
    liveUrl: 'https://wares-ladger-frontend-theta.vercel.app/',
    repoUrl: 'https://github.com/varunkehlawat-crypto/Wares-Ladger-frontend',
    backendRepoUrl: 'https://github.com/varunkehlawat-crypto/Wares-Ladger-Backend',
    // TODO(varun): Add a 1200x675 screenshot at public/projects/wares-ledger.png and set screenshot: '/projects/wares-ledger.png'
    screenshot: undefined,
    color: '#f59e0b',
    iconName: 'package',
    featured: true,
  },
];
