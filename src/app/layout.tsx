import type { Metadata, Viewport } from "next";
import { Alata, Instrument_Sans, Red_Hat_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const alata = Alata({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-alata",
  display: "swap",
});

const redHatMono = Red_Hat_Mono({
  subsets: ["latin"],
  variable: "--font-red-hat-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TravelOps",
    template: "%s | TravelOps",
  },
  description:
    "Multi-tenant CRM and operations management platform for travel agencies.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${instrument.variable} ${alata.variable} ${redHatMono.variable}`}
    >
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}