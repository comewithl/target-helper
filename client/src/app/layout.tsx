import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: '光之征程 - AI目标达成平台',
  description: '踏上属于你的英雄之旅，让AI助你达成目标',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="bg-ff14-bgDark text-ff14-textPrimary">
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
