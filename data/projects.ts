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
  previewMode?: 'iframe' | 'screenshot';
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
    // TODO(varun): Replace with higher-res screenshot if needed at public/projects/shri-balaji.jpg
    screenshot: '/projects/shri-balaji.jpg',
    previewMode: 'iframe',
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
    // TODO(varun): Replace with higher-res screenshot if needed at public/projects/abroadly.jpg
    screenshot: '/projects/abroadly.jpg',
    previewMode: 'iframe',
    color: '#7c3aed',
    iconName: 'globe',
    featured: true,
  },
  {
    id: 'docbook',
    title: 'DocBook — Doctor Appointment System',
    summary:
      'Full-stack MERN appointment booking platform with role-based workflows for Patients, Doctors, and Admins.',
    problem:
      'Clinics need a single system where patients can book real-time slots without double-booking, doctors can manage daily queues, and admins can track clinic reports.',
    role: 'Solo Full-Stack Developer — designed Mongoose schemas, Express REST API with JWT access/refresh tokens and RBAC, and the React frontend.',
    techStack: ['React', 'Vite', 'Node.js', 'Express', 'MongoDB', 'Mongoose', 'JWT'],
    features: [
      'Patients: search doctors by name or specialisation, view live slots, book, reschedule, or cancel',
      'Doctors: manage Today/Upcoming/Past queues, mark visits completed, and set weekly availability',
      'Admins: clinic-wide directories and monthly reports powered by a MongoDB aggregation pipeline',
      'Partial unique compound index in MongoDB to prevent double-booking active slots, plus JWT access/refresh auth',
    ],
    liveUrl: 'https://frontend-hazel-omega-56.vercel.app/auth',
    repoUrl: 'https://github.com/varunkehlawat-crypto/DocBook',
    // TODO(varun): Replace with higher-res screenshot if needed at public/projects/docbook.jpg
    screenshot: '/projects/docbook.jpg',
    previewMode: 'iframe',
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
    // TODO(varun): Replace with higher-res screenshot if needed at public/projects/wares-ledger.jpg
    screenshot: '/projects/wares-ledger.jpg',
    previewMode: 'iframe',
    color: '#f59e0b',
    iconName: 'package',
    featured: true,
  },
];
