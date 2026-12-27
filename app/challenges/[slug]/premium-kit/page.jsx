"use client";

import { useEffect, useState, useCallback } from "react";
import KitImage from "../../../components/KitImage";
import { useParams, useRouter } from "next/navigation";
import Navbar from "../../../components/Navbar";
import KitReviews from "./KitReviews";
import KitFaq from "./KitFaq";

/* Premium Race Kit ka product page.
 *
 * ── Ye page registration ka naya raasta NAHI hai ──
 *
 * Yahan sirf dekhna aur size chunna hota hai. "Continue to
 * registration" dabate hi banda wahi purana form kholta hai
 * (/challenges/[slug]/register), sirf package aur size URL mein
 * saath le jaata hai. Na doosra form, na doosra Razorpay, na
 * doosra payment verify.
 *
 * Daam yahan sirf dikhane ke liye hai. Server apne DB se khud
 * lagata hai — URL badal kar koi sasta nahi khareed sakta, use
 * seedha mana mil jaata hai.
 *
 * ── Package na ho to? ──
 *
 * Flag band ho, ya event par kit set na ho, to ye page khud
 * event page par bhej deta hai. Khaali "not found" dikhana bande
 * ko atka deta hai.
 */

const API = process.env.NEXT_PUBLIC_API_URL;
const rupees = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

