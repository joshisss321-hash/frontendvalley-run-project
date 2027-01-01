/* ═══════════════════════════════════════════════════════════════
   VALLEY STORE — CART

   `medalCart.js` ka bada bhai, ek bade fark ke saath:

     medal cart ki key sirf `slug` thi.
     yahan key `slug + variantId` hai.

   Zaroori kyun: ek hi T-shirt ka M aur L do alag cheezein hain.
   Sirf slug par key rakhte to dono ek hi line mein mil jaate aur
   shopper ko M ki jagah L pahunch jaati.

   ⚠️ DAAM YAHAN SE KABHI NAHI JAATA.
   localStorage browser mein pada rehta hai — koi bhi usme ₹1 likh
   sakta hai. Isliye cart sirf "kya, kaun sa, kitna" yaad rakhta
   hai. Daam, discount, shipping, total — sab har baar server se
   (`/api/store/quote`). Yahan jo daam rakha hai wo sirf dikhane ke
   liye hai, aur server wala aate hi badal jaata hai.
   ═══════════════════════════════════════════════════════════════ */

const KEY = "vrStoreCart";
const MAX_QTY = 10;      // ek hi cheez (ek hi variant) ki hadd
const MAX_LINES = 12;    // kitni alag lines

/* Backend ki hadd se milti-julti honi chahiye, warna cart mein to
   jud jayega par checkout par mana ho jayega. */

const listeners = new Set();
const ping = () => listeners.forEach((fn) => fn());

const lineKey = (slug, variantId) => `${slug}|${variantId || ""}`;

/* ───────────────────────────────────────────────────────────────
   PURANE MEDAL CART KO LE AANA — ek hi baar

   Medal Store ab Valley Store mein mil gaya hai. Jis customer ka
   cart us waqt bhara pada tha, uska saamaan purani key
   (`vrMedalCart`) mein hai. Kuch na karein to wo `/store/cart`
   par pahunch kar khali cart dekhega aur samjhega ki uska saamaan
   gayab ho gaya.

   Niyam:
     - purana cart padho, naye roop mein badlo
     - jo cheez naye cart mein pehle se hai, uski qty JODO nahi —
       jo zyada hai wahi rakho. Warna customer ne dono jagah ek-ek
       daala to use do mil jaate
     - hadd se zyada na ho jaye
     - kaam poora hone par hi purani key mitao. Beech mein kuch
       toota to purana cart bacha rehna chahiye
     - ek hi baar: nishaan laga dete hain, warna customer ne
       jaan-bujh kar jo hataya wo har baar wapas aa jaata
─────────────────────────────────────────────────────────────── */
const OLD_KEY  = "vrMedalCart";
const DONE_KEY = "vrStoreCartMerged";

const migrateOldCart = (current) => {
  if (typeof window === "undefined") return current;

  try {
    if (localStorage.getItem(DONE_KEY)) return current;

    const raw = localStorage.getItem(OLD_KEY);
    if (!raw) { localStorage.setItem(DONE_KEY, "1"); return current; }

    const old = JSON.parse(raw);
    if (!Array.isArray(old) || old.length === 0) {
      localStorage.removeItem(OLD_KEY);
      localStorage.setItem(DONE_KEY, "1");
      return current;
    }

    const merged = [...current];

    for (const o of old) {
      if (!o?.slug) continue;
      const qty = Math.max(1, Math.min(MAX_QTY, Math.floor(Number(o.qty) || 1)));

      /* Medals par variant hota hi nahi — purane cart mein
         variantId tha hi nahi. */
      const key = lineKey(o.slug, null);
      const found = merged.find((i) => lineKey(i.slug, i.variantId) === key);

      if (found) {
        // JODTE nahi — jo zyada hai wahi. Warna dono jagah ka ek-ek
        // milkar do ho jaata.
        found.qty = Math.min(MAX_QTY, Math.max(found.qty, qty));
        continue;
      }

      if (merged.length >= MAX_LINES) break;

      merged.push({
        slug: o.slug,
        variantId: null,
        name: o.name || o.slug,
        variantLabel: "",
        image: o.image || "",
        price: Number(o.price) || 0,
        qty,
      });
    }

    // Likhna kaamyab hone ke BAAD hi purana mitao
    localStorage.setItem(KEY, JSON.stringify(merged));
    localStorage.removeItem(OLD_KEY);
    localStorage.setItem(DONE_KEY, "1");

    return merged;
  } catch {
    /* Kuch bhi toota to purana cart chhod do — agli baar phir
       koshish hogi. Customer ka saamaan gayab karne se behtar hai
       dobara koshish karna. */
    return current;
  }
};

const read = () => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    const safe = Array.isArray(list) ? list.filter((i) => i && i.slug) : [];
    return migrateOldCart(safe);
  } catch {
    return [];
  }
};

const write = (list) => {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {}
  ping();
};

