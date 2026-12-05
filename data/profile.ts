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
    'BCA (AI & DS) student at K.R. Mangalam University (2025–2028), based in Delhi. I build full-stack web applications with React, Next.js, TypeScript, Node.js, and Express, and I am looking for Full-Stack Developer internships and fresher roles.',
  aboutParagraphs: [
    'I am Varun Kehlawat, a BCA (AI & Data Science) student at K.R. Mangalam University (2025–2028), based in Delhi. I focus on building practical full-stack web applications with clean UI, structured REST APIs, and reliable database persistence.',
    'So far, I have built a client website for Shri Balaji Logistics, a study-abroad discovery app (Abroadly), a full-stack family medicine reminder app (MediCare Family) with Express, SQLite, and JWT auth, and a CRUD inventory app (Wares Ledger).',
    'I am actively targeting Full-Stack Developer internships and fresher roles where I can contribute to real product codebases, learn from experienced engineers, and write maintainable software.',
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
