import { Inter, Outfit } from 'next/font/google';
import './globals.css';
import { FavoritesProvider } from '@/context/FavoritesContext';
import Navbar from '@/components/Navbar';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const outfit = Outfit({
  variable: '--font-outfit',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata = {
  title: 'GlobalTV — Live Television From Every Corner of the World',
  description:
    'Watch 9,000+ free live TV channels from 200+ countries. News, Sports, Music, Entertainment — all in one place with YouTube Live integration.',
  keywords: 'live tv, iptv, free tv, streaming, news, sports, music, youtube live, global tv',
  openGraph: {
    title: 'GlobalTV — Live Television From Every Corner of the World',
    description: 'Watch 9,000+ free live TV channels from 200+ countries.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body>
        <FavoritesProvider>
          <Navbar />
          <div className="app-layout">
            <main className="app-main">{children}</main>
          </div>
        </FavoritesProvider>
      </body>
    </html>
  );
}
