import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin — Varun Kehlawat Portfolio',
  description: 'Private administration area.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
