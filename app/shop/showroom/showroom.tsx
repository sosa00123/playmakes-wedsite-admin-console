"use client";

import { useState } from "react";
import { catalog } from "../catalog";
import { collections } from "../collections/collections";
import { lookbookImages } from "../collections/images";
import LookbookViewer from "../collections/lookbook-viewer";
import "../collections/collections.css";

const count = collections.length;
const allProducts = collections.flatMap(({ slug, name, products }) =>
  products.map(product => ({ ...product, collectionSlug: slug, collectionName: name }))
);
const wrap = (index: number) => (index + count) % count;

export default function Showroom() {
  const [active, setActive] = useState(0);
  const [productCollection, setProductCollection] = useState("");
  const collection = collections[active];
  const visibleProducts = productCollection
    ? allProducts.filter(product => product.collectionSlug === productCollection)
    : allProducts;
  const visibleShopProducts = productCollection === "" || productCollection === "shop" ? catalog : [];
  const productCount = visibleShopProducts.length + visibleProducts.length;
  const image = `/lookbook/${collection.slug}.png`;
  const move = (offset: number) => setActive(index => wrap(index + offset));

  return <main className="showroom">
    <header className="showroomHeader">
      <a href="/" aria-label="PlayMakers home"><img src="/playmakers-logo.png" alt="PlayMakers" /></a>
      <nav aria-label="Store"><a href="/shop">Shop</a><a href="/shop/collections">Lookbook</a></nav>
    </header>
    <LookbookViewer>
      <div className="showroomIntro">
        <h1>3D Showroom</h1>
        <a className="showroomBrowse" href="#showroom-products">Browse all {catalog.length + allProducts.length} products ↓</a>
        <label>Collection <select value={active} onChange={event => setActive(Number(event.target.value))}>
          {collections.map(({ slug, name }, index) => <option key={slug} value={index}>{name}</option>)}
        </select></label>
      </div>
      <section className="showroomRoom" aria-label="Explore collections" onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
        <div className="showroomStage">
          {[-1, 0, 1].map(offset => {
            const item = collections[wrap(active + offset)];
            const { widths } = lookbookImages[item.slug];
            const src = `/lookbook/${item.slug}-${widths[1] ?? widths[0]}.webp`;
            const artwork = <img src={src} alt="" draggable={false} />;
            if (offset === 0) return <a className="showroomFrame showroomFrameCurrent" key="current" href={image}
              data-lookbook-name={collection.name} data-lookbook-image={image} aria-label={`Enlarge ${collection.name} artwork`}>{artwork}</a>;
            return <button key={offset} type="button" className={`showroomFrame showroomFrame${offset < 0 ? "Left" : "Right"}`}
              aria-label={`Explore ${item.name}`} onClick={() => move(offset)}>{artwork}</button>;
          })}
        </div>
        <div className="showroomControls">
          <button type="button" aria-label="Previous collection" onClick={() => move(-1)}>←</button>
          <div aria-live="polite"><h2>{collection.name}</h2><span>{active + 1} / {count}</span></div>
          <button type="button" aria-label="Next collection" onClick={() => move(1)}>→</button>
        </div>
      </section>
      <section className="showroomProducts" aria-labelledby="showroom-products">
        <div className="showroomProductHeader">
          <div>
            <h2 id="showroom-products">View Products</h2>
            <p role="status">{productCount} products</p>
          </div>
          <label>Filter products <select value={productCollection} onChange={event => setProductCollection(event.target.value)}>
            <option value="">All products</option>
            <option value="shop">Shop catalog</option>
            {collections.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
          </select></label>
        </div>
        {visibleShopProducts.length > 0 && <div>
          <h3>Shop catalog</h3>
          <ul>
            {visibleShopProducts.map(product => <li key={product.slug}>
              <a className="showroomShopProduct" href={`/shop/${product.slug}`}>
                {product.image
                  ? <img src={product.image} alt="" width={300} height={300} loading="lazy" decoding="async" />
                  : <span className="showroomNoPhoto">Photo coming soon</span>}
                <strong>{product.name}</strong>
                <span>{product.color} · {product.price}</span>
                <span>View product →</span>
              </a>
            </li>)}
          </ul>
        </div>}
        {visibleProducts.length > 0 && <div>
          <h3>Lookbook products</h3>
          <ul>
          {visibleProducts.map(product => <li key={product.previews[0].src}>
            <p>{product.collectionName}</p>
            <h3>{product.title}</h3>
            {product.detail && <p>{product.detail}</p>}
            <div className="showroomPreviews">
              {product.previews.map(({ src, label }) => <a key={src} href={src}
                data-lookbook-name={`${product.title} · ${label}`} data-lookbook-image={src}>
                <img src={src} alt={`${product.title}, ${label.toLowerCase()} from Printify`} width={300} height={300} loading="lazy" />
                <span>{label}</span>
              </a>)}
            </div>
          </li>)}
          </ul>
        </div>}
      </section>
    </LookbookViewer>
  </main>;
}
