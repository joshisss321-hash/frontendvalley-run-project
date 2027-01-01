"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { StorePage, useStoreSettings } from "../StoreChrome";
import StorePay from "../StorePay";
import { C } from "../theme";
import { storeAPI, rupees } from "@/lib/storeApi";
import { useStoreCart, cartForServer, cartClear, couponGet, couponSet } from "@/lib/storeCart";

/* Valley Store ka checkout.

   Kram jaan-bujh kar yahi hai:

     1. pata bharo
     2. "Pay" dabao  → server cart ka daam DOBARA ginta hai, stock
                        rokta hai, order banata hai, Razorpay order
                        deta hai
     3. Razorpay modal
     4. jawab server ko  → signature jaanch kar hi order paid hota hai

   ⚠️ Step 2 par jo total server ne bheja, wahi Razorpay par jaata
   hai. Is page ka dikhaya hua total sirf dikhane ke liye hai —
   agar dono alag hue to server wala hi lagta hai. Isliye last
   confirm screen par bhi server ka hi number dikhaya jaata hai.

   Modal band ho gaya to turant `/cancel` — warna roka hua maal 20
   minute tak kisi aur ko nahi milta. */

const ADDR_KEY = "vrStoreAddress";

const BLANK = {
  name: "", email: "", phone: "",
  address1: "", address2: "", landmark: "",
  city: "", state: "", pincode: "",
  note: "",
};

const FIELDS = [
  ["name", "Full name", "text", true],
  ["email", "Email", "email", true],
  ["phone", "Mobile number", "tel", true],
  ["address1", "House / flat number", "text", true],
  ["address2", "Street / area", "text", true],
  ["landmark", "Landmark", "text", false],
  ["city", "City", "text", true],
  ["state", "State", "text", true],
  ["pincode", "PIN code", "text", true],
];

