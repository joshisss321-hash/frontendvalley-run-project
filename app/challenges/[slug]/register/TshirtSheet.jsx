"use client";

import { useEffect, useState } from "react";
import KitImage from "../../../components/KitImage";

/* T-shirt dekhne aur size chunne ki sheet.
 *
 * Yahan ek usool poori tarah se nibhaya gaya hai: **jo admin ne nahi
 * bhara wo dikhta hi nahi.** Fabric, GSM, material, dhone ka tareeka,
 * rang, size chart — in sab ki line tabhi aati hai jab wo sach mein
 * bhari gayi ho.
 *
 * Wajah seedhi hai: kapde ke baare mein jhooth likhna sabse mehnga
 * jhooth hota hai. "240 GSM cotton" likh diya aur nikla kuch aur, to
 * wapsi, jhagda, aur bharosa teeno jaate hain. Khali chhod dena isse
 * kaafi behtar hai.
 */

const rupees = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

export default function TshirtSheet({ pkg, size = "", onClose, onPick }) {
  const [chosen, setChosen] = useState(size);
  const [shot, setShot]     = useState(0);
  const [zoom, setZoom]     = useState(false);

  const images = (pkg.product?.images || []).filter((i) => i.url);
  const sizes  = pkg.sizes || [];
  const prod   = pkg.product || {};

  /* Escape se band ho, aur peechhe ka page scroll na kare */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") { zoom ? setZoom(false) : onClose(); }
      if (e.key === "ArrowRight") setShot((s) => (s + 1) % Math.max(1, images.length));
      if (e.key === "ArrowLeft")  setShot((s) => (s - 1 + images.length) % Math.max(1, images.length));
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose, images.length, zoom]);

  const label = (v) =>
    v === "front" ? "Front" : v === "back" ? "Back" : "";

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center
                 bg-black/60 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={pkg.label}
    >
      <div
        className="bg-white w-full sm:max-w-lg max-h-[92vh] overflow-y-auto
                   rounded-t-3xl sm:rounded-3xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-gray-100
                        px-5 py-3 flex items-center justify-between z-10">
          <div className="min-w-0">
            <p className="font-extrabold text-gray-900 truncate">
              {prod.title || pkg.label}
            </p>
            <p className="text-sm text-red-600 font-bold">{rupees(pkg.price)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 w-9 h-9 grid place-items-center rounded-full
                       hover:bg-gray-100 text-gray-500 text-xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="p-5">
          {/* ── Photos ── */}
          {images.length > 0 && (
            <>
              <div
                className="relative rounded-2xl overflow-hidden bg-gray-50 border border-gray-100
                           cursor-zoom-in"
                onClick={() => setZoom(true)}
              >
                <KitImage
                  src={images[shot]?.url}
                  alt={images[shot]?.alt || prod.title || pkg.label}
                  className="w-full aspect-square object-cover"
                  label="Photo coming soon"
                />
                {label(images[shot]?.view) && (
                  <span className="absolute bottom-3 left-3 bg-black/70 text-white text-xs
                                   font-bold px-2.5 py-1 rounded-full">
                    {label(images[shot].view)}
                  </span>
                )}
                {images.length > 1 && (
                  <span className="absolute bottom-3 right-3 bg-black/70 text-white text-xs
                                   font-bold px-2.5 py-1 rounded-full">
                    {shot + 1} / {images.length}
                  </span>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                  {images.map((im, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setShot(i)}
                      aria-label={`Photo ${i + 1}`}
                      className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition
                        ${i === shot ? "border-red-600" : "border-transparent opacity-70"}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <KitImage src={im.url} alt={im.alt || ""} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ── Jaankari — sirf wahi jo bhari gayi hai ── */}
          {prod.description && (
            <p className="text-sm text-gray-700 leading-relaxed mt-4">
              {prod.description}
            </p>
          )}

          {(prod.fabric || prod.care || (prod.colours || []).length > 0) && (
            <dl className="mt-4 space-y-1.5 text-sm">
              {prod.fabric && (
                <div className="flex gap-2">
                  <dt className="text-gray-500 w-20 shrink-0">Fabric</dt>
                  <dd className="text-gray-800 font-medium">{prod.fabric}</dd>
                </div>
              )}
              {(prod.colours || []).length > 0 && (
                <div className="flex gap-2">
                  <dt className="text-gray-500 w-20 shrink-0">Colour</dt>
                  <dd className="text-gray-800 font-medium">{prod.colours.join(", ")}</dd>
                </div>
              )}
              {prod.care && (
                <div className="flex gap-2">
                  <dt className="text-gray-500 w-20 shrink-0">Care</dt>
                  <dd className="text-gray-800 font-medium">{prod.care}</dd>
                </div>
              )}
            </dl>
          )}

          {/* ── Size ── */}
          <div className="mt-5">
            <div className="flex items-center justify-between mb-2">
              <p className="font-bold text-gray-900">Select your size</p>
              {prod.sizeChartImage && (
                <a
                  href={prod.sizeChartImage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-bold text-red-600 underline underline-offset-2"
                >
                  Size chart
                </a>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {sizes.map((s) => {
                const out = !s.inStock;
                const on  = chosen === s.label;
                return (
                  <button
                    key={s.label}
                    type="button"
                    disabled={out}
                    onClick={() => setChosen(s.label)}
                    aria-pressed={on}
                    className={`min-w-[56px] px-3 py-2.5 rounded-xl border-2 font-bold text-sm transition
                      ${out
                        ? "border-gray-100 text-gray-300 line-through cursor-not-allowed bg-gray-50"
                        : on
                          ? "border-red-600 bg-red-600 text-white"
                          : "border-gray-200 text-gray-800 hover:border-gray-400"}`}
                  >
                    {s.label}
                    {!out && s.left ? (
                      <span className={`block text-[10px] font-bold mt-0.5
                        ${on ? "text-white/80" : "text-amber-600"}`}>
                        {s.left} left
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {sizes.some((s) => !s.inStock) && (
              <p className="text-xs text-gray-400 mt-2">
                Struck-out sizes are sold out.
              </p>
            )}
          </div>

          {/* ── Confirm ── */}
          <button
            type="button"
            disabled={!chosen}
            onClick={() => onPick(chosen)}
            className={`w-full mt-5 py-3.5 rounded-full font-bold text-base transition
              ${chosen
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"}`}
          >
            {chosen ? `Choose this package — size ${chosen}` : "Pick a size to continue"}
          </button>

          <p className="text-center text-xs text-gray-400 mt-3">
            Your T-shirt ships with your medal after the challenge.
          </p>
        </div>
      </div>

      {/* ── Photo bada karke dekhna ── */}
      {zoom && images.length > 0 && (
        <div
          className="fixed inset-0 z-[80] bg-black/90 grid place-items-center p-4 cursor-zoom-out"
          onClick={(e) => { e.stopPropagation(); setZoom(false); }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[shot]?.url}
            alt={images[shot]?.alt || ""}
            className="max-w-full max-h-full object-contain"
          />
        </div>
      )}
    </div>
  );
}
