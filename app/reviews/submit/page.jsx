"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";

/* ═══════════════════════════════════════════════════════════════
   PUBLIC REVIEW FORM — /reviews/submit

   WhatsApp group mein share karne layak link. Login nahi chahiye.

   ⚠️ Sab kuch mobile pehle socha gaya hai: ye link phone par hi
   khulega, group ke andar se. Star 44px ke tap target hain, photo
   ka apna preview hai, aur Submit poori chaudai ka.

   ⚠️ Yahan koi "approved" ka wada nahi kiya jaata. Review admin
   ke dekhne ke baad hi lagta hai, aur banda ko wahi bataya jaata
   hai — warna wo roz website par apna naam dhoondhta rahega.
   ═══════════════════════════════════════════════════════════════ */

const API = process.env.NEXT_PUBLIC_API_URL;

export default function SubmitReviewPage() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ name: "", eventSlug: "", review: "", consent: false });
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => {
    fetch(`${API}/api/reviews/events`)
      .then((r) => r.json())
      .then((d) => setEvents(d.events || []))
      .catch(() => {});   // list na mile to bhi form chale — event optional hai
  }, []);

  /* Preview ka blob URL chhodna zaroori hai, warna memory bharti
     rehti hai jab banda baar-baar photo badalta hai */
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const set = (k, v) => { setErr(""); setForm((f) => ({ ...f, [k]: v })); };

  const pickPhoto = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;

    /* Server par bhi yahi jaanch hai — ye sirf isliye ki banda ko
       5 MB upload karke "bahut badi hai" sunna na pade */
    if (f.size > 5 * 1024 * 1024) {
      setErr("That photo is larger than 5 MB. Please pick a smaller one.");
      e.target.value = "";
      return;
    }
    if (!/^image\//.test(f.type)) {
      setErr("Please choose a photo (JPG, PNG or WEBP).");
      e.target.value = "";
      return;
    }

    if (preview) URL.revokeObjectURL(preview);
    setErr("");
    setPhoto(f);
    setPreview(URL.createObjectURL(f));
  };

  const dropPhoto = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPhoto(null);
    setPreview("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr("");

    if (form.name.trim().length < 2) { setErr("Please tell us your name."); return; }
    if (!rating) { setErr("Please pick a star rating."); return; }
    if (form.review.trim().length < 10) { setErr("Please write a little more about your experience."); return; }

    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name.trim());
      fd.append("rating", String(rating));
      fd.append("review", form.review.trim());
      if (form.eventSlug) fd.append("eventSlug", form.eventSlug);
      fd.append("consent", form.consent ? "true" : "false");
      if (photo) fd.append("photo", photo);

      const res = await fetch(`${API}/api/reviews/submit`, { method: "POST", body: fd });
      const d = await res.json().catch(() => ({}));

      if (!res.ok || !d.success) {
        setErr(d.message || "We could not save your review. Please try again.");
        setBusy(false);
        return;
      }
      setDone(d);
    } catch {
      setErr("We could not reach the server. Please check your connection and try again.");
    }
    setBusy(false);
  };

  /* ── Shukriya ── */
  if (done) {
    return (
      <main className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-xl mx-auto px-4 pt-28 pb-16">
          <div className="bg-white rounded-3xl ring-1 ring-gray-200 overflow-hidden">
            <div className="bg-gradient-to-br from-red-600 to-red-800 text-white p-7 sm:p-9 text-center">
              <div className="text-5xl mb-3" aria-hidden="true">🙏</div>
              <h1 className="text-2xl sm:text-3xl font-black leading-tight">Thank you!</h1>
            </div>
            <div className="p-7 sm:p-9 text-center">
              <p className="text-[15px] text-gray-600 leading-relaxed">
                {done.duplicate
                  ? "We already have your review — thank you! It is waiting to be approved."
                  : "Your review has been sent to our team. Once it is approved it will appear on the Valley Run website."}
              </p>
              <p className="text-[13px] text-gray-400 mt-4 leading-relaxed">
                Reviews are checked by hand, so this can take a day or two.
              </p>
              <Link href="/"
                className="inline-block mt-7 px-7 py-3 rounded-xl bg-gray-900 text-white font-bold text-sm hover:bg-black transition">
                Back to Valley Run
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const starLabel = ["", "Not good", "Okay", "Good", "Great", "Excellent"][rating] || "";

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-xl mx-auto px-4 pt-24 sm:pt-28 pb-16">

        {/* ── Sir ── */}
        <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-gray-900 to-gray-800 text-white p-7 sm:p-9 mb-5">
          <div className="text-[11px] font-bold tracking-[2px] uppercase text-amber-300">
            Valley Run
          </div>
          <h1 className="text-2xl sm:text-3xl font-black mt-3 leading-tight">
            How was your run with us?
          </h1>
          <p className="text-white/70 text-sm mt-3 leading-relaxed">
            Tell us about your experience — your medal, the delivery, the whole thing.
            We read every one.
          </p>
        </div>

        <form onSubmit={submit} noValidate
          className="bg-white rounded-3xl ring-1 ring-gray-200 p-6 sm:p-8 space-y-6">

          {/* Naam */}
          <div>
            <label htmlFor="rv-name" className="block text-sm font-bold text-gray-800 mb-2">
              Your name <span className="text-red-600">*</span>
            </label>
            <input
              id="rv-name" value={form.name} maxLength={60}
              onChange={(e) => set("name", e.target.value)}
              placeholder="As you would like it shown"
              className="w-full px-4 py-3 rounded-xl border-[1.5px] border-gray-200 focus:border-gray-900 outline-none text-[15px]"
            />
          </div>

          {/* Stars — 44px tap target, mobile ke liye */}
          <div>
            <span className="block text-sm font-bold text-gray-800 mb-2">
              Your rating <span className="text-red-600">*</span>
            </span>
            <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n} type="button" role="radio" aria-checked={rating === n}
                  aria-label={`${n} star${n > 1 ? "s" : ""}`}
                  onClick={() => { setErr(""); setRating(n); }}
                  onMouseEnter={() => setHover(n)}
                  onMouseLeave={() => setHover(0)}
                  className="w-11 h-11 grid place-items-center text-[30px] leading-none transition-transform active:scale-90"
                  style={{ color: (hover || rating) >= n ? "#f59e0b" : "#d1d5db" }}
                >
                  ★
                </button>
              ))}
              {starLabel && (
                <span className="ml-2 text-[13px] font-semibold text-gray-500">{starLabel}</span>
              )}
            </div>
          </div>

          {/* Event */}
          <div>
            <label htmlFor="rv-event" className="block text-sm font-bold text-gray-800 mb-2">
              Which challenge did you run?
            </label>
            <select
              id="rv-event" value={form.eventSlug}
              onChange={(e) => set("eventSlug", e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-[1.5px] border-gray-200 focus:border-gray-900 outline-none text-[15px] bg-white"
            >
              <option value="">Select a challenge (optional)</option>
              {events.map((e) => (
                <option key={e.slug} value={e.slug}>{e.title}</option>
              ))}
            </select>
          </div>

          {/* Review */}
          <div>
            <label htmlFor="rv-text" className="block text-sm font-bold text-gray-800 mb-2">
              Your experience <span className="text-red-600">*</span>
            </label>
            <textarea
              id="rv-text" value={form.review} rows={5} maxLength={1200}
              onChange={(e) => set("review", e.target.value)}
              placeholder="What did you like? How was the medal and the delivery?"
              className="w-full px-4 py-3 rounded-xl border-[1.5px] border-gray-200 focus:border-gray-900 outline-none text-[15px] leading-relaxed resize-y"
            />
            <div className="text-right text-[11.5px] text-gray-400 mt-1">
              {form.review.length}/1200
            </div>
          </div>

          {/* Photo */}
          <div>
            <span className="block text-sm font-bold text-gray-800 mb-1">
              Add a photo <span className="font-medium text-gray-400">(optional)</span>
            </span>
            <p className="text-[12.5px] text-gray-500 mb-2.5 leading-relaxed">
              Your medal, certificate or a photo from your run.
            </p>

            {preview ? (
              <div className="relative inline-block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Your photo"
                  className="w-32 h-32 rounded-2xl object-cover ring-1 ring-gray-200" />
                <button type="button" onClick={dropPhoto}
                  aria-label="Remove photo"
                  className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-gray-900 text-white text-sm font-bold grid place-items-center shadow-lg">
                  ✕
                </button>
              </div>
            ) : (
              <label className="flex items-center justify-center gap-2 w-full py-5 rounded-2xl border-[1.5px] border-dashed border-gray-300 text-gray-500 text-sm font-semibold cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition">
                <span aria-hidden="true">📷</span> Choose a photo
                <input ref={fileRef} type="file" accept="image/*" onChange={pickPhoto} className="hidden" />
              </label>
            )}
          </div>

          {/* Ijazat */}
          <label className="flex items-start gap-3 rounded-2xl bg-gray-50 p-4 cursor-pointer">
            <input
              type="checkbox" checked={form.consent}
              onChange={(e) => set("consent", e.target.checked)}
              className="mt-0.5 w-5 h-5 shrink-0 accent-red-600"
            />
            <span className="text-[13.5px] text-gray-700 leading-relaxed">
              I allow ValleyRun to display my review publicly on its website and
              social media.
              {/* ⚠️ Saaf likhna zaroori hai. Bina tick kiye review
                  kabhi public nahi hota — backend bhi approve hi
                  nahi karne deta. Banda ko pehle se pata hona
                  chahiye, baad mein nahi. */}
              <span className="block text-[12px] text-gray-400 mt-1">
                Without this we will still read your review, but we cannot
                publish it.
              </span>
            </span>
          </label>

          {err && (
            <div role="alert" className="rounded-xl bg-red-50 ring-1 ring-red-200 px-4 py-3 text-[13.5px] text-red-700 leading-relaxed">
              {err}
            </div>
          )}

          <button type="submit" disabled={busy}
            className="w-full py-4 rounded-xl bg-red-600 disabled:bg-gray-300 text-white font-black text-[15px] tracking-wide hover:bg-red-700 transition">
            {busy ? "Sending…" : "Submit My Review"}
          </button>

          <p className="text-[12px] text-gray-400 text-center leading-relaxed">
            Reviews are checked by our team before they appear on the website.
            We never publish your phone number or email address.
          </p>
        </form>
      </div>
    </main>
  );
}
