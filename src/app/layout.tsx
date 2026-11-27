import type { Metadata } from "next";
import type { ReactNode } from "react";
import { assetUrl } from "@/lib/assets";
import "./globals.css";

export const metadata: Metadata = {
  title: "AURA — The Alpine Residence",
  description: "Explore a contemporary alpine retreat in an immersive architectural experience.",
};

const fonts = `
  @font-face {
    font-family: "Cormorant Garamond";
    src: url("${assetUrl("fonts/cormorant-garamond-latin-wght-normal.woff2")}") format("woff2");
    font-weight: 300 700;
    font-display: swap;
  }
  @font-face {
    font-family: "Cormorant Garamond";
    src: url("${assetUrl("fonts/cormorant-garamond-latin-wght-italic.woff2")}") format("woff2");
    font-weight: 300 700;
    font-style: italic;
    font-display: swap;
  }
  @font-face {
    font-family: Manrope;
    src: url("${assetUrl("fonts/manrope-latin-wght-normal.woff2")}") format("woff2");
    font-weight: 200 800;
    font-display: swap;
  }
`;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head><style>{fonts}</style></head>
      <body>{children}</body>
    </html>
  );
}
