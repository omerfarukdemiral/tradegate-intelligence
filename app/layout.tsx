import type { Metadata } from "next";
import { Newsreader, DM_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TradeGate Intelligence | Aksiyon Odaklı İhracat Zekası",
    template: "%s | TradeGate Intelligence",
  },
  description:
    "Türk KOBİ ihracatçıları için aksiyon odaklı uluslararası ticaret zekası platformu. Ülke analizi, döviz takibi, sevkiyat planlaması.",
  keywords: [
    "ihracat",
    "ticaret zekası",
    "KOBİ",
    "ülke analizi",
    "döviz",
    "Türk ihracatçı",
    "TradeGate",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body
        className={`${newsreader.variable} ${dmSans.variable} antialiased`}
      >
        {children}
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#111827",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#E2E8F0",
              fontFamily: "var(--font-dm-sans)",
            },
          }}
        />
      </body>
    </html>
  );
}
