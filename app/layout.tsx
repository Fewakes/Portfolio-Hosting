import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Toaster } from "react-hot-toast";
import Backdrop from "@/components/backdrop";
import Footer from "@/components/footer";
import Header from "@/components/header";
import Providers from "@/components/providers";
import { site } from "@/lib/data";

const sans = Geist({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
  display: "swap",
});

const mono = Geist_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-mono",
  display: "swap",
});

const serif = Instrument_Serif({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const title = `${site.name} · ${site.title}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${title} | Fabric & Power BI`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  keywords: [
    "Data Platform Engineer",
    "Microsoft Fabric",
    "Power BI",
    "DAX",
    "Power Query",
    "SQL Server Analysis Services",
    "SSAS",
    "Azure Analysis Services",
    "SSRS",
    "Power BI Report Server",
    "Data Factory",
    "T-SQL",
    "Data engineering",
    "Kraków",
    "Jacob Slojkowski",
  ],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.name,
    title,
    description: site.description,
    locale: "en_GB",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: `${site.name}, ${site.title}` }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.description,
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#05060b",
  colorScheme: "dark",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  jobTitle: site.title,
  worksFor: { "@type": "Organization", name: `${site.employer} (${site.employerNote})` },
  address: { "@type": "PostalAddress", addressLocality: "Kraków", addressCountry: "PL" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Manchester Metropolitan University" },
  knowsAbout: [
    "Microsoft Fabric",
    "Power BI",
    "DAX",
    "Power Query",
    "SQL Server Analysis Services",
    "Azure Analysis Services",
    "SQL Server Reporting Services",
    "Power BI Report Server",
    "Data Factory",
    "T-SQL",
    "Data modelling",
    "ETL",
    "React",
    "Next.js",
  ],
  sameAs: [site.linkedin, site.github],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body className="bg-ink-950 font-sans text-ink-100 antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <a
          href="#about"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink-50 focus:px-4 focus:py-2 focus:text-ink-950"
        >
          Skip to content
        </a>
        <Backdrop />
        <Providers>
          <Header />
          {children}
          <Footer />
        </Providers>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#0d1019",
              color: "#e8ecf4",
              border: "1px solid rgba(255,255,255,0.1)",
              fontSize: "14px",
            },
            success: { iconTheme: { primary: "#2de2c4", secondary: "#05060b" } },
          }}
        />
      </body>
    </html>
  );
}
