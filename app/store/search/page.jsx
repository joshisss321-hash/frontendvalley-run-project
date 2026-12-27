"use client";

import { Suspense } from "react";
import ProductList from "../ProductList";

/* ⚠️ `ProductList` ab URL ka `?flag=` padhta hai (useSearchParams).
   Next.js use Suspense ke andar maangta hai, warna build ke waqt
   is page ko pehle se render nahi kar paata aur `next build` par
   prerender error aata hai.

   Suspense ke bina sirf build tootta hai — page chalte waqt theek
   dikhta hai, isliye ye galti aasani se chhoot jaati hai. */

export default function StoreSearch() {
  return (
    <Suspense fallback={<div style={{ padding: 60, textAlign: "center", color: "#9ca3af" }}>Loading…</div>}>
      <ProductList />
    </Suspense>
  );
}
