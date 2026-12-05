import { getPublicPortfolioData } from '@/backend/lib/portfolio-store';
import { HomePageClient } from '@/frontend/components/editorial/HomePageClient';

export const revalidate = 60;

export default async function HomePage() {
  const initialData = await getPublicPortfolioData();
  return <HomePageClient initialData={initialData} />;
}
