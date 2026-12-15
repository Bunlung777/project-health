import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_Thai, Sarabun } from 'next/font/google';
import './globals.css';

const ibmPlexSansThai = IBM_Plex_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-plex-thai',
  display: 'swap',
});

const sarabun = Sarabun({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sarabun',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#9e2d50',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'ระบบสนับสนุนการตัดสินใจเลือกวิธีคุมกำเนิด | WHO MEC 6th Edition',
  description:
    'WHO Medical Eligibility Criteria (MEC 6th Edition) Decision Support System for Primary Care (รพ.สต.)',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${ibmPlexSansThai.variable} ${sarabun.variable} antialiased`}
    >
      <body className="bg-[var(--bg-page)] text-[var(--ink-primary)] antialiased min-h-screen flex flex-col selection:bg-[var(--brand-pink-light)] selection:text-[var(--brand-pink-darker)]">
        {children}
      </body>
    </html>
  );
}
