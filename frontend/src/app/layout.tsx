import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { Providers } from "./providers";

import { Toaster } from "@/components/ui/sonner"
 

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Jappy",
  description: "Jappy – Plataforma para gestionar clientes, cuentas y proyectos",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <NextTopLoader
          color="#F00086"
          height={3}
          showSpinner={false}
          crawlSpeed={200}
          easing="ease"
        />
        <Toaster />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
