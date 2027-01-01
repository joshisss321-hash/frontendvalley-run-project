// "use client";
// import Link from "next/link";
// import { useState } from "react";

// export default function Navbar() {
//   const [open, setOpen] = useState(false);

//   const links = [
//     { name: "Home", href: "/" },
//     { name: "Challenges", href: "/challenges" },
//     { name: "Gallery", href: "/gallery" },
//     { name: "About", href: "/about" },
//     { name: "Leaderboard", href: "/leaderboard" },
//     { name: "Premium Registration", href: "/premium-registration" },
//   ];

//   return (
//     <header className="sticky top-0 z-50 bg-white shadow-md">
//       <nav className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
//         <Link href="/" className="text-2xl font-extrabold text-red-600">
//           Valley Run
//         </Link>

//         <button
//           className="md:hidden text-gray-700 text-2xl"
//           onClick={() => setOpen(!open)}
//         >
//           ☰
//         </button>

//         <ul className="hidden md:flex gap-6 text-gray-800 font-semibold">
//           {links.map((l) => (
//             <li key={l.name}>
//               <Link href={l.href} className="hover:text-red-600 transition">
//                 {l.name}
//               </Link>
//             </li>
//           ))}
//         </ul>

//         {open && (
//           <ul className="md:hidden absolute top-full left-0 w-full bg-white shadow-lg px-6 py-4 space-y-2">
//             {links.map((l) => (
//               <li key={l.name}>
//                 <Link href={l.href} className="block text-gray-800 font-semibold">
//                   {l.name}
//                 </Link>
//               </li>
//             ))}
//           </ul>
//         )}
//       </nav>
//     </header>
//   );
// }

// "use client";

// import Link from "next/link";
// import { useState } from "react";

// export default function Navbar() {
//   const [open, setOpen] = useState(false);

//   const links = [
//     { name: "Home", href: "/" },
//     { name: "Challenges", href: "/challenges" },
//     { name: "Gallery", href: "/gallery" },
//     { name: "About", href: "/about" },
//     { name: "Leaderboard", href: "/leaderboard" },
//     { name: "Premium Registration", href: "/premium-registration" },
//   ];

//   return (
//     <header className="fixed top-0 left-0 w-full z-50 bg-white shadow-md">
//       <nav className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
//         <Link href="/" className="text-2xl font-extrabold text-red-600">
//           Valley Run
//         </Link>

//         <button
//           className="md:hidden text-gray-700 text-2xl"
//           onClick={() => setOpen(!open)}
//         >
//           ☰
//         </button>

//         <ul className="hidden md:flex gap-6 text-gray-800 font-semibold">
//           {links.map((l) => (
//             <li key={l.name}>
//               <Link href={l.href} className="hover:text-red-600 transition">
//                 {l.name}
//               </Link>
//             </li>
//           ))}
//         </ul>

//         {open && (
//           <ul className="md:hidden absolute top-full left-0 w-full bg-white shadow-lg px-6 py-4 space-y-2">
//             {links.map((l) => (
//               <li key={l.name}>
//                 <Link
//                   href={l.href}
//                   className="block text-gray-800 font-semibold"
//                   onClick={() => setOpen(false)} // Mobile menu auto-close
//                 >
//                   {l.name}
//                 </Link>
//               </li>
//             ))}
//           </ul>
//         )}
//       </nav>
//     </header>
//   );
// }

"use client";

