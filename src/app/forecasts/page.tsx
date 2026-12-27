import type { Metadata } from 'next';
import { ForecastsPage } from '@/components/Forecasts';
export const metadata: Metadata = { title: 'Forecast check' };
export default function Page() { return <ForecastsPage />; }
