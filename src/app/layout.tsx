import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Bricolage_Grotesque } from "next/font/google";
import { CommandK } from "@/components/CommandK";
import { OfflineSupport } from "@/components/OfflineSupport";
import { SiteHeader } from "@/components/SiteHeader";
import { DIR, LOCALE, t } from "@/lib/i18n";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
  display: "swap",
  adjustFontFallback: false,
  fallback: ["system-ui", "sans-serif"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["600", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Nodal: understand science by watching it work", template: "%s · Nodal" },
  description:
    "Free guided physics lessons for students aged about 13 to 18. Each one explains an idea step by step while you watch it happen, then lets you change it yourself. No sign-up, no ads, no trackers.",
  applicationName: "Nodal",
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef3f6" },
    { media: "(prefers-color-scheme: dark)", color: "#08171e" },
  ],
};

// Runs before paint so the saved theme never flashes.
const themeScript = `try{var t=localStorage.getItem("nodal.theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={LOCALE} dir={DIR} className={`${atkinson.variable} ${bricolage.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">
        <a href="#main" className="skip-link">
          {t("nav.skip")}
        </a>
        <SiteHeader />
        <CommandK />
        <OfflineSupport />
        {children}
      </body>
    </html>
  );
}
