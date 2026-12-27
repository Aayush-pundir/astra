import type { Metadata } from 'next';
import { InsightsPage } from '@/components/Insights';
export const metadata: Metadata = { title: 'Why today' };
export default function Page() { return <InsightsPage />; }
