import type { Metadata } from 'next';
import { StudyPage } from '@/components/Study';
export const metadata: Metadata = { title: 'Study your chart' };
export default function Page() { return <StudyPage />; }
