import type { Metadata } from 'next';
import { LessonsPage } from '@/components/Lessons';
export const metadata: Metadata = { title: 'Learn astrology' };
export default function Page() { return <LessonsPage />; }
