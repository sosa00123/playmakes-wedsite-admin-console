import type { Metadata } from "next";
import "./globals.css";
import "./logo.css";
import "./tryon.css";
import "./slogan.css";
import "./product-image.css";
import "./campaign.css";
import "./soundtrack.css";
import "./sosodef-layout.css";
import "./fortvega-layout.css";
import "./mobile.css";
import "./size-chart.css";
import "./splash.css";

export const metadata: Metadata = {
  title: "Playmakers — Make Every Play Count",
  description: "Make Every Play Count. Elevated everyday uniforms for people who create momentum.",
  openGraph: {
    title: "PlayMakers Men's Windbreaker Collection",
    description: "Four new colorways. Make Every Play Count.",
    images: ["https://www.wearplaymakers.com/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "PlayMakers Men's Windbreaker Collection",
    description: "Four new colorways. Make Every Play Count.",
    images: ["https://www.wearplaymakers.com/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
