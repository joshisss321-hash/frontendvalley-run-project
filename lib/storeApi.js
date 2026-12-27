const API = process.env.NEXT_PUBLIC_API_URL;

/* Valley Store ka public client — koi login nahi, sirf padhna.
   Admin wala client lib/api.js mein alag hai (wo token bhejta hai). */

const get = async (path) => {
  try {
    const res = await fetch(`${API}/api/store${path}`);

    /* Store abhi chalu nahi hua (STORE_ENABLED=false) — ye galti nahi hai,
       isliye page ko saaf jawab do, 500 ki paheli nahi. */
    if (res.status === 503) {
      return { success: false, disabled: true, message: "The store is not open yet." };
    }

    if (!res.ok) {
      return { success: false, message: `Server ne ${res.status} lautaya` };
    }
    return await res.json();
  } catch {
    return { success: false, message: "Could not reach the store. Please check your connection." };
  }
};

const qs = (params = {}) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") q.set(k, v);
  }
  const s = q.toString();
  return s ? `?${s}` : "";
};

const post = async (path, body) => {
  const res = await fetch(`${API}/api/store${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body || {}),
  });
  if (res.status === 503) {
    return { status: 503, success: false, disabled: true, message: "The store is not open yet." };
  }
  let data;
  try { data = await res.json(); } catch { data = { success: false, message: "Something went wrong." }; }
  return { status: res.status, ...data };
};

export const storeAPI = {
  products:   (params = {}) => get(`/products${qs(params)}`),
  product:    (slug)        => get(`/products/${encodeURIComponent(slug)}`),
  categories: ()            => get(`/categories`),
  banners:    ()            => get(`/banners`),
  settings:   ()            => get(`/settings`),

  /* Homepage ke liye: har category ke kuch products, EK call mein.
     Alag-alag call karne se homepage par 5–6 request lagti, aur
     mobile par wo saaf dikhti hai. */
  showcase:   (per = 4)     => get(`/showcase?per=${per}`),

  /* Cart ka daam — SERVER se. Yahi ek jagah hai jo tay karti hai
     ki kitna lagega. Browser ka hisaab sirf dikhane ke liye hai. */
  quote:    (body) => post("/quote", body),

  checkout: (body) => post("/checkout", body),
  verify:   (body) => post("/verify", body),
  cancel:   (razorpay_order_id) => post("/cancel", { razorpay_order_id }),

  order: (orderNo, email) =>
    get(`/order/${encodeURIComponent(orderNo)}?email=${encodeURIComponent(email)}`),
};

/** "₹1,250" — har jagah ek hi tarah ka daam */
export const rupees = (n) =>
  `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
