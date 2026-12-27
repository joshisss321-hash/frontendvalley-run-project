
// "use client";

// import { useParams, useRouter } from "next/navigation";
// import { useState, useEffect } from "react";
// import Navbar from "../../../components/Navbar";
// import PaymentBox from "../../../components/PaymentBox";

// export default function RegisterPage() {
//   const { slug } = useParams();
//   const router = useRouter();

//   const [order, setOrder] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [eventPrice, setEventPrice] = useState(349);

//   const [form, setForm] = useState({
//     name: "",
//     email: "",
//     phone: "",
//     phone2: "",
//     address1: "",
//     address2: "",
//     landmark: "",
//     pincode: "",
//     city: "",
//     state: "",
//     category: "",
//     source: "",
//     coupon: "",
//   });

//   /* ================= FETCH EVENT ================= */
//   useEffect(() => {
//     const fetchEvent = async () => {
//       try {
//         const res = await fetch(
//           `${process.env.NEXT_PUBLIC_API_URL}/api/events/${slug}`
//         );
//         const data = await res.json();

//         if (!data.success) {
//           router.replace("/challenges");
//           return;
//         }

//         if (data.event?.price) {
//           setEventPrice(data.event.price);
//         }
//       } catch {
//         router.replace("/challenges");
//       }
//     };

//     fetchEvent();
//   }, [slug, router]);

//   /* ================= FORM HANDLER ================= */
//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setForm((prev) => ({ ...prev, [name]: value }));
//   };

//   const isFormValid =
//     form.name &&
//     form.email.includes("@") &&
//     form.phone &&
//     form.phone === form.phone2 &&
//     form.address1 &&
//     form.address2 &&
//     form.landmark &&
//     form.pincode &&
//     form.city &&
//     form.state &&
//     form.category &&
//     form.source;

//   /* ================= CREATE ORDER ================= */
//   const createOrder = async () => {
//     if (!isFormValid || loading) return;

//     setLoading(true);

//     try {
//       const res = await fetch(
//         `${process.env.NEXT_PUBLIC_API_URL}/api/payment/create-order`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             amount: Number(eventPrice),
//           }),
//         }
//       );

//       const data = await res.json();

//       if (data.success) {
//         setOrder(data.order);
//       } else {
//         alert(data.message || "Order creation failed");
//       }
//     } catch (err) {
//       alert("Payment initiation failed");
//     }

//     setLoading(false);
//   };

//   return (
//     <main className="bg-gray-50 min-h-screen">
//       <Navbar />

//       <section className="py-20 px-6 max-w-7xl mx-auto">

//         {/* HEADER */}
//         <div className="text-center mb-14">
//           <h1 className="text-4xl font-extrabold mb-3">
//             Premium Registration Form
//           </h1>
//           <p className="text-gray-600">
//             Step 1: Fill the registration form <br />
//             Step 2: Complete payment to confirm your entry
//             Registration will be considered successful only after payment completion and redirection to the success page. Without confirmation, your entry will not be saved.
//           </p>
//         </div>

//         <div className="grid lg:grid-cols-3 gap-10">

//           {/* LEFT FORM */}
//           <div className="lg:col-span-2 bg-white p-10 rounded-3xl shadow-xl space-y-6">

//             <h2 className="text-2xl font-bold mb-4">
//               Personal Details
//             </h2>

//             <Input name="name" placeholder="Full Name *" onChange={handleChange} />
//             <Input name="email" placeholder="Email *" onChange={handleChange} />
//             <Input name="phone" placeholder="Phone *" onChange={handleChange} />
//             <Input name="phone2" placeholder="Re-enter Phone *" onChange={handleChange} />

//             <h2 className="text-2xl font-bold pt-6">
//               Address Details
//             </h2>

//             <Input name="address1" placeholder="House / Flat *" onChange={handleChange} />
//             <Input name="address2" placeholder="Street / Area *" onChange={handleChange} />
//             <Input name="landmark" placeholder="Landmark *" onChange={handleChange} />
//             <Input name="pincode" placeholder="Pincode *" onChange={handleChange} />
//             <Input name="city" placeholder="City *" onChange={handleChange} />
//             <Input name="state" placeholder="State *" onChange={handleChange} />

//             <div>
//             <label>Select Challenge Category *</label>
//            <select 
//   name="category" 
//   value={form.category}   // ✅ yeh sahi hai
//   onChange={handleChange}
//   className="w-full p-2 rounded bg-slate-300"
// >
//   <option value="">Select Category *</option>

//   <optgroup label="Running">
//     <option>Running 1600mtr</option>
//     <option>Running 3.2Km</option>
//     <option>Running 5Km</option>
//     <option>Running 10Km</option>
//     <option>Running 21Km</option>
//   </optgroup>

