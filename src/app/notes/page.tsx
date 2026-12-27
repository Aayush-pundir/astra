import type { Metadata } from 'next';
import { NotesPage } from '@/components/Notes';
export const metadata: Metadata = { title: 'Notes and search' };
export default function Page() { return <NotesPage />; }