import Link from "next/link";
import { useState } from "react";
import Image from "next/image"; // import Image for logo
import { useStoreCart } from "@/lib/storeCart";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  /* Mobile drawer ke andar Valley Store khula hai ya band.

     ⚠️ Default band, aur drawer bandh hote hi dobara band ho jaata
     hai (neeche `closeMenu`). Warna ek baar kholne ke baad agli
     baar drawer khulte hi paanch category phir se dikhti, aur wahi
     bhari-bhari list wapas aa jaati jisse bachna tha. */
  const [shopOpen, setShopOpen] = useState(false);

  const closeMenu = () => { setOpen(false); setShopOpen(false); };

  /* ⚠️ "Medal Store" yahan se hata diya gaya hai.

     Ab ek hi dukaan hai — Valley Store. Medals uski
     "Medals & Collectibles" category hain. Purana /medal-store
     link ab bhi chalta hai (next.config.js ka redirect), par
     customer ko wo naam kahin nahi dikhta.

     Shop ek dropdown hai, alag-alag link nahi: 8 link + cart
     1200px par do line mein wrap ho rahe the. */
  const links = [
    { name: "Home", href: "/" },
    { name: "Gallery", href: "/gallery" },
    { name: "Inspiring Stories", href: "/stories" },
    { name: "Leaderboard", href: "/leaderboard" },
    { name: "About", href: "/about" },
  ];

  /* ⚠️ "My Rewards" ko flat list mein nahi daala.

     Upar wala comment khud batata hai ki 8 link + cart 1200px par
     do line mein wrap ho rahe the, aur usi wajah se Shop dropdown
     bana. Saatwan link jodte to wahi dikkat lautti.

     Isliye "My Profile" ko dropdown bana diya — bilkul Shop wale
     pattern par. Nav ki chaudai utni hi rehti hai, aur rewards
     desktop par ek click mein mil jaata hai. */
  const accountLinks = [
    { name: "My Profile", href: "/profile" },
    { name: "ValleyRun Rewards", href: "/profile?tab=reward" },
  ];

  /* ⚠️ TEEN categories, chaar nahi.

     "Valley Pure" hata diya gaya hai. Saara qudrati saamaan —
     ghee, shahad, shilajit — ab "Wellness & Natural Products"
     mein hai. Do jagah rakhne se customer ko dhoondhna padta tha
     ki shahad kahan hai, aur dono mein se ek hamesha khali
     dikhti thi.

     Slugs backend ki categories se hu-ba-hu milne chahiye —
     `scripts/storeCategories.js` inhi teen ko banata hai. */
  const shopLinks = [
    { name: "Explore Valley Store",        href: "/store" },
    { name: "Medals & Collectibles",       href: "/store/category/medals-collectibles" },
    { name: "Clothing & Apparel",          href: "/store/category/clothing-apparel" },
    { name: "Wellness & Natural Products", href: "/store/category/wellness-natural-products" },
  ];

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-white shadow-md">
      <nav className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        {/* Logo + Brand */}
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/logo.png" // <-- Add your logo in /public folder as logo.png
            alt="Valley Run Logo"
            width={50}
            height={50}
            className="rounded-full"
          />
          <span className="text-2xl font-extrabold text-red-600">Valley Run</span>
        </Link>

        {/* Mobile menu button */}
        <button
          className="md:hidden text-gray-700 text-2xl"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          /* Band karte waqt `closeMenu` — taaki Valley Store bhi
             band ho jaye. Sirf `setOpen(false)` likhte to agli baar
             drawer khulte hi paanch category phir dikhti. */
          onClick={() => (open ? closeMenu() : setOpen(true))}
        >
          ☰
        </button>

        {/* Desktop menu */}
        <ul className="hidden md:flex gap-5 lg:gap-6 items-center text-gray-800 font-semibold">
          {links.slice(0, 3).map((l) => (
            <li key={l.name}>
              <Link href={l.href} className="hover:text-red-600 transition-colors duration-200">
                {l.name}
              </Link>
            </li>
          ))}

          <li><ShopMenu items={shopLinks} /></li>

          {links.slice(3).map((l) => (
            <li key={l.name}>
              <Link href={l.href} className="hover:text-red-600 transition-colors duration-200">
                {l.name}
              </Link>
            </li>
          ))}

          <li><AccountMenu items={accountLinks} /></li>
          <li><StoreCartIcon /></li>
        </ul>

        {/* Mobile dropdown menu */}
        {open && (
          <ul className="md:hidden absolute top-full left-0 w-full bg-white shadow-lg px-6 py-4 space-y-2">
            {links.map((l) => (
              <li key={l.name}>
                <Link
                  href={l.href}
                  className="block text-gray-800 font-semibold py-2 hover:text-red-600 transition-colors duration-200"
                  onClick={closeMenu} // auto-close mobile menu
                >
                  {l.name}
                </Link>
              </li>
            ))}
            {/* ── Valley Store — ek parent, andar paanch category ──

                Pehle yahan "SHOP" ka label tha aur uske neeche
                paanchon link hamesha khule pade the. Chhoti screen
                par us se drawer bhar jaata tha: Account aur cart
                niche dhakel diye jaate the aur 360px par scroll
                kiye bina dikhte hi nahi the.

                Ab ek hi row hai jo khud khulti-bandh hoti hai.
                Default band — drawer kholte hi saara menu ek nazar
                mein aa jaana chahiye. Link aur route wahi ke wahi
                hain, sirf unhe dikhane ka tareeka badla hai. */}
            <li className="pt-2 mt-1 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShopOpen((v) => !v)}
                aria-expanded={shopOpen}
                aria-controls="mobile-store-cats"
                className="w-full flex items-center justify-between gap-3 py-3 text-left text-gray-800 font-semibold hover:text-red-600 transition-colors duration-200"
              >
                <span>Valley Store</span>
                {/* Chevron — isi se pata chalta hai ki ye khulta hai.
                    Bina iske banda tap hi nahi karta. */}
                <svg
                  width="16" height="16" viewBox="0 0 20 20" fill="none"
                  aria-hidden="true"
                  className="shrink-0 transition-transform duration-200"
                  style={{ transform: shopOpen ? "rotate(180deg)" : "none" }}
                >
                  <path d="M5 7.5 10 12.5 15 7.5" stroke="currentColor"
                        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </li>

            {shopOpen && (
              <li id="mobile-store-cats">
                <ul className="space-y-1 pb-1">
                  {shopLinks.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="block text-gray-700 font-semibold py-2.5 pl-4 border-l-2 border-gray-100 hover:text-red-600 hover:border-red-200 transition-colors duration-200"
                        onClick={closeMenu}
                      >
                        {l.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            )}

            {/* Account — mobile par bhi seedhi list, nested menu nahi */}
            <li className="pt-2 mt-1 border-t border-gray-100">
              <div className="text-[11px] font-bold tracking-wider uppercase text-gray-400 py-1">
                Account
              </div>
            </li>
            {accountLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="block text-gray-800 font-semibold py-2 pl-3 hover:text-red-600 transition-colors duration-200"
                  onClick={closeMenu}
                >
                  {l.name}
                </Link>
              </li>
            ))}

            <li onClick={closeMenu} className="pt-2 mt-1 border-t border-gray-100">
              <StoreCartIcon mobile />
            </li>
          </ul>
        )}
      </nav>
    </header>
  );
}

