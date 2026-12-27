import type { Metadata } from 'next';
import { AstrologerPage } from '@/components/Astrologer';
export const metadata: Metadata = { title: 'Your astrologer' };
export default function Page() { return <AstrologerPage />; }
