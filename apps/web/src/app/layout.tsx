import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://ramchandrapur-ekota-club-web.vercel.app'),
  applicationName: 'Ramchandrapur Ekota Club',
  title: 'Ramchandrapur Ekota Club | Digital Management Platform',
  description:
    'Official platform for Ramchandrapur Ekota Club (Chatmohar, Pabna) — social welfare, emergency blood donor directory, financial transparency, and member services.',
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-emerald-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
