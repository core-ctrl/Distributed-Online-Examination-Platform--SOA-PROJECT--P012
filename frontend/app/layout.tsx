import React from 'react';
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EvaluPro Engine | Distributed Online Examination & Automated AI Evaluation Platform',
  description: 'Enterprise online examination, automated AI evaluation, and Spring Boot API Gateway architecture.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased">
        {children}
      </body>
    </html>
  );
}
