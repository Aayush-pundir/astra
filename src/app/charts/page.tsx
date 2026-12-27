import type { Metadata } from 'next';
import { ChartsPage } from '@/components/Charts';
export const metadata: Metadata = { title: 'Kundli' };
export default function Page() { return <ChartsPage />; }
