"use client";

import { useEffect, useState } from "react";

/* Premium Race Kit ke reviews.
 *
 * ── Ek usool jo poore component mein nibhaya gaya hai ──
 *
 * Yahan sirf wahi review aata hai jo kisi ne is package ko
 * khareedne ke BAAD likha ho, aur admin ne padh liya ho. Server
 * hi ye tay karta hai — ye component kuch nahi chhanta.
 *
 * Homepage ke testimonials yahan NAHI aate. Unme na event hai na
 * koi purchase; unhe "Verified" badge ke saath T-shirt ke page par
 * dikhana seedha jhooth hota. Wo neeche apne alag section mein
 * hain, apne naam ke saath.
 *
 * Ek bhi review na ho to hum khaali jagah dikhate hain — banane
 * nahi baithte.
 */

const API = process.env.NEXT_PUBLIC_API_URL;

const Stars = ({ n = 0, size = 14 }) => (
  <span aria-label={`${n} out of 5`} style={{ letterSpacing: 1 }}>
    {[1, 2, 3, 4, 5].map((i) => (
      <span key={i} style={{ fontSize: size, color: i <= n ? "#f59e0b" : "#e5e7eb" }}>★</span>
    ))}
  </span>
);

const fmtDate = (d) => {
  try {
    return new Date(d).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
    });
  } catch { return ""; }
};

