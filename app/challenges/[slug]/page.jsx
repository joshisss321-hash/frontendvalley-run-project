
// "use client";

// import { useEffect, useState } from "react";
// import { useParams, useRouter } from "next/navigation";
// import Navbar from "../../components/Navbar";

// export default function ChallengeDetailPage() {
//   const { slug } = useParams();
//   const router = useRouter();
//   const [event, setEvent] = useState(null);

//   useEffect(() => {
//     fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events/${slug}`)
//       .then(res => res.json())
//       .then(data => {
//         if (data.success) setEvent(data.event);
//       });
//   }, [slug]);

//   if (!event) {
//     return (
//       <>
//         <Navbar />
//         <div className="pt-40 text-center text-gray-500">
//           Loading challenge details...
//         </div>
//       </>
//     );
//   }

//   return (
//     <>
//       <Navbar />

//       {/* ===== CLEAN WHITE HERO (NO IMAGE) ===== */}
//       <section className="pt-32 pb-20 bg-white">
//         <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-14 items-center">

//           {/* LEFT CONTENT */}
//           <div>
//             <h1 className="text-4xl font-extrabold leading-tight mb-6">
//               Invest in Your Health.
//               <br />
//               <span className="text-red-600">
//                 Earn a Medal, Build Discipline.
//               </span>
//             </h1>

//             <p className="text-gray-600 mb-6 text-lg">
//               This is not just another online challenge.
//               Valley Run is a commitment — fixed deadlines,
//               real effort, and recognition that lasts forever.
//             </p>

//             <ul className="space-y-3 text-gray-700 mb-8">
//               <li>🏅 Premium Finisher Medal (Home Delivered)</li>
//               <li>📜 Digital Certificate with Your Name</li>
//               <li>🏆 Leaderboard Recognition</li>
//               <li>⏳ Fixed Deadline = Real Discipline</li>
//               <li>📸 Featured in Community Gallery</li>
//               <li>🏆Top performers on the leaderboard will receive exciting gift hampers.</li>
//             </ul>

//             <p className="text-sm text-gray-500 mb-8">
//               💡 You are not paying for a medal.  
//               You are investing in your health, discipline,
//               and a version of yourself that finishes what it starts.
//             </p>

//             <button
//               onClick={() => router.push(`/challenges/${slug}/pricing`)}
//               className="bg-red-600 hover:bg-red-700 text-white px-10 py-4 rounded-full font-semibold text-lg"
//             >
//               View Pricing & Join Challenge
//             </button>
//           </div>

//           {/* RIGHT MEDAL CARD */}
//           <div className="bg-white rounded-3xl shadow-xl p-8 flex flex-col items-center">
//             {event.medalImage ? (
//               <img
//                 src={event.medalImage}
//                 alt="Premium Finisher Medal"
//                 className="w-full max-w-sm rounded-xl object-cover"
//               />
//             ) : (
//               <div className="h-64 w-full bg-gray-100 flex items-center justify-center rounded-xl">
//                 Medal Preview
//               </div>
//             )}

//             <p className="mt-4 text-sm text-gray-500 text-center">
//               Actual Premium Metal Medal (Delivered to Your Home)
//             </p>
//           </div>

//         </div>
//       </section>

//       {/* ===== VALUE SECTION ===== */}
//       <section className="bg-gray-50 py-20">
//         <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">

//           <div>
//             <h2 className="text-3xl font-bold mb-4">
//               More Than Just a Medal.
//               <br />
//               <span className="text-red-600">
//                 A Proof of Discipline.
//               </span>
//             </h2>

//             <p className="text-gray-600 mb-6">
//               Anyone can start. Very few finish.
//               Valley Run is built to help you finish —
//               with accountability, structure, and public recognition.
//             </p>

//             <ul className="space-y-4 text-gray-700">
//               <li>✔ Structured challenge with fixed dates</li>
//               <li>✔ Motivation to stay consistent</li>
//               <li>✔ Name published on website leaderboard</li>
//               <li>✔ Physical reward that lasts a lifetime</li>
//             </ul>
//           </div>

//           <div className="bg-white rounded-3xl shadow-lg p-6">
//             <img
//               src={event.medalImage}
//               alt="Premium Medal Close View"
//               className="rounded-xl w-full object-cover"
//             />
//           </div>

//         </div>
//       </section>
//     </>
//   );
// }
"use client";

import { useEffect, useState } from "react";
import RewardsBanner from "../../components/RewardsBanner";
import KitImage from "../../components/KitImage";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import StreakChallengePage from "./StreakChallengePage";

