import './globals.css';
import { Plus_Jakarta_Sans } from 'next/font/google';

// Lettertype uit het ontwerp; wordt bij het bouwen meegeleverd (geen verzoek naar Google bij het openen).
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], display: 'swap', variable: '--font-sans' });

export const metadata = {
  title: "Spelersraad HHC'09",
  description: "Overleg, agenda en actiepunten van de spelersraad van HHC'09",
  appleWebApp: { capable: true, title: 'Spelersraad', statusBarStyle: 'default' },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1e3a8a',
};

export default function RootLayout({ children }) {
  return (
    <html lang="nl" className={jakarta.variable}>
      <body>{children}</body>
    </html>
  );
}
