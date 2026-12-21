import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { getPublicShellData } from "@/lib/services/public-portfolio";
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

export async function generateMetadata(): Promise<Metadata> {
  const { profile, settings } = await getPublicShellData();

  const fullName = profile?.fullName ?? "Zaki Ahmad Basyary";
  const wordmark = profile?.wordmark ?? "ZAKI.AHMAD";
  const titleDefault =
    settings["seo.titleDefault"] ?? `${fullName} — Data Analyst & Web Developer`;
  const titleTemplate = settings["seo.titleTemplate"] ?? `%s | ${wordmark}`;
  const description =
    settings["seo.description"] ??
    profile?.heroDescription ??
    "Portfolio of Zaki Ahmad Basyary.";
  const keywords = settings["seo.keywords"]
    ? settings["seo.keywords"]
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean)
    : ["Zaki Ahmad Basyary", "Data Analyst", "Web Developer"];
  const favicon = settings["seo.favicon"] ?? "/favicon.svg";

  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
    ),
    title: {
      default: titleDefault,
      template: titleTemplate,
    },
    description,
    keywords,
    authors: [{ name: fullName }],
    icons: {
      icon: favicon,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      title: titleDefault,
      description,
      siteName: wordmark,
    },
    twitter: {
      card: "summary_large_image",
      title: titleDefault,
      description,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { profile, socialLinks, settings } = await getPublicShellData();

  const wordmark = profile?.wordmark ?? "ZAKI.AHMAD";
  const status = profile?.status ?? "Open to collaborate · Data & Web";
  const footerPrimaryText =
    settings["footer.primaryText"] ?? "DESIGNED & BUILT BY ZAKI";
  const footerSecondaryText =
    settings["footer.secondaryText"] ?? "© 2026 — MADE WITH CURIOSITY.";
  const footerLinks = socialLinks.filter((link) => link.showInFooter);

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${inter.variable}`}
    >
      <body className="min-h-screen bg-canvas font-sans text-primary antialiased">
        <MotionProvider>
          <SiteChrome
            navbar={<Navbar wordmark={wordmark} status={status} />}
            footer={
              <Footer
                primaryText={footerPrimaryText}
                secondaryText={footerSecondaryText}
                links={footerLinks}
              />
            }
          >
            {children}
          </SiteChrome>
        </MotionProvider>
      </body>
    </html>
  );
}
