import type { Metadata } from 'next';
import { ChatPage } from '@/components/Chat';
export const metadata: Metadata = { title: 'Ask' };
export default function Page() { return <ChatPage />; }
