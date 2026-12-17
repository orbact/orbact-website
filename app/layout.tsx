import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Martian_Mono, Mona_Sans } from "next/font/google";
import { draftMode, headers } from "next/headers";
import { ChatLauncher } from "@/components/chat/chat-launcher";
import { CommandListener } from "@/components/command/command-listener";
import { getPaletteData } from "@/components/command/palette-data";
import { MotionProvider } from "@/components/motion/motion-provider";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { VisualEditing } from "@/components/sanity/visual-editing";
import { JsonLd } from "@/components/seo/json-ld";
import { Footer } from "@/components/site/footer";
import { MobileDock } from "@/components/site/mobile-dock";
import { Header } from "@/components/site/header";
import { Loader } from "@/components/site/loader";
import { PageTransition } from "@/components/site/page-transition";
import { chatAvailableFor } from "@/lib/ai/regions";
import { getSiteSettings } from "@/lib/content";
import { serverEnv } from "@/lib/env";
import { defaultLocale, ui } from "@/lib/i18n";
import { motionScript } from "@/lib/motion/level";
import { siteUrl } from "@/lib/seo";
import { siteJsonLd } from "@/lib/seo/json-ld";
import { cn } from "@/lib/utils";
import "./globals.css";
import "@/components/site/shell.css";
import "@/components/site/phone-fit.css";

const mona = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-mona", display: "swap" });
const martian = Martian_Mono({ subsets: ["latin"], variable: "--font-martian", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings();
  const title = s.seo.title ?? s.name;
  const description = s.seo.description ?? s.description;
  const og = s.seo.ogImage;
  // Only set images when the CMS has one: an `images` key, even undefined, blocks app/opengraph-image.tsx.
  const images = og ? { images: [{ url: og.src, width: og.width, height: og.height, alt: og.alt }] } : {};
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: title, template: `%s · ${s.name}` },
    description,
    applicationName: s.name,
    openGraph: { type: "website", siteName: s.name, locale: "en_US", title, description, ...images },
    twitter: { card: "summary_large_image", title, description },
    robots: s.seo.noindex ? { index: false, follow: false } : undefined,
  };
}

export const viewport: Viewport = { themeColor: "#f2f2f2", colorScheme: "light" };

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  // proxy.ts sets a per-request nonce; the pre-paint motion script must carry it under the strict CSP.
  const h = await headers();
  const nonce = h.get("x-nonce") ?? undefined;
  // Where the assistant cannot answer (free Gemini key + EU/UK/CH visitor), its entry points lead to the contact form instead.
  const chatAvailable = chatAvailableFor(h.get("x-vercel-ip-country"), serverEnv());
  const [settings, palette, draft] = await Promise.all([getSiteSettings(), getPaletteData(), draftMode()]);
  return (
    <html lang={defaultLocale} className={cn(mona.variable, martian.variable)} suppressHydrationWarning>
      <head>
        <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-paper text-ink">
        <Loader />
        <a
          href="#main"
          className="fixed top-3 left-3 z-110 -translate-y-[200%] rounded-pill bg-ink px-5 py-3 text-small font-[560] text-paper focus:translate-y-0"
        >
          {ui.skipToContent}
        </a>
        <ScrollProgress />
        <MotionProvider />
        <PageTransition />
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 overflow-x-clip focus:outline-none">
          {children}
        </main>
        <Footer />
        <MobileDock links={settings.nav} />
        <CommandListener data={palette} />
        <ChatLauncher available={chatAvailable} />
        {draft.isEnabled && <VisualEditing />}
        <JsonLd data={siteJsonLd(settings)} />
        <Analytics />
      </body>
    </html>
  );
}
