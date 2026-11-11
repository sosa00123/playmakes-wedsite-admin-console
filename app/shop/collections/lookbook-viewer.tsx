"use client";

import { useRef, useState, type MouseEvent, type ReactNode } from "react";

type Mockup = { name: string; src: string };

export default function LookbookViewer({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLAnchorElement>(null);
  const [mockup, setMockup] = useState<Mockup | null>(null);

  function openMockup(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;

    const link = event.target.closest<HTMLAnchorElement>("a[data-lookbook-name]");
    const name = link?.dataset.lookbookName;
    const src = link?.dataset.lookbookImage;
    if (!link || !name || !src || !dialog.current?.showModal) return;

    event.preventDefault();
    opener.current = link;
    setMockup({ name, src });
    dialog.current.showModal();
  }

  return <div onClick={openMockup}>
    {children}
    <dialog ref={dialog} className="lookbookViewer" aria-label={mockup?.name ?? "Collection mockup"} onClose={() => {
      setMockup(null);
      opener.current?.focus();
    }}>
      <div className="lookbookViewerLayout">
        <header className="lookbookViewerHeader">
          <h2>{mockup?.name}</h2>
          <form method="dialog"><button type="submit" autoFocus>Close</button></form>
        </header>
        {mockup && <img src={mockup.src} alt={`PlayMakers ${mockup.name} collection mockup`} />}
      </div>
    </dialog>
  </div>;
}
