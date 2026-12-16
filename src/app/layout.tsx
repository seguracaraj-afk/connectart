import type { Metadata, Viewport } from 'next';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import '@fontsource/poppins/800-italic.css';
import '@fontsource/bebas-neue/400.css';
import './globals.css';
import { ThemeSync } from '@/components/Shell';
import { Toasts } from '@/components/ui';
import { SWRegister } from '@/components/SWRegister';

const base = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const metadata: Metadata = {
  title: { default: 'ConnectArt — Para todos los rincones del arte', template: '%s · ConnectArt' },
  description: 'Prototipo de ConnectArt: plataforma para que artistas y profesionales creativos encuentren colaboradores y hagan realidad sus proyectos.',
  manifest: `${base}/manifest.webmanifest`,
  icons: { icon: `${base}/icons/icon-192.png`, apple: `${base}/icons/icon-192.png` },
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: [{ media: '(prefers-color-scheme: light)', color: '#FAFAFA' }, { media: '(prefers-color-scheme: dark)', color: '#120A0E' }] };

const themeScript = `try{var t=localStorage.getItem('ca-theme');if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-ES" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <ThemeSync />
        {children}
        <Toasts />
        <SWRegister />
      </body>
    </html>
  );
}
