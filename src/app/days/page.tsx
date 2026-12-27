import type { Metadata } from 'next';
import { DaysPage } from '@/components/Day';
export const metadata: Metadata = { title: 'Past days' };
export default function Page() { return <DaysPage />; }
