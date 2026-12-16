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
// En la versión de pruebas se muestra una franja para no confundirla con la publicada.
const isTestBuild = process.env.NEXT_PUBLIC_ENTORNO === 'pruebas';

export const metadata: Metadata = {
  title: { default: 'ConnectArt — Para todos los rincones del arte', template: '%s · ConnectArt' },
  description: 'Prototipo de ConnectArt: plataforma para que artistas y profesionales creativos encuentren colaboradores y hagan realidad sus proyectos.',
  icons: { icon: `${base}/icons/icon-192.png`, apple: `${base}/icons/icon-192.png` },
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: [{ media: '(prefers-color-scheme: light)', color: '#FAFAFA' }, { media: '(prefers-color-scheme: dark)', color: '#120A0E' }] };

const themeScript = `try{var t=localStorage.getItem('ca-theme');if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-ES" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* use-credentials: Cloudflare Access necesita la sesión para entregar el manifiesto (instalación en el móvil). */}
        <link rel="manifest" href={`${base}/manifest.webmanifest`} crossOrigin="use-credentials" />
      </head>
      <body>
        {isTestBuild && (
          <div role="note" className="sticky top-0 z-[80] bg-[#F5F5AF] px-3 py-1 text-center text-xs font-semibold text-[#180D12]">
            Versión de pruebas · los cambios aún no están publicados
          </div>
        )}
        <ThemeSync />
        {children}
        <Toasts />
        <SWRegister />
      </body>
    </html>
  );
}
