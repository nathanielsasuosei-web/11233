import type { Metadata, Viewport } from 'next';
import './globals.css';
import { getSettings } from '@/lib/db';
import { readAdmin, readSession } from '@/lib/auth';
import { SettingsProvider } from '@/components/SettingsProvider';
import { CartProvider } from '@/components/CartProvider';
import { ToastProvider } from '@/components/Toast';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'KEE PRINCE BEATZ — Premium beats, delivered instantly',
  description:
    'Buy Afrobeat, Drill, Amapiano and Trap instrumentals. Pay with Mobile Money or bank transfer and get your files by email instantly.',
  applicationName: 'KEE PRINCE BEATZ',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icons/icon-192-any.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512-any.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'KEE PRINCE',
  },
  formatDetection: {
    // Phone / bank numbers on the contact page stay selectable text;
    // links that should dial use explicit tel: anchors.
    telephone: false,
  },
};

/**
 * Viewport for phones, tablets and desktop.
 * `viewportFit: 'cover'` lets the design run edge-to-edge under the iPhone
 * notch / Android gesture bar — spacing for those insets is handled in CSS
 * with env(safe-area-inset-*). We deliberately do NOT set maximumScale or
 * userScalable: pinch-zoom stays available for accessibility.
 */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#000000' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
  colorScheme: 'dark',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = getSettings();
  const artist = await readSession();
  const admin = await readAdmin();

  return (
    <html lang="en">
      <body className="min-h-screen bg-ink-900 antialiased">
        <SettingsProvider settings={settings}>
          <ToastProvider>
            <CartProvider>
              <Navbar isArtist={!!artist} isAdmin={!!admin} />
              {/* Tablet: content sits right of the fixed left rail (md–lg). */}
              <div className="md:pl-[88px] lg:pl-0">
                <main>{children}</main>
                <Footer settings={settings} />
              </div>
              {/* Phone: clearance so the fixed bottom tab bar never
                  covers the footer / last content at the page end. */}
              <div
                className="h-[calc(68px+env(safe-area-inset-bottom))] md:hidden"
                aria-hidden="true"
              />
              <CartDrawer />
            </CartProvider>
          </ToastProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
