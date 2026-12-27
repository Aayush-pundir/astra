import type { Metadata } from 'next';
import { ProofPage } from '@/components/Proof';
export const metadata: Metadata = { title: 'Does it work?' };
export default function Page() { return <ProofPage />; }
