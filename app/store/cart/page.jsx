"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { StorePage, useStoreSettings } from "../StoreChrome";
import { C } from "../theme";
import { storeAPI, rupees } from "@/lib/storeApi";
import {
  useStoreCart, cartSetQty, cartRemove, cartForServer, MAX_QTY,
  couponGet, couponSet,
} from "@/lib/storeCart";

/* Valley Store ka cart.

   ⚠️ Yahan ek bhi daam browser mein nahi gina jaata. Jo bhi dikh
   raha hai — line ka daam, subtotal, discount, shipping, total —
   sab `/api/store/quote` se aata hai, har badlav par dobara.

   Wajah: cart localStorage mein pada rehta hai. Koi bhi usme ₹1
   likh sakta hai, aur purana cart hafton baad bhi khul sakta hai
   jab daam badal chuka ho. Server hi aakhri baat hai — aur wahi
   daam checkout par lagta hai. */

export default function StoreCart() {
  const router = useRouter();
  const settings = useStoreSettings();
  const { items } = useStoreCart();

  const [quote, setQuote] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  /* Pehle se laga coupon localStorage se — taaki cart aur checkout
     dono par wahi daam dikhe. */
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState("");
  const [couponErr, setCouponErr] = useState("");

  useEffect(() => {
    const saved = couponGet();
    if (saved) { setCoupon(saved); setApplied(saved); }
  }, []);

  const price = useCallback(async (code = applied) => {
    if (items.length === 0) { setQuote(null); return; }
    setBusy(true); setErr("");
    const r = await storeAPI.quote({
      items: cartForServer(items),
      ...(code ? { couponCode: code } : {}),
    });
    setBusy(false);

    if (!r.success) {
      /* Koi ek cheez hat gayi ya khatam ho gayi — saaf batao ki
         kaun si, warna shopper poore cart ko dosh deta hai. */
      setErr(r.message || "Could not price your cart.");
      setQuote(null);
      return;
    }

    setQuote(r);
    setApplied(r.couponCode || "");
    setCouponErr(r.couponError || "");

    /* Jo sach mein laga wahi yaad rakho. Agar server ne mana kar
       diya (expire, khatam) to use hata do — warna checkout par
       wahi error dobara aayega. */
    couponSet(r.couponCode || "");
  }, [items, applied]);

  useEffect(() => { price(); /* eslint-disable-next-line */ }, [items]);

  /* Server wala daam line par chipka do, taaki localStorage ka
     purana daam kahin na dikhe. */
  const serverLine = (i) =>
    quote?.items?.find(
      (x) => x.slug === i.slug && String(x.variantId || "") === String(i.variantId || "")
    );

  if (items.length === 0) {
    return (
      <StorePage settings={settings}>
        <div style={{ maxWidth: 560, margin: "60px auto", textAlign: "center", padding: 20 }}>
          <div style={{ fontSize: 46, marginBottom: 14 }}>🧺</div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: C.forest, margin: 0 }}>
            Your cart is empty
          </h1>
          <p style={{ color: "#6b7280", marginTop: 10, lineHeight: 1.7 }}>
            Nothing here yet. Have a look at the collection — medals, apparel and
            things from the hills.
          </p>
          <Link href="/store" className="vs-btn vs-btn-primary" style={{ marginTop: 18, display: "inline-block" }}>
            Browse the store
          </Link>
        </div>
      </StorePage>
    );
  }

  return (
    <StorePage settings={settings}>
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "26px 16px 90px" }}>
        <h1 style={{ fontSize: 28, fontWeight: 900, color: C.forest, margin: "0 0 4px" }}>
          Your cart
        </h1>
        <p style={{ color: "#6b7280", fontSize: 14, margin: "0 0 22px" }}>
          Prices are checked with our server every time, so what you see here is
          what you pay.
        </p>

        {err && (
          <div style={warn}>
            {err}
            <div style={{ fontSize: 13, marginTop: 6 }}>
              Please remove that item and try again.
            </div>
          </div>
        )}

        <div style={{ display: "grid", gap: 22, gridTemplateColumns: "repeat(auto-fit,minmax(290px,1fr))", alignItems: "start" }}>
          {/* ── Lines ── */}
          <div>
            {items.map((i) => {
              const sl = serverLine(i);
              const unit = sl ? sl.unitPrice : i.price;
              const line = sl ? sl.lineTotal : i.price * i.qty;

              return (
                <div key={`${i.slug}|${i.variantId || ""}`} style={card}>
                  {i.image
                    ? <img src={i.image} alt="" style={thumb} />
                    : <div style={{ ...thumb, display: "grid", placeItems: "center", background: "#f3f4f6" }}>🧺</div>}

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Link
                      href={`/store/product/${i.slug}`}
                      style={{ fontWeight: 700, color: C.forest, textDecoration: "none" }}
                    >
                      {i.name}
                    </Link>
                    {i.variantLabel && (
                      /* Kapdon par rang aur size alag chips mein —
                         "Black / L" ek line mein padhne se customer
                         ko ye bharosa nahi hota ki usne sahi chuna. */
                      i.colour || i.size ? (
                        <div style={{ display: "flex", gap: 6, marginTop: 5, flexWrap: "wrap" }}>
                          {i.colour && (
                            <span style={{ fontSize: 12, fontWeight: 600, background: "#f3f4f6", color: "#374151", padding: "3px 9px", borderRadius: 20 }}>
                              {i.colour}
                            </span>
                          )}
                          {i.size && (
                            <span style={{ fontSize: 12, fontWeight: 700, background: "#111", color: "#fff", padding: "3px 9px", borderRadius: 20 }}>
                              Size {i.size}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div style={{ fontSize: 13, color: "#6b7280", marginTop: 2 }}>{i.variantLabel}</div>
                      )
                    )}
                    <div style={{ fontSize: 13, color: "#9ca3af", marginTop: 2 }}>
                      {rupees(unit)} each
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
                      <div style={stepper}>
                        <button
                          onClick={() => cartSetQty(i.slug, i.variantId, i.qty - 1)}
                          style={stepBtn} aria-label="Reduce quantity"
                        >−</button>
                        <span style={{ minWidth: 26, textAlign: "center", fontWeight: 700 }}>{i.qty}</span>
                        <button
                          onClick={() => {
                            const r = cartSetQty(i.slug, i.variantId, i.qty + 1);
                            if (!r.ok) alert(r.reason);
                          }}
                          disabled={i.qty >= MAX_QTY}
                          style={{ ...stepBtn, opacity: i.qty >= MAX_QTY ? .35 : 1 }}
                          aria-label="Add one more"
                        >+</button>
                      </div>

                      <button
                        onClick={() => cartRemove(i.slug, i.variantId)}
                        style={removeBtn}
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <div style={{ fontWeight: 800, color: C.forest, whiteSpace: "nowrap" }}>
                    {rupees(line)}
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── Jod ── */}
          <div style={{ ...card, display: "block", position: "sticky", top: 90 }}>
            <h2 style={{ fontSize: 13, fontWeight: 800, letterSpacing: .6, textTransform: "uppercase", color: "#9ca3af", margin: "0 0 14px" }}>
              Order summary
            </h2>

            {/* ── Coupon ── */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === "Enter" && price(coupon)}
                  placeholder="Coupon code"
                  style={couponInput}
                />
                <button onClick={() => price(coupon)} disabled={busy} style={applyBtn}>
                  Apply
                </button>
              </div>

              {applied && !couponErr && (
                <div style={{ fontSize: 13, color: "#15803d", marginTop: 7, display: "flex", gap: 8, alignItems: "center" }}>
                  <strong>{applied}</strong> applied
                  <button
                    onClick={() => { setCoupon(""); setApplied(""); setCouponErr(""); couponSet(""); price(""); }}
                    style={{ background: "none", border: "none", color: "#6b7280", textDecoration: "underline", cursor: "pointer", fontSize: 12 }}
                  >
                    remove
                  </button>
                </div>
              )}
              {couponErr && (
                <div style={{ fontSize: 13, color: "#b91c1c", marginTop: 7 }}>{couponErr}</div>
              )}
            </div>

            {busy && <div style={{ color: "#9ca3af", fontSize: 13 }}>Checking prices…</div>}

            {quote && (
              <>
                <Row label="Subtotal" value={rupees(quote.amounts.subtotal)} />

                {/* ⚠️ Bulk chhoot ki apni line — bina iske subtotal
                    aur total ka jod nahi milta, aur customer ko
                    lagta hai hisaab galat hai. */}
                {quote.amounts.bulkDiscount > 0 && (
                  <Row
                    label="Collector's discount"
                    value={`−${rupees(quote.amounts.bulkDiscount)}`}
                    color="#15803d"
                  />
                )}

                {quote.amounts.discount > 0 && (
                  <Row
                    label={`Discount${applied ? ` (${applied})` : ""}`}
                    value={`−${rupees(quote.amounts.discount)}`}
                    color="#15803d"
                  />
                )}
                <Row
                  label="Shipping"
                  value={quote.amounts.shipping > 0 ? rupees(quote.amounts.shipping) : "Free"}
                />
                <div style={{ borderTop: `2px solid ${C.forest}`, marginTop: 10, paddingTop: 10 }}>
                  <Row label="Total" value={rupees(quote.amounts.total)} big />
                </div>

                {/* Savings ladder — sirf tab jab chhoot sach mein
                    chalu ho (nextSaving > 0) aur cart mein medal ho.
                    Band ho to kuch nahi dikhta, jhootha laalach nahi. */}
                {quote.medalBulk?.nextSaving > 0 && quote.medalBulk.qty > 0 && (
                  <div style={{
                    marginTop: 14, padding: "11px 13px", borderRadius: 3,
                    background: "#f0fdf4", border: "1px solid #bbf7d0",
                    fontSize: 12.5, lineHeight: 1.6, color: "#166534",
                  }}>
                    {quote.medalBulk.qty === 1 ? (
                      <>Add one more collectible and save{" "}
                        <strong>{rupees(quote.medalBulk.nextSaving)}</strong>.</>
                    ) : (
                      <>You have saved <strong>{rupees(quote.amounts.bulkDiscount)}</strong> so far.
                        {" "}One more saves another{" "}
                        <strong>{rupees(quote.medalBulk.nextSaving)}</strong>.</>
                    )}
                  </div>
                )}

                <button
                  onClick={() => router.push("/store/checkout")}
                  disabled={busy || !!err}
                  className="vs-btn vs-btn-primary"
                  style={{ width: "100%", marginTop: 16, opacity: err ? .5 : 1 }}
                >
                  Checkout
                </button>

                <Link
                  href="/store"
                  style={{ display: "block", textAlign: "center", marginTop: 12, fontSize: 13, color: "#6b7280" }}
                >
                  Keep shopping
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </StorePage>
  );
}

const Row = ({ label, value, color, big }) => (
  <div style={{
    display: "flex", justifyContent: "space-between", gap: 10,
    padding: "5px 0", fontSize: big ? 17 : 14,
    fontWeight: big ? 800 : 500,
    color: color || (big ? C.forest : "#4b5563"),
  }}>
    <span>{label}</span><span>{value}</span>
  </div>
);

const card = {
  background: "#fff", borderRadius: 14, padding: 14, marginBottom: 12,
  display: "flex", gap: 14, alignItems: "flex-start",
  boxShadow: "0 2px 10px rgba(0,0,0,.05)",
};
const thumb = {
  width: 76, height: 76, borderRadius: 10, objectFit: "cover", flexShrink: 0,
};
const stepper = {
  display: "flex", alignItems: "center", gap: 4,
  border: "1.5px solid #e5e7eb", borderRadius: 100, padding: "2px 6px",
};
const stepBtn = {
  width: 26, height: 26, border: "none", background: "none",
  fontSize: 17, lineHeight: 1, cursor: "pointer", color: C.forest, fontWeight: 700,
};
const removeBtn = {
  background: "none", border: "none", color: "#9ca3af",
  fontSize: 12.5, textDecoration: "underline", cursor: "pointer", padding: 0,
};
const couponInput = {
  flex: 1, minWidth: 0, padding: "10px 12px", borderRadius: 9,
  border: "1.5px solid #e5e7eb", outline: "none", fontSize: 14,
  textTransform: "uppercase", fontFamily: "inherit",
};
const applyBtn = {
  padding: "10px 16px", borderRadius: 9, border: `1.5px solid ${C.forest}`,
  background: "transparent", color: C.forest, fontWeight: 700,
  fontSize: 13, cursor: "pointer",
};
const warn = {
  background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c",
  borderRadius: 10, padding: "12px 14px", marginBottom: 18, lineHeight: 1.6,
};
