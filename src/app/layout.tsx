import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "LiftDex - Trophy & Mastery Dex for Hevy",
  description:
    "Track Hevy workout history through connected mastery trees, tiered Bronze-to-Platinum trophies, and community rarity stats.",
};

const PREFS_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("liftdex-theme");if(t!=="light"&&t!=="dark"){t="dark";}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="dark";}try{var l=localStorage.getItem("liftdex-locale");var ok=["en","fr","es","de"];if(ok.indexOf(l)===-1){var nav=(navigator.language||"en").slice(0,2).toLowerCase();l=ok.indexOf(nav)!==-1?nav:"en";}document.documentElement.dataset.locale=l;document.documentElement.lang=l;}catch(e){document.documentElement.dataset.locale="en";document.documentElement.lang="en";}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-locale="en"
      suppressHydrationWarning
      className={`${inter.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
