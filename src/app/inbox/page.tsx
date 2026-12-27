import type { Metadata } from 'next';
import { InboxPage } from '@/components/Inbox';
export const metadata: Metadata = { title: 'Needs a look' };
export default function Page() { return <InboxPage />; }
