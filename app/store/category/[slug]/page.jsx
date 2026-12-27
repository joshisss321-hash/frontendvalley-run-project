"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import ProductList from "../../ProductList";

/* Suspense ki wajah search page par likhi hai — `ProductList`
   URL ka `?flag=` padhta hai, aur Next.js use Suspense ke andar
   maangta hai. */

export default function StoreCategory() {
  const { slug } = useParams();
  return (
    <Suspense fallback={<div style={{ padding: 60, textAlign: "center", color: "#9ca3af" }}>Loading…</div>}>
      <ProductList categorySlug={slug} />
    </Suspense>
  );
}
