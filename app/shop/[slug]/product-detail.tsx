"use client";

import { useState } from "react";
import { catalog, type Product } from "../catalog";
import "./product-detail.css";
import "./tracksuit-detail.css";
import "./product-mobile.css";
import "./romper-color.css";
import "./try-preview.css";

const standardSizes = ["XS","S","M","L","XL","XXL"];
const tracksuitSizes = ["S","M","L","XL","2XL","3XL"];
const gallery = [
  ["On model", "full"], ["Product view", "product"], ["Graphic detail", "graphic"],
] as const;

async function preparePhoto(file: File) {
  const bitmap = await createImageBitmap(file);
  const maxSide = 1100;
  const ratio = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
  canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", .76));
  if (!blob || blob.size > 900_000) throw new Error("Please choose a smaller photo.");
  return new File([blob], "try-on-photo.webp", { type: "image/webp" });
}

export default function ProductDetail({ product }: { product: Product }) {
  const [view,setView] = useState<(typeof gallery)[number][1]>("full");
  const [size,setSize] = useState("");
  const [sizeOpen,setSizeOpen] = useState(false);
  const [colorOpen,setColorOpen] = useState(false);
  const [selectedColor,setSelectedColor] = useState(product.color);
  const [tryOpen,setTryOpen] = useState(false);
  const [photo,setPhoto] = useState<string | null>(null);
  const [photoFile,setPhotoFile] = useState<File | null>(null);
  const [tryResult,setTryResult] = useState<string | null>(null);
  const [tryConsent,setTryConsent] = useState(false);
  const [tryLoading,setTryLoading] = useState(false);
  const [tryError,setTryError] = useState("");
  const [notice,setNotice] = useState("");
  const selectedGallery = product.colorGalleries?.[selectedColor] ?? product.gallery;
  const image = product.colorImages?.[selectedColor] ?? (selectedGallery ? (view === "full" ? selectedGallery[0] : selectedGallery[1]) : product.image);
  const categoryLabel = product.category === "women" ? "Women's Collection" : product.category === "tracksuits" ? "Men / Tracksuits" : product.category === "hoodies" ? "Hoodies" : product.category === "accessories" ? "Accessories" : "Shop";
  const requiresSize = product.category !== "accessories";
  const availableSizes = product.category === "tracksuits" ? tracksuitSizes : standardSizes;
  const relatedProducts = catalog.filter((item) => item.category === product.category && item.slug !== product.slug).slice(0,3);

  function requireSize(action:string) {
    if (requiresSize && !size) { setNotice("Please select a U.S. size first."); return; }
    const selection = requiresSize ? `${selectedColor}, size ${size}` : selectedColor;
    setNotice(action === "cart" ? `${product.name} in ${selection} was added to your bag.` : product.price === "Price coming soon" ? "Checkout will be available when pricing is added." : `${product.name} in ${selection} is ready for checkout.`);
  }

  async function chooseTryOnPhoto(file?: File) {
    if (!file) return;
    setTryError("");
    setTryResult(null);
    try {
      const prepared = await preparePhoto(file);
      setPhotoFile(prepared);
      setPhoto(URL.createObjectURL(prepared));
    } catch (error) {
      setTryError(error instanceof Error ? error.message : "Please choose another photo.");
    }
  }

  async function generateTryOn() {
    if (!photoFile || !tryConsent || tryLoading) return;
    setTryLoading(true);
    setTryError("");
    const body = new FormData();
    body.append("photo", photoFile);
    body.append("productSlug", product.slug);
    body.append("selectedColor", selectedColor);
    body.append("consent", "true");
    try {
      const response = await fetch("/api/try-on", { method: "POST", body });
      const result = await response.json() as { image?: string; error?: string };
      if (!response.ok || !result.image) throw new Error(result.error || "Try-on failed.");
      setTryResult(result.image);
    } catch (error) {
      setTryError(error instanceof Error ? error.message : "Try-on failed. Please try again.");
    } finally {
      setTryLoading(false);
    }
  }

  return <main className="detailPage">
    <header className="detailHeader"><a href="/shop">← Shop</a><a className="detailLogo" href="/"><img src="/playmakers-logo.png" alt="PlayMakers"/></a><span>{categoryLabel}</span></header>
    <div className="detailLayout">
      <section className="detailGallery" aria-label="Product image gallery">
        <div className={`detailMain ${view}`}>{image ? <img src={image} alt={`${product.name} — ${view} view`}/> : <div className="detailFallback">PM</div>}</div>
        <div className="galleryTabs">{gallery.map(([label,key]) => <button key={key} type="button" aria-pressed={view===key} onClick={()=>setView(key)}>{label}</button>)}</div>
      </section>
      <section className="detailInfo">
        <p className="detailEyebrow">PLAYMAKERS / {categoryLabel.toUpperCase()}</p>
        <h1>{product.name}</h1><p className="detailPrice">{product.price}</p>
        <p className="detailDescription">{product.description ?? "A signature PlayMakers piece designed for everyday comfort and standout style."}</p>
        <dl><div><dt>Color</dt><dd>{selectedColor}</dd></div></dl>
        {product.colorOptions && <button className="colorPickerTrigger" type="button" onClick={()=>setColorOpen(true)}>Choose a color <span>View all {product.colorOptions.length} colors</span></button>}
        {requiresSize && <><div className="sizeHead"><strong>U.S. size</strong><button type="button" onClick={()=>setSizeOpen(true)}>US size chart</button></div>
        <div className="sizeGrid">{availableSizes.map(item => <button key={item} type="button" aria-pressed={size===item} onClick={()=>{setSize(item);setNotice("")}}>{item}</button>)}</div></>}
        <button className="tryButton" type="button" onClick={()=>setTryOpen(true)}>See Yourself in PlayMakers</button>
        <div className="buyRow"><button type="button" onClick={()=>requireSize("cart")}>Add to Cart</button><button type="button" onClick={()=>requireSize("buy")}>Buy Now</button></div>
        {notice && <p className="detailNotice" role="status">{notice}</p>}
        <div className="serviceInfo"><details open><summary>Shipping information</summary><p>Free standard shipping on U.S. orders over $150. Tracking is sent as soon as your order leaves the PlayMakers lineup.</p></details><details><summary>Return policy</summary><p>Unworn items with original tags may be returned within 30 days of delivery.</p></details></div>
      </section>
    </div>
    {relatedProducts.length > 0 && <section className="relatedProducts"><p>KEEP THE PLAY MOVING</p><h2>Related products</h2><div>{relatedProducts.map((item) => <a key={item.slug} href={`/shop/${item.slug}`}><img src={item.image} alt=""/><span>{item.name}</span><strong>{item.price}</strong></a>)}</div></section>}

    {sizeOpen && <div className="modalBackdrop" role="presentation" onClick={()=>setSizeOpen(false)}><section className="detailModal sizeModal" role="dialog" aria-modal="true" aria-label="US size chart" onClick={e=>e.stopPropagation()}><button className="modalClose" onClick={()=>setSizeOpen(false)}>×</button><h2>US size chart</h2><h3>Men</h3><div className="chart"><b>Size</b><b>Chest</b><b>Waist</b><span>S</span><span>35–37 in</span><span>29–31 in</span><span>M</span><span>38–40 in</span><span>32–34 in</span><span>L</span><span>41–43 in</span><span>35–37 in</span><span>XL</span><span>44–46 in</span><span>38–40 in</span></div><h3>Women</h3><div className="chart"><b>Size</b><b>Bust</b><b>Waist</b><span>S</span><span>34–35 in</span><span>26–27 in</span><span>M</span><span>36–37 in</span><span>28–29 in</span><span>L</span><span>38–40 in</span><span>30–32 in</span><span>XL</span><span>41–43 in</span><span>33–35 in</span></div><p>If you're between sizes, choose the larger size for a more relaxed fit.</p></section></div>}

    {colorOpen && product.colorOptions && <div className="modalBackdrop" role="presentation" onClick={()=>setColorOpen(false)}><section className="detailModal colorModal" role="dialog" aria-modal="true" aria-labelledby="color-picker-title" onClick={e=>e.stopPropagation()}><button className="modalClose" onClick={()=>setColorOpen(false)} aria-label="Close color chooser">×</button><p className="detailEyebrow">PLAYMAKERS / {product.category === "tracksuits" ? "MEN'S TRACKSUITS" : product.slug === "aqua-zip-romper" ? "WOMEN'S ROMPERS" : "WOMEN'S COLLECTION"}</p><h2 id="color-picker-title">Choose your color</h2>{product.colorGuideImage && <img className="colorGuideImage" src={product.colorGuideImage} alt={`${product.name} available color options`}/>}<div className="colorOptionGrid">{product.colorOptions.map(color=><button key={color} type="button" aria-pressed={selectedColor===color} onClick={()=>{setSelectedColor(color);setColorOpen(false);setNotice("")}}>{color}</button>)}</div></section></div>}

    {tryOpen && <div className="modalBackdrop" role="presentation" onClick={()=>{if(!tryLoading)setTryOpen(false)}}><section className="detailModal tryModal" role="dialog" aria-modal="true" aria-label="See Yourself in PlayMakers" onClick={e=>e.stopPropagation()}><button className="modalClose" disabled={tryLoading} onClick={()=>setTryOpen(false)}>×</button><h2>See Yourself in PlayMakers</h2><p>Your selected product: <b>{product.name}</b> · {selectedColor}</p>{photo ? <><div className="tryPreview"><img className="tryPerson" src={tryResult || photo} alt={tryResult ? `AI try-on wearing ${product.name}` : "Your uploaded photo"}/>{tryLoading && <div className="tryLoading" role="status"><strong>CREATING YOUR LOOK</strong><span>This usually takes under a minute.</span></div>}<button className="tryChange" type="button" disabled={tryLoading} onClick={()=>{setPhoto(null);setPhotoFile(null);setTryResult(null);setTryConsent(false);setTryError("")}}>Change photo</button></div><label className="tryConsent"><input type="checkbox" checked={tryConsent} disabled={tryLoading} onChange={e=>setTryConsent(e.target.checked)}/><span>I consent to securely sending this photo to OpenAI for one virtual try-on. I confirm I have the right to use it. PlayMakers does not store the photo.</span></label><button className="tryGenerate" type="button" disabled={!tryConsent||tryLoading} onClick={generateTryOn}>{tryLoading ? "Creating…" : tryResult ? "Create again" : "Generate AI try-on"}</button></> : <label className="uploadBox">Upload a clear, front-facing photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>void chooseTryOnPhoto(e.target.files?.[0])}/></label>}{tryError && <p className="tryError" role="alert">{tryError}</p>}<small>Your photo is processed only for this request and is not stored by PlayMakers. AI previews may vary and are not a guarantee of fit.</small></section></div>}
  </main>;
}
