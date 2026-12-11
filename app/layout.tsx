import type { Metadata } from "next";
import "./globals.css";
import "./logo.css";
import "./slogan.css";
import "./product-image.css";
import "./campaign.css";
import "./soundtrack.css";
import "./sosodef-layout.css";
import "./fortvega-layout.css";
import "./mobile.css";
import "./size-chart.css";
import "./splash.css";
import "./responsive-store.css";
import "./bag/bag.css";
import "./store-experience.css";
import StoreExperience from "./store-experience";

export const metadata: Metadata = {
  title: "Playmakers — Make Every Play Count",
  description: "Make Every Play Count. Elevated everyday uniforms for people who create momentum.",
  openGraph: {
    title: "PlayMakers Signature Tracksuit",
    description: "Four signature colorways built for every move.",
    images: ["https://www.wearplaymakers.com/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "PlayMakers Signature Tracksuit",
    description: "Four signature colorways built for every move.",
    images: ["https://www.wearplaymakers.com/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><StoreExperience>{children}</StoreExperience></body></html>;
}

