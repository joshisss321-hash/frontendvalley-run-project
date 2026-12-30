const API_URL = process.env.NEXT_PUBLIC_API_URL;

const getToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('adminToken');
  }
  return null;
};

const authHeader = () => ({ 'Authorization': `Bearer ${getToken()}` });

/* Admin token 7 din baad khud expire ho jaata hai. Tab tak agar tab khula
   pada hai to purana data screen par dikhta rehta hai, par har nayi call
   401 deti hai. Pehle har call `catch {}` mein chup ho jaati thi, isliye
   list khaali dikhti thi aur sirf Excel button par alert aata tha.
   Ab 401 ka matlab ek hi hai: token mar gaya — seedha login par bhejo. */
let bouncing = false;
const bounceToLogin = () => {
  if (typeof window === 'undefined' || bouncing) return;
  bouncing = true;
  try { localStorage.removeItem('adminToken'); } catch {}
  if (!window.location.pathname.startsWith('/admin/login')) {
    window.location.href = '/admin/login?expired=1';
  }
};

/* Jawab ko samajhdari se padho.
   Pehle seedha res.json() hota tha — 401 ya 500 par bhi. Tab kachra
   milta tha aur screen par sirf "failed" dikhta tha, wajah kabhi nahi. */
const safeJson = async (res) => {
  if (!res.ok) {
    let message = `The server returned ${res.status}`;
    if (res.status === 401) {
      message = 'Your session has expired — please log in again';
      bounceToLogin();
      return { success: false, message, expired: true };
    }
    try {
      const body = await res.json();
      if (body?.message) message = body.message;
    } catch {}
    return { success: false, message };
  }
  try {
    return await res.json();
  } catch {
    return { success: false, message: "Could not read the server's reply" };
  }
};

/* Har protected call isi se guzregi, taaki expiry kabhi chhupe nahi. */
const authGet = async (url) => safeJson(await fetch(url, { headers: authHeader() }));
/* Query string — khali values gira do, warna "?event=&from=" jaise
   bekaar filter server tak pahunch jaate hain. */
const qs = (params = {}) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') q.set(k, v);
  }
  return q.toString();
};

const jsonHeader = () => ({ 'Authorization': `Bearer ${getToken()}`, 'Content-Type': 'application/json' });

