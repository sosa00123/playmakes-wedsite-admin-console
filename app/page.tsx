"use client";

import { useState } from "react";

const products = [
  { name: "Fourth Quarter Hoodie", type: "Heavyweight fleece", price: "$128", color: "Midnight", cls: "hoodie" },
  { name: "Starting Five Tee", type: "320gsm cotton", price: "$62", color: "Chalk", cls: "tee" },
  { name: "Away Game Pant", type: "Technical nylon", price: "$118", color: "Cobalt", cls: "pants" },
];

export default function Home() {
  const [menu, setMenu] = useState(false);
  const [cart, setCart] = useState(0);

  return (
    <main>
      <div className="ticker"><span>Free shipping over $150</span><span>Season 01 — Built for the ones who show up</span><span>Easy returns in 30 days</span></div>
      <header>
        <button className="menu" onClick={() => setMenu(!menu)} aria-label="Toggle menu">{menu ? "Close" : "Menu"}</button>
        <a className="logo" href="#top" aria-label="Playmakers home"><img src="/playmakers-logo.png" alt="PlayMakers" /></a>
        <nav className={menu ? "open" : ""}>
          <a href="#new" onClick={() => setMenu(false)}>New drop</a><a href="#shop" onClick={() => setMenu(false)}>Shop</a><a href="#story" onClick={() => setMenu(false)}>Our story</a>
        </nav>
        <button className="bag" aria-label={`${cart} items in bag`}>Bag <b>{cart}</b></button>
      </header>

      <section className="hero" id="top">
        <div className="heroCopy">
          <p className="eyebrow">PLAYMAKERS / SEASON 01</p>
          <h1>MAKE<br/>THE<br/><i>PLAY.</i></h1>
          <p className="lede">Elevated essentials for every move—before the lights, after the buzzer, and everywhere between.</p>
          <a className="cta light" href="#shop">Shop the drop <span>↗</span></a>
        </div>
        <div className="sideNote">DESIGNED TO MOVE / MADE TO LAST</div>
      </section>

      <section className="manifesto" id="new">
        <p>THIS ISN’T MERCH.</p>
        <h2>Uniforms for the<br/><em>everyday arena.</em></h2>
        <div className="rule" />
        <p className="body">We make considered clothes for people who create momentum. Premium weight. Intentional shape. Zero sidelines.</p>
      </section>

      <section className="shop" id="shop">
        <div className="sectionHead"><div><p>THE STARTING LINEUP</p><h2>New arrivals</h2></div><a href="#shop">View all 12 pieces →</a></div>
        <div className="grid">
          {products.map((p, i) => <article className="product" key={p.name}>
            <div className={`productArt ${p.cls}`}><span className="num">0{i+1}</span><div className="garment"><small>PM</small></div><button onClick={() => setCart(cart+1)} aria-label={`Add ${p.name} to bag`}>Quick add +</button></div>
            <div className="productInfo"><div><h3>{p.name}</h3><p>{p.type} · {p.color}</p></div><strong>{p.price}</strong></div>
          </article>)}
        </div>
      </section>

      <section className="story" id="story">
        <div className="storyMark"><img src="/playmakers-logo.png" alt="" /></div>
        <div><p className="eyebrow">OUR STANDARD</p><h2>Good players react.<br/><em>Playmakers decide.</em></h2><p>Every Playmakers piece is built around a simple idea: what you wear should keep up with where you're going. We obsess over weight, drape, and durability so you can focus on the next move.</p><a className="cta dark" href="#shop">Read our story <span>↗</span></a></div>
      </section>

      <section className="newsletter"><p>GET ON THE ROSTER</p><h2>First look. First pick.</h2><form onSubmit={(e) => e.preventDefault()}><label className="srOnly" htmlFor="email">Email address</label><input id="email" type="email" placeholder="EMAIL ADDRESS" required/><button>Join the team →</button></form></section>
      <footer><a className="logo footerLogo" href="#top"><img src="/playmakers-logo.png" alt="PlayMakers" /></a><div><a href="#shop">Instagram</a><a href="#shop">TikTok</a><a href="#shop">Contact</a></div><p>© 2026 PLAYMAKERS</p></footer>
    </main>
  );
}
