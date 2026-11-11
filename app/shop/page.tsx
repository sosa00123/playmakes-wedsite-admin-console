"use client";

import { useEffect, useState } from "react";
import { catalog, categories } from "./catalog";
import "./shop.css";
import "./shop-mobile.css";
import "./catalog-crop.css";
import "./retail.css";
import BagLink from "../bag-link";

export default function ShopPage() {
  const [category, setCategory] = useState<(typeof categories)[number][0]>("new");
  useEffect(() => {
    const syncCategory = () => {
      const requested = new URLSearchParams(window.location.search).get("category");
      setCategory(categories.find(([key]) => key === requested)?.[0] ?? "new");
    };
    syncCategory();
    window.addEventListener("popstate", syncCategory);
    return () => window.removeEventListener("popstate", syncCategory);
  }, []);
  const visible = catalog.filter((product) => category === "new" ? product.isNew : product.category === category);
  const title = categories.find(([key]) => key === category)?.[1] ?? "Shop";

  return <main className="catalogPage">
    <header className="shopHeader">
      <a className="shopWordmark" href="/" aria-label="PlayMakers home"><img src="/playmakers-logo.png" alt="PlayMakers"/></a>
      <div className="backHome" style={{display:"flex",gap:12}}><a href="/">Home</a><a href="/shop/collections">Lookbook</a></div>
      <BagLink/>
    </header>
    <section className="shopHero"><p>PLAYMAKERS / THE FULL LINEUP</p><h1>THE COLLECTION</h1><span>Make every play count.</span></section>
    <nav className="categoryRail" aria-label="Shop categories">
      {categories.map(([key,label]) => <button key={key} type="button" aria-pressed={category===key} onClick={()=>{setCategory(key);window.history.pushState(null,"",`?category=${key}`)}}>{label}</button>)}
    </nav>
    <section className="catalogSection" aria-live="polite">
      <div className="catalogHeading"><div><p>SHOP CATEGORY</p><h2>{title}</h2></div><span>{visible.length.toString().padStart(2,"0")} ITEMS</span></div>
      <div className="catalogGrid">
        {visible.map((product,index) => <article className="catalogCard" key={product.slug}>
          <a className={`catalogVisual ${product.art ?? ""}`} href={`/shop/${product.slug}`} aria-label={`View ${product.name}`}>
            <span className="catalogNumber">{(index+1).toString().padStart(2,"0")}</span>
            {product.image ? <img src={product.image} alt={`${product.name}, product view`} loading={index < 4 ? "eager" : "lazy"} decoding="async"/> : <div className="cssGarment" aria-hidden="true"><b>PM</b></div>}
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

