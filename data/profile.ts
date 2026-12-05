export const SITE_URL = 'https://varun-portfolio-indol.vercel.app';
export const GITHUB_USERNAME = 'varunkehlawat-crypto';
export const GITHUB_URL = `https://github.com/${GITHUB_USERNAME}`;
export const LINKEDIN_URL = 'https://www.linkedin.com/in/varun-kehlawat-662a81379/';
export const INSTAGRAM_URL = 'https://www.instagram.com/varunkehlawatt';
export const EMAIL_ADDRESS = 'varunkehlawat@gmail.com';
export const RESUME_PATH = '/resume.pdf';

export interface ProfileData {
  name: string;
  role: string;
  statusBadge: string;
  location: string;
  education: string;
  heroBio: string;
  aboutParagraphs: string[];
  email: string;
  linkedin: string;
  github: string;
  instagram: string;
}

export const PROFILE: ProfileData = {
  name: 'Varun Kehlawat',
  role: 'Full-Stack Developer',
  statusBadge: 'Open to Full-Stack Internships & Fresher Roles · Delhi',
  location: 'Delhi, India',
  education: 'BCA (AI & Data Science), K.R. Mangalam University (2025–2028)',
  heroBio:
    'BCA (AI & DS) student at K.R. Mangalam University (2025–2028), based in Delhi. I build and deploy full-stack web applications with React, Node.js, Express, and Supabase (PostgreSQL), and I am seeking Full-Stack Developer internships and fresher roles.',
  aboutParagraphs: [
    'I am Varun Kehlawat, a BCA (AI & Data Science) student at K.R. Mangalam University (2025–2028), based in Delhi. I design, build, and deploy full-stack web applications using React, Next.js, TypeScript, Node.js, Express, and Supabase (PostgreSQL).',
    'My work includes a live client website and JWT-protected admin panel for Shri Balaji Logistics & Services (along with a 10-issue security audit), Abroadly (a study-abroad platform backed by Supabase PostgreSQL), DocBook (a full-stack MERN doctor appointment booking system with RBAC and MongoDB aggregation), and Wares Ledger (a full-stack CRUD product catalog).',
    'I am actively targeting Full-Stack Developer internships and fresher roles where I can contribute to real codebases, write clean and secure software, and learn from experienced engineers.',
  ],
  email: EMAIL_ADDRESS,
  linkedin: LINKEDIN_URL,
  github: GITHUB_URL,
  instagram: INSTAGRAM_URL,
};

export const TYPEWRITER_ROLES = [
  'Full-Stack Developer',
  'React · Next.js · Node.js',
  'BCA (AI & DS) · 2025–2028',
];
