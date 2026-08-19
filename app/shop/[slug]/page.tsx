import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { catalog } from "../catalog";
import ProductDetail from "./product-detail";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = catalog.find((item) => item.slug === slug);
  if (!product) return {};

  const title = `${product.name} | PlayMakers`;
  const description = product.description ?? `${product.name} from PlayMakers. Make Every Play Count.`;
  const images = product.image ? [`https://www.wearplaymakers.com${product.image}`] : [];
  return {
    title,
    description,
    openGraph: { title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = catalog.find((item) => item.slug === slug);
  if (!product) notFound();
  return <ProductDetail product={product}/>;
}
