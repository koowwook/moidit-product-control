import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '모이딧 제품 관제실',
  description: '모이딧의 제품 결정, 개발 진행, 남은 일을 한눈에 보는 팀 허브',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
