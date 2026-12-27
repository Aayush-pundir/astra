import type { Metadata } from 'next';
import { TimingPage } from '@/components/Timing';
export const metadata: Metadata = { title: 'Timing' };
export default function Page() { return <TimingPage />; }
