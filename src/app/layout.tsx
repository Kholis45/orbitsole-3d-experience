import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Orbitsole Studio — O-01 Apsis Interactive Experience",
    template: "%s | Orbitsole Studio",
  },
  description:
    "Explore the Orbitsole O-01 'Apsis' — a futuristic modular runner. Cinematic 3D scrollytelling, exploded view, interactive hotspots, and real-time material configurator.",
  keywords: [
    "3D",
    "WebGL",
    "footwear",
    "product configurator",
    "scrollytelling",
    "interactive",
    "Orbitsole",
  ],
  authors: [{ name: "Orbitsole Studio" }],
  creator: "Orbitsole Studio",
  publisher: "Orbitsole Studio",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://orbitsole.studio",
    siteName: "Orbitsole Studio",
    title: "Orbitsole O-01 Apsis — Interactive 3D Experience",
    description:
      "Explore the Orbitsole O-01 'Apsis' modular runner in full 3D. Cinematic camera choreography, exploded view, technical hotspots, and real-time material customization.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Orbitsole O-01 Apsis Hero",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Orbitsole O-01 Apsis",
    description:
      "Futuristic modular runner with cinematic 3D interactive experience.",
    images: ["/og-image.jpg"],
  },
  verification: {
    other: {
      "concept-project": "not-for-sale",
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAFA" },
    { media: "(prefers-color-scheme: dark)", color: "#0A0A0F" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--studio-bg-primary)] text-[var(--studio-text-primary)]">
        {children}
      </body>
    </html>
  );
}