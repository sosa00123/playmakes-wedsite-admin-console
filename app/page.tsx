"use client";

import { useEffect, useRef, useState } from "react";
import "./storefront.css";
import { catalog } from "./shop/catalog";

export default function Home() {
  const [collection, setCollection] = useState("tracksuits");
  const products = catalog.filter(p => p.category === collection && p.image).slice(0,4);
  const soundtrackRef = useRef<HTMLAudioElement>(null);
  const [menu, setMenu] = useState(false);
  const [cart] = useState(0);
  const [sizeChart, setSizeChart] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [signupState, setSignupState] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [signupMessage, setSignupMessage] = useState("");

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setShowSplash(false), reducedMotion ? 150 : 1700);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const soundtrack = soundtrackRef.current;
    if (!soundtrack) return;

    soundtrack.volume = 0.55;
    const startSoundtrack = () => {
      void soundtrack.play().catch(() => {});
      document.removeEventListener("pointerdown", startSoundtrack);
      document.removeEventListener("keydown", startSoundtrack);
    };

    void soundtrack.play().catch(() => {
      document.addEventListener("pointerdown", startSoundtrack, { once: true });
      document.addEventListener("keydown", startSoundtrack, { once: true });
    });

    return () => {
      document.removeEventListener("pointerdown", startSoundtrack);
      document.removeEventListener("keydown", startSoundtrack);
    };
  }, []);

  useEffect(() => {
    if (!sizeChart) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setSizeChart(false); };
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", closeOnEscape); document.body.style.overflow = ""; };
  }, [sizeChart]);

  async function submitSignup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSignupState("submitting");
    setSignupMessage("");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data.entries())),
      });
      const result = await response.json() as { success?: boolean; duplicate?: boolean; error?: string };
      if (!response.ok || !result.success) throw new Error(result.error || "Unable to join right now.");
      setSignupState("success");
      setSignupMessage(result.duplicate ? "You're already on the roster." : "You're on the roster. Watch your inbox for the next play.");
      form.reset();
    } catch (error) {
      setSignupState("error");
      setSignupMessage(error instanceof Error ? error.message : "Unable to join right now.");
    }
  }

  return (
    <main className="storefront">
      {showSplash && <div className="splashScreen" aria-hidden="true"><div className="splashLogo"><img src="/playmakers-logo.png" alt=""/><span>MAKE EVERY PLAY COUNT</span></div></div>}
      <div className="ticker"><span>Free shipping over $150</span><span>Make Every Play Count</span><span>Easy returns in 30 days</span></div>
      <header>
        <button className="menu" onClick={() => setMenu(!menu)} aria-label="Toggle menu" aria-expanded={menu} aria-controls="mobile-navigation">{menu ? "Close" : "Menu"}</button>
        <a className="logo" href="#top" aria-label="Playmakers home"><img src="/playmakers-logo.png" alt="PlayMakers" /></a>
        <nav id="mobile-navigation" className={menu ? "open" : ""}>
          <a href="/shop" onClick={() => setMenu(false)}>New arrivals</a><a href="/shop?category=tracksuits" onClick={() => setMenu(false)}>Men</a><a href="/shop?category=women" onClick={() => setMenu(false)}>Women</a><a href="/shop?category=accessories" onClick={() => setMenu(false)}>Accessories</a>
        </nav>
        <button className="bag" aria-label={`${cart} items in bag`}>Bag <b>{cart}</b></button>
      </header>

      <section className="hero" id="top">
        <div className="heroCopy">
          <p className="eyebrow">PLAYMAKERS / THE LATEST COLLECTION</p>
          <h1>MAKE EVERY<br/>PLAY COUNT.</h1>
          <p className="lede">Built for the next move.</p>
          <a className="cta light" href="/shop">Shop now <span>↗</span></a>
        </div>
        <div className="heroCampaign" aria-label="PlayMakers campaign models">
          <figure className="campaignMain"><img src="/campaign-camo.png" alt="Two models wearing black and pink PlayMakers camouflage tracksuits"/><figcaption>NIGHT SHIFT / CAMO SETS</figcaption></figure>
          <figure><img src="/campaign-pink.png" alt="Model wearing the navy and gold PlayMakers training set in a gym"/><figcaption>NAVY + GOLD / TRAINING SET</figcaption></figure>
          <figure><img src="/campaign-black-gold.png" alt="Model wearing the mint PlayMakers cropped hoodie set on a field"/><figcaption>MINT / FIELD SET</figcaption></figure>
        </div>
        <div className="sideNote">DESIGNED TO MOVE / MADE TO LAST</div>
      </section>

      <section className="shop" id="shop">
        <div className="dropTabs" aria-label="Latest collections">
          <button aria-pressed={collection === "tracksuits"} onClick={() => setCollection("tracksuits")}>MEN’S LATEST DROP</button>
          <button aria-pressed={collection === "women"} onClick={() => setCollection("women")}>WOMEN’S LATEST DROP</button>
        </div>
        <div className="dropGrid" aria-live="polite">
          {products.map(p => <article className="dropCard" key={p.slug}>
            <a className="dropImage" href={`/shop/${p.slug}`}><span>NEW ARRIVAL</span><img src={p.image} alt={p.name} loading="lazy"/><b>VIEW PRODUCT</b></a>
            <a className="dropName" href={`/shop/${p.slug}`}>{p.name}</a><p>{p.color}</p><strong>{p.price}</strong>
          </article>)}
        </div>
        <a className="collectionLink" href={`/shop?category=${collection}`}>VIEW THE COLLECTION</a>
      </section>

      <section className="campaignFeature" id="story">
        <img src="/campaign-pink.png" alt="PlayMakers navy and gold training set campaign" loading="lazy"/>
        <div><p>ON YOUR TERMS. AT YOUR PACE.</p><h2>BUILT FOR<br/>THE NEXT MOVE.</h2><a className="cta" href="/shop">SHOP PLAYMAKERS</a></div>
      </section>
      <section className="brandNote"><p>MAKE EVERY PLAY COUNT</p><h2>Good players react. Playmakers decide.</h2><p>Bold design. Intentional shape. Zero sidelines. Clothes for the people who create momentum, wherever the next move takes them.</p></section>
      <section className="collectionTiles" aria-label="Shop the collections">
        <a href="/shop?category=tracksuits"><img src="/tracksuit-black-model.webp" alt="Men’s signature tracksuit" loading="lazy"/><span>MEN’S COLLECTION</span></a>
        <a href="/shop?category=women"><img src="/campaign-black-gold.png" alt="Women’s PlayMakers field set" loading="lazy"/><span>WOMEN’S COLLECTION</span></a>
        <a href="/shop?category=accessories"><img src="/womens-signature-duffel.png" alt="PlayMakers signature duffel" loading="lazy"/><span>ACCESSORIES</span></a>
      </section>
      <section className="storeSoundtrack"><span>THE PLAYMAKERS SOUNDTRACK</span><audio ref={soundtrackRef} autoPlay controls loop preload="auto" src="/playmakers-theme.mp3" aria-label="Playmakers soundtrack"/></section>

      <section className="newsletter"><p>GET ON THE ROSTER</p><h2>First look. First pick.</h2><form onSubmit={submitSignup}><label className="srOnly" htmlFor="signup-name">Name (optional)</label><input id="signup-name" name="name" type="text" autoComplete="name" maxLength={100} placeholder="NAME (OPTIONAL)"/><label className="srOnly" htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" maxLength={254} placeholder="EMAIL ADDRESS" required/><label className="srOnly" htmlFor="signup-phone">Phone (optional)</label><input id="signup-phone" name="phone" type="tel" autoComplete="tel" maxLength={30} placeholder="PHONE (OPTIONAL)"/><div className="signupHoneypot" aria-hidden="true"><label htmlFor="signup-company">Company</label><input id="signup-company" name="company" type="text" tabIndex={-1} autoComplete="off"/></div><button disabled={signupState === "submitting"}>{signupState === "submitting" ? "Joining…" : "Join the team →"}</button></form>{signupMessage && <p className={`signupMessage ${signupState}`} role="status" aria-live="polite">{signupMessage}</p>}</section>
      <footer><a className="logo footerLogo" href="#top"><img src="/playmakers-logo.png" alt="PlayMakers" /></a><div><a href="https://www.instagram.com/wearplaymakers?igsi=MXF0cjI1aHE2ZHhlaQ==" target="_blank" rel="noreferrer">Instagram</a><a href="https://www.tiktok.com/@wearplaymakers4?_r=1&_t=ZT-993gvWlPI9m" target="_blank" rel="noreferrer">TikTok</a><a href="mailto:wearplaymakers@gmail.com">Contact</a></div><p>© 2026 PLAYMAKERS</p></footer>
      {sizeChart && <div className="sizeChartBackdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setSizeChart(false); }}>
        <section className="sizeChartDialog" role="dialog" aria-modal="true" aria-labelledby="size-chart-title">
          <div className="sizeChartHeader"><div><p>PLAYMAKERS FIT GUIDE</p><h2 id="size-chart-title">US size chart</h2></div><button type="button" onClick={() => setSizeChart(false)} aria-label="Close size chart">Close ×</button></div>
          <div className="sizeChartBody">
            <article><h3>Women</h3><div className="tableScroll"><table><thead><tr><th>US</th><th>Size</th><th>Bust</th><th>Waist</th><th>Hip</th></tr></thead><tbody>
              <tr><td>0–2</td><td>XS</td><td>31–33</td><td>24–26</td><td>34–36</td></tr><tr><td>4–6</td><td>S</td><td>33–35</td><td>26–28</td><td>36–38</td></tr><tr><td>8–10</td><td>M</td><td>35–37</td><td>28–30</td><td>38–40</td></tr><tr><td>12–14</td><td>L</td><td>37–40</td><td>30–33</td><td>40–43</td></tr><tr><td>16–18</td><td>XL</td><td>40–43</td><td>33–36</td><td>43–46</td></tr><tr><td>20–22</td><td>XXL</td><td>43–46</td><td>36–39</td><td>46–49</td></tr>
            </tbody></table></div></article>
            <article><h3>Men</h3><div className="tableScroll"><table><thead><tr><th>Size</th><th>Chest</th><th>Waist</th><th>Hip</th></tr></thead><tbody>
              <tr><td>XS</td><td>32–34</td><td>26–28</td><td>33–35</td></tr><tr><td>S</td><td>35–37</td><td>29–31</td><td>36–38</td></tr><tr><td>M</td><td>38–40</td><td>32–34</td><td>39–41</td></tr><tr><td>L</td><td>41–43</td><td>35–37</td><td>42–44</td></tr><tr><td>XL</td><td>44–46</td><td>38–40</td><td>45–47</td></tr><tr><td>XXL</td><td>47–49</td><td>41–43</td><td>48–50</td></tr>
            </tbody></table></div></article>
            <p className="sizeUnits">All body measurements are in inches.</p>
            <p className="sizeNote">if you're between sizes, choose the larger size for a more relaxed fit.</p>
          </div>
        </section>
      </div>}
    </main>
  );
}


