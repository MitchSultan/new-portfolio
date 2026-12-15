'use client';
import dynamic from 'next/dynamic';
import { ThemeProvider } from './context/ThemeContext';
import { Analytics } from "@vercel/analytics/next";
import PageTransition from './components/PageTransition';

const ScrollTextReveal = dynamic(
  () => import('./components/ScrollTextReveal'),
  { ssr: false }
);

export default function ClientProviders({ children }) {
  return (
    <ThemeProvider>
      <Analytics />
      <ScrollTextReveal />
      <PageTransition>{children}</PageTransition>
    </ThemeProvider>
  );
}
