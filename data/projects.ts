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
    id: 'shri-balaji-logistics',
    title: 'Shri Balaji Logistics & Services',
    summary:
      'Live client website and JWT-protected admin dashboard for a transport and logistics business at a custom domain.',
    problem:
      'A local transport business needed a reliable web presence and a self-serve admin panel so the owner could update content and manage customer quote requests without a developer.',
    role: 'Web Developer (Client Project) — built the React frontend, Express REST API, JWT admin panel, and completed a 10-issue security audit.',
    techStack: ['React', 'Node.js', 'Express', 'REST API', 'JWT', 'Vercel'],
    features: [
      'Live business website deployed on Vercel at a custom domain (shribalajilogisticsandservices.com)',
      'JWT-protected admin panel with CRUD operations for content updates and customer quote requests',
      'Completed a security audit identifying 10 vulnerabilities (2 critical, 3 high) with a remediation plan',
      'Covered secrets management, bcrypt password hashing, rate limiting, and CORS hardening',
    ],
    liveUrl: 'https://www.shribalajilogisticsandservices.com/',
    // Private client repository
    repoUrl: undefined,
    // TODO(varun): Add a 1200x675 screenshot at public/projects/shri-balaji.png and set screenshot: '/projects/shri-balaji.png'
    screenshot: undefined,
    color: '#06b6d4',
    iconName: 'truck',
    featured: true,
  },
  {
    id: 'abroadly',
    title: 'Abroadly',
    summary:
      'Full-stack study-abroad platform for shortlisting destinations, top universities, and top-rated courses with direct founder inquiries.',
    problem:
      'Prospective international students often juggle scattered spreadsheets and tabs when comparing countries, universities, and courses.',
    role: 'Solo Full-Stack Developer — built the React interface, destination/university search, wishlist CRUD, and Supabase PostgreSQL integration.',
    techStack: ['React', 'Node.js', 'Supabase', 'PostgreSQL', 'Vite', 'Vercel'],
    features: [
      'Explore top study-abroad destinations, universities, and top-rated courses',
      'Direct founder contact workflow backed by a Supabase PostgreSQL database',
      'University wishlist CRUD (save, view, and remove) with instant search filtering',
      'Responsive UI with dark/light theme support and React Router navigation',
    ],
    liveUrl: 'https://abroadly-sepia.vercel.app/',
    repoUrl: 'https://github.com/varunkehlawat-crypto/Abroadly',
    // TODO(varun): Add a 1200x675 screenshot at public/projects/abroadly.png and set screenshot: '/projects/abroadly.png'
    screenshot: undefined,
    color: '#7c3aed',
    iconName: 'globe',
    featured: true,
  },
  {
    id: 'medicare-app',
    title: 'MediCare Family',
    summary:
      'Full-stack medicine reminder and family health tracker with scheduled doses and read-only family sharing.',
    problem:
      'Families caring for elders or dependents struggle to keep track of daily medication schedules and verify whether doses were taken on time.',
    role: 'Solo Full-Stack Developer — built the SQLite schema, Express REST API, JWT auth, and React dashboard.',
    techStack: ['React', 'Vite', 'Tailwind CSS', 'Node.js', 'Express', 'SQLite', 'JWT'],
    features: [
      'Patient profiles with customizable medicine schedules and daily dose times',
      'Daily dashboard to track and mark scheduled doses as Taken or Missed',
      'Invite-code family sharing so relatives can join with a read-only view',
      'JWT authentication with bcryptjs password hashing and built-in node:sqlite storage',
    ],
    // TODO(varun): Add liveUrl once medicare-app is deployed publicly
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
      'Full-stack CRUD product catalog demonstrating decoupled React frontend, Express REST API, and database workflows.',
    problem:
      'Built as a college project to demonstrate clean client-server separation, RESTful CRUD operations, and input validation.',
    role: 'Solo Full-Stack Developer — implemented the Express API endpoints and the React inventory UI.',
    techStack: ['React', 'Vite', 'Node.js', 'Express', 'REST API', 'JavaScript'],
    features: [
      'Full Create, Read, Update, and Delete lifecycle for product inventory items',
      'Tracks product name, category, price, stock level, color tag, and rating',
      'Express REST API with CORS configuration, input validation, and HTTP status codes',
      'Decoupled frontend (deployed on Vercel) and backend repositories',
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
