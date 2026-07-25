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
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><head><script dangerouslySetInnerHTML={{__html:"try{if(sessionStorage.getItem('playmakers-splash-seen'))document.documentElement.classList.add('splash-seen')}catch(e){}"}} /></head><body>{children}</body></html>;
}
