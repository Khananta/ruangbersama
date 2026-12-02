import './globals.css';
import { Montserrat } from 'next/font/google';

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata = {
  title: 'Ruang Bersama',
  description: 'Aplikasi personal pasangan LDR untuk saling terhubung melalui daily habits, shared calendar, dan refleksi mingguan.',
  robots: 'noindex, nofollow',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico' },
    ],
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={montserrat.variable}>
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="alternate icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/icon.svg" />
      </head>
      <body className="font-sans antialiased min-h-screen overflow-x-hidden bg-[#F7F9FC] text-slate-900 selection:bg-sky-100 selection:text-sky-800">
        {children}
      </body>
    </html>
  );
}
