import type { Metadata } from 'next';
import { LibraryPage } from '@/components/Library';
export const metadata: Metadata = { title: 'Library' };
export default function Page() { return <LibraryPage />; }
