import { redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/server/lib/auth';

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  if (!isAdminAuthenticated()) {
    redirect('/admin');
  }
  return <>{children}</>;
}
