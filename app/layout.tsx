import type { Metadata } from "next";
import "./globals.css";
import "./logo.css";
import "./tryon.css";

export const metadata: Metadata = {
  title: "Playmakers — Make the Play",
  description: "Elevated everyday uniforms for people who create momentum.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