export default function ChallengeDetailPage() {
  const { slug }  = useParams();
  const router    = useRouter();
  const [event, setEvent] = useState(null);
  /* Premium kit hai ya nahi. Khali rahe (flag band, ya event par
     set hi nahi) to neeche kuch render nahi hota aur page bilkul
     aaj jaisa rehta hai. */
  const [kit, setKit] = useState(null);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events/${slug}`)
      .then(res => res.json())
      .then(data => {
        if (!data.success) return;
        setEvent(data.event);
        const list = Array.isArray(data.packages) ? data.packages : [];
        setKit(list.find((p) => p.requiresSize && p.buyable !== false) || null);
      });
  }, [slug]);

  if (!event) {
    return (
      <>
        <Navbar />
        <div className="pt-40 text-center text-gray-500">Loading...</div>
      </>
    );
  }

  /* Streak challenge ka apna page hai — doori wale page se uski baat
     bilkul alag hai, isliye wahan ghusane ki koshish nahi ki. */
  if (event.challengeType === "streak") {
    /* Navbar yahan dobara nahi — root layout pehle se deta hai.
       Purana distance page dono render karta hai (fixed hone ki wajah se
       ek ke upar ek chipak jaate hain), par naye page mein wo galti
       dohrane ki zaroorat nahi. */
    return <StreakChallengePage event={event} />;
  }

  const now = new Date();

  const isRegistrationClosed =
    event.isRegistrationOpen === false ||
    (event.registrationDeadline ? new Date(event.registrationDeadline) < now : false);

  const isEventRunning =
    event.startDate && event.endDate
      ? new Date(event.startDate) <= now && new Date(event.endDate) >= now
      : false;

  const isPast = event.isPrevious === true;

  return (
    <>
      <Navbar />

      {/* HERO */}
      <section className="pt-32 pb-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-14 items-center">

          {/* LEFT */}
          <div>
            {/* Status badges */}
            <div className="flex gap-3 mb-5 flex-wrap">
              {isEventRunning && (
                <span className="flex items-center gap-2 bg-green-600 text-white text-sm font-semibold px-4 py-1.5 rounded-full">
                  <span className="w-2 h-2 bg-white rounded-full inline-block animate-pulse"/>
                  Event Running
                </span>
              )}
              {isRegistrationClosed && !isPast && (
                <span className="flex items-center gap-2 bg-gray-800 text-white text-sm font-semibold px-4 py-1.5 rounded-full">
                  🔒 Reg. Closed
                </span>
              )}
              {isPast && (
                <span className="flex items-center gap-2 bg-gray-400 text-white text-sm font-semibold px-4 py-1.5 rounded-full">
                  ✅ Event Completed
                </span>
              )}
            </div>

            <h1 className="text-4xl font-extrabold leading-tight mb-6">
              Invest in Your Health.<br/>
              <span className="text-red-600">Earn a Medal, Build Discipline.</span>
            </h1>

            <p className="text-gray-600 mb-6 text-lg">
              This is not just another online challenge.
              Valley Run is a commitment — fixed deadlines,
              real effort, and recognition that lasts forever.
            </p>

            <ul className="space-y-3 text-gray-700 mb-8">
              <li>🏅 Premium Finisher Medal (Home Delivered)</li>
              <li>📜 Digital Certificate with Your Name</li>
              <li>🏆 Leaderboard Recognition</li>
              <li>⏳ Fixed Deadline = Real Discipline</li>
              <li>📸 Featured in Community Gallery</li>
              <li>📦 Tracking ID appears in your profile</li>
            </ul>

            <p className="text-sm text-gray-500 mb-8">
              💡 You are not paying for a medal. You are investing in your health,
              discipline, and a version of yourself that finishes what it starts.
            </p>

            {/* ✅ BUTTON — 3 states */}
            {isPast ? (
              // Event over — show leaderboard
              <Link href={`/leaderboard/${slug}`}>
                <button className="bg-gray-700 hover:bg-gray-800 text-white px-10 py-4 rounded-full font-semibold text-lg transition-colors w-full max-w-xs">
                  🏆 View Results & Leaderboard
                </button>
              </Link>

            ) : isRegistrationClosed ? (
              // Reg closed but event running — Submit Activity
              <div className="space-y-3 max-w-xs">
                <Link href={`/activity-submission?event=${slug}`}>
                  <button className="w-full bg-green-600 hover:bg-green-700 text-white px-10 py-4 rounded-full font-bold text-lg transition-all hover:scale-105">
                    📸 Submit Your Activity
                  </button>
                </Link>
                <div className="flex items-center gap-2 text-sm text-gray-500 justify-center">
                  <span>🔒</span>
                  <span>Registration Closed · Event is underway</span>
                </div>
              </div>

            ) : (
              // Registration open — Register button
              <div className="w-full">
                {/* Medal Only — ye button bilkul waisa ka waisa hai.
                    Aaj tak sab isi par chal raha hai, isliye isme na
                    text badla hai na raasta. */}
                <button
                  onClick={() => router.push(`/challenges/${slug}/pricing`)}
                  className="bg-red-600 hover:bg-red-700 text-white px-10 py-4 rounded-full font-semibold text-lg transition-colors"
                >
                  View Pricing & Join Challenge
                </button>

                {/* ── Doosra raasta: Premium Race Kit ──
                    Kit na ho to ye poora hissa hai hi nahi.

                    Jaan-boojh kar shaant rakha gaya hai. Upar wale
                    laal button ke barabar ka doosra laal button
                    lagate to dono dab jaate, aur Medal Only — jo
                    abhi saari bikri hai — kamzor dikhta. */}
                {kit && (
                  <button
                    onClick={() => router.push(`/challenges/${slug}/premium-kit`)}
                    className="mt-4 w-full max-w-md mx-auto flex items-center gap-4 text-left
                               bg-white border border-gray-200 hover:border-gray-900
                               rounded-2xl p-3 pr-5 transition-colors group"
                  >
                    {/* ⚠️ Pehle yahan sirf "url hai ya nahi" dekha jaata
                        tha. Par asli dikkat ye thi ki url THA aur load
                        nahi ho raha tha (purana ImageKit account har
                        request par 429 deta hai) — to customer ko tooti
                        tasveer ka icon dikhta tha. `KitImage` load fail
                        hone par bhi wahi saaf placeholder dikhata hai. */}
                    <KitImage
                      src={kit.product?.images?.[0]?.url}
                      alt={kit.label || "Premium race kit"}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 bg-gray-50"
                    />

                    <span className="min-w-0 flex-1">
                      <span className="block text-[10px] font-extrabold tracking-[0.16em] text-red-600">
                        {kit.badge || "PREMIUM RACE KIT"}
                      </span>
                      <span className="block font-bold text-gray-900 text-[15px] leading-tight mt-0.5">
                        {kit.label}
                      </span>
                      <span className="block text-sm text-gray-500 mt-0.5">
                        &#8377;{Number(kit.price).toLocaleString("en-IN")}
                      </span>
                    </span>

                    <span className="shrink-0 text-sm font-bold text-gray-900 group-hover:translate-x-0.5 transition-transform">
                      Explore &rarr;
                    </span>
                  </button>
                )}

                {/* ── Lautne wale runner ka reward ──

                    Ye upar wale laal button ke NEECHE hai, aur
                    jaan-boojh kar shaant rang mein. Naye runner ke
                    liye ye kaam ka nahi hai — uska raasta upar wala
                    button hi hai. Ispar banner lagate to naya banda
                    pehle "16% off" padhta, phir pata chalta ki wo
                    uske liye hai hi nahi.

                    Component khud tay karta hai ki dikhna hai ya
                    nahi: campaign band ho, ya ye event us campaign
                    mein na ho, to kuch render nahi hota. */}
                <div className="mt-5 w-full max-w-md mx-auto text-left">
                  <RewardsBanner variant="event" eventSlug={slug} />
                </div>
              </div>
            )}
          </div>

          {/* RIGHT — Medal */}
          <div className="bg-white rounded-3xl shadow-xl p-8 flex flex-col items-center">
            {event.medalImage ? (
              <img
                src={event.medalImage}
                alt="Premium Finisher Medal"
                className={`w-full max-w-sm rounded-xl object-cover transition-all duration-300 ${
                  isPast ? "grayscale opacity-50" : isRegistrationClosed ? "opacity-80" : ""
                }`}
              />
            ) : (
              <div className="h-64 w-full bg-gray-100 flex items-center justify-center rounded-xl text-gray-400">
                Medal Preview
              </div>
            )}
            <p className="mt-4 text-sm text-gray-500 text-center">
              Actual Premium Metal Medal (Delivered to Your Home)
            </p>

            {/* Submit button below medal when reg closed */}
            {isRegistrationClosed && !isPast && (
              <Link href={`/activity-submission?event=${slug}`} className="w-full mt-4">
                <button className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-2xl font-bold text-base transition-all">
                  📸 Submit Your Activity →
                </button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* VALUE SECTION */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-4">
              More Than Just a Medal.<br/>
              <span className="text-red-600">A Proof of Discipline.</span>
            </h2>
            <p className="text-gray-600 mb-6">
              Anyone can start. Very few finish.
              Valley Run is built to help you finish —
              with accountability, structure, and public recognition.
            </p>
            <ul className="space-y-4 text-gray-700">
              <li>✔ Structured challenge with fixed dates</li>
              <li>✔ Motivation to stay consistent</li>
              <li>✔ Name published on website leaderboard</li>
              <li>✔ Physical reward that lasts a lifetime</li>
            </ul>
          </div>

          <div className="bg-white rounded-3xl shadow-lg p-6">
            {event.medalImage && (
              <img
                src={event.medalImage}
                alt="Premium Medal"
                className={`rounded-xl w-full object-cover ${
                  isPast ? "grayscale opacity-50" : isRegistrationClosed ? "opacity-80" : ""
                }`}
              />
            )}
          </div>
        </div>
      </section>
    </>
  );
}