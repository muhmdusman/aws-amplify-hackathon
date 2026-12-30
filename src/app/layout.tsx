import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Bricolage_Grotesque, Noto_Nastaliq_Urdu } from "next/font/google";
import { CommandK } from "@/components/CommandK";
import { LANG_INFO, PREFIXED } from "@/i18n/config";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
  display: "swap",
  adjustFontFallback: false,
  fallback: ["system-ui", "sans-serif"],
});

// Urdu script. Only the Arabic-script subset is defined, so a browser downloads it
// only when a page shows Urdu text (unicode-range); English pages never fetch it.
const urdu = Noto_Nastaliq_Urdu({
  variable: "--font-urdu",
  subsets: ["arabic"],
  display: "swap",
  preload: false,
  adjustFontFallback: false,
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

// Runs before paint so the saved theme never flashes, and a page in another
// language (/ur/..., /es/...) gets its lang and direction on <html> at once.
const langs = PREFIXED.map((l) => `${l}:"${LANG_INFO[l].dir}"`).join(",");
const themeScript = `try{var t=localStorage.getItem("nodal.theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}try{var L={${langs}},m=location.pathname.split("/")[1];if(m&&L[m]){document.documentElement.lang=m;document.documentElement.dir=L[m]}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" dir="ltr" className={`${atkinson.variable} ${bricolage.variable} ${urdu.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">
        <CommandK />
        {children}
      </body>
    </html>
  );
}
