"use client";

import { usePathname } from "next/navigation";
import { useRef, type PointerEvent, type ReactNode } from "react";

const destinations = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/shop/showroom", label: "3D Showroom" },
  { href: "/shop/collections", label: "Lookbook" },
  { href: "/bag", label: "Bag" },
];

const surfaces = ".campaignMain, .dropImage, .catalogVisual, .detailMain, .lookbookImage, .bagItem > a";

export default function StoreExperience({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const activeSurface = useRef<HTMLElement | null>(null);
  const inStore = pathname === "/" || pathname === "/shop" || pathname?.startsWith("/shop/") ||
    pathname === "/bag" || pathname === "/checkout";

  function resetTilt() {
    activeSurface.current?.removeAttribute("data-store-tilt");
    activeSurface.current = null;
  }

  function tiltArtwork(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!(event.target instanceof Element)) return;
    const surface = event.target.closest<HTMLElement>(surfaces);
    if (surface !== activeSurface.current) resetTilt();
    if (!surface) return;

    const bounds = surface.getBoundingClientRect();
    const horizontal = Math.max(-0.5, Math.min(0.5, (event.clientX - bounds.left) / bounds.width - 0.5));
    const vertical = Math.max(-0.5, Math.min(0.5, (event.clientY - bounds.top) / bounds.height - 0.5));
    surface.style.setProperty("--store-tilt-x", `${-vertical * 10}deg`);
    surface.style.setProperty("--store-tilt-y", `${horizontal * 10}deg`);
    surface.setAttribute("data-store-tilt", "");
    activeSurface.current = surface;
  }

  if (!inStore) return children;

  return <div className="storeExperience" onPointerMove={tiltArtwork} onPointerLeave={resetTilt}>
    <nav className="storeExperienceNav" aria-label="Explore PlayMakers">
      {destinations.map(({ href, label }) => <a href={href} key={href} aria-current={pathname === href ? "page" : undefined}>{label}</a>)}
    </nav>
    {children}
  </div>;
}
