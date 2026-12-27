import type { Metadata } from 'next';
import { MoneyPage } from '@/components/Money';
export const metadata: Metadata = { title: 'Money' };
export default function Page() { return <MoneyPage />; }
