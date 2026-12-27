"use client";

import { useState } from "react";
import KitImage from "../../../components/KitImage";
import TshirtSheet from "./TshirtSheet";

/* Package chunne ka hissa.
 *
 * Do baatein jaan-boojh kar aisi hain:
 *
 * 1. Package khali list ho (flag band, ya event par kuch set na ho)
 *    to ye component kuch bhi render nahi karta — page bilkul aaj
 *    jaisa dikhta hai. Isi se "flag band = site waisi ki waisi" wala
 *    vaada frontend par bhi poora hota hai.
 *
 * 2. Ek hi package ho (sirf Medal Only) to bhi kuch nahi dikhta.
 *    Ek hi cheez ke liye "apna package chuniye" poochhna bekaar ki
 *    rukawat hai — wahi ek cheez to milegi hi.
 */

const MEDAL_ONLY_ID = "medal-only";

const rupees = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

/* Kit ki pehli photo — jo design pehle aata hai uski.
   Photo na ho to kuch nahi; khali dabba dikhane se behtar hai. */
const kitPhoto = (p) =>
  p?.designs?.[0]?.images?.[0]?.url || p?.product?.images?.[0]?.url || "";

/* Kitni size sach mein kam bachi hain.
   `left` server tabhi bhejta hai jab 5 ya usse kam bache ho —
   isliye yahan koi andaza nahi, sirf asli ginti. */
const lowStock = (p) => {
  const sizes = p?.designs?.[0]?.sizes || p?.sizes || [];
  const live  = sizes.filter((s) => s.inStock);
  const left  = live.reduce((sum, s) => sum + (s.left || 0), 0);
  /* Sirf tab bolte hain jab har bachi hui size gini ja chuki ho —
     warna "12 left" likhte aur sach mein 200 pade hote. */
  const allCounted = live.length > 0 && live.every((s) => s.left);
  return allCounted ? left : 0;
};