export default function StoreCheckout() {
  const router = useRouter();
  const settings = useStoreSettings();
  const { items } = useStoreCart();

  const [form, setForm] = useState(BLANK);
  const [quote, setQuote] = useState(null);
  const [coupon, setCoupon] = useState("");

  const [stage, setStage] = useState("form");   // form | starting | paying | done
  const [order, setOrder] = useState(null);
  const [err, setErr] = useState("");
  const [doneNo, setDoneNo] = useState("");

  /* ── Pata sirf ADHOORE checkout ke liye bachta hai ──

     Pehle ye hamesha ke liye pada rehta tha. Wo theek nahi hai:
     ghar ka pata, phone aur email mahino tak browser mein pade
     rehte — saanjha computer par agla banda unhe padh leta, aur
     shopper ne kabhi aise save karne ko kaha hi nahi tha.

     Ab:
       - page refresh ya payment beech mein chhoot jaane par pata
         wapas aa jaata hai (yahi iska asli kaam hai)
       - order poora hote hi MIT jaata hai
       - 24 ghante baad apne aap mit jaata hai

     Order ka pata waise bhi server par surakshit pada hai — use
     dobara dekhne ka raasta order page hai, email ke saath. */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(ADDR_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);

      if (!saved?.at || Date.now() - saved.at > 24 * 60 * 60 * 1000) {
        localStorage.removeItem(ADDR_KEY);
        return;
      }
      const { at, ...fields } = saved;
      setForm((f) => ({ ...f, ...fields }));
    } catch { try { localStorage.removeItem(ADDR_KEY); } catch {} }

    /* Cart par laga coupon yahan bhi lage — warna shopper wahan
       ₹689 dekh kar aata hai aur yahan ₹759 maanga jaata hai. */
    setCoupon(couponGet());
  }, []);

  const price = useCallback(async () => {
    if (items.length === 0) { setQuote(null); return; }
    const r = await storeAPI.quote({
      items: cartForServer(items),
      ...(coupon ? { couponCode: coupon } : {}),
      email: form.email,
    });
    if (r.success) { setQuote(r); setCoupon(r.couponCode || ""); }
  }, [items, coupon, form.email]);

  useEffect(() => { price(); /* eslint-disable-next-line */ }, [items]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const missing = FIELDS.filter(([k, , , need]) => need && !String(form[k] || "").trim());

  const start = async () => {
    setErr("");

    if (missing.length) {
      setErr(`Please fill in: ${missing.map(([, label]) => label).join(", ")}.`);
      return;
    }

    setStage("starting");

    const r = await storeAPI.checkout({
      ...form,
      items: cartForServer(items),
      ...(coupon ? { couponCode: coupon } : {}),
    });

    if (!r.success) {
      setStage("form");

      /* Alag-alag galti ka alag jawab — "something went wrong" se
         shopper ko pata hi nahi chalta ki karna kya hai. */
      if (r.code === "OUT_OF_STOCK") {
        setErr(`${r.message} Please change the quantity in your cart and try again.`);
      } else if (r.code === "GONE" || r.code === "PICK_OPTION") {
        setErr(`${r.message}`);
      } else if (r.code === "SHIPS_ALONE") {
        setErr(r.message);
      } else if (r.code === "COUPON") {
        setErr(`${r.message} We have removed it — please check the total and try again.`);
        setCoupon("");
        couponSet("");
      } else {
        setErr(r.message || "Could not start the payment. Please try again.");
      }
      return;
    }

    /* Payment shuru ho raha hai — ab pata bacha lo, taaki modal
       band ho jaye ya page refresh ho to dobara na bharna pade.
       Note save nahi karte: wo har order ka apna hota hai. */
    try {
      localStorage.setItem(ADDR_KEY, JSON.stringify({ ...form, note: "", at: Date.now() }));
    } catch {}

    setOrder(r.order);
    setQuote((q) => ({ ...(q || {}), amounts: r.amounts }));
    setStage("paying");
  };

  const onDone = async (res) => {
    const v = await storeAPI.verify({
      razorpay_order_id: res.razorpay_order_id,
      razorpay_payment_id: res.razorpay_payment_id,
      razorpay_signature: res.razorpay_signature,
    });

    if (!v.success) {
      /* Paisa kat gaya hoga par signature nahi mila — shopper ko
         ghabrane ki zaroorat nahi, webhook use pakad lega. Par
         payment id dena zaroori hai taaki wo humein bata sake. */
      setStage("form");
      setErr(
        `We could not confirm that payment here. If money has left your account it will be ` +
        `picked up automatically — please keep this payment id and contact us: ${res.razorpay_payment_id}`
      );
      return;
    }

    cartClear();

    /* Order ho gaya — ab pata rakhne ki koi wajah nahi. Server par
       order ke saath surakshit hai. */
    try { localStorage.removeItem(ADDR_KEY); } catch {}

    setDoneNo(v.orderNo);
    setStage("done");
  };

  const onClose = async () => {
    /* Rok turant chhodo — warna wo maal 20 minute tak kisi aur ko
       nahi milega jabki is shopper ne paisa diya hi nahi. */
    if (order?.id) await storeAPI.cancel(order.id);
    setOrder(null);
    setStage("form");
  };

  const onFail = async (msg) => {
    if (order?.id) await storeAPI.cancel(order.id);
    setOrder(null);
    setStage("form");
    setErr(msg || "The payment did not go through. Nothing has been charged.");
  };

  /* ── Ho gaya ── */
  if (stage === "done") {
    return (
      <StorePage settings={settings}>
        <div style={{ maxWidth: 560, margin: "60px auto", textAlign: "center", padding: 20 }}>
          <div style={{ fontSize: 46, marginBottom: 12 }}>✅</div>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: C.forest, margin: 0 }}>
            Order confirmed
          </h1>
          <p style={{ color: "#6b7280", marginTop: 10, lineHeight: 1.7 }}>
            Your order number is <strong style={{ color: C.forest }}>{doneNo}</strong>.
            We have emailed the details to {form.email}.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 20, flexWrap: "wrap" }}>
            <Link
              href={`/store/order/${doneNo}?email=${encodeURIComponent(form.email)}`}
              className="vs-btn vs-btn-primary"
            >
              Track this order
            </Link>
            <Link href="/store" className="vs-btn vs-btn-ghost">Keep shopping</Link>
          </div>
        </div>
      </StorePage>
    );
  }

  if (items.length === 0) {
    return (
      <StorePage settings={settings}>
        <div style={{ maxWidth: 520, margin: "60px auto", textAlign: "center", padding: 20 }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: C.forest }}>Your cart is empty</h1>
          <Link href="/store" className="vs-btn vs-btn-primary" style={{ marginTop: 16, display: "inline-block" }}>
            Browse the store
          </Link>
        </div>
      </StorePage>
    );
  }

  return (
    <StorePage settings={settings}>
      <div style={{ maxWidth: 980, margin: "0 auto", padding: "26px 16px 90px" }}>
        <h1 style={{ fontSize: 28, fontWeight: 900, color: C.forest, margin: "0 0 22px" }}>
          Checkout
        </h1>

        {err && <div style={warn}>{err}</div>}

        <div style={{ display: "grid", gap: 22, gridTemplateColumns: "repeat(auto-fit,minmax(290px,1fr))", alignItems: "start" }}>
          {/* ── Pata ── */}
          <div style={card}>
            <h2 style={head}>Where should it go?</h2>

            <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))" }}>
              {FIELDS.map(([k, label, type, need]) => (
                <label key={k} style={{ display: "block" }}>
                  <span style={lbl}>
                    {label}{need && <span style={{ color: "#b91c1c" }}> *</span>}
                  </span>
                  <input
                    type={type}
                    value={form[k]}
                    onChange={(e) => set(k, e.target.value)}
                    inputMode={k === "phone" || k === "pincode" ? "numeric" : undefined}
                    maxLength={k === "pincode" ? 6 : k === "phone" ? 10 : undefined}
                    style={inp}
                    autoComplete={AUTO[k] || "off"}
                  />
                </label>
              ))}
            </div>

            <label style={{ display: "block", marginTop: 12 }}>
              <span style={lbl}>Anything we should know?</span>
              <textarea
                value={form.note}
                onChange={(e) => set("note", e.target.value)}
                style={{ ...inp, minHeight: 64, resize: "vertical" }}
                placeholder="Delivery instructions, a gift message…"
              />
            </label>

            <p style={{ fontSize: 12, color: "#9ca3af", marginTop: 12, lineHeight: 1.65 }}>
              Please check your email and mobile number — your order confirmation and
              delivery updates go there.
            </p>
          </div>

          {/* ── Jod ── */}
          <div style={{ ...card, position: "sticky", top: 90 }}>
            <h2 style={head}>Your order</h2>

            {items.map((i) => (
              <div key={`${i.slug}|${i.variantId || ""}`} style={line}>
                <span style={{ flex: 1 }}>
                  {i.name}
                  {/* Kapdon par rang aur size saaf — "White / L" se
                      customer ko ye bharosa nahi hota ki usne sahi
                      chuna. Baaki products par purana label hi. */}
                  {(i.colour || i.size)
                    ? <span style={{ color: "#9ca3af" }}>
                        {i.colour ? ` · ${i.colour}` : ""}{i.size ? ` · Size ${i.size}` : ""}
                      </span>
                    : i.variantLabel && <span style={{ color: "#9ca3af" }}> · {i.variantLabel}</span>}
                  <span style={{ color: "#9ca3af" }}> × {i.qty}</span>
                </span>
              </div>
            ))}

            {quote && (
              <div style={{ marginTop: 12 }}>
                <Row label="Subtotal" value={rupees(quote.amounts.subtotal)} />
                {quote.amounts.bulkDiscount > 0 && (
                  <Row label="Collector's discount"
                    value={`−${rupees(quote.amounts.bulkDiscount)}`} color="#15803d" />
                )}
                {quote.amounts.discount > 0 && (
                  <Row label={`Discount${coupon ? ` (${coupon})` : ""}`}
                    value={`−${rupees(quote.amounts.discount)}`} color="#15803d" />
                )}
                <Row label="Shipping"
                  value={quote.amounts.shipping > 0 ? rupees(quote.amounts.shipping) : "Free"} />
                <div style={{ borderTop: `2px solid ${C.forest}`, marginTop: 10, paddingTop: 10 }}>
                  <Row label="To pay" value={rupees(quote.amounts.total)} big />
                </div>
              </div>
            )}

            <button
              onClick={start}
              disabled={stage !== "form"}
              className="vs-btn vs-btn-primary"
              style={{ width: "100%", marginTop: 16, opacity: stage !== "form" ? .6 : 1 }}
            >
              {stage === "starting" ? "Just a moment…"
                : stage === "paying" ? "Payment window open…"
                : quote ? `Pay ${rupees(quote.amounts.total)}` : "Pay"}
            </button>

            <Link href="/store/cart" style={{ display: "block", textAlign: "center", marginTop: 12, fontSize: 13, color: "#6b7280" }}>
              Back to cart
            </Link>

            <p style={{ fontSize: 11.5, color: "#9ca3af", marginTop: 14, lineHeight: 1.6, textAlign: "center" }}>
              Payments are handled by Razorpay. We never see your card details.
            </p>
          </div>
        </div>
      </div>

      {stage === "paying" && order && (
        <StorePay
          order={order}
          customer={{ name: form.name, email: form.email, phone: form.phone }}
          onDone={onDone}
          onClose={onClose}
          onFail={onFail}
        />
      )}
    </StorePage>
  );
}

