import type { Metadata } from 'next';
import { BirthTimePage } from '@/components/BirthTime';
export const metadata: Metadata = { title: 'Birth time' };
export default function Page() { return <BirthTimePage />; }