export default function PackagePicker({
  packages = [],
  value,            // chuna hua packageId
  size,             // chuni hui size
  onChange,         // (packageId, size) => void
  onExplore,        // (packageId) => void — product page kholne ke liye
}) {
  const [sheetFor, setSheetFor] = useState(null);

  /* Ek se zyada design ho to yahan ka chhota sheet kaafi nahi —
     usme sirf pehle design ki sizes hoti hain, aur banda doosra
     design chun hi nahi paata. Aise package ke liye hum use poore
     product page par bhej dete hain, jahan design, photo aur size
     teeno hain. Adhoora picker dikhane se behtar hai. */
  const needsFullPage = (p) => (p.designs || []).length > 1;

  /* Jo khareede ja sakte hain wahi dikhane hain. `buyable` server
     se aata hai: photo na lagi ho ya saari sizes khatam hon to
     false. Aadha-adhoora package dikhana aur checkout par mana
     karna sabse buri baat hogi. */
  const list = packages.filter((p) => p.buyable !== false);

  if (list.length < 2) return null;

  const pick = (p) => {
    if (needsFullPage(p)) { onExplore?.(p.id); return; }
    if (p.requiresSize) {
      /* Size chahiye to pehle sheet — seedha select karke "size
         chuniye" ka error dena bekaar hai */
      setSheetFor(p);
      return;
    }
    onChange(p.id, "");
  };

  return (
    <div className="mb-8">
      <h3 id="vr-pkg-head" className="text-lg font-extrabold text-gray-900 mb-1">
        Choose your package
      </h3>
      <p className="text-sm text-gray-500 mb-4">
        Both include your finisher medal, e-certificate and BIB.
      </p>

      <div className="space-y-3" role="radiogroup" aria-labelledby="vr-pkg-head">
        {list.map((p) => {
          const on   = value === p.id;
          const kit  = !!p.requiresSize;

          /* ── Daam ka sach ──
             `extra`   = Medal Only se kitna zyada (699 − 399 = 300).
                         Ye banda KHARCH karta hai, bachata nahi.
             `saving`  = sirf tab jab admin ne asli reference daam
                         bhara ho. Khali to kuch nahi — mann se
                         kaata hua daam dikhana misleading pricing
                         hai aur bharosa ek baar hi tootta hai.
             Dono gine jaate hain, kahin likhe nahi — warna daam
             badalne par UI jhooth bolne lagta. */
          const medalOnly = list.find((x) => x.id === MEDAL_ONLY_ID);
          const extra  = kit && medalOnly ? p.price - medalOnly.price : 0;
          const mrp    = Number(p.compareAtPrice) || 0;
          const saving = mrp > p.price ? mrp - p.price : 0;
          const photo  = kit ? kitPhoto(p) : "";
          const left   = kit ? lowStock(p) : 0;

          return (
            /* Card par `role="button"` nahi hai, jabki uske andar asli
               <button> hain ("View photos", "Change"). Button ke andar
               button rakhna invalid HTML hai aur keyboard par uljhan
               deta hai — Tab kahan jaayega, Enter kaunsa chalega, ye
               tay hi nahi hota.

               Iski jagah ek asli radio input hai (dikhta nahi, par
               hai). Keyboard aur screen reader dono ko wahi milta hai
               jiski unhe aadat hai: teer se badlo, group ka naam
               sunai de. Mouse wale ke liye poora card clickable hai. */
            <div
              key={p.id}
              onClick={() => pick(p)}
              className={`relative cursor-pointer rounded-2xl border-2 transition-all
                ${kit ? "p-4 pt-5" : "p-4"}
                ${on
                  ? kit
                    ? "border-[#b8860b] bg-[#fffdf6] shadow-lg"
                    : "border-red-600 bg-red-50/40 shadow-md"
                  : kit
                    ? "border-[#e6cf9a] bg-[#fffdf8] hover:border-[#b8860b] shadow-sm"
                    : "border-gray-200 hover:border-gray-300 bg-white"}`}
            >
              {/* ── Badge ──
                  Kit par upar ke kinare par "BEST VALUE" — yahi wo
                  cheez hai jo nazar pakadni chahiye.

                  Admin ka apna badge ("PREMIUM RACE KIT") giraya
                  nahi — wo andar, naam ke upar chhoti line mein aata
                  hai. Dono ek hi jagah thoonsne se dono dab jaate. */}
              {kit ? (
                <span className="absolute -top-2.5 left-4 text-[10px] font-extrabold
                                 tracking-[0.12em] px-2.5 py-1 rounded-full shadow
                                 bg-gradient-to-r from-[#b8860b] to-[#d4a93c] text-white">
                  ★ BEST VALUE
                </span>
              ) : p.badge ? (
                <span className="absolute -top-2.5 right-4 bg-red-600 text-white text-[10px]
                                 font-extrabold tracking-wider px-2.5 py-1 rounded-full">
                  {p.badge}
                </span>
              ) : null}

              {/* ── T-shirt ki photo ──
                  Poori chaudai mein, upar. Pehle ye 64px ka thumbnail
                  thi — us naap par T-shirt ka design dikhta hi nahi,
                  aur mobile par wo text ki jagah bhi kha rahi thi
                  (labels ek-ek line par aa gaye the). */}
              {photo && (
                /* Load fail ho to placeholder — tooti tasveer ka
                   icon nahi. Purani ImageKit URLs 429 deti hain. */
                <KitImage
                  src={photo}
                  alt={p.label || ""}
                  className="w-full h-28 sm:h-32 rounded-xl object-cover bg-white
                             border border-[#efe3c4] mb-3"
                  label="Photo coming soon"
                />
              )}

              <div className="flex items-start gap-3">
                {/* Asli radio — dikhta nahi par keyboard aur screen
                    reader isi par chalte hain */}
                <input
                  type="radio"
                  name="vr-package"
                  value={p.id}
                  checked={on}
                  onChange={() => pick(p)}
                  className="sr-only"
                  aria-label={`${p.label} — ${rupees(p.price)}`}
                />
                <span
                  className={`mt-0.5 shrink-0 w-5 h-5 rounded-full border-2 grid place-items-center
                    ${on ? "border-red-600" : "border-gray-300"}`}
                  aria-hidden="true"
                >
                  {on && <span className="w-2.5 h-2.5 rounded-full bg-red-600" />}
                </span>

                <div className="min-w-0 flex-1">
                  {/* Admin ka badge — naam ke upar, chhota */}
                  {kit && p.badge && (
                    <span className="block text-[9px] font-extrabold tracking-[0.16em] text-[#b8860b] mb-0.5">
                      {p.badge}
                    </span>
                  )}

                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-bold text-gray-900">{p.label}</span>
                    <span className="text-right whitespace-nowrap">
                      {/* Kaata hua daam SIRF tab jab admin ne asli
                          reference bhara ho. Khali = kuch nahi. */}
                      {saving > 0 && (
                        <s className="text-sm text-gray-400 mr-1.5">{rupees(mrp)}</s>
                      )}
                      <span className={`font-extrabold text-lg ${kit ? "text-[#8a6508]" : "text-red-600"}`}>
                        {rupees(p.price)}
                      </span>
                    </span>
                  </div>

                  {/* Bachat tabhi jab sach mein bachat ho */}
                  {saving > 0 && (
                    <span className="inline-block mt-1 text-[11px] font-extrabold tracking-wide
                                     bg-green-100 text-green-800 px-2 py-0.5 rounded">
                      SAVE {rupees(saving)}
                    </span>
                  )}

                  {p.description && (
                    <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                      {p.description}
                    </p>
                  )}

                  {/* ── Kit ka asli value point ──
                      ₹300 banda KHARCH karta hai, bachata nahi —
                      isliye "save" nahi, "just ₹300 more". Number
                      gina jaata hai, likha nahi. */}
                  {kit && extra > 0 && (
                    <p className="text-sm font-semibold text-[#8a6508] mt-1.5 leading-snug">
                      Get a Premium T-shirt for just {rupees(extra)} more than Medal Only.
                    </p>
                  )}

                  {kit && (
                    <p className="text-sm text-gray-500 mt-1 italic">
                      More than a medal. Wear your achievement.
                    </p>
                  )}

                  {/* ── Chhote labels ──
                      "Only N left" sirf tab jab server ne har bachi
                      hui size ki asli ginti bheji ho. Warna wo line
                      aati hi nahi — jhoothi kami banane se bura
                      kuch nahi. */}
                  {kit && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      <span className="text-[11px] font-bold text-[#8a6508] bg-[#fdf6e3]
                                       border border-[#e6cf9a] px-2 py-1 rounded-md">
                        👕 Premium T-shirt included
                      </span>
                      <span className="text-[11px] font-bold text-[#8a6508] bg-[#fdf6e3]
                                       border border-[#e6cf9a] px-2 py-1 rounded-md">
                        ✦ Exclusive {p.designs?.[0]?.name || "Valley Run"} design
                      </span>
                      {left > 0 && (
                        <span className="text-[11px] font-bold text-amber-800 bg-amber-50
                                         border border-amber-300 px-2 py-1 rounded-md">
                          Only {left} left
                        </span>
                      )}
                    </div>
                  )}

                  {/* Size chuni ja chuki ho to yahin dikhe, taaki
                      dobara sheet kholni na pade */}
                  {on && p.requiresSize && size && (
                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                      <span className="text-sm text-gray-700">
                        Size <strong className="text-gray-900">{size}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          needsFullPage(p) ? onExplore?.(p.id) : setSheetFor(p);
                        }}
                        className="text-sm font-bold text-red-600 underline underline-offset-2"
                      >
                        Change
                      </button>
                    </div>
                  )}

                </div>
              </div>

              {/* ── CTA ──
                  Card ki POORI chaudai par, andar wale column mein
                  nahi. Pehle wo column ke andar thi aur mobile par
                  sirf 123px bachti thi — text toot kar do line mein
                  chala jaata tha.

                  Rang gold hai par neeche wala asli "Pay" button
                  phir bhi sabse bada rehta hai; do button ek doosre
                  se ladenge to banda dono chhod dega. */}
              {p.requiresSize && (!on || !size) && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    needsFullPage(p) ? onExplore?.(p.id) : setSheetFor(p);
                  }}
                  className="mt-3 w-full py-2.5 rounded-full text-[13px] font-extrabold
                             tracking-wide text-white transition
                             bg-gradient-to-r from-[#b8860b] to-[#d4a93c]
                             hover:from-[#a2760a] hover:to-[#c29a2f]"
                >
                  GET PREMIUM PACKAGE →
                </button>
              )}
            </div>
          );
        })}
      </div>

      {sheetFor && (
        <TshirtSheet
          pkg={sheetFor}
          size={value === sheetFor.id ? size : ""}
          onClose={() => setSheetFor(null)}
          onPick={(s) => { onChange(sheetFor.id, s); setSheetFor(null); }}
        />
      )}
    </div>
  );
}
