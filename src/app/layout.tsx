import type { Metadata, Viewport } from 'next';
import { Hanken_Grotesk, Marcellus, Tiro_Devanagari_Hindi } from 'next/font/google';
import type { ReactNode } from 'react';
import { Shell } from '@/components/Shell';
import { Offline } from '@/components/Offline';
import { AppProvider } from '@/lib/app';
import './globals.css';

const display = Marcellus({ weight: '400', subsets: ['latin'], variable: '--f-display' });
const body = Hanken_Grotesk({ subsets: ['latin'], variable: '--f-body' });
const hindi = Tiro_Devanagari_Hindi({ weight: '400', subsets: ['devanagari'], variable: '--f-hindi' });

export const metadata: Metadata = { title: { default: 'Astra', template: '%s · Astra' }, manifest: '/manifest.webmanifest', description: 'A private daily companion for your sky, your kundli and your life.', robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: '#050816', colorScheme: 'dark', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${hindi.variable}`}>
      <body><AppProvider><Shell>{children}</Shell></AppProvider><Offline /></body>
    </html>
  );
}
