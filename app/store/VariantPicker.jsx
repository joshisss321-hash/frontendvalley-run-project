"use client";

import { useMemo } from "react";
import { C } from "./theme";

/* ═══════════════════════════════════════════════════════════════
   RANG → SIZE CHUNNE WALA

   Kapdon ke liye. Do axis hain, aur customer ko dono saaf dikhne
   chahiye — "Black / L" ki ek lambi list se wo samajh hi nahi
   paata ki uske naap mein kaunse rang bache hain.

   Kaise chalta hai:
     1. Rang chuno — har rang ke neeche chhota sa batata hai ki
        us rang mein kitne naap bache hain
     2. Us rang ke naap dikhte hain; khatam wale dabte hi nahi
     3. Rang badla aur naya rang us naap mein nahi hai, to naap
        khud hat jaata hai — warna customer ko lagta hai usne
        chun liya hai jabki kuch chuna hi nahi

   ⚠️ Yahan daam ya stock ka hisaab NAHI hota. Ye sirf `variantId`
   lautata hai; asli daam, stock aur order sab server variantId se
   khud nikalta hai. Browser ka bheja hua number kabhi nahi chalta.
   ═══════════════════════════════════════════════════════════════ */

export default function VariantPicker({ variants = [], value, onChange }) {
  /* Rang ke hisaab se naap. Rang ki tarteeb wahi jo admin ne di —
     usne soch kar lagayi hogi, hum alphabetical mein nahi badalte. */
  const { colours, byColour, flat } = useMemo(() => {
    const map = new Map();
    for (const v of variants) {
      const c = v.colour || "";
      if (!map.has(c)) map.set(c, []);
      map.get(c).push(v);
    }
    /* Koi rang hai hi nahi (khane ka saamaan, pack size) to purani
       seedhi list hi theek hai */
    const hasColours = [...map.keys()].some(Boolean);
    return { colours: [...map.keys()], byColour: map, flat: !hasColours };
  }, [variants]);

  const current = variants.find((v) => v._id === value) || null;
  const activeColour = current?.colour || colours.find((c) => byColour.get(c).some((v) => v.inStock)) || colours[0] || "";

  /* ── Bina rang wale: seedhi list, jaisi pehle thi ── */
  if (flat) {
    return (
      <Row label="Pack size">
        {variants.map((v) => (
          <Chip key={v._id} on={v._id === value} stock={v.inStock}
            onClick={() => v.inStock && onChange(v._id)}>
            <div>{v.label}</div>
          </Chip>
        ))}
      </Row>
    );
  }

  const sizes = byColour.get(activeColour) || [];

  /* Kuch kapdon mein naap hota hi nahi (topi, gloves) — tab rang
     hi poora chunav hai */
  const hasSizes = sizes.some((v) => v.size);

  const pickColour = (c) => {
    const list = byColour.get(c) || [];
    /* Purana naap is rang mein bhi hai to wahi rakho — customer ne
       naap soch kar chuna tha, rang badalne par use dobara
       chunwana pareshaan karta hai. */
    const keep = current?.size && list.find((v) => v.size === current.size && v.inStock);
    const next = keep || list.find((v) => v.inStock) || list[0];
    onChange(next ? next._id : null);
  };

  return (
    <>
      <Row label="Colour" note={activeColour}>
        {colours.map((c) => {
          const list = byColour.get(c) || [];
          const left = list.filter((v) => v.inStock).length;
          const on = c === activeColour;
          return (
            <Chip key={c} on={on} stock={left > 0} onClick={() => left > 0 && pickColour(c)}>
              <div>{c}</div>
              <div style={{ fontSize: 11, fontWeight: 600, opacity: .8, marginTop: 2 }}>
                {left > 0 ? `${left} size${left === 1 ? "" : "s"}` : "Sold out"}
              </div>
            </Chip>
          );
        })}
      </Row>

      {hasSizes && (
        <Row label="Size" note={current?.size ? `Selected: ${current.size}` : "Pick a size"}>
          {sizes.map((v) => (
            <Chip key={v._id} on={v._id === value} stock={v.inStock}
              onClick={() => v.inStock && onChange(v._id)}
              square>
              {v.size || v.label}
            </Chip>
          ))}
        </Row>
      )}
    </>
  );
}

/* ── chhote hisse ── */

const Row = ({ label, note, children }) => (
  <div style={{ marginTop: 26 }}>
    <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
      <span style={{ fontSize: 12.5, fontWeight: 700, color: C.ink }}>{label}</span>
      {note && <span style={{ fontSize: 12.5, color: C.muted }}>{note}</span>}
    </div>
    <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>{children}</div>
  </div>
);

/* Khatam wale chips par line kheenchi jaati hai aur wo dabte nahi.
   Unhe chhupa dena aasaan hota, par tab customer ko pata hi na
   chalta ki uska naap aata hai — bas abhi khatam hai. */
const Chip = ({ on, stock, onClick, children, square }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={!stock}
    aria-pressed={on}
    style={{
      padding: square ? "12px 0" : "11px 18px",
      minWidth: square ? 54 : undefined,
      borderRadius: 11,
      cursor: stock ? "pointer" : "not-allowed",
      fontFamily: "inherit",
      fontSize: 13.5,
      fontWeight: 700,
      textAlign: "center",
      background: on ? C.forest : C.white,
      color: on ? "#fff" : stock ? C.ink : C.muted,
      border: `1.5px solid ${on ? C.forest : C.line}`,
      opacity: stock ? 1 : .5,
      textDecoration: stock ? "none" : "line-through",
      transition: "background .15s, border-color .15s",
    }}
  >
    {children}
  </button>
);
