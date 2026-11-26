import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import Navbar from '@/components/Navbar';

// export const metadata = {
//   title: 'EMS Kampus - Event Management System',
//   description: 'Sistem Informasi Manajemen dan Pendaftaran Acara Terintegrasi',
// };

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'EventHub — Platform Manajemen & Tiket Acara Kampus',
    template: '%s | EventHub',
  },
  description:
    'Temukan, daftar, dan kelola seminar, workshop, serta kompetisi kampus secara mudah dengan sistem tiket digital QR Code otomatis.',
  keywords: [
    'EventHub',
    'event kampus',
    'seminar nasional',
    'workshop',
    'tiket digital QR code',
    'manajemen acara',
  ],
  authors: [{ name: 'Tim Pengembang EventHub' }],
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: '/',
    siteName: 'EventHub',
    title: 'EventHub — Platform Manajemen & Tiket Acara Kampus',
    description:
      'Daftar seminar, workshop, dan kompetisi dalam hitungan detik. Dapatkan tiket digital QR Code tanpa antre manual.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EventHub — Platform Manajemen & Tiket Acara Kampus',
    description:
      'Platform manajemen acara kampus dengan pendaftaran online dan tiket QR Code.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="dark">
      <body className="bg-slate-950 text-slate-100 min-h-screen antialiased relative overflow-x-hidden selection:bg-blue-500/30 selection:text-blue-200">
        {/* Efek Pendaran Cahaya Biru Halus di Latar Belakang */}
        <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[750px] h-[380px] rounded-full bg-blue-600/10 blur-[130px]" />
          <div className="absolute bottom-0 right-0 w-[450px] h-[450px] rounded-full bg-cyan-500/5 blur-[130px]" />
        </div>

        <ToastProvider>
          <AuthProvider>
            <Navbar />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {children}
            </main>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}