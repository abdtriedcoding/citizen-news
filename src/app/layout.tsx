import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  style: ["normal", "italic"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "Citizen News — Headlines that matter",
    template: "%s · Citizen News",
  },
  description:
    "Citizen News: top headlines across business, technology, sports, health, science and entertainment — with every story linked to its original source.",
  openGraph: {
    title: "Citizen News",
    description: "Top headlines that matter, beautifully presented.",
    type: "website",
  },
};

/** Runs before first paint so dark-mode users never see a light flash. */
const themeScript = `
try {
  var t = localStorage.getItem('citizen-theme');
  if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark');
  }
} catch (e) {}
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable}`} suppressHydrationWarning>
      <body className="paper-grain min-h-screen">
        <Script id="theme-init" strategy="beforeInteractive">
          {themeScript}
        </Script>
        {children}
      </body>
    </html>
  );
}
