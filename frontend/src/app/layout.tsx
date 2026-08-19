import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Providers from './providers';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'TaskMaster - Intelligent Cloud Task Management',
  description: 'Full-stack private task manager with live OpenWeather context, cloud attachments, email notifications, and analytics.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans bg-[#0b0f19] text-slate-100 min-h-screen`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
