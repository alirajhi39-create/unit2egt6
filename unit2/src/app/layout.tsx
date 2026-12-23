import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "الوحدة الثانية: الدولة السعودية الأولى | الدراسات الاجتماعية — الصف السادس",
  description:
    "مراجعة تفاعلية للوحدة الثانية «الدولة السعودية الأولى» من الدراسات الاجتماعية للصف السادس الابتدائي (ص 24–50) — رحلة من 12 شريحة تشمل أحوال شبه الجزيرة، تأسيس الدولة عام 1139هـ، أئمة الدولة الأربعة، ومعارك الدفاع، مع لوحة متابعة للمعلم وشهادة بطل تاريخ الدولة السعودية الأولى.",
};

export const viewport: Viewport = {
  themeColor: "#15803d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Cairo:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen font-cairo text-slate-800 antialiased">
        {children}
      </body>
    </html>
  );
}
