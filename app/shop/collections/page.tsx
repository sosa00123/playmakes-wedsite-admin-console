import type { Metadata } from "next";
import BagLink from "../../bag-link";
import { collections } from "./collections";
import { lookbookImages } from "./images";
import LookbookViewer from "./lookbook-viewer";
import "../shop.css";
import "./collections.css";

export const metadata: Metadata = {
  title: "PlayMakers Collections",
  description: "Explore the PlayMakers collections in our original lookbooks.",
};

function CollectionImage({ slug, name, priority }: { slug: string; name: string; priority: boolean }) {
  const { width, height, widths } = lookbookImages[slug];
  return <img
    src={`/lookbook/${slug}-${widths[1] ?? widths[0]}.webp`}
    srcSet={widths.map(size => `/lookbook/${slug}-${size}.webp ${size}w`).join(", ")}
    sizes="(max-width: 400px) calc(100vw - 32px), (max-width: 767px) 92vw, (max-width: 1552px) 49vw, 765px"
    width={width}
    height={height}
    alt={`PlayMakers ${name} collection mockup`}
    loading={priority ? "eager" : "lazy"}
    fetchPriority={priority ? "high" : undefined}
    decoding="async"
  />;
}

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
    <LookbookViewer>
      <nav className="lookbookNav" aria-label="Collections">
        {collections.map(({ slug, name }) => <a key={slug} href={`#${slug}`} data-lookbook-name={name} data-lookbook-image={`/lookbook/${slug}.png`}>{name}</a>)}
      </nav>
      <div className="lookbookCollections">
        {collections.map(({ slug, name, products }, index) => <section className="lookbookCollection" key={slug} id={slug} aria-labelledby={`${slug}-title`}>
          <a className="lookbookImage" data-lookbook-name={name} data-lookbook-image={`/lookbook/${slug}.png`} href={`/lookbook/${slug}.png`} aria-label={`View full ${name} lookbook`}>
            <CollectionImage slug={slug} name={name} priority={index === 0} />
          </a>
          <div>
            <h2 id={`${slug}-title`}>{name}</h2>
            <details className="lookbookProducts">
              <summary>View Products <span>{products.length}</span></summary>
              <ul>
                {products.map(({ title, detail, previews }) => <li key={title}>
                  <strong>{title}</strong>
                  {detail && <span>{detail}</span>}
                  <div className="lookbookProductPreviews">
                    {previews.map(({ src, label }) => <figure key={src}>
                      <a href={src} data-lookbook-name={`${title} · ${label}`} data-lookbook-image={src}
                        aria-label={`Enlarge ${title}, ${label}`}>
                        <img src={src} alt={`${title}, ${label.toLowerCase()} from Printify`}
                          width={300} height={300} loading="lazy" decoding="async" />
                      </a>
                      <figcaption>{label}</figcaption>
                    </figure>)}
                  </div>
                </li>)}
              </ul>
            </details>
          </div>
        </section>)}
      </div>
    </LookbookViewer>
    <footer className="shopFooter"><a href="/shop">Back to shop</a><p>Make Every Play Count</p></footer>
  </main>;
}
