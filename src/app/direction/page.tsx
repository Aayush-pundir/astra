import type { Metadata } from 'next';
import { DirectionPage } from '@/components/Direction';
export const metadata: Metadata = { title: 'Direction' };
export default function Page() { return <DirectionPage />; }
