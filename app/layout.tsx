import type { Metadata } from 'next';
import { Instrument_Serif, Inter, JetBrains_Mono } from 'next/font/google';
import { PROFILE, SITE_URL } from '@/data/profile';
import { PROJECTS } from '@/data/projects';
import { SKILLS } from '@/data/skills';
import '@/frontend/styles/globals.css';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const TITLE = 'Varun Kehlawat — Full-Stack MERN & AI Developer';
const DESCRIPTION =
  'Varun Kehlawat — Full-Stack MERN & AI Developer in India. Building React, Next.js, Node.js, and MongoDB web apps. Open to internships & freelance.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'Varun Kehlawat',
    'Full-Stack Developer',
    'MERN Developer',
    'React Developer',
    'Next.js Developer',
    'Node.js Developer',
    'AI Web Developer',
    'India',
  ],
  authors: [{ name: PROFILE.name, url: PROFILE.linkedin }],
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } }
    : {}),
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon.png', type: 'image/png', sizes: '192x192' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: '/icon.png',
    apple: '/icon.png',
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: PROFILE.name,
    type: 'website',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Varun Kehlawat — Full-Stack MERN & AI Developer Portfolio',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/opengraph-image'],
  },
};

const structuredDataGraph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: PROFILE.name,
      url: SITE_URL,
      jobTitle: 'Full-Stack MERN & AI Developer',
      description: PROFILE.heroBio,
      email: `mailto:${PROFILE.email}`,
      address: {
        '@type': 'PostalAddress',
        addressCountry: 'IN',
      },
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: 'K.R. Mangalam University',
      },
      knowsAbout: SKILLS.map((s) => s.name),
      sameAs: [PROFILE.github, PROFILE.linkedin, PROFILE.instagram],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: `${PROFILE.name} — Portfolio`,
      url: SITE_URL,
      description: DESCRIPTION,
      author: { '@id': `${SITE_URL}/#person` },
    },
    {
      '@type': 'ItemList',
      '@id': `${SITE_URL}/#projects`,
      name: 'Featured Software Projects by Varun Kehlawat',
      itemListElement: PROJECTS.map((project, index) => ({
        '@type': 'CreativeWork',
        position: index + 1,
        name: project.title,
        description: project.summary,
        url: project.liveUrl || project.repoUrl || SITE_URL,
        keywords: project.techStack.join(', '),
        author: { '@id': `${SITE_URL}/#person` },
      })),
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased font-sans bg-[#070707] text-[#F4F1EA]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredDataGraph) }}
        />
        {children}
      </body>
    </html>
  );
}
