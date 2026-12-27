import type { Metadata } from 'next';
import { JournalPage } from '@/components/Journal';
export const metadata: Metadata = { title: 'Journal and goals' };
export default function Page() { return <JournalPage />; }
