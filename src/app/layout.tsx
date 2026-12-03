import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Rubric — Açıq Suallar və AI Əsaslı Texniki Feedback Platforması",
  description:
    "Python və proqramlaşdırma üzrə açıq suallara cavab yazın, strukturlaşdırılmış rubrik və AI məntiqi ilə dərhal geri bildirim alın.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="az" className="dark">
      <body className="flex min-h-screen flex-col bg-[#090D16] text-slate-100 antialiased">
        <Navbar />
        <main className="flex-1 overflow-x-clip">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
