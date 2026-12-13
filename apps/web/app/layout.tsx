import type { Metadata } from 'next';
import { Instrument_Sans } from 'next/font/google';
import { Providers } from '@/components/Providers';
import './globals.css';

const instrumentSans = Instrument_Sans({ variable: '--font-sans', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: 'JobPilot', template: '%s | JobPilot' },
  description: 'AI job application tracker: match scores, honest cover letters and a Kanban board.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${instrumentSans.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
