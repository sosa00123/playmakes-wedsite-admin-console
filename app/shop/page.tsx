"use client";

import { useState } from "react";
import "./shop.css";

const categories = [
  ["new", "New arrivals"], ["hoodies", "Hoodies"], ["tshirts", "T-shirts"],
  ["joggers", "Joggers"], ["shorts", "Shorts"], ["women", "Women's collection"],
  ["accessories", "Accessories"],
] as const;

const catalog = [
  { name: "Aqua Zip Romper", category: "women", price: "$88", color: "Playmaker Aqua", image: "/aqua-zip-romper.png", art: "aqua", isNew: true },
  { name: "Royal Flare Set", category: "women", price: "$118", color: "Royal Blue", image: "/royal-flare-set.png", art: "royal", isNew: true },
  { name: "Play Count Camo Hoodie", category: "hoodies", price: "$108", color: "Field Camo", image: "/camo-play-count-hoodie.png", art: "camo", isNew: true },
  { name: "Black Camo Hoodie", category: "hoodies", price: "$108", color: "Black Camo", image: "/black-camo-hoodie.png", art: "blackCamo" },
  { name: "Midnight Play Hoodie", category: "hoodies", price: "$98", color: "Midnight Black", art: "hoodieBlack" },
  { name: "Starting Five Tee", category: "tshirts", price: "$48", color: "Chalk", art: "teeChalk", isNew: true },
  { name: "Play Count Crop Tee", category: "tshirts", price: "$46", color: "Power Pink", art: "teePink" },
  { name: "Fourth Quarter Jogger", category: "joggers", price: "$82", color: "Midnight Black", art: "joggerBlack" },
  { name: "Camo Game Jogger", category: "joggers", price: "$88", color: "Field Camo", art: "joggerCamo", isNew: true },
  { name: "Black / Gold Court Short", category: "shorts", price: "$64", color: "Black + Gold", art: "shortGold", isNew: true },
  { name: "Aqua Motion Short", category: "shorts", price: "$58", color: "Playmaker Aqua", art: "shortAqua" },
  { name: "PM Crown Cap", category: "accessories", price: "$36", color: "Black", art: "cap" },
  { name: "Playbook Tote", category: "accessories", price: "$42", color: "Natural Canvas", art: "tote" },
];

export default function ShopPage() {
  const [category, setCategory] = useState<(typeof categories)[number][0]>("new");
  const [bag, setBag] = useState(0);
  const visible = catalog.filter((product) => category === "new" ? product.isNew : product.category === category);
  const title = categories.find(([key]) => key === category)?.[1] ?? "Shop";

  return <main className="catalogPage">
    <header className="shopHeader">
      <a className="shopWordmark" href="/" aria-label="PlayMakers home"><img src="/playmakers-logo.png" alt="PlayMakers"/></a>
      <a className="backHome" href="/">Home</a>
      <button className="shopBag" type="button" aria-label={`${bag} items in bag`}>Bag <b>{bag}</b></button>
    </header>

    <section className="shopHero">
      <p>PLAYMAKERS / THE FULL LINEUP</p>
      <h1>SHOP<br/><i>THE PLAY.</i></h1>
      <span>Built for movement. Designed to lead.</span>
    </section>

    <nav className="categoryRail" aria-label="Shop categories">
      {categories.map(([key, label]) => <button key={key} type="button" aria-pressed={category === key} onClick={() => setCategory(key)}>{label}</button>)}
    </nav>

    <section className="catalogSection" aria-live="polite">
      <div className="catalogHeading"><div><p>SHOP CATEGORY</p><h2>{title}</h2></div><span>{visible.length.toString().padStart(2,"0")} ITEMS</span></div>
      <div className="catalogGrid">
        {visible.map((product, index) => <article className="catalogCard" key={product.name}>
          <div className={`catalogVisual ${product.art}`}>
            <span className="catalogNumber">{(index + 1).toString().padStart(2,"0")}</span>
            {product.image ? <img src={product.image} alt={`${product.name}, product view`}/> : <div className="cssGarment" aria-hidden="true"><b>PM</b></div>}
            {product.isNew && <em>New</em>}
          </div>
          <div className="catalogInfo"><div><h3>{product.name}</h3><p>{product.color}</p></div><strong>{product.price}</strong></div>
          <button className="catalogAdd" type="button" onClick={() => setBag(bag + 1)}>Add to bag <span>+</span></button>
        </article>)}
      </div>
    </section>

    <footer className="shopFooter"><a href="/">Make Every Play Count</a><p>© 2026 PLAYMAKERS</p></footer>
  </main>;
}
