"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { StorePage, useStoreSettings } from "../../StoreChrome";
import { C } from "../../theme";
import { storeAPI, rupees } from "@/lib/storeApi";

/* Order ka haal — bina login ke.

   ⚠️ Order number akela kaafi nahi. Uske saath wahi email deni
   padti hai jisse khareeda tha, warna koi bhi number badal-badal
   kar doosron ka pata aur phone padh leta.

   Galat number aur galat email ka jawab bilkul ek jaisa hai —
   alag jawab dene se koi order number dhoondh sakta tha. */

const STEPS = [
  ["confirmed",  "Confirmed",    "We have your order"],
  ["processing", "Being packed", "We are getting it ready"],
  ["packed",     "Packed",       "Waiting for pickup"],
  ["shipped",    "On the way",   "Handed to the courier"],
  ["delivered",  "Delivered",    "It reached you"],
];

const when = (d) => (d ? new Date(d).toLocaleString("en-IN", {
  day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
}) : "");

export default function OrderStatus() {
  const { orderNo } = useParams();
  const settings = useStoreSettings();
  const qp = useSearchParams();

  const [email, setEmail] = useState(qp.get("email") || "");
  const [order, setOrder] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [tried, setTried] = useState(false);

  const look = async (mail = email) => {
    if (!String(mail).trim()) { setErr("Please enter the email you ordered with."); return; }
    setBusy(true); setErr(""); setTried(true);
    const r = await storeAPI.order(orderNo, mail);
    setBusy(false);
    if (!r.success) { setOrder(null); setErr(r.message || "No order found."); return; }
    setOrder(r.order);
  };

  // Email link mein aa gayi ho to seedha khol do
  useEffect(() => {
    if (qp.get("email")) look(qp.get("email"));
    // eslint-disable-next-line
  }, []);

  /* Cancel / return wale order ke liye seedhi patti galat lagti
     hai — unka safar aage badha hi nahi. */
  const o = order;
  const stopped = o && ["cancelled", "returned", "refunded", "return_requested"].includes(o.orderStatus);
  const reached = o ? STEPS.findIndex(([k]) => k === o.orderStatus) : -1;

  return (
    <StorePage settings={settings}>
      <div style={{ maxWidth: 680, margin: "0 auto", padding: "26px 16px 90px" }}>
        <h1 style={{ fontSize: 26, fontWeight: 900, color: C.forest, margin: "0 0 4px" }}>
          Order {String(orderNo || "").toUpperCase()}
        </h1>

        {!order && (
          <>
            <p style={{ color: "#6b7280", fontSize: 14, margin: "6px 0 18px", lineHeight: 1.7 }}>
              Enter the email you used when ordering. We ask for it so nobody else can
              see your address and phone number.
            </p>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && look()}
                placeholder="you@example.com"
                style={{
                  flex: 1, minWidth: 200, padding: "11px 13px", borderRadius: 9,
                  border: "1.5px solid #e5e7eb", outline: "none", fontSize: 14, fontFamily: "inherit",
                }}
              />
              <button onClick={() => look()} disabled={busy} className="vs-btn vs-btn-primary">
                {busy ? "Looking…" : "Find my order"}
              </button>
            </div>

            {err && tried && (
              <div style={{ color: "#b91c1c", fontSize: 14, marginTop: 12, lineHeight: 1.6 }}>
                {err}
              </div>
            )}
          </>
        )}

        {o && (
          <>
            <div style={{ color: "#6b7280", fontSize: 13, marginBottom: 18 }}>
              Placed {when(o.placedAt)}
            </div>

            {/* ── Safar ── */}
            <div style={card}>
              {stopped ? (
                <div style={{
                  background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10,
                  padding: "13px 15px", color: "#b91c1c", lineHeight: 1.65,
                }}>
                  <strong style={{ textTransform: "capitalize" }}>
                    {o.orderStatus.replace(/_/g, " ")}
                  </strong>
                  {o.paymentStatus === "refunded" && (
                    <div style={{ fontSize: 13, marginTop: 4 }}>
                      A refund has been recorded for this order. It can take a few working
                      days to reach your account.
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ display: "grid", gap: 2 }}>
                  {STEPS.map(([k, label, hint], i) => {
                    const done = reached >= i;
                    const now = reached === i;
                    return (
                      <div key={k} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                        <div style={{ display: "grid", justifyItems: "center" }}>
                          <div style={{
                            width: 18, height: 18, borderRadius: "50%",
                            background: done ? C.forest : "#e5e7eb",
                            display: "grid", placeItems: "center",
                            color: "#fff", fontSize: 11, fontWeight: 900,
                          }}>
                            {done ? "✓" : ""}
                          </div>
                          {i < STEPS.length - 1 && (
                            <div style={{
                              width: 2, height: 26,
                              background: reached > i ? C.forest : "#e5e7eb",
                            }} />
                          )}
                        </div>
                        <div style={{ paddingBottom: 10 }}>
                          <div style={{
                            fontWeight: now ? 800 : 600,
                            color: done ? C.forest : "#9ca3af", fontSize: 14.5,
                          }}>
                            {label}
                          </div>
                          <div style={{ fontSize: 12.5, color: "#9ca3af" }}>{hint}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ── Tracking ── */}
            {(o.courier || o.trackingId) && (
              <div style={card}>
                <h2 style={head}>Tracking</h2>
                <div style={{ fontSize: 14, lineHeight: 1.8 }}>
                  {o.courier && <>Courier: <strong>{o.courier}</strong><br /></>}
                  {o.trackingId && <>Tracking id: <strong>{o.trackingId}</strong></>}
                </div>
                {o.trackingUrl && (
                  <a
                    href={o.trackingUrl} target="_blank" rel="noopener noreferrer"
                    className="vs-btn vs-btn-ghost" style={{ marginTop: 12, display: "inline-block" }}
                  >
                    Track on courier site →
                  </a>
                )}
              </div>
            )}

            {/* ── Saamaan ── */}
            <div style={card}>
              <h2 style={head}>What you ordered</h2>
              {o.items.map((i, k) => (
                <div key={k} style={{ display: "flex", gap: 12, alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f3f4f6" }}>
                  {i.image && <img src={i.image} alt="" style={{ width: 46, height: 46, borderRadius: 8, objectFit: "cover" }} />}
                  <span style={{ flex: 1, fontSize: 14 }}>
                    {i.name}
                    {i.variant && <span style={{ color: "#9ca3af" }}> · {i.variant}</span>}
                    <span style={{ color: "#9ca3af" }}> × {i.qty}</span>
                  </span>
                  <strong style={{ fontSize: 14 }}>{rupees(i.lineTotal)}</strong>
                </div>
              ))}

              <div style={{ marginTop: 10 }}>
                <Row label="Subtotal" value={rupees(o.subtotal)} />
                {o.bulkDiscount > 0 && (
                  <Row label="Collector's discount"
                    value={`−${rupees(o.bulkDiscount)}`} color="#15803d" />
                )}
                {o.discount > 0 && (
                  <Row label={`Discount${o.couponCode ? ` (${o.couponCode})` : ""}`}
                    value={`−${rupees(o.discount)}`} color="#15803d" />
                )}
                <Row label="Shipping" value={o.shipping > 0 ? rupees(o.shipping) : "Free"} />
                <div style={{ borderTop: `2px solid ${C.forest}`, marginTop: 8, paddingTop: 8 }}>
                  <Row label="Total" value={rupees(o.total)} big />
                </div>
              </div>
            </div>

            {/* ── Pata ── */}
            <div style={card}>
              <h2 style={head}>Delivering to</h2>
              <div style={{ fontSize: 14, lineHeight: 1.8 }}>
                <strong>{o.address?.name}</strong><br />
                {[o.address?.line1, o.address?.line2, o.address?.landmark,
                  o.address?.city, o.address?.state, o.address?.pincode]
                  .filter(Boolean).join(", ")}<br />
                {o.address?.phone}
              </div>
            </div>

            <div style={{ textAlign: "center", marginTop: 20 }}>
              <Link href="/store" className="vs-btn vs-btn-ghost">Back to the store</Link>
            </div>
          </>
        )}
      </div>
    </StorePage>
  );
}

const Row = ({ label, value, color, big }) => (
  <div style={{
    display: "flex", justifyContent: "space-between", gap: 10, padding: "4px 0",
    fontSize: big ? 16 : 14, fontWeight: big ? 800 : 500,
    color: color || (big ? C.forest : "#4b5563"),
  }}>
    <span>{label}</span><span>{value}</span>
  </div>
);

const card = {
  background: "#fff", borderRadius: 14, padding: 18, marginBottom: 14,
  boxShadow: "0 2px 10px rgba(0,0,0,.05)",
};
const head = {
  fontSize: 12.5, fontWeight: 800, letterSpacing: .6, textTransform: "uppercase",
  color: "#9ca3af", margin: "0 0 12px",
};
