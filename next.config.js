// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   images: {
//     domains: ["images.unsplash.com", "images.pexels.com", "res.cloudinary.com"]
//   }
// };

// module.exports = nextConfig;
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ["images.unsplash.com", "images.pexels.com", "res.cloudinary.com"]
  },
  async rewrites() {
    return [
      {
        source: '/backend/:path*',
        destination: 'https://valleyrunproject-production.up.railway.app/:path*',
      },
    ]
  },

  /* ── Purane Medal Store ke raaste ──

     Medal Store ab alag dukaan nahi hai — sab kuch Valley Store
     mein aa gaya. Par purane link zinda rehne chahiye:

       - Google ke paas purane URL index hain
       - 38 customers ke paas apne order ke link hain
       - kisi ne bookmark kar rakha hoga

     Isliye 308 (permanent) redirect — server par hi, React se
     nahi. React se karte to ek pal ko purana page jhalakta aur
     SEO ko bhi pata nahi chalta ki URL hamesha ke liye badla.

     ⚠️ `permanent: true` matlab browser ise YAAD rakh lega. Isliye
     har mapping sahi honi chahiye — galat redirect wapas lena
     mushkil hota hai.

     ⚠️ Order wala redirect `?email=` ko saath le jaata hai (Next.js
     query apne aap aage bhejta hai). Uske bina customer ka order
     khulega hi nahi.

     Order ke page ko kabhi homepage par mat bhejna — wahan se
     customer ko kuch nahi milta. */
  async redirects() {
    return [
      { source: '/medal-store',                destination: '/store/category/medals-collectibles', permanent: true },
      { source: '/medal-store/cart',           destination: '/store/cart',                         permanent: true },
      { source: '/medal-store/checkout',       destination: '/store/checkout',                     permanent: true },
      { source: '/medal-store/order/:orderNo', destination: '/store/order/:orderNo',               permanent: true },

      /* Ye sabse aakhir mein — warna `cart`, `checkout` aur `order`
         bhi `:slug` samajh liye jaate. Next.js upar se neeche
         milata hai. */
      { source: '/medal-store/:slug',          destination: '/store/product/:slug',                permanent: true },
    ]
  }
};

module.exports = nextConfig;