export default function KitReviews({ slug, packageId }) {
  const [data, setData]   = useState(null);
  const [busy, setBusy]   = useState(false);
  const [open, setOpen]   = useState(false);
  const [rating, setRating] = useState(0);
  const [text, setText]   = useState("");
  const [msg, setMsg]     = useState("");
  const [err, setErr]     = useState("");

  const load = async () => {
    try {
      /* Token ho to bhejte hain — usi se server batata hai ki ye
         banda review likh sakta hai ya nahi. Na ho to bhi page
         khulta hai, bas form nahi dikhta. */
      const token = typeof window !== "undefined"
        ? localStorage.getItem("userToken") || localStorage.getItem("token") || ""
        : "";

      const res = await fetch(`${API}/api/kit-reviews/${slug}/${packageId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setData(await res.json());
    } catch {
      setData({ success: false, reviews: [], count: 0 });
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [slug, packageId]);

  const submit = async () => {
    setErr(""); setMsg("");
    if (rating < 1)       { setErr("Please pick a rating."); return; }
    if (text.trim().length < 10) { setErr("Please write at least a line or two."); return; }

    setBusy(true);
    try {
      const token = localStorage.getItem("userToken") || localStorage.getItem("token") || "";
      const res = await fetch(`${API}/api/kit-reviews/${slug}/${packageId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ rating, text: text.trim() }),
      });
      const j = await res.json();
      if (j.success) { setMsg(j.message); setOpen(false); setText(""); setRating(0); load(); }
      else setErr(j.message || "Could not save your review.");
    } catch {
      setErr("Could not save your review. Please try again.");
    }
    setBusy(false);
  };

  if (!data) {
    return (
      <div className="py-10">
        <div className="h-5 w-48 bg-gray-100 rounded animate-pulse mb-4" />
        <div className="h-24 bg-gray-50 rounded-2xl animate-pulse" />
      </div>
    );
  }

  const reviews = data.reviews || [];

  return (
    <section className="py-10 border-t border-gray-100">
      <div className="flex items-start justify-between gap-4 flex-wrap mb-1">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-gray-900">
            WHAT OUR RUNNERS SAY
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Real experiences from the Valley Run community.
          </p>
        </div>

        {data.count > 0 && (
          <div className="text-right shrink-0">
            <div className="flex items-center gap-2 justify-end">
              <Stars n={Math.round(data.average)} size={16} />
              <span className="font-extrabold text-gray-900">{data.average}</span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              {data.count} verified {data.count === 1 ? "review" : "reviews"}
            </p>
          </div>
        )}
      </div>

      {msg && (
        <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          {msg}
        </div>
      )}

      {/* ── Apna review ── */}
      {data.canWrite && !open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-5 px-5 py-2.5 rounded-full border-2 border-gray-900 text-gray-900
                     font-bold text-sm hover:bg-gray-900 hover:text-white transition"
        >
          Write your review
        </button>
      )}

      {data.mine && (
        <div className="mt-5 rounded-2xl border border-gray-200 bg-gray-50 p-4">
          <p className="text-sm font-bold text-gray-900 mb-1">
            Your review — {data.mine.status === "approved"
              ? "published"
              : data.mine.status === "rejected"
                ? "not published"
                : "waiting to be read"}
          </p>
          <Stars n={data.mine.rating} />
          <p className="text-sm text-gray-600 mt-2 leading-relaxed">{data.mine.text}</p>
          {data.mine.note && (
            <p className="text-sm text-gray-500 mt-2 italic">{data.mine.note}</p>
          )}
        </div>
      )}

      {open && (
        <div className="mt-5 rounded-2xl border-2 border-gray-200 p-5">
          <p className="font-bold text-gray-900 mb-3">How was your Race Kit?</p>

          <div className="flex gap-1 mb-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => setRating(i)}
                aria-label={`${i} star${i > 1 ? "s" : ""}`}
                className="text-3xl leading-none"
                style={{ color: i <= rating ? "#f59e0b" : "#e5e7eb" }}
              >
                ★
              </button>
            ))}
          </div>

          <textarea
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={2000}
            placeholder="Fit, fabric, how it felt on your run…"
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 outline-none
                       focus:border-gray-400 text-sm"
          />

          {err && <p className="text-sm text-red-600 mt-2">{err}</p>}

          <div className="flex gap-2 mt-3">
            <button
              type="button"
              onClick={submit}
              disabled={busy}
              className="px-6 py-2.5 rounded-full bg-gray-900 text-white font-bold text-sm
                         disabled:bg-gray-300"
            >
              {busy ? "Sending…" : "Submit review"}
            </button>
            <button
              type="button"
              onClick={() => { setOpen(false); setErr(""); }}
              className="px-5 py-2.5 rounded-full border-2 border-gray-200 font-bold text-sm text-gray-600"
            >
              Cancel
            </button>
          </div>

          <p className="text-xs text-gray-400 mt-3">
            Your review is read by our team before it appears here.
          </p>
        </div>
      )}

      {/* ── Reviews ── */}
      {reviews.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 p-8 text-center">
          <p className="text-base font-bold text-gray-800">
            Be among the first to share your Premium Race Kit experience.
          </p>
          <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto leading-relaxed">
            Reviews here come only from runners who bought this kit, so there is
            nothing to show until the first kits are out running.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid sm:grid-cols-2 gap-4">
          {reviews.map((r) => (
            <article key={r.id} className="rounded-2xl border border-gray-200 p-5 bg-white">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-gray-900 truncate">{r.name}</p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold
                                   text-green-700 bg-green-50 border border-green-200
                                   px-2 py-0.5 rounded-full mt-1">
                    ✓ Verified purchase
                  </span>
                </div>
                {r.tshirtSize && (
                  <span className="shrink-0 text-xs font-bold text-gray-500 bg-gray-50
                                   border border-gray-200 px-2 py-1 rounded-lg">
                    Size {r.tshirtSize}
                  </span>
                )}
              </div>

              <div className="mt-3"><Stars n={r.rating} /></div>

              <p className="text-sm text-gray-700 mt-2 leading-relaxed whitespace-pre-line">
                {r.text}
              </p>

              {r.photo && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={r.photo}
                  alt=""
                  className="mt-3 rounded-xl w-full max-h-64 object-cover border border-gray-100"
                />
              )}

              <p className="text-xs text-gray-400 mt-3">{fmtDate(r.date)}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
