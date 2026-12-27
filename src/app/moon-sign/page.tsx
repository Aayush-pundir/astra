import type { Metadata } from 'next';
import { MoonSignPage } from '@/components/MoonSign';
export const metadata: Metadata = { title: 'Moon sign' };
export default function Page() { return <MoonSignPage />; }