export const adminAPI = {

  /* ─── EVENT PACKAGES (Medal + T-shirt kit) ──────────────
     Config (naam, daam, photo) Event ke andar rehti hai, isliye wo
     maujooda updateEvent se hi save hoti hai — sirf `packages`
     bhejne par baaki kuch nahi chhuta.

     Sizes ki GINTI alag endpoint se jaati hai: wo atomic honi
     chahiye aur `reserved` (abhi chal rahe payments ki rok) ko
     kabhi overwrite nahi karna. */
  packages: {
    get: async (eventId) => authGet(`${API_URL}/api/admin/packages/${eventId}`),

    saveConfig: async (eventId, packages) => safeJson(await fetch(
      `${API_URL}/api/admin/events/${eventId}`,
      { method: 'PUT', headers: jsonHeader(), body: JSON.stringify({ packages }) }
    )),

    /* designId khali = package ka pehla design (jo `product` mein
       hai). Purane calls jo ise bhejte hi nahi, wo usi par chalte
       rehte hain. */
    saveSizes: async (eventId, packageId, sizes, designId = '') => safeJson(await fetch(
      `${API_URL}/api/admin/packages/${eventId}/${packageId}/sizes`,
      { method: 'PUT', headers: jsonHeader(), body: JSON.stringify({ sizes, designId }) }
    )),

    orders: async (eventId, packageId) =>
      authGet(`${API_URL}/api/admin/packages/${eventId}/${packageId}/orders`),

    holds: async (eventId, packageId) =>
      authGet(`${API_URL}/api/admin/packages/${eventId}/${packageId}/holds`),

    /* Reviews — padhna aur faisla. Text badalne ka koi raasta
       nahi: kisi aur ke shabd badal kar publish karna review ko
       jhooth bana deta hai. Sirf dikhao ya mat dikhao. */
    reviews: async (eventId, packageId, status = "") =>
      authGet(`${API_URL}/api/admin/packages/${eventId}/${packageId}/reviews${status ? `?status=${status}` : ""}`),

    setReviewStatus: async (reviewId, status, note = "") => safeJson(await fetch(
      `${API_URL}/api/admin/packages/review/${reviewId}`,
      { method: 'PUT', headers: jsonHeader(), body: JSON.stringify({ status, note }) }
    )),
  },

  // ─── AUTH ──────────────────────────────────────────────
  login: async (credentials) => {
    const res = await fetch(`${API_URL}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    return res.json();
  },

  verifyToken: async () => authGet(`${API_URL}/api/admin/verify`),

  // ─── STATS ─────────────────────────────────────────────
  getStats: async () => authGet(`${API_URL}/api/admin/stats`),

  // ─── EVENTS ────────────────────────────────────────────
  getEvents: async () => authGet(`${API_URL}/api/admin/events`),

  getEvent: async (id) => authGet(`${API_URL}/api/admin/events/${id}`),

  createEvent: async (data) => safeJson(await fetch(`${API_URL}/api/admin/events`, {
    method: 'POST', headers: jsonHeader(), body: JSON.stringify(data),
  })),

  updateEvent: async (id, data) => safeJson(await fetch(`${API_URL}/api/admin/events/${id}`, {
    method: 'PUT', headers: jsonHeader(), body: JSON.stringify(data),
  })),

  deleteEvent: async (id) => safeJson(await fetch(`${API_URL}/api/admin/events/${id}`, {
    method: 'DELETE', headers: authHeader(),
  })),

  // ─── IMAGE UPLOAD ───────────────────────────────────────
  uploadImage: async (file, type = 'general') => {
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch(`${API_URL}/api/admin/events/upload-image?type=${type}`, {
      method: 'POST',
      headers: authHeader(),
      body: formData,
    });
    return safeJson(res);
  },

  // ─── SUBMISSIONS ────────────────────────────────────────
  // ✅ FIX: params object support karta hai
  getSubmissions: async (params = {}) => {
    const q = new URLSearchParams();
    if (params.eventSlug) q.set('eventSlug', params.eventSlug);
    if (params.status)    q.set('status',    params.status);
    if (params.distance)  q.set('distance',  params.distance);
    if (params.search)    q.set('search',    params.search);
    // ⚠️ Ye do pehle chhoot gaye the — isliye server ko hamesha page 1 hi
    //    dikhta tha aur 100 se aage ki submissions kabhi aati hi nahi thin.
    if (params.page)      q.set('page',      params.page);
    if (params.limit)     q.set('limit',     params.limit);
    return authGet(`${API_URL}/api/admin/submissions?${q}`);
  },

  approveSubmission: async (id) => safeJson(await fetch(`${API_URL}/api/admin/submissions/${id}/approve`, {
    method: 'PUT', headers: authHeader(),
  })),

  rejectSubmission: async (id) => safeJson(await fetch(`${API_URL}/api/admin/submissions/${id}/reject`, {
    method: 'PUT', headers: authHeader(),
  })),

  deleteSubmission: async (id) => safeJson(await fetch(`${API_URL}/api/admin/submissions/${id}`, {
    method: 'DELETE', headers: authHeader(),
  })),

  // ✅ NEW: Export submissions (Excel) — screen ki 100-row limit se azad
  exportSubmissions: async (params = {}) => {
    const q = new URLSearchParams();
    if (params.eventSlug) q.set('eventSlug', params.eventSlug);
    if (params.status)    q.set('status',    params.status);
    if (params.distance)  q.set('distance',  params.distance);
    if (params.search)    q.set('search',    params.search);
    const res = await fetch(`${API_URL}/api/admin/submissions/export?${q}`, { headers: authHeader() });
    return safeJson(res);
  },

  // ✅ NEW: Bulk approve
  bulkApprove: async (ids) => safeJson(await fetch(`${API_URL}/api/admin/submissions/bulk-approve`, {
    method: 'PUT', headers: jsonHeader(), body: JSON.stringify({ ids }),
  })),

  // ─── REGISTRATIONS ──────────────────────────────────────
  getRegistrations: async (filters = {}) => {
    const params = new URLSearchParams(filters);
    return authGet(`${API_URL}/api/admin/registrations?${params}`);
  },

  // ✅ NEW: Export registrations as Excel data
  exportRegistrations: async (eventSlug) => {
    const res = await fetch(
      `${API_URL}/api/admin/registrations/export/${encodeURIComponent(eventSlug)}`,
      { headers: authHeader() }
    );
    return safeJson(res);
  },

  // ✅ NEW: Update medal status
  updateMedalStatus: async (id, data) => safeJson(await fetch(`${API_URL}/api/admin/registrations/${id}/medal-status`, {
    method: 'PATCH', headers: jsonHeader(), body: JSON.stringify(data),
  })),

  /* Registration ki har cheez admin panel se theek karne ke liye.
     Body: { participant?, entry?, tracking? } — jo bhejo wahi
     badalta hai, baaki haath nahi lagta. */
  editRegistration: async (id, data) => safeJson(await fetch(`${API_URL}/api/admin/registrations/${id}`, {
    method: 'PATCH', headers: jsonHeader(), body: JSON.stringify(data),
  })),

  /* Courier dropdown — list backend se, taaki tracking URL
     hamesha sahi bane */
  getCouriers: async () => authGet(`${API_URL}/api/admin/registrations/couriers`),

  // ─── LEADERBOARD ────────────────────────────────────────
  getLeaderboard: async (eventId = '') => authGet(
    eventId
      ? `${API_URL}/api/admin/leaderboard?event=${encodeURIComponent(eventId)}`
      : `${API_URL}/api/admin/leaderboard`
  ),

  addLeaderboardEntry: async (data) => safeJson(await fetch(`${API_URL}/api/admin/leaderboard`, {
    method: 'POST', headers: jsonHeader(), body: JSON.stringify(data),
  })),

  deleteLeaderboardEntry: async (id) => safeJson(await fetch(`${API_URL}/api/admin/leaderboard/${id}`, {
    method: 'DELETE', headers: authHeader(),
  })),

  // ─── USERS ──────────────────────────────────────────────
  getUsers: async (search = '') => authGet(
    search
      ? `${API_URL}/api/admin/users?search=${encodeURIComponent(search)}`
      : `${API_URL}/api/admin/users`
  ),

  /* ─── INSPIRING STORIES ──────────────────────────────── */
  stories: {
    list: async (params = {}) => {
      const q = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== '') q.set(k, v);
      }
      return authGet(`${API_URL}/api/admin/stories?${q}`);
    },

    stats: async () => authGet(`${API_URL}/api/admin/stories/stats`),
    get:   async (id) => authGet(`${API_URL}/api/admin/stories/${id}`),

    update: async (id, data) => safeJson(await fetch(`${API_URL}/api/admin/stories/${id}`, {
      method: 'PUT', headers: jsonHeader(), body: JSON.stringify(data),
    })),

    setStatus: async (id, status, adminNote) => safeJson(
      await fetch(`${API_URL}/api/admin/stories/${id}/status`, {
        method: 'PATCH', headers: jsonHeader(), body: JSON.stringify({ status, adminNote }),
      })
    ),

    setBadge: async (id, badge) => safeJson(await fetch(`${API_URL}/api/admin/stories/${id}/badge`, {
      method: 'PATCH', headers: jsonHeader(), body: JSON.stringify({ badge }),
    })),

    setHomepage: async (id, data) => safeJson(await fetch(`${API_URL}/api/admin/stories/${id}/homepage`, {
      method: 'PATCH', headers: jsonHeader(), body: JSON.stringify(data),
    })),

    setWeek: async (id, data) => safeJson(await fetch(`${API_URL}/api/admin/stories/${id}/week`, {
      method: 'PATCH', headers: jsonHeader(), body: JSON.stringify(data),
    })),

    removal: async (id, data) => safeJson(await fetch(`${API_URL}/api/admin/stories/${id}/removal`, {
      method: 'PATCH', headers: jsonHeader(), body: JSON.stringify(data),
    })),

    remove: async (id) => safeJson(await fetch(`${API_URL}/api/admin/stories/${id}`, {
      method: 'DELETE', headers: authHeader(),
    })),

    getSettings:  async () => authGet(`${API_URL}/api/admin/stories/settings`),
    saveSettings: async (data) => safeJson(await fetch(`${API_URL}/api/admin/stories/settings`, {
      method: 'PUT', headers: jsonHeader(), body: JSON.stringify(data),
    })),

    /* Hero photo. FormData ke saath Content-Type khud mat do —
       browser ko boundary lagane dena padta hai, warna server file
       padh hi nahi paata. */
    uploadHero: async (file) => {
      const fd = new FormData();
      fd.append('image', file);
      return safeJson(await fetch(`${API_URL}/api/admin/stories/hero-image`, {
        method: 'POST', headers: authHeader(), body: fd,
      }));
    },
  },

  /* ─── MARKETING & INFLUENCER TRACKING ────────────────────
     Influencer ka apna link, uske click, aur un clicks se jo
     registration aur paisa aaya. Ye runner-to-runner referral
     (User.referralCode, checkout par discount) se bilkul alag
     cheez hai — wo discount deta hai, ye sirf ginta hai. */
  marketing: {
    /* ATTRIBUTION_SECRET set hai ya nahi — band feature chupke se
       chalta dikhe, isse bura kuch nahi */
    health: async () => authGet(`${API_URL}/api/admin/marketing/health`),

    overview:    async (p = {}) => authGet(`${API_URL}/api/admin/marketing/overview?${qs(p)}`),
    performance: async (p = {}) => authGet(`${API_URL}/api/admin/marketing/performance?${qs(p)}`),
    exportRows:  async (p = {}) => authGet(`${API_URL}/api/admin/marketing/export?${qs(p)}`),

    influencers: {
      list:   async (p = {}) => authGet(`${API_URL}/api/admin/marketing/influencers?${qs(p)}`),
      detail: async (id, p = {}) =>
        authGet(`${API_URL}/api/admin/marketing/influencers/${id}/detail?${qs(p)}`),

      suggestCode: async (p = {}) =>
        authGet(`${API_URL}/api/admin/marketing/influencers/suggest-code?${qs(p)}`),

      create: async (data) => safeJson(await fetch(`${API_URL}/api/admin/marketing/influencers`, {
        method: 'POST', headers: jsonHeader(), body: JSON.stringify(data),
      })),

      update: async (id, data) => safeJson(await fetch(`${API_URL}/api/admin/marketing/influencers/${id}`, {
        method: 'PUT', headers: jsonHeader(), body: JSON.stringify(data),
      })),

      setStatus: async (id, isActive) =>
        safeJson(await fetch(`${API_URL}/api/admin/marketing/influencers/${id}/status`, {
          method: 'PATCH', headers: jsonHeader(), body: JSON.stringify({ isActive }),
        })),

      remove: async (id) => safeJson(await fetch(`${API_URL}/api/admin/marketing/influencers/${id}`, {
        method: 'DELETE', headers: authHeader(),
      })),
    },
  },

  /* ─── MEDAL STORE ────────────────────────────────────────
     Pichhle events ke bache hue medal. Valley Store (Pahadi
     saamaan) se bilkul alag section — alag routes, alag orders,
     alag switch. Model andar se saajha hai, par admin kabhi
     aapas mein nahi milte. */
  medalStore: {
    overview: async () => authGet(`${API_URL}/api/admin/medal-store/overview`),

    products: {
      list: async (p = {}) => authGet(`${API_URL}/api/admin/medal-store/products?${qs(p)}`),
      get:  async (id) => authGet(`${API_URL}/api/admin/medal-store/products/${id}`),

      create: async (data) => safeJson(await fetch(`${API_URL}/api/admin/medal-store/products`, {
        method: 'POST', headers: jsonHeader(), body: JSON.stringify(data),
      })),

      update: async (id, data) => safeJson(await fetch(`${API_URL}/api/admin/medal-store/products/${id}`, {
        method: 'PUT', headers: jsonHeader(), body: JSON.stringify(data),
      })),

      togglePublish: async (id, isPublished) =>
        safeJson(await fetch(`${API_URL}/api/admin/medal-store/products/${id}/publish`, {
          method: 'PATCH', headers: jsonHeader(), body: JSON.stringify({ isPublished }),
        })),

      remove: async (id) => safeJson(await fetch(`${API_URL}/api/admin/medal-store/products/${id}`, {
        method: 'DELETE', headers: authHeader(),
      })),

      stockLog: async (id) => authGet(`${API_URL}/api/admin/medal-store/products/${id}/stock-log`),

      /* FormData ke saath Content-Type khud mat do — browser ko
         boundary lagane dena padta hai */
      uploadImage: async (file) => {
        const fd = new FormData();
        fd.append('image', file);
        return safeJson(await fetch(`${API_URL}/api/admin/medal-store/products/upload-image`, {
          method: 'POST', headers: authHeader(), body: fd,
        }));
      },
    },

    orders: {
      list: async (p = {}) => authGet(`${API_URL}/api/admin/medal-store/orders?${qs(p)}`),
      get:  async (id) => authGet(`${API_URL}/api/admin/medal-store/orders/${id}`),
      setStatus: async (id, data) =>
        safeJson(await fetch(`${API_URL}/api/admin/medal-store/orders/${id}/status`, {
          method: 'PATCH', headers: jsonHeader(), body: JSON.stringify(data),
        })),
    },

    settings: {
      get:  async () => authGet(`${API_URL}/api/admin/medal-store/settings`),
      save: async (data) => safeJson(await fetch(`${API_URL}/api/admin/medal-store/settings`, {
        method: 'PUT', headers: jsonHeader(), body: JSON.stringify(data),
      })),
    },
  },

  /* ─── VALLEY STORE ───────────────────────────────────────
     Jaan-bujh kar yahin rakha, alag file mein nahi — safeJson aur
     401 par login par bhejna pehle se yahan hai. Alag client banate
     to wo surakshit baaten dobara likhni padtin, aur ek jagah theek
     karne par dusri chhoot jaati. */
  store: {
    products: {
      list: async (params = {}) => {
        const q = new URLSearchParams();
        for (const [k, v] of Object.entries(params)) {
          if (v !== undefined && v !== null && v !== '') q.set(k, v);
        }
        return authGet(`${API_URL}/api/admin/store/products?${q}`);
      },

      get: async (id) => authGet(`${API_URL}/api/admin/store/products/${id}`),

      create: async (data) => safeJson(await fetch(`${API_URL}/api/admin/store/products`, {
        method: 'POST', headers: jsonHeader(), body: JSON.stringify(data),
      })),

      update: async (id, data) => safeJson(await fetch(`${API_URL}/api/admin/store/products/${id}`, {
        method: 'PUT', headers: jsonHeader(), body: JSON.stringify(data),
      })),

      togglePublish: async (id, isPublished) => safeJson(
        await fetch(`${API_URL}/api/admin/store/products/${id}/publish`, {
          method: 'PATCH', headers: jsonHeader(), body: JSON.stringify({ isPublished }),
        })
      ),

      remove: async (id) => safeJson(await fetch(`${API_URL}/api/admin/store/products/${id}`, {
        method: 'DELETE', headers: authHeader(),
      })),

      uploadImage: async (file) => {
        const fd = new FormData();
        fd.append('image', file);
        return safeJson(await fetch(`${API_URL}/api/admin/store/products/upload-image`, {
          method: 'POST', headers: authHeader(), body: fd,
        }));
      },
    },

    settings: {
      get: async () => authGet(`${API_URL}/api/admin/store/settings`),

      save: async (data) => safeJson(await fetch(`${API_URL}/api/admin/store/settings`, {
        method: 'PUT', headers: jsonHeader(), body: JSON.stringify(data),
      })),
    },

    categories: {
      list: async () => authGet(`${API_URL}/api/admin/store/categories`),

      create: async (data) => safeJson(await fetch(`${API_URL}/api/admin/store/categories`, {
        method: 'POST', headers: jsonHeader(), body: JSON.stringify(data),
      })),

      update: async (id, data) => safeJson(await fetch(`${API_URL}/api/admin/store/categories/${id}`, {
        method: 'PUT', headers: jsonHeader(), body: JSON.stringify(data),
      })),

      remove: async (id) => safeJson(await fetch(`${API_URL}/api/admin/store/categories/${id}`, {
        method: 'DELETE', headers: authHeader(),
      })),

      /* Drag-drop ke baad poora kram ek saath. Ek-ek PUT bhejne se
         beech mein koi fail ho jaye to kram aadha badla reh jaata. */
      reorder: async (order) => safeJson(await fetch(`${API_URL}/api/admin/store/categories/reorder`, {
        method: 'PUT', headers: jsonHeader(), body: JSON.stringify({ order }),
      })),
    },

    orders: {
      list: async (p = {}) => authGet(`${API_URL}/api/admin/store/orders?${qs(p)}`),
      get:  async (id) => authGet(`${API_URL}/api/admin/store/orders/${id}`),

      setStatus: async (id, status, note = '') => safeJson(
        await fetch(`${API_URL}/api/admin/store/orders/${id}/status`, {
          method: 'PATCH', headers: jsonHeader(), body: JSON.stringify({ status, note }),
        })),

      setTracking: async (id, data) => safeJson(
        await fetch(`${API_URL}/api/admin/store/orders/${id}/tracking`, {
          method: 'PUT', headers: jsonHeader(), body: JSON.stringify(data),
        })),

      setNote: async (id, adminNote) => safeJson(
        await fetch(`${API_URL}/api/admin/store/orders/${id}/note`, {
          method: 'PUT', headers: jsonHeader(), body: JSON.stringify({ adminNote }),
        })),
    },

    coupons: {
      list: async () => authGet(`${API_URL}/api/admin/store/coupons`),
      get:  async (id) => authGet(`${API_URL}/api/admin/store/coupons/${id}`),

      create: async (data) => safeJson(await fetch(`${API_URL}/api/admin/store/coupons`, {
        method: 'POST', headers: jsonHeader(), body: JSON.stringify(data),
      })),

      update: async (id, data) => safeJson(await fetch(`${API_URL}/api/admin/store/coupons/${id}`, {
        method: 'PUT', headers: jsonHeader(), body: JSON.stringify(data),
      })),

      toggle: async (id, active) => safeJson(
        await fetch(`${API_URL}/api/admin/store/coupons/${id}/active`, {
          method: 'PATCH', headers: jsonHeader(), body: JSON.stringify({ active }),
        })),

      remove: async (id) => safeJson(await fetch(`${API_URL}/api/admin/store/coupons/${id}`, {
        method: 'DELETE', headers: authHeader(),
      })),
    },

    overview: async () => authGet(`${API_URL}/api/admin/store/overview`),
  },

  /* ── Loyalty coupons (Marketing) ── */
  loyalty: {
    overview: async () => authGet(`${API_URL}/api/admin/loyalty/overview`),
    events:   async () => authGet(`${API_URL}/api/admin/loyalty/events`),

    campaigns: {
      list: async () => authGet(`${API_URL}/api/admin/loyalty/campaigns`),

      create: async (data) => safeJson(await fetch(`${API_URL}/api/admin/loyalty/campaigns`, {
        method: 'POST', headers: jsonHeader(), body: JSON.stringify(data),
      })),

      update: async (id, data) => safeJson(await fetch(`${API_URL}/api/admin/loyalty/campaigns/${id}`, {
        method: 'PUT', headers: jsonHeader(), body: JSON.stringify(data),
      })),

      toggle: async (id, active) => safeJson(
        await fetch(`${API_URL}/api/admin/loyalty/campaigns/${id}/active`, {
          method: 'PATCH', headers: jsonHeader(), body: JSON.stringify({ active }),
        })),
    },

    eligible: async (limit = 25) =>
      authGet(`${API_URL}/api/admin/loyalty/eligible?limit=${limit}`),

    /* Shared-phone review queue — yahan se koi account apne aap
       nahi chunta, admin hi chunta hai. */
    ambiguous: async (campaignId) =>
      authGet(`${API_URL}/api/admin/loyalty/ambiguous${campaignId ? `?campaignId=${campaignId}` : ''}`),

    choose: async (data) => safeJson(await fetch(`${API_URL}/api/admin/loyalty/ambiguous/choose`, {
      method: 'POST', headers: jsonHeader(), body: JSON.stringify(data),
    })),

    skipPhone: async (data) => safeJson(await fetch(`${API_URL}/api/admin/loyalty/ambiguous/skip`, {
      method: 'POST', headers: jsonHeader(), body: JSON.stringify(data),
    })),

    generate: async (data) => safeJson(await fetch(`${API_URL}/api/admin/loyalty/generate`, {
      method: 'POST', headers: jsonHeader(), body: JSON.stringify(data),
    })),

    notify: async (data) => safeJson(await fetch(`${API_URL}/api/admin/loyalty/notify`, {
      method: 'POST', headers: jsonHeader(), body: JSON.stringify(data),
    })),

    coupons: async (p = {}) => authGet(`${API_URL}/api/admin/loyalty/coupons?${qs(p)}`),

    toggleCoupon: async (id, active) => safeJson(
      await fetch(`${API_URL}/api/admin/loyalty/coupons/${id}/active`, {
        method: 'PATCH', headers: jsonHeader(), body: JSON.stringify({ active }),
      })),

    /* CSV ko `safeJson` se nahi nikal sakte — wo har gair-JSON
       jawab ko "could not read" bana deta hai. Isliye seedha text. */
    csv: async (p = {}) => {
      const res = await fetch(`${API_URL}/api/admin/loyalty/coupons?${qs({ ...p, format: 'csv' })}`,
        { headers: authHeader() });
      if (!res.ok) return { success: false, message: `The server returned ${res.status}` };
      return { success: true, text: await res.text() };
    },
  },
};