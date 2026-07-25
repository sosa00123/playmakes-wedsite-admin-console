import { notFound } from "next/navigation";
import { catalog } from "../catalog";
import ProductDetail from "./product-detail";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = catalog.find((item) => item.slug === slug);
  if (!product) notFound();
  return <ProductDetail product={product}/>;
}
