import type { Metadata } from "next";
import BagLink from "../../bag-link";
import { collections } from "./collections";
import "../shop.css";
import "./collections.css";

export const metadata: Metadata = {
  title: "PlayMakers Collections",
  description: "Explore the PlayMakers collections in our original lookbooks.",
};

export default function CollectionsPage() {
  return <main className="catalogPage lookbookPage">
    <header className="shopHeader">
      <a className="shopWordmark" href="/" aria-label="PlayMakers home"><img src="/playmakers-logo.png" alt="PlayMakers" /></a>
      <a className="backHome" href="/shop">Shop</a>
      <BagLink />
    </header>
    <section className="shopHero">
      <p>PLAYMAKERS</p>
      <h1>The Lookbook</h1>
      <span>Make every play count.</span>
    </section>
    <nav className="lookbookNav" aria-label="Collections">
      {collections.map(({ slug, name }) => <a key={slug} href={`#${slug}`}>{name}</a>)}
    </nav>
    <div className="lookbookCollections">
      {collections.map(({ slug, name, products }, index) => <section className="lookbookCollection" key={slug} id={slug} aria-labelledby={`${slug}-title`}>
        <a className="lookbookImage" href={`/lookbook/${slug}.png`} aria-label={`View full ${name} lookbook`}>
          <img src={`/lookbook/${slug}.png`} alt={`PlayMakers ${name} collection mockup`} loading={index === 0 ? "eager" : "lazy"} decoding="async" />
        </a>
        <div>
          <h2 id={`${slug}-title`}>{name}</h2>
          <ul>{products.map(({ title, detail }) => <li key={title}>
            <strong>{title}</strong>
            {detail && <span>{detail}</span>}
          </li>)}</ul>
        </div>
      </section>)}
    </div>
    <footer className="shopFooter"><a href="/shop">Back to shop</a><p>Make Every Play Count</p></footer>
  </main>;
}
