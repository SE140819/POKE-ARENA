import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Pokedex — POKE-ARENA',
  description: 'Pokedex Thế hệ 1 xây bằng Next.js App Router',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
