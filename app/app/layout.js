import './globals.css';

export const metadata = {
  title: "Spelersraad HHC'09",
  description: "Overleg, agenda en actiepunten van de spelersraad van HHC'09",
  appleWebApp: { capable: true, title: 'Spelersraad', statusBarStyle: 'default' },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#166534',
};

export default function RootLayout({ children }) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  );
}
