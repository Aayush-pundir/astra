import type { Metadata } from 'next';
import { TripsPage } from '@/components/Trips';
export const metadata: Metadata = { title: 'Trips' };
export default function Page() { return <TripsPage />; }
