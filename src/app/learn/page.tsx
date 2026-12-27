import type { Metadata } from 'next';
import { LearnPage } from '@/components/Learn';
export const metadata: Metadata = { title: 'Learn and work' };
export default function Page() { return <LearnPage />; }
