import { catalog, type Product } from './catalog';

export function variants(product: Product) {
  const siblings = product.slug.startsWith('playmakers-hoodie-') ? catalog.filter(p => p.slug.startsWith('playmakers-hoodie-')) : [];
  return siblings.length ? siblings.map(p => ({color:p.color,image:p.image,slug:p.slug})) : (product.colorOptions ?? [product.color]).map(color => ({color,image:product.colorImages?.[color] ?? product.colorGalleries?.[color]?.[0] ?? product.image,slug:product.slug}));
}
export function sizes(product: Product) { return product.category === 'accessories' ? ['One size'] : product.category === 'tracksuits' ? ['S','M','L','XL','2XL','3XL'] : ['XS','S','M','L','XL','XXL']; }
export function priceInCents(product: Product) { return /^\$\d+(\.\d{1,2})?$/.test(product.price) ? Math.round(Number(product.price.slice(1))*100) : null; }