//   <optgroup label="Cycling">
//     <option>Cycling 10Km</option>
//     <option>Cycling 25Km</option>
//     <option>Cycling 50Km</option>
//     <option>Cycling 100Km</option>
//   </optgroup>
// </select>
//           </div>


//             <select name="source" onChange={handleChange} className="input">
//               <option value="">How did you find us? *</option>
//               <option>Instagram</option>
//               <option>WhatsApp</option>
//               <option>Friend</option>
//               <option>Other</option>
//             </select>

//             {/* <Input name="coupon" placeholder="Coupon Code (optional)" onChange={handleChange} /> */}
//           </div>

//           {/* RIGHT SUMMARY */}
//           <div className="bg-white p-10 rounded-3xl shadow-xl h-fit sticky top-28">

//             <h2 className="text-2xl font-bold mb-6">
//               Order Summary
//             </h2>

//             <ul className="space-y-3 text-gray-700 mb-6">
//               <li>✔ Premium Metal Medal</li>
//               <li>✔ Digital Certificate</li>
//               <li>✔ Free Shipping</li>
//             </ul>

//             <div className="border-t pt-4 flex justify-between font-semibold text-lg mb-6">
//               <span>Total</span>
//               <span>₹{eventPrice}</span>
//             </div>

//             {!order ? (
//               <button
//                 type="button"
//                 disabled={!isFormValid || loading}
//                 onClick={createOrder}
//                 className={`w-full py-4 rounded-full text-white font-semibold text-lg transition
//                 ${isFormValid
//                   ? "bg-red-600 hover:bg-red-700 hover:scale-105"
//                   : "bg-gray-400 cursor-not-allowed"}`}
//               >
//                 {loading ? "Processing..." : `Pay ₹${eventPrice}`}
//               </button>
//             ) : (
//               <PaymentBox
//                 eventSlug={slug}
//                 form={form}
//                 order={order}
//               />
//             )}

//           </div>

//         </div>
//       </section>

//       <style jsx>{`
//         .input {
//           width: 100%;
//           padding: 14px;
//           border: 1px solid #e5e7eb;
//           border-radius: 14px;
//           outline: none;
//           transition: 0.3s;
//         }
//         .input:focus {
//           border-color: #dc2626;
//           box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.15);
//         }
//       `}</style>
//     </main>
//   );
// }

// /* REUSABLE INPUT */
// function Input({ name, placeholder, onChange }) {
//   return (
//     <input
//       name={name}
//       placeholder={placeholder}
//       onChange={onChange}
//       className="input"
//     />
//   );
// }

"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import { trackRewards } from "../../../../lib/rewardsTrack";
import Navbar from "../../../components/Navbar";
import PaymentBox from "../../../components/PaymentBox";
import PackagePicker from "./PackagePicker";
import { getSavedReferral } from "../../../components/ReferralCapture";
import { getAttributionToken } from "@/app/components/AttributionCapture";
import { userAPI, getUserToken } from "../../../../lib/userApi";
import { CATEGORY_GROUPS } from "../../../../lib/categories";

/* Sabse aam email typo — inhi ki wajah se OTP aur certificate wapas
   aa jaate hain. Rokte nahi, sirf tokte hain; ho sakta hai pata sach
   mein aisa ho. */
const TYPOS = {
  "gmial.com": "gmail.com",  "gmai.com": "gmail.com",   "gmail.con": "gmail.com",
  "gmail.co": "gmail.com",   "gmail.cm": "gmail.com",   "gnail.com": "gmail.com",
  "gmaill.com": "gmail.com", "gamil.com": "gmail.com",  "gmail.comm": "gmail.com",
  "yahooo.com": "yahoo.com", "yaho.com": "yahoo.com",   "yahoo.con": "yahoo.com",
  "hotmial.com": "hotmail.com", "outlok.com": "outlook.com",
  "rediffmail.co": "rediffmail.com",
};

/** Shak ho to sahi pata lautao, warna null */
const suggestEmail = (raw) => {
  const email  = String(raw || "").trim().toLowerCase();
  const at     = email.lastIndexOf("@");
  if (at < 1) return null;

  const domain = email.slice(at + 1);
  const fix    = TYPOS[domain];
  return fix ? email.slice(0, at + 1) + fix : null;
};

