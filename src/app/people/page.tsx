import type { Metadata } from 'next';
import { PeoplePage } from '@/components/People';
export const metadata: Metadata = { title: 'People and messages' };
export default function Page() { return <PeoplePage />; }
