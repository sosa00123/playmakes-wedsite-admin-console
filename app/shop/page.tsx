"use client";

import { useState } from "react";
import { catalog, categories } from "./catalog";
import "./shop.css";
import "./shop-mobile.css";
import "./catalog-crop.css";

export default function ShopPage() {
  const [category, setCategory] = useState<(typeof categories)[number][0]>("new");
  const visible = catalog.filter((product) => category === "new" ? product.isNew : product.category === category);
  const title = categories.find(([key]) => key === category)?.[1] ?? "Shop";

  return <main className="catalogPage">
    <header className="shopHeader">
      <a className="shopWordmark" href="/" aria-label="PlayMakers home"><img src="/playmakers-logo.png" alt="PlayMakers"/></a>
      <a className="backHome" href="/">Home</a>
      <span className="shopBag">Make every play count</span>
    </header>
    <section className="shopHero"><p>PLAYMAKERS / THE FULL LINEUP</p><h1>SHOP<br/><i>THE PLAY.</i></h1><span>Built for movement. Designed to lead.</span></section>
    <nav className="categoryRail" aria-label="Shop categories">
      {categories.map(([key,label]) => <button key={key} type="button" aria-pressed={category===key} onClick={()=>setCategory(key)}>{label}</button>)}
    </nav>
    <section className="catalogSection" aria-live="polite">
      <div className="catalogHeading"><div><p>SHOP CATEGORY</p><h2>{title}</h2></div><span>{visible.length.toString().padStart(2,"0")} ITEMS</span></div>
      <div className="catalogGrid">
        {visible.map((product,index) => <article className="catalogCard" key={product.slug}>
          <a className={`catalogVisual ${product.art ?? ""}`} href={`/shop/${product.slug}`} aria-label={`View ${product.name}`}>
            <span className="catalogNumber">{(index+1).toString().padStart(2,"0")}</span>
            {product.image ? <img src={product.image} alt={`${product.name}, product view`}/> : <div className="cssGarment" aria-hidden="true"><b>PM</b></div>}
            {product.isNew && <em>New</em>}
          </a>
          <div className="catalogInfo"><div><h3>{product.name}</h3><p>{product.color}</p></div><strong>{product.price}</strong></div>
          <a className="catalogAdd" href={`/shop/${product.slug}`}>View product <span>→</span></a>
        </article>)}
      </div>
    </section>
    <footer className="shopFooter"><a href="/">Make Every Play Count</a><p>© 2026 PLAYMAKERS</p></footer>
  </main>;
}
