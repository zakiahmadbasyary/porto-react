import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { profile } from "@/data/profile";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default: `${profile.fullName} — Data Analyst & Web Developer`,
    template: `%s | ${profile.wordmark}`,
  },
  description: profile.heroDescription,
  keywords: [
    "Zaki Ahmad Basyary",
    "Data Analyst",
    "Web Developer",
    "Full-Stack Developer",
    "Portfolio",
    "Next.js",
    "Python",
    "Machine Learning",
  ],
  authors: [{ name: profile.fullName }],
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    title: `${profile.fullName} — Data Analyst & Web Developer`,
    description: profile.heroDescription,
    siteName: profile.wordmark,
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.fullName} — Data Analyst & Web Developer`,
    description: profile.heroDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${inter.variable}`}
    >
      <body className="min-h-screen bg-canvas font-sans text-primary antialiased">
        <MotionProvider>
          <SiteChrome navbar={<Navbar />} footer={<Footer />}>
            {children}
          </SiteChrome>
        </MotionProvider>
      </body>
    </html>
  );
}
