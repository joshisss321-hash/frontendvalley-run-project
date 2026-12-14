"use client";

import { useState } from "react";

/* Premium Race Kit ke FAQ.
 *
 * ── Yahan koi vaada nahi gadha gaya ──
 *
 * Dispatch, delivery, wapsi — in sab ke jawab event ke apne
 * configured data se bante hain. Jahan wo nahi hai, wahan hum
 * tareekh ya "7 din mein" jaisa kuch likhte hi nahi; saaf likha
 * hai ki activity verify hone ke baad bhejte hain, jo sach hai
 * aur jo site pehle se karti hai.
 *
 * Wapsi/exchange ki policy maine nahi likhi, kyunki wo hai hi
 * nahi. Usse jhootha jawab dena support par aakar phatta hai.
 */

const Item = ({ q, a, open, onClick }) => (
  <div className="border-b border-gray-100 last:border-0">
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      className="w-full flex items-center justify-between gap-4 text-left py-4"
    >
      <span className="font-semibold text-gray-900 text-[15px]">{q}</span>
      <span
        className="shrink-0 text-gray-400 text-xl leading-none transition-transform"
        style={{ transform: open ? "rotate(45deg)" : "none" }}
        aria-hidden="true"
      >
        +
      </span>
    </button>
    {open && (
      <div className="pb-4 -mt-1 text-sm text-gray-600 leading-relaxed">{a}</div>
    )}
  </div>
);

export default function KitFaq({ pkg, event }) {
  const [open, setOpen] = useState(0);

  const label  = pkg?.label || "Premium Race Kit";
  const sizes  = (pkg?.sizes || []).filter((s) => s.inStock).map((s) => s.label);
  const chart  = pkg?.product?.sizeChartImage || "";
  const fabric = pkg?.product?.fabric || "";

  const items = [
    {
      q: "What is included in the Premium Race Kit?",
      a: (
        <>
          Your finisher medal, the event T-shirt, your e-certificate, your BIB
          number and a place on the leaderboard — the same as Medal Only, plus
          the T-shirt.
        </>
      ),
    },
    {
      q: "Does the package include the event medal?",
      a: <>Yes. {label} is the medal <em>and</em> the T-shirt, not the T-shirt on its own.</>,
    },
    {
      q: "How do I choose my T-shirt size?",
      a: (
        <>
          Pick your size on this page before you continue to registration.
          {sizes.length > 0 && <> Right now {sizes.join(", ")} {sizes.length === 1 ? "is" : "are"} in stock.</>}
          {" "}Sizes that are sold out cannot be selected.
          {fabric && <> The fabric is {fabric}.</>}
        </>
      ),
    },
    chart && {
      q: "Can I see the size chart?",
      a: (
        <>
          Yes —{" "}
          <a href={chart} target="_blank" rel="noopener noreferrer"
             className="font-bold text-red-600 underline underline-offset-2">
            open the size chart
          </a>
          . Measure a T-shirt you already wear and compare, it is the most
          reliable way.
        </>
      ),
    },
    {
      q: "When will my medal and T-shirt be dispatched?",
      a: (
        <>
          Both are dispatched together after your activity is submitted and
          verified — one parcel, not two. We do not ship before verification,
          so the date depends on when you submit your run.
          {event?.dates && <> The run window for this event is {event.dates}.</>}
        </>
      ),
    },
    {
      q: "How can I track my order?",
      a: (
        <>
          Log in at{" "}
          <a href="/profile" className="font-bold text-red-600 underline underline-offset-2">
            your profile
          </a>
          . Your BIB, package, size and dispatch status are all on your event
          card, and the tracking ID and courier appear there under Medal
          Tracking once the parcel leaves.
        </>
      ),
    },
    {
      q: "Can I participate from anywhere in India?",
      a: (
        <>
          Yes. Run wherever you like — park, road or treadmill — and submit your
          GPS screenshot. Shipping is free across India.
        </>
      ),
    },
    {
      q: "How do I submit my activity proof?",
      a: (
        <>
          Once registration closes, the Submit Activity option opens on the
          event page and on your profile. Add your distance, finish time and a
          screenshot from Strava, Nike Run Club, Garmin or Google Fit.
        </>
      ),
    },
  ].filter(Boolean);

  return (
    <section className="py-10 border-t border-gray-100">
      <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-gray-900 mb-1">
        QUESTIONS, ANSWERED
      </h2>
      <p className="text-sm text-gray-500 mb-4">
        Anything else, our team is a call away.
      </p>

      <div className="rounded-2xl border border-gray-200 px-5">
        {items.map((it, i) => (
          <Item
            key={it.q}
            q={it.q}
            a={it.a}
            open={open === i}
            onClick={() => setOpen(open === i ? -1 : i)}
          />
        ))}
      </div>
    </section>
  );
}
