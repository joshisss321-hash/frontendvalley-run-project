"use client";

import { useEffect, useRef } from "react";

/* Razorpay ka modal — Valley Store ke liye.

   Apni file isliye, `PaymentBox.jsx` ko chhue bina: wo live event
   registration ka hissa hai aur roz chalti hai. Ek hi file dono
   jagah use karne ka matlab hota ki store ki har choti galti
   registration ko le doobe.

   ⚠️ Yahan "payment ho gaya" ka faisla NAHI hota. Modal ka jawab
   sirf server ko bheja jaata hai (`/api/store/verify`), aur wahi
   signature jaanch kar tay karta hai. Agar koi is page ka JS badal
   kar `onDone` khud bula de to bhi kuch nahi hota — server ke bina
   order paid nahi hota.

   Aur agar shopper modal band kar de to turant `/cancel` jaata
   hai, taaki jo maal roka gaya tha wo 20 minute atka na rahe. */

const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

const loadScript = () =>
  new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);

    const existing = document.querySelector(`script[src="${SCRIPT}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const s = document.createElement("script");
    s.src = SCRIPT;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

/**
 * @param order     backend ka jawab: { id, amount, currency }
 * @param customer  { name, email, phone }
 * @param onDone    (payload) => void  — verify ke liye
 * @param onClose   () => void         — modal band hua, kuch nahi hua
 * @param onFail    (msg) => void
 */
export default function StorePay({ order, customer, onDone, onClose, onFail, onReady }) {
  const opened = useRef(false);

  useEffect(() => {
    if (!order?.id || opened.current) return;
    opened.current = true;

    (async () => {
      const ok = await loadScript();
      if (!ok) {
        onFail?.("Could not load the payment window. Please check your connection and try again.");
        return;
      }

      const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!key) {
        /* Saaf error, chup-chaap toota hua modal nahi */
        onFail?.("Payments are not set up right now. Please contact us.");
        return;
      }

      const rzp = new window.Razorpay({
        key,
        amount: order.amount,
        currency: order.currency || "INR",
        order_id: order.id,
        name: "Valley Store",
        description: "The Himalayan Collection",
        prefill: {
          name: customer?.name || "",
          email: customer?.email || "",
          contact: customer?.phone || "",
        },
        theme: { color: "#14532d" },

        handler: (res) => onDone?.(res),

        modal: {
          ondismiss: () => onClose?.(),
          escape: true,
        },
      });

      rzp.on("payment.failed", (e) => {
        onFail?.(e?.error?.description || "The payment did not go through.");
      });

      onReady?.();
      rzp.open();
    })();
    // eslint-disable-next-line
  }, [order?.id]);

  return null;
}
