import type { Metadata } from 'next';
import { LogPage } from '@/components/LogPanel';
export const metadata: Metadata = { title: 'Log' };
export default function Page() { return <LogPage />; }
