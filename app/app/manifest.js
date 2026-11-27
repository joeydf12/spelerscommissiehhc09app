export default function manifest() {
  return {
    name: "Spelersraad HHC'09",
    short_name: 'Spelersraad',
    description: "Overleg, agenda en actiepunten van de spelersraad van HHC'09",
    start_url: '/',
    display: 'standalone',
    background_color: '#f4f6fa',
    theme_color: '#1e3a8a',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
