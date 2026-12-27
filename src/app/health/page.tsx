import type { Metadata } from 'next';
import { HealthPage } from '@/components/Health';
export const metadata: Metadata = { title: 'Body numbers' };
export default function Page() { return <HealthPage />; }