export default function RegisterPage() {
  const { slug }  = useParams();
  const router    = useRouter();

  const [order, setOrder]         = useState(null);
  const [loading, setLoading]     = useState(false);
  const [eventPrice, setEventPrice] = useState(349);
  const [event, setEvent] = useState(null);

  /* ── Package ──
     `packages` khali rahe (flag band, ya event par kuch set na ho) to
     niche sab kuch bilkul aaj jaisa chalta hai: picker render hi nahi
     hota, pkgId Medal Only par rehta hai, aur create-order mein
     package ke fields jaate hi nahi. */
  const [packages, setPackages] = useState([]);
  const [pkgId, setPkgId]       = useState("");
  const [pkgSize, setPkgSize]   = useState("");
  /* null = kuch chuna hi nahi. Khali string ek ASLI design id hai
     (package ka pehla design), isliye dono alag rakhne pade. */
  const [pkgDesign, setPkgDesign] = useState(null);

  /* ── Coupon / referral ── */
  const [applied, setApplied]         = useState(null);  // { code, discount, finalAmount, message }
  const [couponError, setCouponError] = useState("");
  const [couponBusy, setCouponBusy]   = useState(false);

  /* Is event ke liye ye email/number pehle se registered hai.
     Alert se batana theek nahi tha — band karte hi gaayab ho jaata tha. */
  const [blocked, setBlocked] = useState(null); // { field, message }

  const [form, setForm] = useState({
    name:     "",
    email:    "",
    email2:   "",
    phone:    "",
    phone2:   "",
    address1: "",
    address2: "",
    landmark: "",
    pincode:  "",
    city:     "",
    state:    "",
    category: "",
    source:   "",
    coupon:   "",
  });

  /* ── Fetch event price ── */
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res  = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events/${slug}`);
        const data = await res.json();
        if (!data.success) { router.replace("/challenges"); return; }
        if (data.event?.price) setEventPrice(data.event.price);
        setEvent(data.event || null);

        const pk = Array.isArray(data.packages) ? data.packages : [];
        setPackages(pk);
        /* Medal Only pehle se chuna hua — wahi default hai aur wahi
           aaj tak chal raha hai. Koi package na ho to khali rehta
           hai aur create-order mein kuch extra jaata hi nahi. */
        if (pk.length) setPkgId(pk[0].id);

        /* ── Premium Kit page se aaye hain? ──
           Wahan package aur size chun kar aaya hai, to yahan dobara
           chunwana bekaar ki rukawat hai. Bilkul wahi tareeka jo
           `?window=` ke liye pehle se chal raha hai.

           Daam yahan se nahi aata — sirf kya chuna tha. Server
           apne DB se khud daam lagata hai, aur URL badalne se sirf
           "SIZE_UNAVAILABLE" jaisa saaf jawab milta hai. */
        if (typeof window !== "undefined") {
          const q    = new URLSearchParams(window.location.search);
          const want = q.get("package");
          const size = (q.get("size") || "").toUpperCase();
          const dsn  = q.get("design");          // null = bheja hi nahi

          const match = pk.find((x) => x.id === want && x.buyable !== false);
          if (match) {
            setPkgId(match.id);

            /* Design bhi utha lo. Link purana ho sakta hai ya banda
               khud URL badal sakta hai, isliye wahi design lete hain
               jo sach mein list mein hai. */
            const dList = match.designs || [];
            const d = dsn !== null ? dList.find((x) => x.id === dsn) : dList[0];
            if (d) setPkgDesign(d.id);

            /* Size tabhi jab wo USI design mein abhi stock mein hai.
               Server bhi yahi jaanchta hai — ye sirf pehle rok leta
               hai taaki banda wahan tak jaaye hi na. */
            const live = (d?.sizes || match.sizes || [])
              .find((sz) => sz.label === size && sz.inStock);
            if (live) setPkgSize(live.label);
          }
        }

        /* Challenge page se "Choose 21" dabakar aaye hain to wahi window
           pehle se chuni hui mile — dobara chunwana bekaar ki rukawat hai. */
        if (typeof window !== "undefined") {
          const picked = new URLSearchParams(window.location.search).get("window");
          const valid = (data.event?.streakOptions || []).some((o) => o.label === picked);
          if (valid) setForm((p) => ({ ...p, category: picked }));
        }
      } catch {
        router.replace("/challenges");
      }
    };
    fetchEvent();
  }, [slug, router]);

  /* Referral link se aaye hain to code apne aap bhar do */
  useEffect(() => {
    const saved = getSavedReferral();
    if (saved) setForm((prev) => ({ ...prev, coupon: saved }));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));

    // Jo cheez ruki thi wahi badal rahe hain? To purana error hata do.
    if (blocked && (name.startsWith("email") || name.startsWith("phone"))) {
      setBlocked(null);
    }
  };

  /* ── Coupon apply ── */
  const applyCoupon = async () => {
    const code = (form.coupon || "").trim();
    if (!code || couponBusy) return;

    setCouponBusy(true);
    setCouponError("");

    /* Package bhi bhejo — loyalty ki dar package par nirbhar hai
       (normal 10%, T-shirt 16%). Daam phir bhi server nikalta hai. */
    const res = await userAPI.validateCoupon({
      code,
      eventSlug:  slug,
      email:      String(form.email || "").trim().toLowerCase(),
      packageId:  pkgId || undefined,
      tshirtSize: pkgSize || undefined,
      designId:   pkgDesign || undefined,
    });

    if (res.success) {
      setApplied(res);
      /* Sirf haan/na ki ginti — code kabhi nahi jaata */
      if (res.kind === "loyalty") trackRewards("validate_ok", { once: false });
      setOrder(null); // purana order ab galat amount ka hai
    } else {
      if (/reward|returning|sign in/i.test(res.message || "") || res.code === "LOGIN_REQUIRED") {
        trackRewards("validate_fail", { once: false });
      }
      setApplied(null);
      /* Login chahiye — alag message, taaki banda samjhe ki code
         galat nahi hai, bas sign in karna hai */
      setCouponError(
        res.code === "LOGIN_REQUIRED"
          ? "This is a personal reward — please sign in with the account that received it."
          : (res.message || "This code is not valid")
      );
    }

    setCouponBusy(false);
  };

  /* Package badla to chhoot dobara ginni padti hai — 10% aur 16%
     alag hain. Purana `applied` rakh dete to customer ko ek rakam
     dikhti aur Razorpay doosri kaat leta. */
  useEffect(() => {
    if (!applied || applied.kind !== "loyalty") return;
    applyCoupon();
    // eslint-disable-next-line
  }, [pkgId]);

  const removeCoupon = () => {
    setApplied(null);
    setCouponError("");
    setForm(prev => ({ ...prev, coupon: "" }));
    setOrder(null);
  };

  /* ── Daam ──
     Package chuna hi na ho (flag band, ya Medal Only) to niche wali
     line hu-ba-hu wahi hai jo pehle thi — isliye live raaste par
     ek paisa bhi nahi badla.

     Kit par alag hisaab isliye chahiye ki coupon SIRF medal wale
     hisse par lagta hai (server bhi yahi karta hai). `finalAmount`
     server se medal ke daam par bana hota hai, kit ke daam par
     nahi, isliye use seedha nahi le sakte. */
  const chosenPkg = packages.find((p) => p.id === pkgId) || null;
  const isKit     = !!chosenPkg && chosenPkg.id !== "medal-only";

  const payable = isKit
    ? Math.max(1, chosenPkg.price - (applied ? applied.discount : 0))
    : (applied ? applied.finalAmount : eventPrice);

  /* Picker mein bhi yahi dikhta hai, isliye ek hi jagah se */
  const needsSize = !!chosenPkg?.requiresSize;

  const isStreak = event?.challengeType === "streak";

  /* Email milane se pehle safai — "Abc@Gmail.com " aur "abc@gmail.com"
     ek hi hain, inhe alag batana bekaar ki pareshani hogi. */
  const tidy = (e) => String(e || "").trim().toLowerCase();

  const emailLooksReal = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(tidy(form.email));
  const emailsMatch    = tidy(form.email) === tidy(form.email2);

  const isFormValid =
    form.name &&
    emailLooksReal &&
    emailsMatch &&
    form.phone &&
    form.phone === form.phone2 &&
    form.address1 &&
    form.address2 &&
    form.landmark &&
    form.pincode &&
    form.city &&
    form.state &&
    form.category &&
    form.source &&
    /* Size chahiye to size chune bina "Pay" dabana nahi chahiye.
       Server bhi mana kar deta hai, par wahan tak pahunchne se
       pehle rok lena behtar hai. */
    (!needsSize || !!pkgSize);

  /* ── Create Razorpay order ── */
  const createOrder = async () => {
    if (!isFormValid || loading) return;
    setLoading(true);
    setBlocked(null);

    /* Attribution token — na mile to khali. Ye kabhi throw nahi karta
       aur payment ko kabhi nahi rokta. */
    const attrToken = await getAttributionToken();

    try {
      /* ⚠️ LOYALTY COUPON KE LIYE TOKEN YAHAN BHEJNA ZAROORI HAI.

         Ye live par toot chuka hai: coupon apply hota tha, ₹587
         bhi dikhta tha, par Pay dabate hi "Please sign in with
         the account that received this coupon" aa jaata.

         Wajah: `/api/coupon/validate` userApi se jaata hai jo
         token khud lagata hai, par ye fetch sirf Content-Type
         bhejta tha. Server ko user mila hi nahi, aur loyalty
         coupon ki maalik-jaanch fail ho gayi.

         Token na ho to header jaata hi nahi — guest registration
         (jo aaj bhi sabse zyada hoti hai) bilkul pehle jaisi
         chalti hai. */
      const userToken = getUserToken();

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/payment/create-order`,
        {
          method:  "POST",
          headers: {
            "Content-Type": "application/json",
            ...(userToken ? { Authorization: `Bearer ${userToken}` } : {}),
          },
          // ✅ FIX: notes mein poora form data bhejo
          // Webhook yahan se data uthayega agar user back press kare
          body: JSON.stringify({
            amount:    Number(eventPrice),
            eventSlug: slug,
            name:      form.name,
            // Saaf karke bhejo — "  Abc@Gmail.com " se alag account na ban jaye
            email:     tidy(form.email),
            phone:     form.phone,
            address1:  form.address1,
            address2:  form.address2,
            landmark:  form.landmark,
            city:      form.city,
            state:     form.state,
            pincode:   form.pincode,
            category:  form.category,
            source:    form.source,
            // Server khud dobara verify karta hai — yahan sirf code jaata hai
            couponCode: applied ? applied.code : "",

            /* Marketing attribution — ek opaque signed token jo server
               ne hi banaya tha. Isme influencer ki id ho sakti hai, par
               hum wo id bhejte nahi aur na hi padh sakte hain; token ka
               ek akshar badla to server use thukra dega. Khali bhi ja
               sakta hai (cookie band, ya koi campaign link nahi) — tab
               registration bilkul waise hi banti hai jaise pehle. */
            attributionToken: attrToken,

            /* Package — sirf tab jab sach mein koi chuna gaya ho.
               Medal Only par ye dono jaate hi nahi, isliye server
               par bhi purana raasta hi chalta hai.

               Daam yahan se nahi jaata: server apne DB se khud
               lagata hai. Upar wala `amount` sirf legacy events ke
               liye hai aur package hone par server use dekhta tak
               nahi. */
            ...(isKit ? {
              packageId: pkgId,
              tshirtSize: pkgSize,
              /* null ho to bhejte hi nahi — server tab pehla design
                 chun leta hai, aur purane link waise hi chalte hain */
              ...(pkgDesign !== null ? { designId: pkgDesign } : {}),
            } : {}),
          }),
        }
      );

      const data = await res.json();

      if (data.success) {
        setOrder(data.order);
      } else if (data.code === "ALREADY_REGISTERED") {
        /* Razorpay kholna hi nahi hai — entry ban hi nahi sakti,
           paisa kat jaata aur refund admin ko karna padta. */
        setBlocked({ field: data.field, message: data.message });
      } else if (
        data.code === "SIZE_OUT_OF_STOCK" ||
        data.code === "SIZE_UNAVAILABLE" ||
        data.code === "PACKAGE_UNAVAILABLE" ||
        data.code === "PACKAGE_NOT_READY"
      ) {
        /* Beech mein size khatam ho gayi (ya admin ne band kar di).
           Sirf alert dikhana adhoora hai — chip abhi bhi "available"
           dikha rahi hogi aur banda wahi size dobara dabayega. Taazi
           list laakar size hata dete hain. */
        alert(data.message || "That size is no longer available.");
        setPkgSize("");
        try {
          const r = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events/${slug}`);
          const d = await r.json();
          if (d.success && Array.isArray(d.packages)) setPackages(d.packages);
        } catch { /* list purani reh jaaye to bhi server to mana karega hi */ }
      } else {
        alert(data.message || "Order creation failed. Try again.");
      }
    } catch {
      alert("Payment initiation failed. Please try again.");
    }

    setLoading(false);
  };

  return (
    <main className="bg-gray-50 min-h-screen">
      <Navbar />

      <section className="py-20 px-6 max-w-7xl mx-auto">

        {/* Header */}
        <div className="text-center mb-14">
          <h1 className="text-4xl font-extrabold mb-3">
            Premium Registration Form
          </h1>
          <p className="text-gray-600 max-w-xl mx-auto">
            Step 1: Fill the registration form<br/>
            Step 2: Complete payment to confirm your entry.
            Registration is confirmed only after successful payment.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-10">

          {/* LEFT — Form */}
          <div className="lg:col-span-2 bg-white p-10 rounded-3xl shadow-xl space-y-6">

            <h2 className="text-2xl font-bold">Personal Details</h2>

            {/* Registration par {user, event} ka unique index hai aur user email se
                pehchana jaata hai. Isliye same email par doosri entry banti hi nahi.
                Log ye jaane bina do baar bhar dete the — isliye sabse upar, laal mein. */}
            <div className="border-2 border-red-500 bg-red-50 rounded-xl p-4 -mt-2">
              <p className="text-base font-extrabold text-red-700 mb-2 flex items-center gap-2">
                <span aria-hidden="true">⚠️</span>
                One registration per email and mobile number
              </p>
              <p className="text-sm text-red-900 leading-relaxed">
                Each email address and mobile number can be used for{' '}
                <strong className="font-bold">one registration only</strong>. If you enter
                details that have already been used for this event, a second entry will
                <strong className="font-bold"> not</strong> be created.
              </p>
              <p className="text-sm text-red-900 leading-relaxed mt-2">
                Registering for a family member or friend? Please fill a{' '}
                <strong className="font-bold">separate form with their own email address
                and mobile number</strong> — this keeps every runner&apos;s BIB, medal
                delivery and certificate correctly linked to them.
              </p>
            </div>

            {/* Sabse zyada shikayat isi ki aati hai — pehle hi bata do */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 -mt-2">
              <p className="text-sm font-bold text-amber-900 mb-1">
                Please double-check these two
              </p>
              <ul className="text-sm text-amber-800 space-y-1">
                <li>
                  📧 <strong>Email must be correct</strong> — your login code,
                  registration confirmation and e-certificate all go here.
                  A wrong email means you get none of them.
                </li>
                <li>
                  📱 <strong>Use your WhatsApp number</strong> — the team contacts you
                  here about your medal delivery.
                </li>
              </ul>
            </div>

            <Input name="name"     placeholder="Full Name *"        onChange={handleChange}/>

            <Input name="email"    placeholder="Email *"            onChange={handleChange} type="email"/>
            <Input name="email2"   placeholder="Re-enter Email *"   onChange={handleChange} type="email"/>

            {/* Domain mein typo laga — rokte nahi, sirf tokte hain */}
            {suggestEmail(form.email) && (
              <p className="text-amber-700 text-sm -mt-2">
                🤔 Did you mean <strong>{suggestEmail(form.email)}</strong>?
              </p>
            )}

            {form.email && form.email2 && !emailsMatch && (
              <p className="text-red-500 text-sm -mt-2">⚠️ Email addresses do not match</p>
            )}

            {form.email && form.email2 && emailsMatch && emailLooksReal && (
              <p className="text-green-600 text-sm -mt-2">✓ Email confirmed</p>
            )}

            <Input name="phone"    placeholder="WhatsApp Number *"     onChange={handleChange} type="tel"/>
            <Input name="phone2"   placeholder="Re-enter WhatsApp Number *" onChange={handleChange} type="tel"/>

            {form.phone && form.phone2 && form.phone !== form.phone2 && (
              <p className="text-red-500 text-sm -mt-2">⚠️ Phone numbers do not match</p>
            )}

            <h2 className="text-2xl font-bold pt-4">Address Details</h2>
            <p className="text-gray-500 text-sm -mt-4">Your medal will be delivered here. Fill carefully.</p>

            <Input name="address1" placeholder="House / Flat No. *"  onChange={handleChange}/>
            <Input name="address2" placeholder="Street / Area *"     onChange={handleChange}/>
            <Input name="landmark" placeholder="Landmark *"          onChange={handleChange}/>
            <Input name="pincode"  placeholder="Pincode *"           onChange={handleChange}/>
            <Input name="city"     placeholder="City *"              onChange={handleChange}/>
            <Input name="state"    placeholder="State *"             onChange={handleChange}/>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                {isStreak ? "Choose Your Window *" : "Select Challenge Category *"}
              </label>

              {isStreak ? (
                /* Streak challenge: doori nahi, window chunna hai.
                   Dropdown ki jagah card — kyunki yahan "7 of 9" ka matlab
                   samjhana zaroori hai, warna log andaza lagate rehte hain. */
                <div className="space-y-2">
                  {(event?.streakOptions || []).map((o) => {
                    const on = form.category === o.label;
                    const misses = Math.max(0, o.windowDays - o.goalDays);
                    return (
                      <button
                        key={o.label}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, category: o.label }))}
                        className={`w-full text-left rounded-2xl p-4 border-2 transition ${
                          on ? "border-red-600 bg-red-50" : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-3 flex-wrap">
                          <span className="font-extrabold text-lg">
                            {o.goalDays} active days
                          </span>
                          <span className="text-sm text-gray-500">
                            in {o.windowDays} days
                          </span>
                        </div>
                        <div className="text-[13px] text-gray-600 mt-1">
                          {misses > 0
                            ? `${misses} rest ${misses === 1 ? "day" : "days"} built in`
                            : "No rest days — every day counts"}
                        </div>
                      </button>
                    );
                  })}

                  {event?.streakMinMinutes > 0 && (
                    <p className="text-[12px] text-gray-500 pt-1 leading-relaxed">
                      A day counts when you log one activity of{" "}
                      <strong>{event.streakMinMinutes}+ minutes</strong>
                      {event.streakOutdoorOnly ? ", outdoors with GPS" : ""}. Your window starts
                      the day after you register.
                    </p>
                  )}
                </div>
              ) : (
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="input"
                >
                  <option value="">-- Select Category --</option>
                  {/* Options lib/categories.js se — pricing page bhi wahi dikhata hai */}
                  {CATEGORY_GROUPS.map((group) => (
                    <optgroup key={group.key} label={group.label}>
                      {group.options.map((opt) => (
                        <option key={opt}>{opt}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                How did you find us? *
              </label>
              <select name="source" onChange={handleChange} className="input">
                <option value="">-- Select --</option>
                <option>Instagram</option>
                <option>WhatsApp</option>
                <option>Friend</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          {/* RIGHT — Summary */}
          <div className="bg-white p-10 rounded-3xl shadow-xl h-fit sticky top-28">

            <h2 className="text-2xl font-bold mb-6">Order Summary</h2>

            <ul className="space-y-3 text-gray-700 mb-6">
              <li>✔ Premium Metal Medal</li>
              {/* Kit chuna ho to wo bhi list mein — warna banda
                  soch sakta hai ki T-shirt alag se aayegi */}
              {isKit && (() => {
                const d = (chosenPkg?.designs || []).find((x) => x.id === pkgDesign);
                return (
                  <li>
                    ✔ {d?.name || "Premium Event T-Shirt"}
                    {pkgSize ? ` (size ${pkgSize})` : ""}
                  </li>
                );
              })()}
              <li>✔ Digital Certificate</li>
              <li>✔ Free Pan-India Shipping</li>
              <li>✔ Leaderboard Recognition</li>
            </ul>

            {/* ── Package ──
                Do se kam package hon to ye khud kuch render nahi
                karta, yaani page bilkul aaj jaisa dikhta hai. */}
            <PackagePicker
              packages={packages}
              value={pkgId}
              size={pkgSize}
              onChange={(id, sz) => {
                setPkgId(id);
                setPkgSize(sz);
                /* Package badla to purana order ab galat daam ka hai */
                setOrder(null);
              }}
              /* Ek se zyada design wale package ke liye poora product
                 page — design wahan chunna hota hai, yahan nahi */
              onExplore={() => router.push(`/challenges/${slug}/premium-kit`)}
            />

            {/* ── Coupon / referral code ── */}
            <div className="border-t pt-4 mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Have a ValleyRun Rewards coupon?
              </label>

              {/* ⚠️ "may be eligible" — "are eligible" nahi.

                  Reward sirf un logon ko milta hai jinka coupon
                  bana ho. Agar yahan likh dein ki har purana
                  participant eligible hai, to jiska coupon nahi
                  bana wo support ko likhega — aur hum hi usse
                  wada kar chuke honge. */}
              <p className="text-xs text-gray-500 mb-1.5 leading-relaxed">
                Already registered for a previous ValleyRun event? You may be
                eligible for an exclusive returning participant discount!
              </p>

              {/* Sabse zaroori line — raasta yahin likha hona
                  chahiye, kahin aur nahi. */}
              <p className="text-xs text-gray-500 mb-2 leading-relaxed">
                Find your personal coupon in{" "}
                <Link href="/profile?tab=reward"
                  className="font-semibold text-red-600 hover:text-red-700 underline">
                  My Profile → ValleyRun Rewards
                </Link>
              </p>

              {applied ? (
                <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono font-bold text-green-800 text-sm">{applied.code}</p>
                    <p className="text-xs text-green-700">
                      {applied.kind === "loyalty"
                        ? `Returning runner reward — ${applied.percent}% off`
                        : applied.message}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="shrink-0 text-xs font-semibold text-gray-500 hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <input
                      name="coupon"
                      value={form.coupon}
                      onChange={(e) => {
                        setCouponError("");
                        setForm(prev => ({ ...prev, coupon: e.target.value.toUpperCase() }));
                      }}
                      placeholder="Paste your coupon"
                      className="input flex-1 uppercase"
                    />
                    <button
                      type="button"
                      onClick={applyCoupon}
                      disabled={!form.coupon.trim() || couponBusy}
                      className="shrink-0 bg-gray-900 disabled:bg-gray-300 text-white text-sm font-bold px-5 rounded-2xl hover:bg-gray-800 transition"
                    >
                      {couponBusy ? "..." : "Apply"}
                    </button>
                  </div>

                  {couponError && (
                    <p className="text-red-600 text-xs mt-2">{couponError}</p>
                  )}
                  {!couponError && (
                    <p className="text-gray-400 text-xs mt-2">
                      A friend&apos;s referral code works here too.
                    </p>
                  )}

                  {/* ⚠️ Naye runner ke liye.

                      Coupon ka box dekh kar naya banda sochta hai
                      ki wo kuch chhod raha hai — "mera coupon
                      kahan hai?" Yahi sawaal support par aata
                      hai. Isliye saaf likh diya ki ye hissa
                      chhodna bilkul theek hai. */}
                  <div className="mt-3 rounded-xl bg-gray-50 px-3 py-2.5">
                    <p className="text-[11.5px] text-gray-500 leading-relaxed">
                      <span className="font-semibold text-gray-600">New to ValleyRun? No worries!</span>{" "}
                      This offer is for eligible returning participants. You can
                      skip this section and continue with registration.
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* ── Totals ── */}
            <div className="border-t pt-4 mb-6 space-y-2">
              {applied && (
                <>
                  <div className="flex justify-between text-gray-600 text-sm">
                    <span>Registration amount</span>
                    {/* Loyalty par server poore package ka daam bhejta
                        hai. Baaki coupons par `originalAmount` medal ke
                        daam par bana hota hai, isliye kit par kit ka
                        daam dikhana padta hai. */}
                    <span>
                      ₹{applied.kind === "loyalty"
                        ? applied.originalAmount
                        : (isKit ? chosenPkg.price : applied.originalAmount)}
                    </span>
                  </div>

                  <div className="flex justify-between text-green-600 text-sm font-semibold">
                    <span>
                      {applied.kind === "loyalty"
                        ? `Returning runner discount (${applied.percent}%)`
                        : "Discount"}
                    </span>
                    <span>− ₹{applied.discount}</span>
                  </div>

                  {/* ⚠️ Ye line SIRF purane coupons par sach hai.
                      Loyalty poore package par lagti hai — wahan ye
                      likhna jhooth hota. */}
                  {isKit && applied.kind !== "loyalty" && (
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Your code applies to the medal entry. The T-shirt is
                      charged at full price.
                    </p>
                  )}

                  {applied.kind === "loyalty" && (
                    <p className="text-xs text-gray-400 leading-relaxed">
                      {applied.hasTshirt
                        ? `${applied.percent}% off your whole T-shirt package — thank you for coming back.`
                        : `${applied.percent}% off your registration — thank you for coming back.`}
                    </p>
                  )}
                </>
              )}

              <div className="flex justify-between font-bold text-xl pt-2">
                <span>Total</span>
                <span className="text-red-600">₹{payable}</span>
              </div>
            </div>

            {blocked && (
              <div className="border-2 border-red-500 bg-red-50 rounded-xl p-4 mb-4">
                <p className="text-base font-extrabold text-red-700 mb-2 flex items-center gap-2">
                  <span aria-hidden="true">⛔</span>
                  Already registered
                </p>
                <p className="text-sm text-red-900 leading-relaxed">{blocked.message}</p>
                <p className="text-sm text-red-900 leading-relaxed mt-2">
                  Already registered yourself? Your BIB number, medal status and
                  certificate are all in{' '}
                  <a href="/profile" className="font-bold underline">My Profile</a>.
                </p>
              </div>
            )}

            {!order ? (
              <>
                <button
                  type="button"
                  disabled={!isFormValid || loading}
                  onClick={createOrder}
                  className={`w-full py-4 rounded-full text-white font-bold text-lg transition-all
                    ${isFormValid
                      ? "bg-red-600 hover:bg-red-700 hover:scale-105"
                      : "bg-gray-300 cursor-not-allowed"
                    }`}
                >
                  {loading ? "Processing..." : `Pay ₹${payable} →`}
                </button>
                {!isFormValid && (
                  <p className="text-gray-400 text-xs text-center mt-3">
                    Fill all required fields to continue
                  </p>
                )}
              </>
            ) : (
              <PaymentBox eventSlug={slug} form={form} order={order}/>
            )}

            <p className="text-center text-gray-400 text-xs mt-4">
              🔒 100% secure payment via Razorpay
            </p>
          </div>
        </div>
      </section>

      <style jsx>{`
        .input {
          width: 100%;
          padding: 14px;
          border: 1px solid #e5e7eb;
          border-radius: 14px;
          outline: none;
          font-size: 14px;
          transition: 0.2s;
        }
        .input:focus {
          border-color: #dc2626;
          box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.15);
        }
      `}</style>
    </main>
  );
}

function Input({ name, placeholder, onChange, type = "text" }) {
  return (
    <input
      name={name}
      type={type}
      placeholder={placeholder}
      onChange={onChange}
      className="input"
    />
  );
}