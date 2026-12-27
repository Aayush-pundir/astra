import type { Metadata } from 'next';
import { PatternsPage } from '@/components/Patterns';
export const metadata: Metadata = { title: 'Patterns' };
export default function Page() { return <PatternsPage />; }