/* ───────────────────────────────────────────────────────────────
   ADD

   `product` public API wala roop hai; `variant` us product ka
   chuna hua variant (ya null).

   Lautata hai { ok } ya { ok: false, reason } — taaki button saaf
   bata sake ki kyun nahi juda.
─────────────────────────────────────────────────────────────── */
export const cartAdd = (product, variant = null, qty = 1) => {
  if (!product?.slug) return { ok: false, reason: "That item is not available." };

  const n = Math.max(1, Math.floor(Number(qty) || 1));
  const list = read();
  const key = lineKey(product.slug, variant?._id);
  const found = list.find((i) => lineKey(i.slug, i.variantId) === key);

  if (!found && list.length >= MAX_LINES) {
    return {
      ok: false,
      reason: `Your cart is full — up to ${MAX_LINES} different items at a time.`,
    };
  }

  const have = found ? found.qty : 0;
  if (have + n > MAX_QTY) {
    /* Chup-chaap 10 par kaat dena khatarnak hai: shopper ko lagta
       hai usne 12 daale, parcel mein 10 aate hain. Saaf mana. */
    return {
      ok: false,
      reason: have >= MAX_QTY
        ? `You already have the most we can send in one order (${MAX_QTY}).`
        : `You can order up to ${MAX_QTY} of this in one order.`,
    };
  }

  if (found) {
    found.qty = have + n;
  } else {
    list.push({
      slug: product.slug,
      variantId: variant?._id || null,

      /* Sirf dikhane ke liye — server ka jawab aate hi badal jaata hai */
      name: product.name,
      variantLabel: variant?.label || "",
      /* Rang aur size alag se bhi — cart mein "Black / L" ek
         line mein chipka dena padhne mein bura lagta hai.
         ⚠️ Ye sirf DIKHANE ke liye hain: daam, stock aur order
         sab server variantId se khud nikalta hai. */
      colour: variant?.colour || "",
      size: variant?.size || "",
      image: product.featuredImage || product.images?.[0]?.url || "",
      price: variant ? variant.price : product.priceFrom,

      qty: n,
    });
  }

  write(list);
  return { ok: true };
};

export const cartSetQty = (slug, variantId, qty) => {
  const n = Math.floor(Number(qty) || 0);
  if (n < 1) return cartRemove(slug, variantId);
  if (n > MAX_QTY) return { ok: false, reason: `Up to ${MAX_QTY} of the same item.` };

  const key = lineKey(slug, variantId);
  write(read().map((i) => (lineKey(i.slug, i.variantId) === key ? { ...i, qty: n } : i)));
  return { ok: true };
};

export const cartRemove = (slug, variantId) => {
  const key = lineKey(slug, variantId);
  write(read().filter((i) => lineKey(i.slug, i.variantId) !== key));
  return { ok: true };
};

export const cartClear = () => { couponSet(""); write([]); };

/* ───────────────────────────────────────────────────────────────
   Laga hua coupon

   Cart page par lagaya hua coupon checkout tak pahunchna chahiye.
   Pehle wo sirf component ke state mein tha, to page badalte hi
   chhoot jaata — shopper cart par ₹689 dekhta aur checkout par
   ₹759 maanga jaata. Chup-chaap zyada paisa lena sabse buri baat
   hai.

   ⚠️ Sirf CODE rakha jaata hai, discount ki rakam nahi. Kitni
   chhoot milegi ye har baar server tay karta hai — coupon beech
   mein khatam ho sakta hai, expire ho sakta hai. */
const COUPON_KEY = "vrStoreCoupon";

export const couponGet = () => {
  if (typeof window === "undefined") return "";
  try { return localStorage.getItem(COUPON_KEY) || ""; } catch { return ""; }
};

export const couponSet = (code) => {
  try {
    if (code) localStorage.setItem(COUPON_KEY, String(code).toUpperCase());
    else localStorage.removeItem(COUPON_KEY);
  } catch {}
  /* ⚠️ Yahan ping() NAHI.

     Coupon badalne se cart ki cheezein nahi badaltin, aur
     `listeners` cart ke sunne wale hain. Pehle yahan ping() tha
     aur isse cart page anant chakkar mein fans gaya tha:
     price() safal -> couponSet() -> ping() -> sync() ->
     setItems(naya array) -> useEffect([items]) -> price()...
     Screen hilti thi, "Checking prices…" atka rehta tha aur
     Checkout dabane par kuch nahi hota tha.

     cartClear() coupon hatane ke baad write([]) karta hai, jo
     khud ping karta hai — isliye wahan kuch nahi chhootta. */
};

export const cartRead = () => read();

/** Backend ko bhejne layak roop — sirf wahi teen cheezein. */
export const cartForServer = (list = read()) =>
  list.map((i) => ({ slug: i.slug, variantId: i.variantId || undefined, qty: i.qty }));

/** Cart mein kul kitni cheezein (icon ke number ke liye) */
export const cartCount = (list = read()) =>
  list.reduce((n, i) => n + (Number(i.qty) || 0), 0);

/* ───────────────────────────────────────────────────────────────
   React hook — har page apne aap taaza rehta hai

   `storage` event dusre tab ka badlav pakadta hai; `listeners`
   isi tab ka.
─────────────────────────────────────────────────────────────── */
import { useEffect, useState } from "react";

export function useStoreCart() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    /* ⚠️ Cart wahi ka wahi ho to state ko haath mat lagao.

       read() har baar NAYA array banata hai, chahe saaman bilkul
       na badla ho. Bina jaanche setItems karne se har ping par
       `items` ki pehchaan badal jaati thi, aur jo bhi component
       [items] par effect chala raha hai wo dobara chal padta tha
       — cart page isi wajah se anant chakkar mein fansa tha.

       Isliye pehle content mila lo; barabar ho to purana array
       hi rehne do. */
    let last = "";
    const sync = () => {
      const next = read();
      const sig = JSON.stringify(next);
      if (sig === last) return;
      last = sig;
      setItems(next);
    };
    sync();

    listeners.add(sync);
    const onStorage = (e) => { if (e.key === KEY) sync(); };
    window.addEventListener("storage", onStorage);

    return () => {
      listeners.delete(sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return { items, count: cartCount(items) };
}

export { MAX_QTY, MAX_LINES };
