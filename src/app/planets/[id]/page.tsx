import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PlanetPage } from '@/components/Planet';
import { GRAHAS } from '@/lib/astro';
type Props = { params: Promise<{ id: string }> };
const find = (id: string) => GRAHAS.find((g) => g.toLowerCase() === id);
export const generateStaticParams = () => GRAHAS.map((g) => ({ id: g.toLowerCase() }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { return { title: find((await params).id) ?? 'Not found' }; }
export default async function Page({ params }: Props) { const id = find((await params).id); if (!id) notFound(); return <PlanetPage id={id} />; }