/* Shop ka dropdown.

   Hover par khulta hai (mouse), aur keyboard se bhi — focus andar
   aate hi khul jaata hai aur bahar jaate hi band. Sirf hover par
   rakhne se keyboard wale ise kabhi khol hi nahi paate.

   Escape se bhi band hota hai. */
/* Account dropdown — ShopMenu ka hi dhaancha, taaki desktop par
   dono menu bilkul ek jaise lagein aur chalein. */
function AccountMenu({ items }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 font-semibold text-gray-800 hover:text-red-600 transition-colors duration-200"
      >
        My Profile
        <span
          className="text-[10px] transition-transform duration-200"
          style={{ transform: open ? "rotate(180deg)" : "none" }}
          aria-hidden="true"
        >
          ▼
        </span>
      </button>

      {open && (
        <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50" role="menu">
          <div className="min-w-[200px] bg-white rounded-xl shadow-xl border border-gray-100 py-2 overflow-hidden">
            {items.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="block px-4 py-2.5 text-[14px] font-semibold text-gray-700 hover:bg-gray-50 hover:text-red-600 transition-colors"
              >
                {l.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ShopMenu({ items }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 font-semibold text-gray-800 hover:text-red-600 transition-colors duration-200"
      >
        Shop
        <span
          className="text-[10px] transition-transform duration-200"
          style={{ transform: open ? "rotate(180deg)" : "none" }}
          aria-hidden="true"
        >
          ▼
        </span>
      </button>

      {open && (
        <div
          className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50"
          role="menu"
        >
          <div className="min-w-[232px] bg-white rounded-xl shadow-xl border border-gray-100 py-2 overflow-hidden">
            {items.map((l, i) => (
              <Link
                key={l.href}
                href={l.href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className={
                  "block px-4 py-2.5 text-[14px] font-medium text-gray-700 hover:bg-gray-50 hover:text-red-600 transition-colors" +
                  (i === 0 ? " font-bold text-gray-900 border-b border-gray-100 mb-1 pb-3" : "")
                }
              >
                {l.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* Cart ka icon — ginti ke saath.

   ⚠️ Ginti tabhi dikhti hai jab wo 0 se zyada ho. Server par
   render hote waqt localStorage hota hi nahi, to pehle render par
   ginti 0 hoti hai aur hydration ke baad asli number aata hai —
   "0" ek pal ko jhalak kar badal jaata, jo aankh ko kharab lagta
   hai. */
function StoreCartIcon({ mobile = false }) {
  const { count } = useStoreCart();

  return (
    <Link
      href="/store/cart"
      aria-label={count > 0 ? `Cart, ${count} item${count === 1 ? "" : "s"}` : "Cart"}
      className={
        mobile
          ? "flex items-center gap-2 text-gray-800 font-semibold py-2 hover:text-red-600"
          : "flex items-center gap-1.5 text-gray-800 hover:text-red-600 transition-colors duration-200"
      }
    >
      <span className="text-lg leading-none">🧺</span>
      <span>Cart</span>
      {count > 0 && (
        <span className="ml-0.5 inline-grid place-items-center min-w-[19px] h-[19px] px-1.5 rounded-full bg-red-600 text-white text-[11px] font-black">
          {count}
        </span>
      )}
    </Link>
  );
}
