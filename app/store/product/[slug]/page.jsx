"use client";

import { useEffect, useState } from "react";
import VariantPicker from "../../VariantPicker";
import Link from "next/link";
import { useParams } from "next/navigation";
import { cartAdd } from "@/lib/storeCart";
import { storeAPI, rupees } from "@/lib/storeApi";
import { C } from "../../theme";
import { StorePage, StoreClosed, ProductCard } from "../../StoreChrome";

export default function ProductDetail() {
  const { slug } = useParams();

  const [settings, setSettings] = useState({});
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [state, setState] = useState("loading");   // loading | ok | missing | closed
  const [closedMsg, setClosedMsg] = useState("");

  const [img, setImg] = useState(0);
  const [variant, setVariant] = useState(null);
  const [sizeGuide, setSizeGuide] = useState(false);
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState(null);     // cart mein daalne ka jawab

  useEffect(() => {
    (async () => {
      const [s, p] = await Promise.all([storeAPI.settings(), storeAPI.product(slug)]);

      if (s?.disabled || p?.disabled) { setClosedMsg(s?.message || p?.message); setState("closed"); return; }
      setSettings(s?.settings || {});

      if (!p?.success) { setState("missing"); return; }

      setProduct(p.product);
      setRelated(p.related || []);
      // Pehla aisa variant jisme stock ho — khatam wala pehle se chuna hona bura lagta hai
      const v = p.product.variants?.find((x) => x.inStock) || p.product.variants?.[0] || null;
      setVariant(v?._id || null);
      setState("ok");
    })();
  }, [slug]);

  if (state === "closed") return <StoreClosed message={closedMsg} />;
  if (state === "loading") {
    return <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#8b8378", fontFamily: "Inter, sans-serif" }}>Loading…</div>;
  }

  if (state === "missing") {
    return (
      <StorePage settings={settings}>
        <div className="vs-wrap" style={{ padding: "90px 24px", textAlign: "center" }}>
          <div style={{ fontSize: 42, marginBottom: 14 }}>🔍</div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: C.ink }}>Product not found</h1>
          <p style={{ fontSize: 15, color: C.body, marginTop: 10 }}>
            This product may have been removed or is not available right now.
          </p>
          <Link href="/store/search" className="vs-btn vs-btn-primary" style={{ marginTop: 24 }}>
            Browse all products
          </Link>
        </div>
      </StorePage>
    );
  }

  const p = product;
  const hasVariants = p.variants?.length > 0;
  const chosen = hasVariants ? p.variants.find((v) => v._id === variant) : null;

  const price = chosen ? chosen.price : p.priceFrom;
  const mrp = chosen ? chosen.mrp : p.mrp;
  const canBuy = hasVariants ? Boolean(chosen?.inStock) : p.inStock;
  const discount = mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  const images = p.images?.length ? p.images : (p.featuredImage ? [{ url: p.featuredImage }] : []);

  return (
    <StorePage settings={settings}>
      <div className="vs-wrap" style={{ padding: "26px 24px 10px", fontSize: 12.5, color: C.muted }}>
        <Link href="/store" style={{ color: C.muted, textDecoration: "none" }}>Store</Link>
        {p.categories?.[0] && (
          <>
            {" / "}
            <Link href={`/store/category/${p.categories[0].slug}`} style={{ color: C.muted, textDecoration: "none" }}>
              {p.categories[0].name}
            </Link>
          </>
        )}
        {" / "}<span style={{ color: C.ink }}>{p.name}</span>
      </div>

      <section style={{ padding: "16px 0 60px" }}>
        <div className="vs-wrap">
          <div className="vs-pd" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, alignItems: "start" }}>

            {/* ── Photos ── */}
            <div>
              <div style={{
                borderRadius: 18, overflow: "hidden", background: C.sand,
                aspectRatio: "1/1", border: `1px solid ${C.line}`,
              }}>
                {images[img]
                  ? <img src={images[img].url} alt={images[img].alt || p.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                  : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 50 }}>🧺</div>}
              </div>

              {images.length > 1 && (
                <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
                  {images.map((im, i) => (
                    <button key={im.url} onClick={() => setImg(i)} aria-label={`Photo ${i + 1}`}
                      style={{
                        width: 72, height: 72, borderRadius: 11, overflow: "hidden", padding: 0,
                        cursor: "pointer", background: C.sand,
                        border: `2.5px solid ${i === img ? C.forest : "transparent"}`,
                      }}>
                      <img src={im.url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ── Jaankari ── */}
            <div>
              {p.sourceRegion && (
                <div className="vs-eyebrow" style={{ marginBottom: 10 }}>📍 {p.sourceRegion}</div>
              )}

              <h1 className="vs-h1" style={{ fontSize: "clamp(30px, 3.2vw, 40px)" }}>
                {p.name}
              </h1>

              {p.shortDesc && (
                <p style={{ fontSize: 15.5, lineHeight: 1.75, color: C.body, marginTop: 13 }}>{p.shortDesc}</p>
              )}

              {/* Rating sirf asli reviews par — warna kuch nahi */}
              {p.ratingCount > 0 && (
                <div style={{ marginTop: 12, fontSize: 14, color: C.body }}>
                  ★ {p.ratingAvg.toFixed(1)} <span style={{ color: C.muted }}>({p.ratingCount})</span>
                </div>
              )}

              <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
                <span style={{ fontSize: 31, fontWeight: 800, color: C.forest }}>{rupees(price)}</span>
                {mrp && mrp > price && (
                  <>
                    <span style={{ fontSize: 16, color: C.muted, textDecoration: "line-through" }}>{rupees(mrp)}</span>
                    <span style={{ fontSize: 12.5, fontWeight: 800, color: "#fff", background: C.gold, padding: "4px 11px", borderRadius: 100 }}>
                      {discount}% OFF
                    </span>
                  </>
                )}
              </div>

              {/* ── Rang aur naap ──
                  Purana flat selector hata diya: kapdon mein
                  "Black / S, Black / M, Black / L, White / S…"
                  pandrah chips ban jaate the, aur customer ko
                  dhoondhna padta tha ki uske naap mein kaunsa
                  rang bacha hai. VariantPicker rang aur naap alag
                  karta hai; bina-rang wale products par wahi
                  seedhi list dikhata hai jaisi pehle thi. */}
              {hasVariants && (
                <VariantPicker variants={p.variants} value={variant} onChange={setVariant} />
              )}

              {/* ── Size guide ──
                  Sirf tab jab admin ne sach mein bhara ho. Khali
                  "Size guide" link khol kar khali box dikhana
                  customer ka waqt kharab karna hai. */}
              {(p.clothing?.sizeChart?.length > 0 || p.clothing?.sizeChartImage) && (
                <button type="button" onClick={() => setSizeGuide(true)}
                  style={{
                    marginTop: 12, background: "none", border: "none", padding: 0,
                    fontFamily: "inherit", fontSize: 13, fontWeight: 700,
                    color: C.forest, textDecoration: "underline", cursor: "pointer",
                  }}>
                  View size guide
                </button>
              )}

              {/* ── Kitne ── */}
              <div style={{ marginTop: 26, display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", border: `1.5px solid ${C.line}`, borderRadius: 11, background: C.white }}>
                  <QtyBtn onClick={() => setQty((n) => Math.max(1, n - 1))} disabled={qty <= 1}>−</QtyBtn>
                  <span style={{ minWidth: 42, textAlign: "center", fontWeight: 700, fontSize: 15 }}>{qty}</span>
                  <QtyBtn onClick={() => setQty((n) => n + 1)}>+</QtyBtn>
                </div>

                <span style={{ fontSize: 13.5, fontWeight: 700, color: canBuy ? C.moss : C.danger }}>
                  {canBuy ? "● In stock" : "● Out of stock"}
                </span>
              </div>

              {/* ── Kharidna ── */}
              <button
                disabled={!canBuy}
                onClick={() => {
                  /* Variant wale product par size chune bina add
                     karne dena sabse aam galti hai — backend bhi
                     mana karta hai, par yahan rokna behtar hai. */
                  if (hasVariants && !chosen) {
                    setMsg({ bad: true, text: "Please choose an option first." });
                    return;
                  }
                  const r = cartAdd(p, chosen, qty);
                  setMsg(r.ok
                    ? { bad: false, text: `Added to your cart — ${qty} × ${p.name}${chosen ? ` (${chosen.label})` : ""}` }
                    : { bad: true, text: r.reason });
                }}
                className="vs-btn vs-btn-primary"
                style={{
                  marginTop: 22, width: "100%",
                  opacity: canBuy ? 1 : .45,
                  cursor: canBuy ? "pointer" : "not-allowed",
                }}>
                {canBuy ? "Add to cart" : "Out of stock"}
              </button>

              {msg && (
                <div style={{
                  marginTop: 11, padding: "10px 13px", borderRadius: 10, fontSize: 13.5, lineHeight: 1.6,
                  background: msg.bad ? "#fef2f2" : "#f0fdf4",
                  border: `1px solid ${msg.bad ? "#fecaca" : "#86efac"}`,
                  color: msg.bad ? "#b91c1c" : "#166534",
                }}>
                  {msg.text}
                  {!msg.bad && (
                    <>
                      {" "}
                      <Link href="/store/cart" style={{ color: C.forest, fontWeight: 700 }}>
                        Go to cart →
                      </Link>
                    </>
                  )}
                </div>
              )}

              <div style={{ fontSize: 12.5, color: C.muted, marginTop: 10, textAlign: "center" }}>
                Secure payment by Razorpay. {settings.supportPhone ? `Questions? ${settings.supportPhone}` : ""}
              </div>

              {/* ── Detail ── */}
              <div style={{ marginTop: 32, borderTop: `1px solid ${C.line}` }}>
                <Detail label="About this product" value={p.longDesc} />

                {/* ── Medal ki spec ──
                    Har row tabhi dikhti hai jab bhari ho. Khali
                    rows wali table se koi table na hona behtar
                    hai — aadhi bhari table bharose ko todti hai. */}
                <Detail label="Material"   value={p.medal?.material} />
                <Detail label="Dimensions" value={p.medal?.dimensions} />
                <Detail label="Finish"     value={p.medal?.finish} />
                <Detail label="Ribbon"     value={p.medal?.ribbonDetails} />
                <Detail label="Packaging"  value={p.medal?.packaging} />

                {/* ── Kapde ── */}
                <Detail label="Fabric" value={p.clothing?.fabric} />
                <Detail label="Weight" value={p.clothing?.gsm ? `${p.clothing.gsm} GSM` : ""} />
                <Detail label="Fit"    value={p.clothing?.fit} />
                <Detail label="Care"   value={p.clothing?.careInstructions} />

                <Detail label="Ingredients" value={p.ingredients} />
                <Detail label="Storage" value={p.storage} />
                <Detail label="Shelf life" value={p.shelfLife} />
                <Detail label="Shipping" value={p.shippingNote || shippingLine(settings, p)} />
                <Detail
                  label="Returns"
                  value={p.isReturnable ? (p.returnNote || settings.returnPolicy) : "This item cannot be returned once delivered."}
                />
              </div>

              {/* ── Kanooni ──
                  Server khali field bhejta hi nahi, isliye ye hissa tabhi
                  dikhega jab sach mein kuch bhara ho. */}
              {p.legal?.length > 0 && (
                <div style={{
                  marginTop: 22, padding: 16, borderRadius: 12,
                  background: C.white, border: `1px solid ${C.line}`,
                }}>
                  <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.3, textTransform: "uppercase", color: C.muted, marginBottom: 10 }}>
                    Product Information
                  </div>
                  {p.legal.map((l) => (
                    <div key={l.label} style={{ display: "flex", gap: 10, fontSize: 13, marginBottom: 6, flexWrap: "wrap" }}>
                      <span style={{ color: C.muted, minWidth: 128 }}>{l.label}</span>
                      <span style={{ color: C.ink, fontWeight: 600 }}>{l.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {related.length > 0 && (
            <div style={{ marginTop: 70 }}>
              <span className="vs-eyebrow">You may also like</span>
              <h2 className="vs-h2" style={{ fontSize: 28 }}>More from the valley</h2>
              <div className="vs-grid" style={{ marginTop: 26 }}>
                {related.slice(0, 4).map((r) => <ProductCard key={r._id} p={r} />)}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Size guide ──
          Modal, kyunki customer size chunte-chunte yahan aata hai
          aur wapas usi jagah lautna chahta hai. Naye page par
          bhejte to uska chuna hua rang kho jaata. */}
      {sizeGuide && (
        <div
          onClick={() => setSizeGuide(false)}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,.55)", zIndex: 300,
            display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
          }}>
          <div onClick={(e) => e.stopPropagation()}
            style={{ background: "#fff", borderRadius: 18, padding: 24, maxWidth: 520, width: "100%", maxHeight: "85vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 className="vs-h3" style={{ margin: 0, fontSize: 20 }}>Size guide</h3>
              <button onClick={() => setSizeGuide(false)} aria-label="Close"
                style={{ background: "none", border: "none", fontSize: 26, lineHeight: 1, cursor: "pointer", color: C.muted }}>
                ×
              </button>
            </div>

            {p.clothing?.sizeChart?.length > 0 && (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                <thead>
                  <tr>
                    {["Size", "Chest", "Length", "Sleeve"].map((h) => (
                      <th key={h} style={{ textAlign: "left", padding: "9px 10px", borderBottom: `1.5px solid ${C.line}`, fontSize: 11.5, textTransform: "uppercase", letterSpacing: .5, color: C.muted }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {p.clothing.sizeChart.map((r, i) => (
                    <tr key={i}>
                      <td style={{ padding: "9px 10px", borderBottom: `1px solid ${C.line}`, fontWeight: 700 }}>{r.size}</td>
                      <td style={{ padding: "9px 10px", borderBottom: `1px solid ${C.line}` }}>{r.chest || "—"}</td>
                      <td style={{ padding: "9px 10px", borderBottom: `1px solid ${C.line}` }}>{r.length || "—"}</td>
                      <td style={{ padding: "9px 10px", borderBottom: `1px solid ${C.line}` }}>{r.sleeve || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {p.clothing?.sizeChartImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.clothing.sizeChartImage} alt="Size guide"
                style={{ width: "100%", marginTop: 14, borderRadius: 10 }} />
            )}

            <p style={{ fontSize: 12.5, color: C.muted, marginTop: 14, lineHeight: 1.65 }}>
              Measurements are in inches and taken flat. Allow a small variation
              between pieces.
            </p>
          </div>
        </div>
      )}

      <style>{`@media(max-width:860px){ .vs-pd{ grid-template-columns:1fr!important; gap:28px!important } }`}</style>
    </StorePage>
  );
}

const QtyBtn = ({ onClick, disabled, children }) => (
  <button onClick={onClick} disabled={disabled} style={{
    width: 42, height: 44, border: "none", background: "none", fontSize: 19,
    cursor: disabled ? "not-allowed" : "pointer", color: disabled ? "#c9c3b8" : C.ink,
    fontFamily: "inherit",
  }}>
    {children}
  </button>
);

const Detail = ({ label, value }) => {
  if (!value) return null;
  return (
    <div style={{ padding: "16px 0", borderBottom: `1px solid ${C.line}` }}>
      <div style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: 1.1, textTransform: "uppercase", color: C.muted, marginBottom: 7 }}>
        {label}
      </div>
      <div style={{ fontSize: 14.5, lineHeight: 1.75, color: C.body, whiteSpace: "pre-line" }}>{value}</div>
    </div>
  );
};

/* Shipping ki baat settings se — jhoothi "guaranteed delivery" kabhi nahi.

   ⚠️ Product ka apna niyam pehle dekha jaata hai.

   Medals par shipping hamesha free hai (category ka niyam, dekhein
   utils/store/shipping.js). Agar yahan sirf store ki aam setting
   dikhate, to medal ke page par "₹1,500 se upar free" likha aata —
   jo galat hai, kyunki medal har haal mein free jaata hai. Customer
   ko lagta ki use aur khareedna padega. */
const shippingLine = (s, product) => {
  if (product?.freeShipping) return "Free shipping on this item.";
  if (!s) return "";
  if (s.shippingMode === "free") return "Free shipping on all orders.";
  if (s.freeShippingOver > 0) return `Free shipping on orders above ${rupees(s.freeShippingOver)}.`;
  if (s.shippingMode === "flat" && s.shippingFlat > 0) return `Shipping ${rupees(s.shippingFlat)} per order.`;
  return "";
};
