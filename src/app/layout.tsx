import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AuthProgressProvider } from "@/context/AuthProgressContext";
import { AuthModal } from "@/components/auth/AuthModal";
import { FloatingRaccoonCompanion } from "@/components/companion/FloatingRaccoonCompanion";

export const metadata: Metadata = {
  title: "Rubric — Open-Ended Python Practice & AI Rubric Feedback",
  description:
    "Master Python Basics by answering open-ended questions, receiving structured 3-part Gemini AI feedback, earning 0–100 module scores, and unlocking custom completion badges.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="flex min-h-screen flex-col bg-[#090D16] text-slate-100 antialiased">
        <AuthProgressProvider>
          <Navbar />
          <AuthModal />
          <main className="flex-1 overflow-x-clip">{children}</main>
          <FloatingRaccoonCompanion />
          <Footer />
        </AuthProgressProvider>
      </body>
    </html>
  );
}