const AUTO = {
  name: "name", email: "email", phone: "tel",
  address1: "address-line1", address2: "address-line2",
  city: "address-level2", state: "address-level1", pincode: "postal-code",
};

const Row = ({ label, value, color, big }) => (
  <div style={{
    display: "flex", justifyContent: "space-between", gap: 10, padding: "5px 0",
    fontSize: big ? 17 : 14, fontWeight: big ? 800 : 500,
    color: color || (big ? C.forest : "#4b5563"),
  }}>
    <span>{label}</span><span>{value}</span>
  </div>
);

const card = {
  background: "#fff", borderRadius: 14, padding: 18,
  boxShadow: "0 2px 10px rgba(0,0,0,.05)",
};
const head = {
  fontSize: 13, fontWeight: 800, letterSpacing: .6, textTransform: "uppercase",
  color: "#9ca3af", margin: "0 0 14px",
};
const lbl = {
  display: "block", fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 5,
};
const inp = {
  width: "100%", padding: "10px 12px", borderRadius: 9,
  border: "1.5px solid #e5e7eb", outline: "none", fontSize: 14,
  fontFamily: "inherit", boxSizing: "border-box",
};
const line = {
  display: "flex", gap: 10, padding: "5px 0", fontSize: 14, color: "#4b5563",
};
const warn = {
  background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c",
  borderRadius: 10, padding: "12px 14px", marginBottom: 18, lineHeight: 1.6,
};
