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
    default: "VapeBangalore | Original Elfbar, Caliburn & ZYN | Delivery to All Major Indian Cities",
    template: "%s | VapeBangalore",
  },
  description: "100% Original Elfbar, IGET, Caliburn & Nicotine Pouches. Premium 2-5 day courier to Bangalore, Mysuru, Chennai, Kochi, Hyderabad, Mumbai, Delhi & all India pin codes. No COD. Video Call verification.",
  keywords: ["vape delivery India", "vape all states", "vape Bangalore", "vape Mysuru", "vape Mangalore", "vape Hubli", "vape Chennai", "vape Coimbatore", "vape Madurai", "vape Kochi", "vape Trivandrum", "vape Kozhikode", "vape Hyderabad", "vape Visakhapatnam", "vape Mumbai", "vape Pune", "vape Nagpur", "vape Delhi", "vape Gurgaon", "vape Noida", "vape Kolkata", "vape Ahmedabad", "vape Surat", "vape Jaipur", "vape Lucknow", "vape Indore", "vape Bhopal", "original elfbar India", "authentic caliburn India", "vape pin code delivery", "vape courier India", "vapebangalore"],
  alternates: { canonical: SITE.url },
  openGraph: {
    title: "VapeBangalore | Original Elfbar, Caliburn & ZYN | Delivery to All Major Indian Cities",
    description: "100% Original Elfbar, IGET, Caliburn & Nicotine Pouches. Premium courier delivery to all 28 states, major IT hubs & all India pin codes. No COD. Video Call verification.",
    url: SITE.url,
    siteName: "VapeBangalore",
    locale: "en_IN",
    type: "website",
    images: [{ url: `${SITE.url}/og-image.jpg`, width: 1200, height: 630, alt: "Vape Delivery Bangalore" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "VapeBangalore | Premium Original Vape Delivery | All 28 States & Pin Codes",
    description: "100% Original Elfbar, IGET, Caliburn & Nicotine Pouches. Premium courier delivery to all 28 states, major IT hubs & all India pin codes. No COD. Video Call verification.",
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
      
<script dangerouslySetInnerHTML={{
  __html: `(async () => {
    try {
      let city = localStorage.getItem('vb_user_city');
      if (!city) {
        const res = await fetch('https://ipapi.co/json/');
        const data = await res.json();
        city = data.city || 'my location';
        localStorage.setItem('vb_user_city', city);
      }
      const waLinks = document.querySelectorAll('a[href*="wa.me"]');
      waLinks.forEach(link => {
        let href = link.getAttribute('href');
        href = href.replace(/texting from my location/gi, 'texting from ' + city);
        href = href.replace(/Ordering from my area/gi, 'Ordering from ' + city);
        href = href.replace(/in Bangalore/gi, 'in ' + city);
        link.setAttribute('href', href);
      });
    } catch (e) { console.log('City detection skipped'); }
  })();`
}} />
</body>
    </html>
  );
}
