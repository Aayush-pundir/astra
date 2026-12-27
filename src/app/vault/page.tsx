import type { Metadata } from 'next';
import { VaultPage } from '@/components/Vault';
export const metadata: Metadata = { title: 'Documents' };
export default function Page() { return <VaultPage />; }
