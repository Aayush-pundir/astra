import type { Metadata } from 'next';
import { MuhurtaPage } from '@/components/Muhurta';
export const metadata: Metadata = { title: 'Pick a time' };
export default function Page() { return <MuhurtaPage />; }
