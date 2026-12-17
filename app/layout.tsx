import type { Metadata, Viewport } from 'next';
import './globals.css';
import { PwaProvider } from '@/features/pwa/pwa-provider';
import { themeScript } from '@/lib/theme';

export const metadata: Metadata = {
  title: { default: 'Contas a Dois', template: '%s · Contas a Dois' },
  description:
    'Uma visão clara das despesas, das cotas e dos repasses do casal.',
  robots: { index: false, follow: false },
  manifest: '/manifest.webmanifest',
  icons: { icon: '/pwa/icon-192.png', apple: '/pwa/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Contas a Dois', statusBarStyle: 'default' },
};

export const viewport: Viewport = { themeColor: '#2455D6' };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body><PwaProvider>{children}</PwaProvider></body>
    </html>
  );
}
