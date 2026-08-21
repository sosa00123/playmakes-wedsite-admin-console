"use client";

import { useEffect, useRef, useState } from "react";

const products = [
  { name: "Aqua Zip Romper", type: "Ribbed stretch knit", price: "$88", color: "Playmaker Aqua", cls: "romper", img: "/aqua-zip-romper.png" },
  { name: "Royal Flare Set", type: "Sculpted stretch jersey", price: "$118", color: "Royal Blue", cls: "royal", img: "/royal-flare-set.png" },
  { name: "Play Count Camo Hoodie", type: "Heavyweight brushed fleece", price: "$108", color: "Field Camo", cls: "camoProduct", img: "/camo-play-count-hoodie.png" },
];

export default function Home() {
  const soundtrackRef = useRef<HTMLAudioElement>(null);
  const [menu, setMenu] = useState(false);
  const [cart, setCart] = useState(0);
  const [photo, setPhoto] = useState<string | null>(null);
  const [fit, setFit] = useState(100);
  const [fitX, setFitX] = useState(0);
  const [fitY, setFitY] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [sizeChart, setSizeChart] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<number | null>(null);
  const [tryOnStarted, setTryOnStarted] = useState(false);
  const [tryOnMessage, setTryOnMessage] = useState("");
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

  function loadPhoto(file?: File) {
    if (selectedProduct === null) {
      setTryOnMessage("Please select a product before uploading.");
      return;
    }
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => { setPhoto(String(reader.result)); setFit(100); setFitX(0); setFitY(0); setRotation(0); };
    reader.readAsDataURL(file);
  }

  function selectForTryOn(index: number) {
    setSelectedProduct(index);
    setTryOnStarted(false);
    setTryOnMessage("");
    setPhoto(null);
    window.setTimeout(() => document.getElementById("try-on")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  }

  function launchTryOn() {
    if (selectedProduct === null) {
      setTryOnMessage("Please select a product before uploading.");
      return;
    }
    setTryOnMessage("");
    setTryOnStarted(true);
    window.setTimeout(() => document.querySelector(".photoStage")?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
  }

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
    <main>
      {showSplash && <div className="splashScreen" aria-hidden="true"><div className="splashLogo"><img src="/playmakers-logo.png" alt=""/><span>MAKE EVERY PLAY COUNT</span></div></div>}
      <div className="ticker"><span>Free shipping over $150</span><span>Make Every Play Count</span><span>Easy returns in 30 days</span></div>
      <header>
        <button className="menu" onClick={() => setMenu(!menu)} aria-label="Toggle menu" aria-expanded={menu} aria-controls="mobile-navigation">{menu ? "Close" : "Menu"}</button>
        <a className="logo" href="#top" aria-label="Playmakers home"><img src="/playmakers-logo.png" alt="PlayMakers" /></a>
        <nav id="mobile-navigation" className={menu ? "open" : ""}>
          <a href="#new" onClick={() => setMenu(false)}>New drop</a><a href="/shop" onClick={() => setMenu(false)}>Shop</a><a href="#try-on" onClick={() => setMenu(false)}>Try it on</a><a href="#story" onClick={() => setMenu(false)}>Our story</a>
        </nav>
        <button className="bag" aria-label={`${cart} items in bag`}>Bag <b>{cart}</b></button>
      </header>

      <section className="hero" id="top">
        <div className="heroCopy">
          <p className="eyebrow">GUIDING STYLE IN MOTION / SEASON 01</p>
          <h1>PLAY<br/><i>MAKERS.</i></h1>
          <p className="brandSlogan">MAKE EVERY PLAY COUNT.</p>
          <p className="lede">Elevated essentials for every move—before the lights, after the buzzer, and everywhere between.</p>
          <a className="cta light" href="/shop">Shop now <span>↗</span></a>
          <div className="soundtrack">
            <div><span className="soundPulse" aria-hidden="true">♪</span><p><strong>PLAYMAKERS SOUNDTRACK</strong><small>Press play to set the tone</small></p></div>
            <audio ref={soundtrackRef} autoPlay controls loop preload="auto" src="/playmakers-theme.mp3">Your browser does not support audio playback.</audio>
          </div>
        </div>
        <div className="heroCampaign" aria-label="PlayMakers campaign models">
          <figure className="campaignMain"><img src="/campaign-camo.png" alt="Two models wearing black and pink PlayMakers camouflage tracksuits"/><figcaption>NIGHT SHIFT / CAMO SETS</figcaption></figure>
          <figure><img src="/campaign-pink.png" alt="Model wearing the navy and gold PlayMakers training set in a gym"/><figcaption>NAVY + GOLD / TRAINING SET</figcaption></figure>
          <figure><img src="/campaign-black-gold.png" alt="Model wearing the mint PlayMakers cropped hoodie set on a field"/><figcaption>MINT / FIELD SET</figcaption></figure>
        </div>
        <div className="sideNote">DESIGNED TO MOVE / MADE TO LAST</div>
      </section>

      <section className="manifesto" id="new">
        <div className="manifestoLabel"><span>01</span><p>WELCOME TO PLAYMAKERS</p></div>
        <div className="manifestoCopy"><h2>Uniforms for the<br/><em>everyday arena.</em></h2><p className="body">PlayMakers is a movement built for the people who create momentum. We make bold, considered clothes with premium weight, intentional shape, and zero sidelines.</p><a href="#story">Learn more →</a></div>
      </section>

      <section className="playPrinciples" aria-labelledby="principles-title">
        <div className="principlesIntro"><p>OUR DIRECTION</p><h2 id="principles-title">Built around<br/>the next move.</h2></div>
        <div className="principleGrid">
          <article><span>01</span><h3>CREATE</h3><p>Original design, confident lines, and pieces that make their own lane.</p></article>
          <article><span>02</span><h3>MOVE</h3><p>Every silhouette is shaped for comfort, motion, and the everyday arena.</p></article>
          <article><span>03</span><h3>LEAD</h3><p>Clothes for the people who set the pace instead of waiting for the play.</p></article>
        </div>
      </section>

      <section className="shop" id="shop">
        <div className="sectionHead"><div><p>02 / FEATURED PLAYMAKERS</p><h2>Featured lineup</h2></div><a href="/shop">Shop now →</a></div>
        <div className="grid">
          {products.map((p, i) => <article className={`product ${selectedProduct === i ? "selectedForTryOn" : ""}`} key={p.name}>
            <div className={`productArt ${p.cls}`}><span className="num">0{i+1}</span>{p.img ? <img className="productPhoto" src={p.img} alt={`${p.name}, front and back view`} /> : <div className="garment"><small>PM</small></div>}<button onClick={() => setCart(cart+1)} aria-label={`Add ${p.name} to bag`}>Quick add +</button></div>
            <div className="productInfo"><div><h3>{p.name}</h3><p>{p.type} · {p.color}</p></div><strong>{p.price}</strong></div>
            <button className="tryOnSelect" type="button" onClick={() => selectForTryOn(i)} aria-pressed={selectedProduct === i}>{selectedProduct === i ? "Selected for try-on ✓" : "Select for try-on"}</button>
          </article>)}
        </div>
      </section>

      <section className="tryOn" id="try-on">
        <div className="tryIntro">
          <p className="eyebrow">VIRTUAL FITTING ROOM / BETA</p>
          <h2>See yourself<br/><em>in PlayMakers.</em></h2>
          <p>Select a product from the latest drop, then launch the fitting room and upload a clear, front-facing photo.</p>
          <button className="launchTryOn" type="button" onClick={launchTryOn}>See Yourself in PlayMakers <span>↗</span></button>
          {selectedProduct !== null && <p className="selectedProductLabel">Selected: <strong>{products[selectedProduct].name}</strong></p>}
          {tryOnMessage && <p className="tryOnMessage" role="alert">{tryOnMessage}</p>}
          <div className="privacy"><span>◉</span><div><strong>Your photo never leaves your device.</strong><small>The preview runs entirely in your browser. PlayMakers does not upload or save it.</small></div></div>
        </div>
        <div className="fittingRoom">
          <div className={`photoStage ${photo ? "hasPhoto" : ""}`}>
            {photo && selectedProduct !== null ? <><img src={photo} alt="Your uploaded photo"/><div className={`wearable wearable-product preview-${products[selectedProduct].cls}`} style={{"--fit": fit / 100, "--fit-x": `${fitX}%`, "--fit-y": `${fitY}%`, "--rotation": `${rotation}deg`} as React.CSSProperties}><span>{products[selectedProduct].name}</span></div></> : tryOnStarted && selectedProduct !== null ? <label className="uploadPrompt">
              <span className="uploadIcon">＋</span><strong>ADD YOUR PHOTO</strong><small>Best with a full-body, front-facing photo</small><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => loadPhoto(e.target.files?.[0])}/>
            </label> : <div className="tryOnStandby"><span>01</span><strong>{selectedProduct === null ? "SELECT A PRODUCT" : "READY TO TRY IT ON"}</strong><small>{selectedProduct === null ? "Choose an item from the latest drop first." : `Click “See Yourself in PlayMakers” to continue with ${products[selectedProduct].name}.`}</small></div>}
            {photo && <button className="changePhoto" onClick={() => setPhoto(null)}>Change photo</button>}
          </div>
          <div className="fitControls">
            <button className="sizeChartTrigger" type="button" onClick={() => setSizeChart(true)} aria-haspopup="dialog">US size chart <span>↗</span></button>
            <div className="selectedPreviewProduct">{selectedProduct !== null ? <><span>Selected product</span><img src={products[selectedProduct].img} alt=""/><strong>{products[selectedProduct].name}</strong><small>{products[selectedProduct].color}</small></> : <><span>Selected product</span><strong>None selected</strong><small>Choose an item above to begin.</small></>}</div>
            <label className="fitSlider">Adjust preview size <span>{fit}%</span><input type="range" min="75" max="130" value={fit} onChange={(e) => setFit(Number(e.target.value))}/></label>
            {photo && <div className="positionControls"><label>Move left / right <span>{fitX}</span><input type="range" min="-35" max="35" value={fitX} onChange={(e) => setFitX(Number(e.target.value))}/></label><label>Move up / down <span>{fitY}</span><input type="range" min="-35" max="35" value={fitY} onChange={(e) => setFitY(Number(e.target.value))}/></label><label>Rotate <span>{rotation}°</span><input type="range" min="-20" max="20" value={rotation} onChange={(e) => setRotation(Number(e.target.value))}/></label></div>}
            <p className="previewNote">Free browser preview only—not a guarantee of size or fit. Use the controls to fine-tune placement for your pose.</p>
          </div>
        </div>
      </section>

      <section className="story" id="story">
        <div className="storyMark"><img src="/playmakers-logo.png" alt="" /></div>
        <div><p className="eyebrow">MAKE EVERY PLAY COUNT</p><h2>Good players react.<br/><em>Playmakers decide.</em></h2><p>Every Playmakers piece is built around a simple idea: what you wear should keep up with where you're going. We obsess over weight, drape, and durability so you can focus on the next move.</p><a className="cta dark" href="#shop">Read our story <span>↗</span></a></div>
      </section>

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
