import type { Metadata, Viewport } from "next";
import { Inter, Syne, JetBrains_Mono, Bebas_Neue } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/settings";
import { LOCATION_COUNT } from "@/lib/locations";
import Navigation from "@/components/layout/Navigation";
import CartDrawer from "@/components/layout/CartDrawer";
import Footer from "@/components/layout/Footer";
import { CartProvider } from "@/lib/cart";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const syne = Syne({ subsets: ["latin"], variable: "--font-display", display: "swap", weight: ["400", "500", "600", "700", "800"] });
const bebasNeue = Bebas_Neue({ subsets: ["latin"], variable: "--font-bebas", display: "swap", weight: ["400"] });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap", weight: ["300", "400", "500"] });

export const viewport: Viewport = {
  themeColor: "#FF5C00",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "VapeBangalore | Original Elfbar, Caliburn & ZYN | Delivery to Mysuru, Mangalore & All India",
    template: "%s | VapeBangalore",
  },
  description: "Buy 100% Original Elfbar, IGET, Caliburn & Nicotine Pouches. Premium 2-5 day courier delivery to Mysuru, Mangalore, TN, KL & all major Indian pin codes. Trusted by professionals. No COD. Video Call verification.",
  keywords: ["original elfbar india", "vape delivery mysuru", "vape mangalore", "vape hubli", "authentic caliburn kerala", "vape all india", "vape pin code delivery", "nicotine pouches tamil nadu", "premium vape courier", "vapebangalore"],
  alternates: { canonical: SITE.url },
  openGraph: {
    title: "VapeBangalore | Original Elfbar, Caliburn & ZYN | Delivery to Mysuru, Mangalore & All India",
    description: "100% Original Elfbar, IGET, Caliburn & Nicotine Pouches. Premium courier delivery to Mysuru, Mangalore & all major Indian pin codes. No COD. Video Call verification.",
    url: SITE.url,
    siteName: "VapeBangalore",
    locale: "en_IN",
    type: "website",
    images: [{ url: `${SITE.url}/og-image.jpg`, width: 1200, height: 630, alt: "Vape Delivery Bangalore" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "VapeBangalore | Premium Original Vape Delivery | Mysuru, Mangalore & All India",
    description: "100% Original Elfbar, IGET, Caliburn & Nicotine Pouches. Premium courier delivery to Mysuru, Mangalore & all major Indian pin codes. No COD. Video Call verification.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "VapeBangalore",
    "image": `${SITE.url}/og-image.jpg`,
    "url": SITE.url,
    "telephone": SITE.phone,
    "priceRange": "₹₹",
    "address": { "@type": "PostalAddress", "addressLocality": "Bangalore", "addressRegion": "Karnataka", "addressCountry": "IN" },
    "areaServed": { "@type": "City", "name": "Bangalore" },
    "sameAs": ["https://wa.me/916282878843"]
  };

  return (
    <html lang="en" className={`${inter.variable} ${syne.variable} ${bebasNeue.variable} ${jetbrainsMono.variable}`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="antialiased bg-[var(--bg)] text-[var(--text)]">
        <CartProvider>
          <Navigation />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
