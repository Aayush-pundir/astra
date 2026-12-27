import type { Metadata } from 'next';
import { WorkPage } from '@/components/Work';
export const metadata: Metadata = { title: 'Work' };
export default function Page() { return <WorkPage />; }
