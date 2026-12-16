import type { Metadata } from "next";
import { Big_Shoulders_Stencil, Hanken_Grotesk, Martian_Mono } from "next/font/google";
import "./globals.css";

const stencil = Big_Shoulders_Stencil({
  variable: "--nf-stencil",
  subsets: ["latin"],
  weight: ["700", "800"],
  adjustFontFallback: false, // no metric overrides exist for this face
});

const hanken = Hanken_Grotesk({
  variable: "--nf-hanken",
  subsets: ["latin"],
});

// Mono is for data only: versions, dates, tracking numbers.
const martian = Martian_Mono({
  variable: "--nf-martian",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000",
  ),
  title: { default: "Patchnote: release notes that ship", template: "%s · Patchnote" },
  description:
    "Write a release note once. Get a public changelog page and a share image for every version. No sign-up.",
};

const DIRECTION_CONTRACT = `<!--
THESIS: Every release is a parcel that shipped: version as tracking number, share image as the label, changelog as the manifest. Refuses the screenshot-and-feature-trio SaaS page.
OWN-WORLD: Kraft board ground, thermal-black on label stock, one signal-orange SHIPPED stamp. Big Shoulders Stencil caps, Martian Mono for data cells, Hanken Grotesk for prose. 4px ruled cells, square corners, no shadows, no midtones.
STORY: Visitor sees a real shipped label, understands write → publish → share, opens a private workspace without signing up.
FIRST VIEWPORT: Kraft field. Headline and "Start a changelog" left; a full printed label of Patchnote's own latest release right, stamped SHIPPED.
FORM: Shipping label & manifest, candidate 3 of 7. Seed 21b67a0f.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
-->`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${stencil.variable} ${hanken.variable} ${martian.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <template dangerouslySetInnerHTML={{ __html: DIRECTION_CONTRACT }} />
        {children}
      </body>
    </html>
  );
}