export default function PremiumKitPage() {
  const { slug } = useParams();
  const router   = useRouter();

  const [loading, setLoading] = useState(true);
  const [event, setEvent]     = useState(null);
  const [pkg, setPkg]         = useState(null);
  const [medalPrice, setMedalPrice] = useState(0);

  const [size, setSize]   = useState("");
  /* Kaunsa design. Khali string ek ASLI id hai (pehla design),
     isliye "chuna hi nahi" ke liye null rakha hai. */
  const [designId, setDesignId] = useState(null);
  const [shot, setShot]   = useState(0);
  const [zoom, setZoom]   = useState(false);
  const [chart, setChart] = useState(false);
  const [shake, setShake] = useState(false);

  const load = useCallback(async () => {
    try {
      const res  = await fetch(`${API}/api/events/${slug}`);
      const data = await res.json();
      if (!data.success) { router.replace("/challenges"); return; }

      const list = Array.isArray(data.packages) ? data.packages : [];
      const kit  = list.find((p) => p.requiresSize && p.buyable !== false);

      if (!kit) {
        /* Kit hai hi nahi — bande ko event page par bhej do, khali
           page par chhodne se behtar */
        router.replace(`/challenges/${slug}`);
        return;
      }

      setEvent(data.event);
      setPkg(kit);
      /* Pehla design pehle se chuna hua — ek hi design ho to banda
         ko kuch chunna hi nahi padta */
      setDesignId((kit.designs || [])[0]?.id ?? "");
      setMedalPrice(list.find((p) => p.id === "medal-only")?.price || 0);
      setLoading(false);
    } catch {
      router.replace("/challenges");
    }
  }, [slug, router]);

  useEffect(() => { load(); }, [load]);

  /* Keyboard — gallery aur overlays */
  useEffect(() => {
    const images = pkg?.product?.images?.filter((i) => i.url) || [];
    const onKey = (e) => {
      if (e.key === "Escape") { setZoom(false); setChart(false); }
      if (!images.length || zoom === false) return;
      if (e.key === "ArrowRight") setShot((s) => (s + 1) % images.length);
      if (e.key === "ArrowLeft")  setShot((s) => (s - 1 + images.length) % images.length);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [pkg, zoom]);

  const go = () => {
    if (!size) {
      /* Chup-chaap kuch na karna sabse buri baat hoti — banda
         sochta hai button toota hua hai. Size wale hisse par le
         jaate hain aur use hila dete hain. */
      setShake(true);
      setTimeout(() => setShake(false), 700);
      document.getElementById("kit-sizes")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    router.push(
      `/challenges/${slug}/register?package=${encodeURIComponent(pkg.id)}` +
      `&design=${encodeURIComponent(design?.id ?? "")}` +
      `&size=${encodeURIComponent(size)}`
    );
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid lg:grid-cols-2 gap-10">
            <div className="aspect-square rounded-3xl bg-gray-100 animate-pulse" />
            <div className="space-y-4 pt-4">
              <div className="h-4 w-32 bg-gray-100 rounded animate-pulse" />
              <div className="h-8 w-3/4 bg-gray-100 rounded animate-pulse" />
              <div className="h-20 bg-gray-50 rounded-2xl animate-pulse" />
              <div className="h-12 w-40 bg-gray-100 rounded-full animate-pulse" />
            </div>
          </div>
        </main>
      </>
    );
  }

  const prod    = pkg.product || {};
  /* Server har design ke saath uski apni sizes bhejta hai. Purane
     payload mein `designs` hai hi nahi — tab `product` aur `sizes`
     se ek design bana lete hain, taaki page waise hi chale. */
  const designs = (pkg.designs || []).length
    ? pkg.designs
    : [{ id: "", name: prod.title || pkg.label,
         description: prod.description || "",
         images: (prod.images || []).filter((i) => i.url),
         sizes: pkg.sizes || [] }];

  const design = designs.find((d) => d.id === designId) || designs[0];
  const images = design?.images || [];
  const sizes  = design?.sizes  || [];
  const extra  = medalPrice > 0 ? pkg.price - medalPrice : 0;
  const view   = (v) => (v === "front" ? "Front" : v === "back" ? "Back" : "");

  return (
    <>
      <Navbar />

      <style>{`
        @keyframes vrk-shake {
          0%,100%{transform:translateX(0)} 20%{transform:translateX(-6px)}
          40%{transform:translateX(6px)} 60%{transform:translateX(-4px)} 80%{transform:translateX(4px)}
        }
        .vrk-shake{animation:vrk-shake .55s ease}
        @media (prefers-reduced-motion: reduce){ .vrk-shake{animation:none} }
      `}</style>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-32 lg:pb-16">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-400 mb-5 flex items-center gap-2 flex-wrap">
          <button onClick={() => router.push("/challenges")} className="hover:text-gray-700">
            Challenges
          </button>
          <span aria-hidden="true">/</span>
          <button onClick={() => router.push(`/challenges/${slug}`)} className="hover:text-gray-700">
            {event?.title}
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-gray-700 font-medium">Premium Race Kit</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* ══ LEFT — gallery ══ */}
          <div className="lg:sticky lg:top-24">
            <div
              className="relative rounded-3xl overflow-hidden bg-gray-50 border border-gray-100 cursor-zoom-in"
              onClick={() => images.length && setZoom(true)}
            >
              {images.length ? (
                <>
                  <KitImage
                    src={images[shot]?.url}
                    alt={images[shot]?.alt || prod.title || pkg.label}
                    className="w-full aspect-square object-cover"
                    label="Photo coming soon"
                  />
                  {view(images[shot]?.view) && (
                    <span className="absolute bottom-4 left-4 bg-black/70 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                      {view(images[shot].view)}
                    </span>
                  )}
                  {images.length > 1 && (
                    <span className="absolute bottom-4 right-4 bg-black/70 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                      {shot + 1} / {images.length}
                    </span>
                  )}
                </>
              ) : (
                <div className="w-full aspect-square grid place-items-center text-gray-300 text-sm">
                  No photo yet
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2.5 mt-3 overflow-x-auto pb-1">
                {images.map((im, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setShot(i)}
                    aria-label={`Photo ${i + 1}${view(im.view) ? ` — ${view(im.view)}` : ""}`}
                    className={`shrink-0 w-[72px] h-[72px] rounded-2xl overflow-hidden border-2 transition
                      ${i === shot ? "border-gray-900" : "border-transparent opacity-60 hover:opacity-100"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <KitImage src={im.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ══ RIGHT — details ══ */}
          <div>
            <p className="text-[11px] font-extrabold tracking-[0.18em] text-red-600 mb-2">
              {pkg.badge || "VALLEY RUN PREMIUM RACE KIT"}
            </p>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 leading-snug">
              {design?.name || prod.title || pkg.label}
            </h1>
            <p className="text-gray-500 mt-1.5">{event?.title}</p>

            <div className="flex items-baseline gap-3 mt-5">
              <span className="text-3xl font-extrabold text-gray-900">{rupees(pkg.price)}</span>
              {extra > 0 && (
                <span className="text-sm text-gray-500">
                  {rupees(extra)} more than Medal Only
                </span>
              )}
            </div>

            {(prod.description || pkg.description) && (
              <p className="text-[15px] text-gray-600 leading-relaxed mt-4">
                {prod.description || pkg.description}
              </p>
            )}

            {/* Kya-kya milta hai */}
            <ul className="mt-5 space-y-2 text-[15px] text-gray-700">
              <li className="flex gap-2.5"><span className="text-gray-900">✓</span> Premium metal finisher medal</li>
              <li className="flex gap-2.5"><span className="text-gray-900">✓</span> {prod.title || "Event T-shirt"}</li>
              <li className="flex gap-2.5"><span className="text-gray-900">✓</span> Digital certificate &amp; BIB number</li>
              <li className="flex gap-2.5"><span className="text-gray-900">✓</span> Free shipping across India</li>
            </ul>

            {/* Sirf wahi jo admin ne bhara — kuch gadha nahi gaya */}
            {(prod.fabric || prod.care || (prod.colours || []).length > 0) && (
              <dl className="mt-6 rounded-2xl border border-gray-200 divide-y divide-gray-100">
                {prod.fabric && (
                  <div className="flex gap-4 px-4 py-3 text-sm">
                    <dt className="text-gray-500 w-24 shrink-0">Fabric</dt>
                    <dd className="text-gray-900 font-medium">{prod.fabric}</dd>
                  </div>
                )}
                {(prod.colours || []).length > 0 && (
                  <div className="flex gap-4 px-4 py-3 text-sm">
                    <dt className="text-gray-500 w-24 shrink-0">Colour</dt>
                    <dd className="text-gray-900 font-medium">{prod.colours.join(", ")}</dd>
                  </div>
                )}
                {prod.care && (
                  <div className="flex gap-4 px-4 py-3 text-sm">
                    <dt className="text-gray-500 w-24 shrink-0">Care</dt>
                    <dd className="text-gray-900 font-medium">{prod.care}</dd>
                  </div>
                )}
              </dl>
            )}

            {/* ══ Design ══
                Ek hi design ho to kuch nahi dikhta — ek cheez ke
                liye "chuniye" poochhna bekaar ki rukawat hai. */}
            {designs.length > 1 && (
              <div className="mt-7">
                <p className="font-bold text-gray-900 mb-3">Choose your design</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {designs.map((d) => {
                    const on = d.id === design?.id;
                    return (
                      <button
                        key={d.id || "first"}
                        type="button"
                        onClick={() => {
                          setDesignId(d.id);
                          /* Design badla to purani size ab shayad is
                             design mein hai hi nahi — saaf kar do,
                             warna banda aisi size kharidne chalega
                             jo maujood nahi. */
                          setSize("");
                          setShot(0);
                        }}
                        aria-pressed={on}
                        className={`text-left rounded-2xl border-2 overflow-hidden transition
                          ${on ? "border-gray-900" : "border-gray-200 hover:border-gray-400"}`}
                      >
                        <span className="block aspect-square bg-gray-50">
                          {d.images?.[0]?.url && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <KitImage src={d.images[0].url} alt={d.name}
                                 className="w-full h-full object-cover" />
                          )}
                        </span>
                        <span className={`block px-3 py-2 text-sm font-bold
                          ${on ? "bg-gray-900 text-white" : "text-gray-800"}`}>
                          {d.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ══ Size ══ */}
            <div id="kit-sizes" className={`mt-7 ${shake ? "vrk-shake" : ""}`}>
              <div className="flex items-center justify-between mb-3">
                <p className="font-bold text-gray-900">
                  Select your size {!size && <span className="text-red-600">*</span>}
                </p>
                {prod.sizeChartImage && (
                  <button
                    type="button"
                    onClick={() => setChart(true)}
                    className="text-sm font-bold text-red-600 underline underline-offset-2"
                  >
                    Size guide
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                {sizes.map((s) => {
                  const out = !s.inStock;
                  const on  = size === s.label;
                  return (
                    <button
                      key={s.label}
                      type="button"
                      disabled={out}
                      onClick={() => setSize(s.label)}
                      aria-pressed={on}
                      className={`min-w-[64px] px-4 py-3 rounded-xl border-2 font-bold text-sm transition
                        ${out
                          ? "border-gray-100 text-gray-300 line-through cursor-not-allowed bg-gray-50"
                          : on
                            ? "border-gray-900 bg-gray-900 text-white"
                            : "border-gray-200 text-gray-800 hover:border-gray-400"}`}
                    >
                      {s.label}
                      {!out && s.left ? (
                        <span className={`block text-[10px] font-bold mt-0.5 ${on ? "text-white/75" : "text-amber-600"}`}>
                          {s.left} left
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {sizes.some((s) => !s.inStock) && (
                <p className="text-xs text-gray-400 mt-2.5">Struck-out sizes are sold out.</p>
              )}
            </div>

            {/* ══ Summary ══ */}
            <div className="mt-7 rounded-2xl bg-gray-50 border border-gray-200 p-5">
              <h3 className="text-[11px] uppercase tracking-[0.14em] text-gray-400 font-bold mb-3">
                Your package
              </h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-gray-500">Event</dt>
                  <dd className="text-gray-900 font-semibold text-right">{event?.title}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-gray-500">Package</dt>
                  <dd className="text-gray-900 font-semibold text-right">{pkg.label}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-gray-500">T-shirt</dt>
                  <dd className="text-gray-900 font-semibold text-right">
                    {design?.name || prod.title || "Event T-shirt"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-gray-500">Size</dt>
                  <dd className={`font-semibold text-right ${size ? "text-gray-900" : "text-gray-400"}`}>
                    {size || "Not selected"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 pt-2 mt-1 border-t border-gray-200">
                  <dt className="font-bold text-gray-900">Total</dt>
                  <dd className="font-extrabold text-gray-900 text-lg">{rupees(pkg.price)}</dd>
                </div>
              </dl>
              <p className="text-xs text-gray-400 mt-3 leading-relaxed">
                Any coupon or referral code is applied on the next step. The final
                amount is always confirmed by our server before payment.
              </p>
            </div>

            {/* Desktop CTA */}
            <div className="hidden lg:flex gap-3 mt-6">
              <button
                type="button"
                onClick={go}
                className={`flex-1 py-4 rounded-full font-bold text-base transition
                  ${size ? "bg-gray-900 text-white hover:bg-black" : "bg-gray-200 text-gray-500"}`}
              >
                {size ? "CONTINUE TO REGISTRATION →" : "SELECT A SIZE TO CONTINUE"}
              </button>
              <button
                type="button"
                onClick={() => router.push(`/challenges/${slug}`)}
                className="px-7 rounded-full border-2 border-gray-200 hover:border-gray-400 font-bold text-gray-600"
              >
                Back
              </button>
            </div>
          </div>
        </div>

        <KitReviews slug={slug} packageId={pkg.id} />
        <KitFaq pkg={pkg} event={event} />

        <p className="text-center text-xs text-gray-400 pb-4">
          🔒 Secure payment via Razorpay on the next step
        </p>
      </main>

      {/* ══ Mobile sticky CTA ══ */}
      {/* Daayin taraf 84px khali chhoda hai — site ka chat bubble
          wahin baithta hai (x=299, 56px chauda). Bina iske button ka
          aakhri 61px us bubble ke neeche chala jaata tha: banda
          "Continue" dabata aur chat khul jaati. */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur
                      border-t border-gray-200 pl-4 py-3 flex items-center gap-3"
           style={{
             paddingRight: "84px",
             paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
           }}>
        <div className="min-w-0">
          <p className="font-extrabold text-gray-900 leading-tight">{rupees(pkg.price)}</p>
          <p className="text-[11px] text-gray-500 truncate">
            {size ? `Size ${size}` : "Select a size"}
          </p>
        </div>
        <button
          type="button"
          onClick={go}
          className={`flex-1 py-3.5 rounded-full font-bold text-sm transition
            ${size ? "bg-gray-900 text-white" : "bg-gray-200 text-gray-500"}`}
        >
          {size ? "Continue →" : "Select a size"}
        </button>
      </div>

      {/* ══ Zoom ══ */}
      {zoom && images.length > 0 && (
        <div
          className="fixed inset-0 z-[80] bg-black/90 grid place-items-center p-4 cursor-zoom-out"
          onClick={() => setZoom(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Photo"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <KitImage src={images[shot]?.url} alt={images[shot]?.alt || ""}
               className="max-w-full max-h-full object-contain" />
          {images.length > 1 && (
            <p className="absolute bottom-6 text-white/70 text-sm">
              {shot + 1} / {images.length} — use ← → to browse
            </p>
          )}
        </div>
      )}

      {/* ══ Size guide ══ */}
      {chart && prod.sizeChartImage && (
        <div
          className="fixed inset-0 z-[80] bg-black/70 grid place-items-center p-4"
          onClick={() => setChart(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Size guide"
        >
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
               onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
              <p className="font-bold text-gray-900">Size guide</p>
              <button type="button" onClick={() => setChart(false)} aria-label="Close"
                      className="w-9 h-9 grid place-items-center rounded-full hover:bg-gray-100 text-gray-500 text-xl">
                ×
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={prod.sizeChartImage} alt="Size guide" className="w-full" />
            <p className="text-xs text-gray-500 px-5 py-4 leading-relaxed">
              Measure a T-shirt you already wear and compare — it is the most
              reliable way to pick a size.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
