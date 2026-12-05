import { HomePageClient } from '@/frontend/components/editorial/HomePageClient';
import { getPublicPortfolioData } from '@/server/services/portfolio';

export const revalidate = 60;

export default async function HomePage() {
  const initialData = await getPublicPortfolioData();
  return <HomePageClient initialData={initialData} />;
}
