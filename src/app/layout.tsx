import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JARVIS Contracts — AI Obligation Intelligence",
  description:
    "AI-powered contract obligation reminder system. Extract deadlines, renewal dates, penalties, and risk levels from any contract in seconds.",
  keywords: [
    "contract management",
    "AI contract analysis",
    "obligation tracking",
    "deadline reminders",
    "legal tech",
    "enterprise SaaS",
  ],
  authors: [{ name: "JARVIS Contracts" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "JARVIS Contracts — AI Obligation Intelligence",
    description:
      "Extract deadlines, renewal dates, penalties, and risk levels from any contract in seconds.",
    siteName: "JARVIS Contracts",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground min-h-screen`}
      >
        {children}
        <Toaster />
        <SonnerToaster />
      </body>
    </html>
  );
}
