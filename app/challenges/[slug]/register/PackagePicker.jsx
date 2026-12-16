"use client";

import { useState } from "react";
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

const rupees = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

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
          const on = value === p.id;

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
              className={`relative cursor-pointer rounded-2xl border-2 p-4 transition-all
                ${on
                  ? "border-red-600 bg-red-50/40 shadow-md"
                  : "border-gray-200 hover:border-gray-300 bg-white"}`}
            >
              {p.badge && (
                <span className="absolute -top-2.5 right-4 bg-red-600 text-white text-[10px]
                                 font-extrabold tracking-wider px-2.5 py-1 rounded-full">
                  {p.badge}
                </span>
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
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-bold text-gray-900">{p.label}</span>
                    <span className="font-extrabold text-red-600 whitespace-nowrap">
                      {rupees(p.price)}
                    </span>
                  </div>

                  {p.description && (
                    <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                      {p.description}
                    </p>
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

                  {p.requiresSize && (!on || !size) && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        needsFullPage(p) ? onExplore?.(p.id) : setSheetFor(p);
                      }}
                      className="mt-2 text-sm font-bold text-red-600 underline underline-offset-2"
                    >
                      {needsFullPage(p)
                        ? "View designs, photos \u0026 sizes →"
                        : "View photos \u0026 pick your size →"}
                    </button>
                  )}
                </div>
              </div>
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
