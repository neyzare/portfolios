import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";
import {GoogleAnalytics} from "@next/third-parties/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lucas Narguet - Développeur web freelance",
  description:
    "Lucas Narguet, développeur web freelance : API REST professionnelles, boutiques Shopify, applications web sur mesure et sites vitrines. Prenez rendez-vous en ligne.",
  verification: {
    google: "5UQaFVotNae_TorrrosApNwnyigAH8xGJiKUyrrbzdo"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <ThemeProvider
          attribute="class"
          forcedTheme="light"
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      <GoogleAnalytics gaId={"G-5Z94JH0Y32"}/>
      </body>

    </html>
  );
}
