import type { Metadata } from 'next';
import { MatchPage } from '@/components/Match';
export const metadata: Metadata = { title: 'Two charts' };
export default function Page() { return <MatchPage />; }
