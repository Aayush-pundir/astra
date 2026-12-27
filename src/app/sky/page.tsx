import type { Metadata } from 'next';
import { SkyPage } from '@/components/Observatory';
export const metadata: Metadata = { title: 'Sky' };
export default function Page() { return <SkyPage />; }
