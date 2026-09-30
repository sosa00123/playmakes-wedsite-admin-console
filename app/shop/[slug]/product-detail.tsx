"use client";

import { useState } from "react";
import { catalog, type Product } from "../catalog";
import { variants } from "../variants";
import BagLink from "../../bag-link";
import "./product-detail.css";
import "./tracksuit-detail.css";
import "./product-mobile.css";
import "./romper-color.css";
import "./retail-detail.css";

const standardSizes = ["XS","S","M","L","XL","XXL"];
const tracksuitSizes = ["S","M","L","XL","2XL","3XL"];
const gallery = [
  ["On model", "full"], ["Product view", "product"], ["Graphic detail", "graphic"],
] as const;

export default function ProductDetail({ product }: { product: Product }) {
  const [view,setView] = useState<(typeof gallery)[number][1]>("full");
  const [size,setSize] = useState("");
  const [sizeOpen,setSizeOpen] = useState(false);
  const [adding,setAdding] = useState(false);
  const colorVariants = variants(product);
  const [selectedColor,setSelectedColor] = useState(product.color);
  const [notice,setNotice] = useState("");
  const selectedGallery = product.colorGalleries?.[selectedColor] ?? product.gallery;
  const image = selectedGallery ? (view === "full" ? selectedGallery[0] : selectedGallery[1] ?? selectedGallery[0]) : colorVariants.find(v => v.color === selectedColor)?.image ?? product.image;
  const categoryLabel = product.category === "women" ? "Women's Collection" : product.category === "tracksuits" ? "Men / Tracksuits" : product.category === "hoodies" ? "Hoodies" : product.category === "accessories" ? "Accessories" : "Shop";
  const requiresSize = product.category !== "accessories";
  const availableSizes = product.category === "tracksuits" ? tracksuitSizes : standardSizes;
  const relatedProducts = catalog.filter((item) => item.category === product.category && item.slug !== product.slug).slice(0,3);

  async function requireSize(action:string) {
    if (requiresSize && !size) { setNotice("Please select a U.S. size first."); return; }
    setAdding(true); setNotice("");
    try {
      const selected = colorVariants.find(v => v.color === selectedColor);
      const response = await fetch("/api/bag", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({slug:selected?.slug ?? product.slug,color:selectedColor,size:requiresSize ? size : "One size",quantity:1,action:"add"})});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not add this item. Please try again.");
      window.dispatchEvent(new Event("bag-updated"));
      if (action === "buy") window.location.assign("/bag");
      else setNotice("Added to your bag. Your color and size have been saved.");
    } catch(error) { setNotice(error instanceof Error ? error.message : "Could not save your bag. Please try again."); }
    finally { setAdding(false); }
  }
  return <main className="detailPage">
    <header className="detailHeader"><a href="/shop">← Shop</a><a className="detailLogo" href="/"><img src="/playmakers-logo.png" alt="PlayMakers"/></a><BagLink/></header>
    <div className="detailLayout">
      <section className="detailGallery" aria-label="Product image gallery">
        <div className={`detailMain ${view}`}>{image ? <img src={image} alt={`${product.name.split(" — ")[0]} — ${selectedColor}, ${view} view`}/> : <div className="detailFallback">PM</div>}</div>
        <div className="galleryTabs">{gallery.map(([label,key]) => <button key={key} type="button" aria-pressed={view===key} onClick={()=>setView(key)}>{label}</button>)}</div>
      </section>
      <section className="detailInfo">
        <p className="detailEyebrow">PLAYMAKERS / {categoryLabel.toUpperCase()}</p>
        <h1>{colorVariants.length > 1 ? product.name.split(" — ")[0] : product.name}</h1><p className="detailPrice">{product.price}</p>
        <p className="detailDescription">{product.description ?? "A signature PlayMakers piece designed for everyday comfort and standout style."}</p>
        <dl><div><dt>Color</dt><dd>{selectedColor}</dd></div></dl>
        <fieldset className="inlineColors"><legend>Color: {selectedColor}</legend><div>{colorVariants.map(variant=><button key={variant.color} type="button" aria-pressed={selectedColor===variant.color} onClick={()=>{setSelectedColor(variant.color);setView("full");setNotice("");}}>{variant.color}</button>)}</div></fieldset>
        {requiresSize && <><div className="sizeHead"><strong>U.S. size</strong><button type="button" onClick={()=>setSizeOpen(true)}>US size chart</button></div>
        <div className="sizeGrid">{availableSizes.map(item => <button key={item} type="button" aria-pressed={size===item} onClick={()=>{setSize(item);setNotice("")}}>{item}</button>)}</div></>}
        <div className="buyRow"><button type="button" disabled={adding} onClick={()=>requireSize("cart")}>{adding ? "Adding…" : "Add to bag"}</button><button type="button" disabled={adding} onClick={()=>requireSize("buy")}>Add &amp; view bag</button></div>
        {notice && <p className="detailNotice" role="status">{notice} {notice.startsWith("Added") && <a href="/bag">View bag</a>}</p>}
        <div className="serviceInfo"><details open><summary>Shipping information</summary><p>Free standard shipping on U.S. orders over $150. Tracking is sent as soon as your order leaves the PlayMakers lineup.</p></details><details><summary>Return policy</summary><p>Unworn items with original tags may be returned within 30 days of delivery.</p></details></div>
      </section>
    </div>
    {relatedProducts.length > 0 && <section className="relatedProducts"><p>KEEP THE PLAY MOVING</p><h2>Related products</h2><div>{relatedProducts.map((item) => <a key={item.slug} href={`/shop/${item.slug}`}>{item.image ? <img src={item.image} alt={item.name} loading="lazy" decoding="async"/> : <div className="relatedPlaceholder" aria-label="Product photo coming soon">Photo coming soon</div>}<span>{item.name}</span><strong>{item.price}</strong></a>)}</div></section>}

    {sizeOpen && <div className="modalBackdrop" role="presentation" onClick={()=>setSizeOpen(false)}><section className="detailModal sizeModal" role="dialog" aria-modal="true" aria-label="US size chart" onClick={e=>e.stopPropagation()}><button className="modalClose" onClick={()=>setSizeOpen(false)}>×</button><h2>US size chart</h2><h3>Men</h3><div className="chart"><b>Size</b><b>Chest</b><b>Waist</b><span>S</span><span>35–37 in</span><span>29–31 in</span><span>M</span><span>38–40 in</span><span>32–34 in</span><span>L</span><span>41–43 in</span><span>35–37 in</span><span>XL</span><span>44–46 in</span><span>38–40 in</span></div><h3>Women</h3><div className="chart"><b>Size</b><b>Bust</b><b>Waist</b><span>S</span><span>34–35 in</span><span>26–27 in</span><span>M</span><span>36–37 in</span><span>28–29 in</span><span>L</span><span>38–40 in</span><span>30–32 in</span><span>XL</span><span>41–43 in</span><span>33–35 in</span></div><p>If you're between sizes, choose the larger size for a more relaxed fit.</p></section></div>}



  </main>;
}



