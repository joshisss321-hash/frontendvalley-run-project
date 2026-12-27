
// "use client";

// import { useEffect, useState, useRef } from "react";
// import Navbar from "./components/Navbar";
// import { useRouter } from "next/navigation";

// const WHATSAPP_URL = "https://whatsapp.com/channel/0029VbCM5KOBVJl3FdMMHI3M";

// // ── Naye event ki deadline add karni ho toh yahan karo: "slug": "date" ──
// const DEADLINES = {
//   "monthly-marathon": "2026-04-20T18:30:00.000+00:00",
// };

// export default function HomePage() {
//   const router = useRouter();
//   const [events, setEvents] = useState([]);

//   useEffect(() => {
//     fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events`)
//       .then((r) => r.json())
//       .then((d) => { if (d.success) setEvents(d.events); });
//   }, []);

//   const liveEvents     = events.filter((e) => !e.isPrevious);
//   const previousEvents = events.filter((e) => e.isPrevious === true);

//   return (
//     <div className="bg-white text-gray-900 min-h-screen">
//       <Navbar />
//       <HeroSection />
//       <TrustBar />
//       <WhyJoinSection />
//       <HowItWorksSection />
//       <ActiveChallengesSection events={liveEvents} router={router} />
//         <TestimonialsSection />
//       {previousEvents.length > 0 && (
//         <PreviousEventsSection events={previousEvents} router={router} />
//       )}
//       <MedalShowcaseSection events={events} />
//       <CertificateSection />
//       <GallerySection events={events} />
//       <WhatsAppSection url={WHATSAPP_URL} />
//       <FAQSection />
//       <FinalCTA router={router} />
//     </div>
//   );
// }

// /* ═══════════════ HERO ═══════════════ */
// function HeroSection() {
//   const [count, setCount] = useState(0);
//   useEffect(() => {
//     let c = 0;
//     const t = setInterval(() => { c += 2; if (c >= 100) { setCount(600); clearInterval(t); } else setCount(c); }, 30);
//     return () => clearInterval(t);
//   }, []);

//   return (
//     <section className="relative min-h-[90vh] flex items-center overflow-hidden"
//       style={{ backgroundImage: "url('/hero.jpg')", backgroundSize: "cover", backgroundPosition: "center" }}>
//       <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/65 to-black/30" />
//       <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
//       <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
//         <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/25 rounded-full px-4 py-2 mb-6">
//           <span className="relative flex h-2 w-2">
//             <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
//             <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400" />
//           </span>
//           <span className="text-sm font-semibold text-green-300">{count}+ runners joined from across India</span>
//         </div>
//         <p className="text-white/70 uppercase tracking-widest text-xs sm:text-sm font-semibold mb-4">Virtual Fitness Challenges</p>
//         <h1 className="text-5xl sm:text-6xl md:text-7xl font-black leading-tight tracking-tight text-white mb-6">
//           Discipline Builds<br /><span className="text-red-500">Legends.</span>
//         </h1>
//         <p className="max-w-lg text-base sm:text-lg text-white/80 mb-8 leading-relaxed">
//           Anyone can start. Very few finish. Valley Run exists for those who choose consistency over comfort.
//         </p>
//         <button
//           onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}
//           className="border-2 border-white/50 hover:border-white text-white px-8 py-4 rounded-full font-bold text-base transition-all duration-200 hover:bg-white/10">
//           How It Works ↓
//         </button>
//         <div className="flex flex-wrap gap-6 sm:gap-10 mt-12 pt-8 border-t border-white/20">
//           {[["500+", "Runners"], ["Pan India", "Delivery"], ["100%", "Real Medals"]].map(([n, l]) => (
//             <div key={l}>
//               <div className="text-xl sm:text-2xl font-black text-white">{n}</div>
//               <div className="text-xs text-white/50 uppercase tracking-widest mt-0.5">{l}</div>
//             </div>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }

// /* ═══════════════ TRUST BAR ═══════════════ */
// function TrustBar() {
//   const items = ["🏅 Real Metal Medals","📦 Free Pan-India Delivery","📸 Any GPS App Accepted","⚡ Results in 24 hrs","🇮🇳 Made for Indian Runners","🔒 Secure Razorpay Payments"];
//   return (
//     <div className="py-3 overflow-hidden" style={{ background: "linear-gradient(90deg,#1a1a2e,#16213e,#1a1a2e)" }}>
//       <div className="flex gap-10 w-max" style={{ animation: "trustscroll 25s linear infinite" }}>
//         {[...items, ...items].map((item, i) => (
//           <span key={i} className="text-sm font-bold whitespace-nowrap" style={{ color: "rgba(255,255,255,0.75)" }}>
//             {item} <span style={{ color: "rgba(255,255,255,0.2)" }}>·</span>
//           </span>
//         ))}
//       </div>
//       <style>{`@keyframes trustscroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
//     </div>
//   );
// }

// /* ═══════════════ WHY JOIN ═══════════════ */
// function WhyJoinSection() {
//   const cards = [
//     { icon:"⏳", title:"Fixed Deadlines", desc:"Deadlines create discipline. You don't train 'someday' — you train now.", bg:"bg-orange-50", border:"border-orange-100", ibg:"bg-orange-100" },
//     { icon:"🏅", title:"Real Rewards", desc:"Heavy metal medals shipped home. Not digital badges that disappear.", bg:"bg-yellow-50", border:"border-yellow-100", ibg:"bg-yellow-100" },
//     { icon:"🧠", title:"Mental Strength", desc:"You finish stronger than you started — mentally and physically.", bg:"bg-blue-50", border:"border-blue-100", ibg:"bg-blue-100" },
//     { icon:"📍", title:"Run Anywhere", desc:"Road, treadmill, track — run in your city on your own schedule.", bg:"bg-green-50", border:"border-green-100", ibg:"bg-green-100" },
//     { icon:"📸", title:"Easy Proof", desc:"Screenshot from Strava, Nike Run Club, or any app. We verify fast.", bg:"bg-purple-50", border:"border-purple-100", ibg:"bg-purple-100" },
//     { icon:"🤝", title:"Community", desc:"Join thousands of runners across India chasing the same finish line.", bg:"bg-red-50", border:"border-red-100", ibg:"bg-red-100" },
//   ];
//   return (
//     <section className="py-20 sm:py-28 bg-white">
//       <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="text-center mb-14">
//           <span className="inline-block bg-red-50 text-red-600 text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4 border border-red-100">Why Valley Run</span>
//           <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight">Why Join Valley Run?</h2>
//           <p className="mt-4 text-gray-500 text-base sm:text-lg max-w-2xl mx-auto">This is not entertainment. This is structure, accountability and proof of effort.</p>
//         </div>
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
//           {cards.map((c, i) => (
//             <div key={i} className={`${c.bg} border-2 ${c.border} rounded-2xl p-6 hover:shadow-md transition-all duration-300 hover:-translate-y-1`}>
//               <div className={`${c.ibg} w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4`}>{c.icon}</div>
//               <h3 className="text-lg font-bold text-gray-900 mb-2">{c.title}</h3>
//               <p className="text-gray-600 text-sm leading-relaxed">{c.desc}</p>
//             </div>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }

// /* ═══════════════ HOW IT WORKS ═══════════════ */
// function HowItWorksSection() {
//   const [active, setActive] = useState(0);
//   const steps = [
//     { n:"01", icon:"🏃", title:"Register", sub:"Pick your distance", desc:"Choose 5K, 10K, or 21K. Pay securely via Razorpay. Takes under 2 minutes.", cls:"border-red-200 bg-red-50" },
//     { n:"02", icon:"📍", title:"Run Anywhere", sub:"Your city, your route", desc:"Run anywhere in India — road, treadmill, or track.", cls:"border-orange-200 bg-orange-50" },
//     { n:"03", icon:"📸", title:"Submit Proof", sub:"Screenshot your run", desc:"Share your Strava, Nike, or any GPS app screenshot. We verify in 24 hrs.", cls:"border-amber-200 bg-amber-50" },
//     { n:"04", icon:"🏅", title:"Get Your Medal", sub:"Delivered to your door", desc:"Real zinc-alloy medal shipped home free, pan-India.", cls:"border-green-200 bg-green-50" },
//   ];
//   useEffect(() => { const t = setInterval(() => setActive(p => (p + 1) % 4), 3000); return () => clearInterval(t); }, []);
//   return (
//     <section id="how-it-works" className="py-20 sm:py-28 bg-gray-50">
//       <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="text-center mb-14">
//           <span className="inline-block bg-red-50 text-red-600 text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4 border border-red-100">Simple Process</span>
//           <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight">Four Steps to Your Medal</h2>
//         </div>
//         <div className="grid md:grid-cols-2 gap-6 lg:gap-10 items-center">
//           <div className="space-y-3">
//             {steps.map((s, i) => (
//               <button key={i} onClick={() => setActive(i)}
//                 className={`w-full text-left rounded-2xl border-2 p-5 transition-all duration-300 ${active === i ? s.cls : "border-gray-200 bg-white hover:bg-gray-50"}`}>
//                 <div className="flex items-center gap-4">
//                   <span className="text-2xl font-black text-gray-200">{s.n}</span>
//                   <span className="text-2xl">{s.icon}</span>
//                   <div><div className="font-bold text-gray-900">{s.title}</div><div className="text-xs text-gray-500">{s.sub}</div></div>
//                 </div>
//                 {active === i && <p className="mt-3 text-sm text-gray-600 leading-relaxed pl-16">{s.desc}</p>}
//               </button>
//             ))}
//           </div>
//           <div className="hidden md:flex items-center justify-center h-72 rounded-3xl border-2 border-gray-200 bg-white shadow-sm relative overflow-hidden">
//             <div className="text-center">
//               <div className="text-7xl mb-4">{steps[active].icon}</div>
//               <div className="text-xl font-black text-gray-900">{steps[active].title}</div>
//               <div className="text-gray-400 text-sm mt-1">{steps[active].sub}</div>
//             </div>
//             <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
//               {steps.map((_, i) => (<div key={i} className={`rounded-full transition-all duration-300 ${active === i ? "w-6 h-2 bg-red-500" : "w-2 h-2 bg-gray-300"}`} />))}
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }

// /* ═══════════════ COUNTDOWN HOOK ═══════════════ */
// function useCountdown(deadline) {
//   const [timeLeft, setTimeLeft] = useState(null);

//   useEffect(() => {
//     if (!deadline) return;
//     const target = new Date(deadline).getTime();

//     const calc = () => {
//       const diff = target - Date.now();
//       if (diff <= 0) { setTimeLeft(null); return; }
//       const d = Math.floor(diff / 86400000);
//       const h = Math.floor((diff % 86400000) / 3600000);
//       const m = Math.floor((diff % 3600000) / 60000);
//       const s = Math.floor((diff % 60000) / 1000);
//       setTimeLeft({ d, h, m, s, diff });
//     };

//     calc();
//     const t = setInterval(calc, 1000);
//     return () => clearInterval(t);
//   }, [deadline]);

//   return timeLeft;
// }

// /* ═══════════════ CHALLENGE CARD ═══════════════ */
// // function ChallengeCard({ event, router }) {
// //   const deadline = event.registrationDeadline || DEADLINES[event.slug];
// //   const timeLeft = useCountdown(deadline);
// //   const isExpired = deadline && new Date(deadline) <= new Date();
// //   const isRunning = isExpired;

// //   return (
// //     <div
// //       className={`rounded-3xl overflow-hidden border-2 transition-all duration-300 bg-white ${
// //         isRunning
// //           ? "border-gray-300 opacity-75"
// //           : "border-gray-200 hover:border-red-300 hover:shadow-xl hover:-translate-y-1"
// //       }`}
// //     >
// //       <div className="relative h-48 sm:h-56 overflow-hidden bg-gray-100">
// //         <img
// //           src={event.coverImage || event.image}
// //           alt={event.title}
// //           className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
// //           style={isRunning ? { filter: "grayscale(100%)" } : {}}
// //         />
// //         <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
// //         <div className="absolute top-3 left-3">
// //           {isRunning ? (
// //             <span className="bg-gray-700 text-gray-300 text-xs font-bold px-3 py-1.5 rounded-full shadow flex items-center gap-1.5">
// //               🏃 Event Running
// //             </span>
// //           ) : (
// //             <span className="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow flex items-center gap-1.5">
// //               <span className="relative flex h-2 w-2">
// //                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
// //                 <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
// //               </span>
// //               LIVE
// //             </span>
// //           )}
// //         </div>
// //       </div>
// //       <div className="p-5 sm:p-6">
// //         <h3 className="text-lg font-bold text-gray-900 mb-1">{event.title}</h3>
// //         <p className="text-gray-500 text-sm mb-3">{event.dates}</p>

// //         {!isRunning && timeLeft && (
// //           <div className="mb-4 bg-red-50 border border-red-100 rounded-2xl px-4 py-3">
// //             <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest mb-2 text-center">
// //               ⏳ Registration closes in
// //             </p>
// //             <div className="flex justify-center gap-3">
// //               {[
// //                 [timeLeft.d, "Days"],
// //                 [timeLeft.h, "Hrs"],
// //                 [timeLeft.m, "Min"],
// //                 [timeLeft.s, "Sec"],
// //               ].map(([val, label]) => (
// //                 <div key={label} className="text-center">
// //                   <div className="bg-red-600 text-white font-black text-lg rounded-lg w-11 h-11 flex items-center justify-center tabular-nums">
// //                     {String(val).padStart(2, "0")}
// //                   </div>
// //                   <div className="text-[9px] text-gray-400 mt-1 font-semibold uppercase">{label}</div>
// //                 </div>
// //               ))}
// //             </div>
// //           </div>
// //         )}

// //         {isRunning && (
// //           <div className="mb-4 bg-gray-100 border border-gray-200 rounded-2xl px-4 py-3 text-center">
// //             <p className="text-gray-400 text-xs font-bold">🔒 Registration Closed</p>
// //             <p className="text-gray-400 text-[10px] mt-0.5">Event is currently underway</p>
// //           </div>
// //         )}

// //         <div className="flex gap-3">
// //           <button
// //             onClick={() => !isRunning && router.push(`/challenges/${event.slug}`)}
// //             disabled={isRunning}
// //             className={`flex-1 py-3 rounded-full font-bold text-sm transition-all ${
// //               isRunning
// //                 ? "bg-gray-200 text-gray-400 cursor-not-allowed"
// //                 : "bg-red-600 hover:bg-red-700 text-white hover:shadow-lg"
// //             }`}
// //           >
// //             {isRunning ? "Registration Closed" : "Register Now"}
// //           </button>
// //          <button
// //   onClick={() => !isRunning && router.push(`/challenges/${event.slug}`)}
// //   disabled={isRunning}
// //   className={`px-4 py-3 rounded-full text-sm font-semibold transition-colors border-2 ${
// //     isRunning
// //       ? "border-gray-200 text-gray-300 cursor-not-allowed"
// //       : "border-gray-200 hover:border-gray-400 text-gray-600"
// //   }`}
// // >
// //   Details
// // </button>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }
// function ChallengeCard({ event, router }) {
//   const deadline = event.registrationDeadline || DEADLINES[event.slug];
//   const timeLeft = useCountdown(deadline);
//   const isExpired = deadline && new Date(deadline) <= new Date();
//   const isRunning = isExpired;

//   return (
//     <div
//       className={`rounded-3xl overflow-hidden border-2 transition-all duration-300 bg-white ${
//         isRunning
//           ? "border-gray-200 opacity-60 grayscale"
//           : "border-gray-200 hover:border-red-300 hover:shadow-xl hover:-translate-y-1"
//       }`}
//     >
//       <div className="relative h-48 sm:h-56 overflow-hidden bg-gray-100">
//         <img
//           src={event.coverImage || event.image}
//           alt={event.title}
//           className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
//         />
//         <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
//         <div className="absolute top-3 left-3">
//           {isRunning ? (
//             <span className="bg-gray-700 text-gray-300 text-xs font-bold px-3 py-1.5 rounded-full shadow flex items-center gap-1.5">
//               🏃 Event Running
//             </span>
//           ) : (
//             <span className="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow flex items-center gap-1.5">
//               <span className="relative flex h-2 w-2">
//                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
//                 <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
//               </span>
//               LIVE
//             </span>
//           )}
//         </div>
//       </div>
//       <div className="p-5 sm:p-6">
//         <h3 className="text-lg font-bold text-gray-900 mb-1">{event.title}</h3>
//         <p className="text-gray-500 text-sm mb-3">{event.dates}</p>

//         {!isRunning && timeLeft && (
//           <div className="mb-4 bg-red-50 border border-red-100 rounded-2xl px-4 py-3">
//             <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest mb-2 text-center">
//               ⏳ Registration closes in
//             </p>
//             <div className="flex justify-center gap-3">
//               {[
//                 [timeLeft.d, "Days"],
//                 [timeLeft.h, "Hrs"],
//                 [timeLeft.m, "Min"],
//                 [timeLeft.s, "Sec"],
//               ].map(([val, label]) => (
//                 <div key={label} className="text-center">
//                   <div className="bg-red-600 text-white font-black text-lg rounded-lg w-11 h-11 flex items-center justify-center tabular-nums">
//                     {String(val).padStart(2, "0")}
//                   </div>
//                   <div className="text-[9px] text-gray-400 mt-1 font-semibold uppercase">{label}</div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}

//         {isRunning && (
//           <div className="mb-4 bg-gray-100 border border-gray-200 rounded-2xl px-4 py-3 text-center">
//             <p className="text-gray-400 text-xs font-bold">🔒 Registration Closed</p>
//             <p className="text-gray-400 text-[10px] mt-0.5">Event is currently underway</p>
//           </div>
//         )}

//         {/* <div className="flex gap-3">
//           <button
//             disabled={isRunning}
//             className={`flex-1 py-3 rounded-full font-bold text-sm transition-all ${
//               isRunning
//                 ? "bg-gray-200 text-gray-400 cursor-not-allowed pointer-events-none"
//                 : "bg-red-600 hover:bg-red-700 text-white hover:shadow-lg"
//             }`}
//           >
//             {isRunning ? "Registration Closed" : "Register Now"}
//           </button>
//           <button
//             disabled={isRunning}
//             className={`px-4 py-3 rounded-full text-sm font-semibold transition-colors border-2 ${
//               isRunning
//                 ? "border-gray-200 text-gray-300 cursor-not-allowed pointer-events-none"
//                 : "border-gray-200 hover:border-gray-400 text-gray-600"
//             }`}
//           >
//             Details
//           </button>
//         </div> */}
//         <div className="flex gap-3">
//   <button
//     onClick={() => router.push(`/challenges/${event.slug}`)}
//     disabled={isRunning}
//     className={`flex-1 py-3 rounded-full font-bold text-sm transition-all ${
//       isRunning
//         ? "bg-gray-200 text-gray-400 cursor-not-allowed pointer-events-none"
//         : "bg-red-600 hover:bg-red-700 text-white hover:shadow-lg"
//     }`}
//   >
//     {isRunning ? "Registration Closed" : "Register Now"}
//   </button>
//   <button
//     onClick={() => router.push(`/challenges/${event.slug}`)}
//     disabled={isRunning}
//     className={`px-4 py-3 rounded-full text-sm font-semibold transition-colors border-2 ${
//       isRunning
//         ? "border-gray-200 text-gray-300 cursor-not-allowed pointer-events-none"
//         : "border-gray-200 hover:border-gray-400 text-gray-600"
//     }`}
//   >
//     Details
//   </button>
// </div>
//       </div>
//     </div>
//   );
// }
// /* ═══════════════ ACTIVE CHALLENGES ═══════════════ */
// function ActiveChallengesSection({ events, router }) {
//   return (
//     <section id="challenges" className="py-20 sm:py-28 bg-white">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="mb-12">
//           <span className="inline-block bg-red-50 text-red-600 text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4 border border-red-100">Live Now</span>
//           <h2 className="text-3xl sm:text-4xl font-black tracking-tight">Active Challenges</h2>
//         </div>
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
//           {events.map((event) => (
//             <ChallengeCard key={event._id} event={event} router={router} />
//           ))}
//           {events.length === 0 && (
//             <div className="col-span-3 text-center py-20">
//               <div className="text-5xl mb-4">🏃</div>
//               <p className="font-bold text-lg text-gray-400">Loading challenges...</p>
//             </div>
//           )}
//         </div>
//       </div>
//     </section>
//   );
// }

// /* ═══════════════════════════════════════════════════════
//    PREVIOUS EVENTS
// ═══════════════════════════════════════════════════════ */
// function PreviousEventsSection({ events, router }) {
//   return (
//     <section className="py-16 sm:py-20 bg-gray-100">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="mb-10">
//           <span className="inline-block bg-gray-300 text-gray-600 text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4">
//             Past Events
//           </span>
//           <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-500">
//             Previous Challenges
//           </h2>
//           <p className="text-gray-400 text-sm mt-2">
//             These challenges have ended. Stay tuned for the next one! 💪
//           </p>
//         </div>
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
//           {events.map((event) => (
//             <div key={event._id} className="rounded-3xl overflow-hidden border-2 border-gray-200 bg-white" style={{ opacity: 0.75 }}>
//               <div className="relative h-44 overflow-hidden bg-gray-200">
//                 <img src={event.coverImage || event.image} alt={event.title} className="h-full w-full object-cover" style={{ filter: "grayscale(100%)" }} />
//                 <div className="absolute inset-0 bg-black/40" />
//                 <div className="absolute top-3 left-3">
//                   <span className="flex items-center gap-1.5 bg-gray-800 text-gray-300 text-xs font-bold px-3 py-1.5 rounded-full">
//                     <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
//                       <circle cx="6" cy="6" r="6" fill="#4B5563"/>
//                       <path d="M3.5 6l2 2 3-3" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
//                     </svg>
//                     Completed
//                   </span>
//                 </div>
//                 <div className="absolute bottom-0 left-0 right-0 p-4">
//                   <p className="text-white/80 font-black text-sm leading-tight">{event.title}</p>
//                 </div>
//               </div>
//               <div className="p-5 bg-gray-50">
//                 <p className="text-gray-400 text-xs mb-1 font-medium uppercase tracking-wide">Event Period</p>
//                 <p className="text-gray-500 text-sm font-semibold mb-4">{event.dates}</p>
//                 <button onClick={() => router.push(`/leaderboard/${event.slug}`)}
//                   className="w-full border-2 border-gray-300 text-gray-400 py-2.5 rounded-full font-semibold text-sm cursor-pointer hover:border-gray-400 hover:text-gray-600 transition-colors">
//                   View Results →
//                 </button>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }

// /* ══════════════════════════════════════════
//    3D MEDAL
// ══════════════════════════════════════════ */
// function Medal3D({ event }) {
//   const rotY = useRef(0);
//   const rotX = useRef(-10);
//   const drag = useRef({ active: false, lastX: 0, lastY: 0 });
//   const autoOn = useRef(true);
//   const rafId = useRef(null);
//   const autoTimer = useRef(null);
//   const innerRef = useRef(null);

//   const apply = () => {
//     if (innerRef.current)
//       innerRef.current.style.transform = `rotateX(${rotX.current}deg) rotateY(${rotY.current}deg)`;
//   };

//   useEffect(() => {
//     const tick = () => { if (autoOn.current) { rotY.current += 0.45; apply(); } rafId.current = requestAnimationFrame(tick); };
//     rafId.current = requestAnimationFrame(tick);
//     return () => cancelAnimationFrame(rafId.current);
//   }, []);

//   const pauseAuto = () => {
//     autoOn.current = false;
//     clearTimeout(autoTimer.current);
//     autoTimer.current = setTimeout(() => { autoOn.current = true; }, 2800);
//   };

//   const onDown = (x, y) => { drag.current = { active: true, lastX: x, lastY: y }; pauseAuto(); };
//   const onMove = (x, y) => {
//     if (!drag.current.active) return;
//     rotY.current += (x - drag.current.lastX) * 0.65;
//     rotX.current = Math.max(-40, Math.min(40, rotX.current - (y - drag.current.lastY) * 0.4));
//     drag.current.lastX = x; drag.current.lastY = y;
//     apply();
//   };
//   const onUp = () => { drag.current.active = false; };

//   const faceStyle = (extra = {}) => ({
//     position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
//     borderRadius: "50%",
//     WebkitBackfaceVisibility: "hidden",
//     backfaceVisibility: "hidden",
//     willChange: "transform",
//     ...extra,
//   });

//   return (
//     <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:20 }}>
//       <div
//         style={{ width:360, height:360, perspective:"800px", cursor:"grab", userSelect:"none", position:"relative" }}
//         onMouseDown={(e) => { e.preventDefault(); onDown(e.clientX, e.clientY); }}
//         onMouseMove={(e) => onMove(e.clientX, e.clientY)}
//         onMouseUp={onUp} onMouseLeave={onUp}
//         onTouchStart={(e) => { e.preventDefault(); onDown(e.touches[0].clientX, e.touches[0].clientY); }}
//         onTouchMove={(e) => { e.preventDefault(); onMove(e.touches[0].clientX, e.touches[0].clientY); }}
//         onTouchEnd={onUp}
//       >
//         <div ref={innerRef} style={{ width:"100%", height:"100%", position:"relative", transformStyle:"preserve-3d", transform:`rotateX(${rotX.current}deg) rotateY(${rotY.current}deg)` }}>
//           <div style={faceStyle({ background: event.medalImage ? "#111" : "linear-gradient(135deg,#fde68a,#f59e0b,#d97706,#92400e)", boxShadow:"0 20px 60px rgba(0,0,0,0.6),inset 0 2px 0 rgba(255,255,255,0.3)" })}>
//             {event.medalImage
//               ? <img src={event.medalImage} alt="Front" draggable={false} style={{ width:"100%",height:"100%",objectFit:"cover",borderRadius:"50%",display:"block",pointerEvents:"none" }} />
//               : <div style={{ width:"100%",height:"100%",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:8 }}><span style={{ fontSize:52 }}>🏅</span><span style={{ color:"#78350f",fontWeight:900,fontSize:11,textAlign:"center",padding:"0 20px" }}>{event.title}</span></div>
//             }
//             <div style={{ position:"absolute",inset:0,borderRadius:"50%",pointerEvents:"none",background:"linear-gradient(135deg,rgba(255,255,255,0.25) 0%,transparent 45%,rgba(0,0,0,0.1) 100%)" }} />
//             <div style={{ position:"absolute",top:8,right:10,background:"rgba(0,0,0,0.28)",backdropFilter:"blur(4px)",color:"#fff",fontSize:10,fontWeight:800,padding:"2px 10px",borderRadius:999 }}>FRONT</div>
//           </div>
//           <div style={faceStyle({ transform:"rotateY(180deg)", background: event.medalImageBack ? "#111" : "linear-gradient(135deg,#e5e7eb,#9ca3af,#6b7280)", boxShadow:"0 20px 60px rgba(0,0,0,0.5),inset 0 2px 0 rgba(255,255,255,0.15)" })}>
//             {event.medalImageBack
//               ? <img src={event.medalImageBack} alt="Back" draggable={false} style={{ width:"100%",height:"100%",objectFit:"cover",borderRadius:"50%",display:"block",pointerEvents:"none" }} />
//               : <div style={{ width:"100%",height:"100%",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:10,padding:"0 24px" }}><div style={{ width:60,height:60,borderRadius:"50%",background:"rgba(156,163,175,0.4)",border:"3px solid #d1d5db",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26 }}>🇮🇳</div><span style={{ color:"#374151",fontWeight:900,fontSize:11,textAlign:"center" }}>{event.title}</span><span style={{ color:"#6b7280",fontSize:10,textAlign:"center" }}>{event.dates}</span></div>
//             }
//             <div style={{ position:"absolute",inset:0,borderRadius:"50%",pointerEvents:"none",background:"linear-gradient(135deg,rgba(255,255,255,0.2) 0%,transparent 50%,rgba(0,0,0,0.15) 100%)" }} />
//             <div style={{ position:"absolute",top:8,right:10,background:"rgba(0,0,0,0.28)",backdropFilter:"blur(4px)",color:"#fff",fontSize:10,fontWeight:800,padding:"2px 10px",borderRadius:999 }}>BACK</div>
//           </div>
//           <div style={{ position:"absolute",inset:0,borderRadius:"50%",transform:"translateZ(-8px)",background:"radial-gradient(ellipse,#b45309,#78350f)",WebkitBackfaceVisibility:"hidden",backfaceVisibility:"hidden" }} />
//         </div>
//         <div style={{ position:"absolute",bottom:-12,left:"50%",transform:"translateX(-50%)",width:170,height:14,background:"radial-gradient(ellipse,rgba(0,0,0,0.25) 0%,transparent 70%)",filter:"blur(4px)",pointerEvents:"none" }} />
//       </div>
//       <p style={{ fontSize:12,color:"#9ca3af",display:"flex",alignItems:"center",gap:6 }}>👆 Drag or touch to rotate</p>
//       <div style={{ textAlign:"center" }}>
//         <p style={{ fontWeight:900,color:"#111827",fontSize:15 }}>{event.title}</p>
//         <p style={{ color:"#6b7280",fontSize:13,marginTop:2 }}>Finisher Medal</p>
//       </div>
//       <div style={{ background:"#fff",border:"2px solid #f3f4f6",borderRadius:16,padding:"16px 20px",width:240,boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
//         <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16 }}>
//           {[["Weight","100g"],["Diameter","70mm"],["Material","Zinc Alloy"],["Delivery","Free"]].map(([k,v]) => (
//             <div key={k}><p style={{ color:"#9ca3af",fontSize:11 }}>{k}</p><p style={{ fontWeight:700,color:"#1f2937",fontSize:14,marginTop:2 }}>{v}</p></div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

// function MedalShowcaseSection({ events }) {
//   const medalEvents = events.filter((e) => e.medalImage);
//   return (
//     <section className="py-20 sm:py-28 bg-gray-50">
//       <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="text-center mb-14">
//           <span className="inline-block bg-yellow-50 text-yellow-700 text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4 border border-yellow-200">Your Reward</span>
//           <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight">What You Earn</h2>
//           <p className="mt-4 text-gray-500 text-base sm:text-lg max-w-xl mx-auto">Proof beats motivation. Every finisher earns a real, heavy metal medal shipped to your door.</p>
//           <p className="text-gray-400 text-sm mt-2">🖱️ Drag to rotate · 📱 Touch and drag on mobile</p>
//         </div>
//         {medalEvents.length > 0 ? (
//           <div className="flex flex-wrap justify-center gap-14 sm:gap-20 mb-14">
//             {medalEvents.map((event) => <Medal3D key={event._id} event={event} />)}
//           </div>
//         ) : (
//           <div className="text-center py-16"><div className="text-5xl mb-4">🏅</div><p className="text-gray-400 font-bold">Medal images loading...</p></div>
//         )}
//         <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
//           {[["📦","Free Shipping","Pan India"],["⚡","Fast Delivery","7–10 days"],["🔒","Guaranteed","Or full refund"],["⭐","Premium","Zinc alloy"]].map(([e,t,s]) => (
//             <div key={t} className="bg-white border-2 border-gray-100 rounded-2xl p-4 text-center shadow-sm hover:border-red-200 transition-colors">
//               <div className="text-2xl mb-2">{e}</div>
//               <div className="font-bold text-sm text-gray-900">{t}</div>
//               <div className="text-gray-400 text-xs mt-1">{s}</div>
//             </div>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }

// /* ═══════════════ CERTIFICATE ═══════════════ */
// function CertificateSection() {
//   return (
//     <section className="py-20 sm:py-28 bg-white">
//       <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="grid md:grid-cols-2 gap-10 lg:gap-16 items-center">
//           <div>
//             <span className="inline-block bg-red-50 text-red-600 text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4 border border-red-100">Digital Certificate</span>
//             <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900 mb-5 leading-tight">Proof of your finish, forever.</h2>
//             <p className="text-gray-500 leading-relaxed mb-6">Every finisher receives a personalised digital certificate — shareable on LinkedIn, Instagram, or wherever you want to show the world you finished.</p>
//             <ul className="space-y-3">
//               {["Your name + distance on the certificate","Event date and official Valley Run branding","Downloadable high-res PDF","Share on LinkedIn in one click"].map(f => (
//                 <li key={f} className="flex items-center gap-3 text-sm text-gray-700">
//                   <span className="w-5 h-5 rounded-full bg-green-100 border border-green-300 flex items-center justify-center text-green-600 text-xs flex-shrink-0">✓</span>{f}
//                 </li>
//               ))}
//             </ul>
//           </div>
//           <div className="rounded-3xl overflow-hidden border-2 border-yellow-200 shadow-xl">
//             <div className="bg-gradient-to-br from-yellow-50 to-amber-50 p-8 sm:p-10 text-center relative overflow-hidden">
//               <div className="absolute inset-0 opacity-5" style={{ backgroundImage:"repeating-linear-gradient(45deg,#b45309 0,#b45309 1px,transparent 0,transparent 50%)",backgroundSize:"10px 10px" }} />
//               <div className="relative z-10">
//                 <div className="w-14 h-14 rounded-full bg-yellow-100 border-2 border-yellow-300 flex items-center justify-center text-2xl mx-auto mb-5">🏅</div>
//                 <p className="text-yellow-700 text-xs font-bold tracking-widest uppercase mb-2">Certificate of Completion</p>
//                 <p className="text-gray-400 text-sm mb-1">This certifies that</p>
//                 <p className="text-2xl sm:text-3xl font-black text-gray-900 mb-1">Your Name</p>
//                 <p className="text-gray-400 text-sm mb-3">has successfully completed</p>
//                 <p className="text-xl font-bold text-amber-700 mb-1">Shaheed Diwas Tribute Run 2026</p>
//                 <p className="text-amber-600 font-bold text-lg mb-5">10 Kilometres</p>
//                 <div className="flex justify-center gap-4 sm:gap-6 text-xs text-gray-400 border-t border-yellow-200 pt-5">
//                   {[["23 Mar 2026","Event Date"],["Verified","Status"],["VR-2026-XXX","Cert. ID"]].map(([v,l]) => (
//                     <div key={l}><p className="text-gray-800 font-bold text-sm">{v}</p><p>{l}</p></div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }

// /* ═══════════════ TESTIMONIALS — CAROUSEL ═══════════════ */
// function StarIcon() {
//   return (
//     <svg className="w-3.5 h-3.5 fill-amber-400" viewBox="0 0 20 20">
//       <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
//     </svg>
//   );
// }

// function InstagramIcon() {
//   return (
//     <svg className="w-3 h-3 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
//       <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
//       <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
//       <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
//     </svg>
//   );
// }

// const REVIEWS = [

//  {
//     id: "69d0f99f7ba5eb0710484fc2",
//     name: "Gourisha Garg",
//     instaId: "",
//     review: "ItI just wanted to share how truly happy and surprised I was to receive the medal. Honestly, it had completely slipped my mind I hadn’t even mentioned it once, and yet you still made sure it reached me. That really meant a lot.The medal is even more beautiful and heavier than it looked in the photos it exceeded my expectations! I genuinely loved being a part of your race, and this thoughtful gesture made the experience even more special Thank you so much, Team. I truly appreciate it!❤️Warm regards Gourisha Garg ",
//     imageUrl: "https://ik.imagekit.io/nnx2tg1jf/WhatsApp%20Image%202026-04-29%20at%2012.41.55%20PM.jpeg",
//     rating: 5,
//   },


// {
//    name: "Tisha",
//  review: "The quality of the medal is top notch. No doubt Thank you so much!!!Will be participating farther as well",
//  imageUrl: "https://ik.imagekit.io/nnx2tg1jf/Screenshot%202026-05-05%20134321.png",
//     rating: 5,

// },



// {
//    name: "Puja giri",
//  review: "Thank you so much valley run organization. Yesterday received my medal . I am really happy to get such a nice novelty Indian map medal.",
//  imageUrl: "https://ik.imagekit.io/nnx2tg1jf/IMG_20260505_061928.jpg",
//     rating: 5,

// },
//   {
//     id: "69d0f99f7ba5eb0710484fc1",
//     name: "Subhojyoti Raha",
//     instaId: "SubhojyotiRaha",
//     review: "It's was such an amazing experience running for the special occasion, absolute goosebumps!!! Looking forward for more marathons and accomplishing them.",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776577531/Screenshot_2026-04-18_214936_oeag4w.png",
//     rating: 5,
//   },
//   {
//     id: "69d73366f2994ba7616287e5",
//     name: "Swati Saxena",
//     instaId: "soulfitfeminine",
//     review: "Medal is amazing... And the best part you share the photo of the medal... And bestest is this what you share we, received the same with amazing quality....Other virtual race events won't share the  medal photo",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776529446/Screenshot_2026-04-18_215206_nmh9vw.png",
//     rating: 5,
//   },
//   {
//     id: "69d5efb98eee92ef0352bad8",
//     name: "AZAD KUMAR NAYAK",
//     instaId: "azad_kumar_nayak",
//     review: "Thank you for this event. An amazing virtual marathon, with affordable price registration. The medal 's design is really beautiful. I'm eager to participate and run for vally run.",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776529444/Screenshot_2026-04-18_215122_nzh3h9.png",
//     rating: 5,
//   },
//   {
//     id: "69d368c77ba5eb0710486801",
//     name: "Susmit Pal",
//     instaId: "human._.11_",
//     review: "Had a great experience with you guys every step was guided properly and all the issues were resolved. Will sury participate in more events and loved the medal",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776529447/Screenshot_2026-04-18_215245_vs6lrf.png",
//     rating: 5,
//   },
//   {
//     id: "69d3711d7ba5eb07104868f8",
//     name: "Jayanth Reddy",
//     instaId: "Jayanth kumar reddy",
//     review: "Thank you us for give this opportunity to participate in this Tribute Run nd good support in Instagram nd WhatsApp if any confusion again tq sir for this grate event",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776577531/Screenshot_2026-04-18_215007_jhrkzt.png",
//     rating: 5,
//   },
//   {
//     id: "69d76390f2994ba761628b78",
//     name: "Anshika Singh",
//     instaId: "cappybara_00700",
//     review: "Thankyou valley run It was really awesome challenge it's my first medal for run and after recieving it I can't explain my happiness I was so happy after so much hardwork I put into make myself run and getting this felt so heartwarming and u guys made this dream come true  by giving a reward for our hardwork 💗💗",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776529445/Screenshot_2026-04-18_215225_kxg4is.png",
//     rating: 5,
//   },
//   {
//     id: "69d3a29d7ba5eb0710486e39",
//     name: "Sathish S",
//     instaId: "Sathish.sa.75",
//     review: "Absolutely loved the Virtual Running Challenge. It was the perfect motivation to stay active on my own schedule. I just received my FINISHER Medal, and the quality is outstanding. It's heavy, detailed and feels like a real premium trophy. Can't wait to sign up for the next one!",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776577534/Screenshot_2026-04-18_215018_on44z2.png",
//     rating: 5,
//   },
//   {
//     id: "69d3d6577ba5eb071048738b",
//     name: "Sudipta Chanda",
//     instaId: "sudipta_chanda.26",
//     review: "The experience was great. Medel quality is good. Very fast delivary. The run respect our Shaheeds.",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776577532/Screenshot_2026-04-18_215022_jln0pz.png",
//     rating: 5,
//   },
//   {
//     id: "69d3ec457ba5eb0710487639",
//     name: "Subarna Pal",
//     instaId: "subarna_008",
//     review: "It was a great experience doing a virtual 10 k for the very first time,looking forward to more runs in the future😁",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776528829/1776528768598_ataga4.jpg",
//     rating: 5,
//   },
//   {
//     id: "69d47fe27ba5eb0710487bd9",
//     name: "Vipin sharma",
//     instaId: "Some_1_here4u",
//     review: "Its a great experience run on shaheed divas and earned a beautiful medal from valleyrun. Running or exercise daily must be a habit of each and everyone for keep yourself healthy and make happy to your near once means ur family. Coz bad healthy condition makes all of in a dipressed life as well as lots of loss in sense of money. I started running and found myself in a good healthy condition means reduce weight from 87 to 72.. so start guys who not and continue who are doing.",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776577532/Screenshot_2026-04-18_215027_mlr1z1.png",
//     rating: 5,
//   },
//   {
//     id: "69d70bbaf2994ba7616284fa",
//     name: "Surender Singh",
//     instaId: "surender_singh_ror_bastara",
//     review: "Nice to participate in this event",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776529445/Screenshot_2026-04-18_215215_gcxot6.png",
//     rating: 5,
//   },
//   {
//     id: "69d498d8c10f2ea6f2fc6b85",
//     name: "Navpreet digra",
//     instaId: "____navpreetdigra____",
//     review: "This medal is very beautiful and elegant and if we talk about its weight then it is very heavy. This medal is making my collection very beautiful. Thank you.",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776577532/Screenshot_2026-04-18_215646_ceafup.png",
//     rating: 5,
//   },
//   {
//     id: "69d4dcb55543dea93c4e49ff",
//     name: "Tushar Rawat",
//     instaId: "__rrrawwatt__",
//     review: "Very nice experience Thank u so much valley run 😁🇮🇳",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776578557/Screenshot_2026-04-19_113138_ukqbib.png",
//     rating: 5,
//   },
//   {
//     id: "69d50ee55543dea93c4e4da7",
//     name: "Vishwas",
//     instaId: "vishwas_agrawal",
//     review: "Enjoyed Every step of my run  .. Can't wait to run all over again !!!",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776577532/Screenshot_2026-04-18_215659_t4qtvs.png",
//     rating: 5,
//   },
//   {
//     id: "69d6b95ef2994ba76162837f",
//     name: "Deepak sonu K",
//     instaId: "deepu-divakaran",
//     review: "I had a really good experience with valley run, my medal received within 12th day  I am very happy to be part of this running event,  i definitely join next ur events so  thankyou valleyrunofficials......",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776577532/Screenshot_2026-04-18_215703_j914pu.png",
//     rating: 5,
//   },
//   {
//     id: "69d5e1a28eee92ef0352b9c1",
//     name: "VINOD C",
//     instaId: "v_i_n_o_d_v_i_n_u_s",
//     review: "Very good experience, keep motivating, medal is very nice, 🔥🔥I am very much interested in next Run.",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776577532/Screenshot_2026-04-18_215710_r5zuoq.png",
//     rating: 5,
//   },
//   {
//     id: "69d5ebb98eee92ef0352ba99",
//     name: "Rahul kumar",
//     instaId: "Rahul_raj_0048",
//     review: "The running was quite easy and felt very good enjoyed the running competition.",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776577532/Screenshot_2026-04-18_215715_nhsrc7.png",
//     rating: 5,
//   },
//   {
//     id: "69d5ef688eee92ef0352bad6",
//     name: "Yaman Kulhari",
//     instaId: "yaman_kulhari",
//     review: "It was the first time I did something like this and must say it was a great experience...all thanks to valleyrun for this prestigious opportunity.",
//     imageUrl: "https://res.cloudinary.com/dvlo3swno/image/upload/v1776577533/Screenshot_2026-04-18_215725_bdkjwc.png",
//     rating: 5,
//   },
//   {
//     id: "69d3a6067ba5eb0710486e6c",
//     name: "Likhith Lokanath Bangera",
//     instaId: "likki_ganigaz_69",
//     review: "The medal quality was good",
//     imageUrl: "https://res.cloudinary.com/dafwe6lci/image/upload/v1775478278/medal-reviews/slk1mb8u4hejdtgfai68.jpg",
//     rating: 5,
//   },
//   {
//     id: "69d3c2cf7ba5eb0710487142",
//     name: "MADHUR TALELE",
//     instaId: "madt4u",
//     review: "Nice experience, its a good for us or our society",
//     imageUrl: "https://res.cloudinary.com/dafwe6lci/image/upload/v1775485647/medal-reviews/elfz3gi9nm3ovnqthkxm.jpg",
//     rating: 5,
//   },
//   {
//     id: "69d3ce0c7ba5eb07104872a3",
//     name: "Abhishek Girish Nadkarni",
//     instaId: "abhsnad",
//     review: "First of I am very moved by the gesture of dedicating a run for our Shaheed Jawans…Cant do much for them but this is the least that i can do for them. Thanks Valley run for giving me this opportunity! 🙏 Also, appreciate the prompt responses and medal delivery!",
//     imageUrl: "https://res.cloudinary.com/dafwe6lci/image/upload/v1775488524/medal-reviews/a5qjslvtkgc4dznnquno.jpg",
//     rating: 5,
//   },
//   {
//     id: "69d7902df2994ba761628e56",
//     name: "Sushanta  Bhoi",
//     instaId: "Sushantabhoi94",
//     review: "Thank you so much Valley Run for organizing the Virtual Sahid Diwas Run. Today I received my medal and I feel very proud and motivated. It was a wonderful experience and a great initiative to honor our brave heroes. Thank you for the beautiful medal and support. Looking forward to joining more events in future! 🙏🇮🇳🏅",
//     imageUrl: "https://res.cloudinary.com/dafwe6lci/image/upload/v1775734828/medal-reviews/h8xb60afyimewngbepnn.jpg",
//     rating: 5,
//   },
//   {
//     id: "69d3d5047ba5eb071048734c",
//     name: "A V NARAYANA",
//     instaId: "nany555999",
//     review: "It's was awesome experience and thanks for the beautiful medal. Looking for more events",
//     imageUrl: "https://res.cloudinary.com/dafwe6lci/image/upload/v1775490308/medal-reviews/rkby4ybldneslgses43t.jpg",
//     rating: 5,
//   },
//   {
//     id: "69d4bfc55543dea93c4e47f6",
//     name: "Animesh Phukan",
//     instaId: "animesh.phukan_",
//     review: "Medal quality is so nice. Loved it. Thank you. 💥",
//     imageUrl: "https://res.cloudinary.com/dafwe6lci/image/upload/v1775550404/medal-reviews/f4znfaszlzwe0dfbtjje.jpg",
//     rating: 5,
//   },
//   {
//     id: "69d417257ba5eb0710487867",
//     name: "JAVED SHAIKH",
//     instaId: "sk_javed_yt",
//     review: "This very nice medal",
//     imageUrl: "https://res.cloudinary.com/dafwe6lci/image/upload/v1775507236/medal-reviews/j0qj8zktwu7e9eahgbx6.jpg",
//     rating: 5,
//   },
//   {
//     id: "69d460867ba5eb0710487982",
//     name: "Takur arun singh",
//     instaId: "Running_cop_07",
//     review: "It's happy to run with valleyrun official",
//     imageUrl: "https://res.cloudinary.com/dafwe6lci/image/upload/v1775507236/medal-reviews/j0qj8zktwu7e9eahgbx6.jpg",
//     rating: 5,
//   },
//   // ── Nayi review add karni ho toh yahan add karo ──
//   // {
//   //   id: "unique_id",
//   //   name: "Runner Name",
//   //   instaId: "instagram_handle",
//   //   review: "Review text...",
//   //   imageUrl: "https://cloudinary_url",
//   //   rating: 5,
//   // },
// ];

// function ReviewCard({ review }) {
//   return (
//     <div className="bg-white border-2 border-gray-100 rounded-2xl overflow-hidden hover:border-red-200 hover:shadow-xl transition-all duration-300 flex flex-col h-full">
//       <div className="relative h-52 overflow-hidden bg-gray-100 flex-shrink-0">
//         <img src={review.imageUrl} alt={review.name} className="w-full h-full object-cover" />
//         <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
//         <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/55 backdrop-blur-sm text-white text-[10px] font-bold px-3 py-1.5 rounded-full">
//           <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
//           Verified Runner
//         </div>
//       </div>
//       <div className="p-5 flex flex-col flex-1">
//         <div className="flex gap-0.5 mb-2">
//           {Array.from({ length: review.rating }).map((_, i) => <StarIcon key={i} />)}
//         </div>
//         <p className="text-gray-500 text-5xl font-serif leading-none mb-1 select-none">"</p>
//         <p className="text-gray-700 text-sm leading-relaxed line-clamp-5 italic mb-4 flex-1">
//           {review.review}
//         </p>
//         <div className="flex items-center justify-between gap-3 mt-auto">
//           <p className="font-black text-gray-900 text-sm">{review.name}</p>
//           <a
//             href={`https://www.instagram.com/${review.instaId}`}
//             target="_blank"
//             rel="noopener noreferrer"
//             className="flex items-center gap-1.5 text-white text-[11px] font-bold px-3 py-2 rounded-full hover:opacity-85 hover:scale-105 transition-all duration-200 flex-shrink-0"
//             style={{ background: "linear-gradient(135deg, #f9a8d4, #fb923c, #a855f7)" }}
//           >
//             <InstagramIcon />
//             @{review.instaId}
//           </a>
//         </div>
//       </div>
//     </div>
//   );
// }

// function TestimonialsSection() {
//   const [current, setCurrent] = useState(0);
//   const timerRef = useRef(null);
//   const total = REVIEWS.length;

//   const resetTimer = () => {
//     clearInterval(timerRef.current);
//     timerRef.current = setInterval(() => setCurrent((p) => (p + 1) % total), 17000);
//   };

//   useEffect(() => {
//     timerRef.current = setInterval(() => setCurrent((p) => (p + 1) % total), 17000);
//     return () => clearInterval(timerRef.current);
//   }, [total]);

//   const handlePrev = () => { setCurrent((p) => (p - 1 + total) % total); resetTimer(); };
//   const handleNext = () => { setCurrent((p) => (p + 1) % total); resetTimer(); };

//   const getVisible = () => [0, 1, 2].map((offset) => REVIEWS[(current + offset) % total]);

//   return (
//     <section className="py-20 sm:py-28 bg-white">
//       <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="text-center mb-14">
//           <span className="inline-block bg-red-50 text-red-600 text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4 border border-red-100">Real Reviews</span>
//           <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight">What Our Runners Say</h2>
//           <p className="mt-4 text-gray-500 text-base sm:text-lg max-w-xl mx-auto">
//             500+ runners completed their challenge. Here&apos;s what they earned — and what they felt.
//           </p>
//         </div>

//         <div className="relative">
//           {/* Desktop: 3 cards */}
//           <div className="hidden sm:grid grid-cols-3 gap-6">
//             {getVisible().map((review, i) => (
//               <ReviewCard key={`${review.id}-${i}`} review={review} />
//             ))}
//           </div>
//           {/* Mobile: 1 card */}
//           <div className="sm:hidden">
//             <ReviewCard review={REVIEWS[current]} />
//           </div>
//           {/* Prev / Next */}
//           <button onClick={handlePrev} className="absolute -left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white border-2 border-gray-200 rounded-full flex items-center justify-center shadow-md hover:border-red-400 hover:text-red-500 transition-all z-10 text-gray-500 font-bold text-lg">‹</button>
//           <button onClick={handleNext} className="absolute -right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white border-2 border-gray-200 rounded-full flex items-center justify-center shadow-md hover:border-red-400 hover:text-red-500 transition-all z-10 text-gray-500 font-bold text-lg">›</button>
//         </div>

//         {/* Dots */}
//         <div className="flex justify-center gap-2 mt-8">
//           {REVIEWS.map((_, i) => (
//             <button key={i} onClick={() => { setCurrent(i); resetTimer(); }}
//               className={`rounded-full transition-all duration-300 ${i === current ? "w-6 h-2 bg-red-500" : "w-2 h-2 bg-gray-300"}`} />
//           ))}
//         </div>

//         {/* CTA Strip */}
//         <div className="mt-14 bg-gray-900 rounded-3xl p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
//           <div>
//             <p className="text-white font-black text-xl sm:text-2xl">Ready to earn your medal?</p>
//             <p className="text-gray-400 text-sm mt-1">500+ runners already finished. Your turn.</p>
//           </div>
//           <button
//             onClick={() => document.getElementById("challenges")?.scrollIntoView({ behavior: "smooth" })}
//             className="flex-shrink-0 bg-red-600 hover:bg-red-700 text-white font-black px-8 py-4 rounded-full text-sm transition-all hover:scale-105 hover:shadow-lg whitespace-nowrap">
//             Register Now →
//           </button>
//         </div>
//       </div>
//     </section>
//   );
// }

// /* ═══════════════ GALLERY — SLIDER + LIGHTBOX ═══════════════ */
// function GallerySection({ events }) {
//   const images = events.flatMap((e) => e.gallery || []).slice(0, 12);
//   const [lightbox, setLightbox] = useState(null);
//   const [galIdx, setGalIdx] = useState(0);
//   const galTimer = useRef(null);
//   const VISIBLE = 4;

//   const resetGalTimer = () => {
//     clearInterval(galTimer.current);
//     galTimer.current = setInterval(() => setGalIdx((p) => (p + 1) % Math.max(1, images.length)), 3000);
//   };

//   useEffect(() => {
//     if (images.length > VISIBLE) {
//       galTimer.current = setInterval(() => setGalIdx((p) => (p + 1) % images.length), 3000);
//       return () => clearInterval(galTimer.current);
//     }
//   }, [images.length]);

//   useEffect(() => {
//     const handler = (e) => { if (e.key === "Escape") setLightbox(null); };
//     window.addEventListener("keydown", handler);
//     return () => window.removeEventListener("keydown", handler);
//   }, []);

//   const getVisibleImages = () => {
//     if (images.length === 0) return [];
//     return [0, 1, 2, 3].map((offset) => ({
//       img: images[(galIdx + offset) % images.length],
//       idx: (galIdx + offset) % images.length,
//     }));
//   };

//   return (
//     <section className="py-20 sm:py-28 bg-gray-50">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="text-center mb-12">
//           <span className="inline-block bg-red-50 text-red-600 text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4 border border-red-100">Community</span>
//           <h2 className="text-3xl sm:text-4xl font-black tracking-tight">Community Gallery</h2>
//           <p className="text-gray-500 mt-3 text-sm">Real runners. Real finishes. Real medals.</p>
//         </div>

//         {images.length > 0 ? (
//           <>
//             <div className="relative">
//               {/* Desktop: 4 images */}
//               <div className="hidden sm:grid grid-cols-4 gap-3">
//                 {getVisibleImages().map(({ img, idx }) => (
//                   <div key={idx} onClick={() => setLightbox(idx)}
//                     className="relative overflow-hidden rounded-2xl cursor-pointer group"
//                     style={{ aspectRatio: "1" }}>
//                     <img src={img} alt="Runner" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
//                     <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
//                       <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/90 text-gray-900 text-xs font-bold px-3 py-1.5 rounded-full">View</span>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//               {/* Mobile: 2 images */}
//               <div className="sm:hidden grid grid-cols-2 gap-3">
//                 {[0, 1].map((offset) => {
//                   const idx = (galIdx + offset) % images.length;
//                   return (
//                     <div key={idx} onClick={() => setLightbox(idx)}
//                       className="relative overflow-hidden rounded-2xl cursor-pointer group"
//                       style={{ aspectRatio: "1" }}>
//                       <img src={images[idx]} alt="Runner" className="w-full h-full object-cover" />
//                       <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300" />
//                     </div>
//                   );
//                 })}
//               </div>
//               {images.length > VISIBLE && (
//                 <>
//                   <button onClick={() => { setGalIdx((p) => (p - 1 + images.length) % images.length); resetGalTimer(); }}
//                     className="absolute -left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white border-2 border-gray-200 rounded-full flex items-center justify-center shadow-md hover:border-red-400 hover:text-red-500 transition-all z-10 text-gray-500 font-bold text-lg">‹</button>
//                   <button onClick={() => { setGalIdx((p) => (p + 1) % images.length); resetGalTimer(); }}
//                     className="absolute -right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white border-2 border-gray-200 rounded-full flex items-center justify-center shadow-md hover:border-red-400 hover:text-red-500 transition-all z-10 text-gray-500 font-bold text-lg">›</button>
//                 </>
//               )}
//             </div>
//             <div className="flex justify-center gap-2 mt-6">
//               {images.map((_, i) => (
//                 <button key={i} onClick={() => { setGalIdx(i); resetGalTimer(); }}
//                   className={`rounded-full transition-all duration-300 ${i === galIdx ? "w-6 h-2 bg-red-500" : "w-2 h-2 bg-gray-300"}`} />
//               ))}
//             </div>
//           </>
//         ) : (
//           <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-white p-14 sm:p-20 text-center">
//             <div className="text-5xl mb-4">📸</div>
//             <p className="text-lg font-bold text-gray-700">Runner photos coming soon!</p>
//             <p className="text-gray-400 text-sm mt-2">Complete your run, submit proof — we will feature you here.</p>
//           </div>
//         )}
//         <p className="text-center text-gray-400 text-sm mt-6">Finish your run → Submit proof → Get featured here 🏃</p>
//       </div>

//       {/* Lightbox */}
//       {lightbox !== null && (
//         <div
//           className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
//           onClick={() => setLightbox(null)}
//         >
//           <button
//             onClick={() => setLightbox(null)}
//             className="absolute top-4 right-4 w-10 h-10 bg-white/20 hover:bg-white/40 text-white rounded-full flex items-center justify-center text-xl font-bold transition-all z-10">
//             ×
//           </button>
//           <button
//             onClick={(e) => { e.stopPropagation(); setLightbox((p) => (p - 1 + images.length) % images.length); }}
//             className="absolute left-4 w-12 h-12 bg-white/20 hover:bg-white/40 text-white rounded-full flex items-center justify-center text-2xl font-bold transition-all z-10">
//             ‹
//           </button>
//           <img
//             src={images[lightbox]}
//             alt="Runner"
//             className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl"
//             onClick={(e) => e.stopPropagation()}
//           />
//           <button
//             onClick={(e) => { e.stopPropagation(); setLightbox((p) => (p + 1) % images.length); }}
//             className="absolute right-4 w-12 h-12 bg-white/20 hover:bg-white/40 text-white rounded-full flex items-center justify-center text-2xl font-bold transition-all z-10">
//             ›
//           </button>
//           <div className="absolute bottom-4 text-white/60 text-sm font-medium">
//             {lightbox + 1} / {images.length}
//           </div>
//         </div>
//       )}
//     </section>
//   );
// }

// /* ═══════════════ WHATSAPP ═══════════════ */
// function WhatsAppSection({ url }) {
//   return (
//     <section className="py-12 sm:py-16 bg-gray-50">
//       <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#075E54] to-[#128C7E] p-7 sm:p-10 shadow-xl">
//           <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/5" />
//           <div className="absolute -right-4 -bottom-16 w-64 h-64 rounded-full bg-white/5" />
//           <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
//             <div className="flex items-start gap-4">
//               <div className="bg-[#25D366] rounded-2xl p-3 flex-shrink-0">
//                 <svg width="28" height="28" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
//               </div>
//               <div>
//                 <h3 className="text-xl font-black text-white mb-1">Stay in the Loop 📣</h3>
//                 <p className="text-green-200 text-sm leading-relaxed max-w-sm">Get live event updates, result announcements, and medal dispatch alerts — first.</p>
//               </div>
//             </div>
//             <a href={url} target="_blank" rel="noopener noreferrer"
//               className="flex-shrink-0 bg-[#25D366] hover:bg-green-400 text-white font-black px-7 py-3.5 rounded-full transition-all hover:scale-105 shadow-lg whitespace-nowrap text-sm">
//               Join Channel →
//             </a>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }

// /* ═══════════════ FAQ ═══════════════ */
// function FAQSection() {
//   const [open, setOpen] = useState(null);
//   const faqs = [
//     {q:"What apps can I use to track my run?",a:"Any GPS app works — Strava, Nike Run Club, Google Fit, Garmin, Samsung Health, Apple Fitness, or a treadmill screenshot. It should clearly show date, distance, and your profile."},
//     {q:"How do I submit proof?",a:"After completing your run, screenshot your activity and submit via the WhatsApp number or upload link in your confirmation email. We verify within 24 hours."},
//     {q:"Can I run on a treadmill?",a:"Absolutely! Valley Run is fully virtual — treadmill, road, track, park. All count. What matters is the distance and your discipline."},
//     {q:"When will I receive my medal?",a:"Medals dispatch in batches after the event window closes. Delivery is 7–10 working days. You will get a tracking number via WhatsApp or email once shipped."},
//     {q:"Is shipping really free?",a:"100% free, pan-India. Tier 1, 2, and 3 cities all included — no hidden charges whatsoever."},
//     {q:"Do I need to complete the distance in one go?",a:"Yes — one continuous activity on your tracking app. Split or combined activities won't be accepted as valid proof."},
//     {q:"Is there a refund if I cannot finish?",a:"We don't offer refunds for incomplete challenges since medals are manufactured in advance. For genuine emergencies, write to us — we handle each case personally."},
//     {q:"Can I register for both 5K and 10K?",a:"Yes! Each registration is separate and comes with its own medal and certificate."},
//   ];
//   return (
//     <section className="py-20 sm:py-28 bg-white">
//       <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="text-center mb-12">
//           <span className="inline-block bg-red-50 text-red-600 text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4 border border-red-100">FAQ</span>
//           <h2 className="text-3xl sm:text-4xl font-black tracking-tight">Common Questions</h2>
//         </div>
//         <div className="space-y-2">
//           {faqs.map((faq, i) => (
//             <div key={i} className={`border-2 rounded-2xl overflow-hidden transition-all duration-200 ${open===i ? "border-red-200 bg-red-50/30" : "border-gray-200 bg-white hover:border-gray-300"}`}>
//               <button className="w-full flex items-center justify-between px-5 sm:px-6 py-4 sm:py-5 text-left gap-4" onClick={() => setOpen(open===i ? null : i)}>
//                 <span className="font-bold text-sm sm:text-base text-gray-900 pr-4">{faq.q}</span>
//                 <span className={`text-gray-400 text-2xl font-light flex-shrink-0 transition-transform duration-300 ${open===i ? "rotate-45 text-red-500" : ""}`}>+</span>
//               </button>
//               <div className={`overflow-hidden transition-all duration-300 ${open===i ? "max-h-60 opacity-100" : "max-h-0 opacity-0"}`}>
//                 <p className="px-5 sm:px-6 pb-5 text-gray-600 text-sm leading-relaxed">{faq.a}</p>
//               </div>
//             </div>
//           ))}
//         </div>
//         <div className="mt-10 rounded-2xl border-2 border-gray-100 bg-gray-50 p-6 sm:p-8 text-center">
//           <p className="font-bold text-gray-900 mb-1">Still have questions?</p>
//           <p className="text-gray-500 text-sm mb-5">We reply within a few hours.</p>
//           <div className="flex flex-wrap gap-3 justify-center">
//             <a href="https://whatsapp.com/channel/0029VbCM5KOBVJl3FdMMHI3M" target="_blank" rel="noopener noreferrer"
//               className="flex items-center gap-2 bg-[#25D366] text-white font-bold px-6 py-3 rounded-full text-sm hover:bg-green-500 transition-colors">💬 WhatsApp</a>
//             <a href="mailto:valleyrun.official@gmail.com"
//               className="flex items-center gap-2 border-2 border-gray-200 text-gray-700 font-bold px-6 py-3 rounded-full text-sm hover:border-gray-400 transition-colors">✉️ Email Us</a>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }

// /* ═══════════════ FINAL CTA ═══════════════ */
// function FinalCTA({ router }) {
//   return (
//     <section className="py-20 sm:py-28 bg-gray-900 text-white text-center relative overflow-hidden">
//       <div className="absolute inset-0 bg-gradient-to-br from-red-950/30 via-transparent to-transparent pointer-events-none" />
//       <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-48 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
//       <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6">
//         <h2 className="text-4xl sm:text-5xl font-black tracking-tight mb-5 leading-tight">Your Discipline<br />Has a Deadline.</h2>
//         <p className="text-gray-400 text-base sm:text-lg mb-10 leading-relaxed">Join now. Finish strong.<br />Earn something that reminds you who you are.</p>
//         <p className="text-gray-600 text-xs mt-5">Free shipping · Real medal · Pan-India delivery</p>
//       </div>
//     </section>
//   );
// }
"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Navbar from "./components/Navbar";
import HomeGallery from "./components/HomeGallery";
import StoriesSection from "./components/StoriesSection";

// Pichhle events ke bache hue medal — homepage par jhalak
import ValleyStoreSection from "./components/ValleyStoreSection";
import RewardsBanner from "./components/RewardsBanner";
import MedalStoreSection from "./components/MedalStoreSection";

const WHATSAPP_URL = "https://whatsapp.com/channel/0029VbCM5KOBVJl3FdMMHI3M";

const REVIEWS = [
  { id:"1", name:"Gourisha Garg", review:"The medal is even more beautiful and heavier than it looked in the photos — it exceeded my expectations!", imageUrl:"https://ik.imagekit.io/nnx2tg1jf/WhatsApp%20Image%202026-04-29%20at%2012.41.55%20PM.jpeg" },
  { id:"2", name:"Tisha", review:"The quality of the medal is top notch. No doubt. Thank you so much!!! Will be participating further as well.", imageUrl:"https://ik.imagekit.io/nnx2tg1jf/Screenshot%202026-05-05%20134321.png" },
  { id:"3", name:"Puja Giri", review:"Received my medal yesterday. I am really happy to get such a nice novelty Indian map medal. Thank you Valley Run!", imageUrl:"https://ik.imagekit.io/nnx2tg1jf/IMG_20260505_061928.jpg" },
  { id:"4", name:"Subhojyoti Raha", review:"It was such an amazing experience — absolute goosebumps! Looking forward for more marathons.", imageUrl:"https://res.cloudinary.com/dvlo3swno/image/upload/v1776577531/Screenshot_2026-04-18_214936_oeag4w.png" },
  { id:"5", name:"Swati Saxena", review:"Medal is amazing. What you show is exactly what we received, with amazing quality!", imageUrl:"https://res.cloudinary.com/dvlo3swno/image/upload/v1776529446/Screenshot_2026-04-18_215206_nmh9vw.png" },
  { id:"6", name:"Anshika Singh", review:"It's my first medal for running and I can't explain my happiness. Getting this felt so heartwarming!", imageUrl:"https://res.cloudinary.com/dvlo3swno/image/upload/v1776529445/Screenshot_2026-04-18_215225_kxg4is.png" },
  { id:"7", name:"Sathish S", review:"Absolutely loved the challenge. The medal quality is outstanding — heavy, detailed, premium trophy feel.", imageUrl:"https://res.cloudinary.com/dvlo3swno/image/upload/v1776577534/Screenshot_2026-04-18_215018_on44z2.png" },
  { id:"8", name:"Vipin Sharma", review:"I started running and reduced weight from 87 to 72! Valley Run changed my life completely.", imageUrl:"https://res.cloudinary.com/dvlo3swno/image/upload/v1776577532/Screenshot_2026-04-18_215027_mlr1z1.png" },
  { id:"9", name:"Abhishek Nadkarni", review:"Very moved by the gesture of dedicating a run for our Shaheed Jawans. Thanks Valley Run!", imageUrl:"https://res.cloudinary.com/dafwe6lci/image/upload/v1775488524/medal-reviews/a5qjslvtkgc4dznnquno.jpg" },
];

export default function HomePage() {
  const router = useRouter();
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events`)
      .then(r => r.json())
      .then(d => { if (d.success) setEvents(d.events); });
  }, []);

  const liveEvents  = events.filter(e => e.active && !e.isPrevious);
  const pastEvents  = events.filter(e => e.isPrevious);
  const medalEvents = events.filter(e => e.medalImage);

  return (
    <div style={{ background:"#fff", color:"#0a0a0a", fontFamily:"'Inter',-apple-system,BlinkMacSystemFont,sans-serif", overflowX:"hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,700;1,900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        html{scroll-behavior:smooth}
        @keyframes marquee{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
        @keyframes float{0%,100%{transform:translateY(0px)}50%{transform:translateY(-8px)}}
        @keyframes livePulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(.9)}}
        @keyframes ping{75%,100%{transform:scale(2);opacity:0}}
        @keyframes revScroll{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
        .vr-btn-primary{display:inline-flex;align-items:center;gap:8px;padding:15px 36px;background:#c0392b;color:#fff;border:none;border-radius:100px;font-weight:700;font-size:15px;cursor:pointer;transition:all .25s;letter-spacing:.2px;font-family:inherit}
        .vr-btn-primary:hover{background:#a93226;transform:translateY(-2px);box-shadow:0 12px 32px rgba(192,57,43,.3)}
        .vr-btn-secondary{display:inline-flex;align-items:center;gap:8px;padding:14px 32px;background:transparent;color:#0a0a0a;border:1.5px solid rgba(10,10,10,.2);border-radius:100px;font-weight:600;font-size:15px;cursor:pointer;transition:all .25s;font-family:inherit}
        .vr-btn-secondary:hover{border-color:#c0392b;color:#c0392b;transform:translateY(-2px)}
        .vr-tag{display:inline-block;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#c0392b;margin-bottom:16px}
        .hover-card{transition:transform .3s ease,box-shadow .3s ease}
        .hover-card:hover{transform:translateY(-8px);box-shadow:0 32px 64px rgba(0,0,0,.12)!important}
        ::-webkit-scrollbar{width:3px}::-webkit-scrollbar-track{background:#f0f0f0}::-webkit-scrollbar-thumb{background:#c0392b;border-radius:4px}
        @media(max-width:900px){
          .desk-only{display:none!important}
          .mob-stack{flex-direction:column!important}
          .mob-full{width:100%!important}
          .mob-center{text-align:center!important;align-items:center!important}
          .mob-pad{padding:64px 20px!important}
          .mob-h1{font-size:44px!important;letter-spacing:-1.5px!important;line-height:1.1!important}
          .mob-h2{font-size:30px!important;letter-spacing:-.5px!important}
          .mob-grid1{grid-template-columns:1fr!important}
          .mob-grid2{grid-template-columns:1fr 1fr!important}
          .gallery-grid{grid-template-columns:1fr 1fr!important;grid-template-rows:auto!important}
          .rev-track{animation-duration:20s!important}
        }
      `}</style>

      <Navbar />
      <Hero router={router} liveEvents={liveEvents} />
      <Marquee />
      <Stats />
      {liveEvents.length > 0 && <Events events={liveEvents} router={router} />}
      <Reviews />
      {medalEvents.length > 0 && <Medal events={medalEvents} />}
      <HowItWorks />
      <StoriesSection />
      <HomeGallery events={events} />
      {/* ⚠️ `MedalStoreSection` yahan se hata diya gaya.

          Wo alag dukaan ka section tha. Ab ek hi dukaan hai, aur
          uska showcase medals ko "Medals & Collectibles" category
          mein dikhata hai — usi ke saath kapde, Valley Pure aur
          wellness. Do alag shopping section homepage par rakhne se
          customer ko lagta tha ki do alag dukaanein hain.

          Component ki file abhi delete nahi ki — wo `/medal-store`
          ke purane page use karte hain, jo redirect ke peeche abhi
          bhi maujood hain. */}
      {/* ValleyRun Rewards — event cards ke BAAD, jaan-boojh kar.

          Homepage ka kaam event bechna hai. Ye banner uske upar
          rakhte to naya runner pehle "16% off" padhta, phir pata
          chalta ki wo uske liye hai hi nahi — kyunki pehle kabhi
          daudaa nahi. Niche rehkar ye lautne wale runner ko mil
          jaata hai aur naye ko raaste se nahi hatata.

          Campaign band ho to component khud kuch render nahi
          karta, isliye yahan koi shart nahi likhni padti. */}
      <RewardsBanner variant="home" />

      {/* ⚠️ DONO yahan hain, jaan-boojh kar — thodi der ke liye.

          Valley Store ka public API `STORE_ENABLED` ke peeche band
          hai. Us haalat mein `ValleyStoreSection` khud kuch render
          nahi karta (data hi nahi aata), to homepage par koi
          shopping section bachta hi nahi — jabki medal store aaj
          bhi bik raha hai.

          `MedalStoreSection` isliye wapas aaya hai. Jaise hi
          Render par STORE_ENABLED=true hoga, ValleyStoreSection
          apne aap dikhne lagega aur phir is purane section ko
          hataya ja sakta hai. */}
      <ValleyStoreSection />
      <MedalStoreSection />

      {pastEvents.length > 0 && <Past events={pastEvents} router={router} />}
      <CTA router={router} />
    </div>
  );
}

/* ─── SITE KE NUMBERS ───
   Ye ginti homepage par kai jagah dikhti hai — hero ki chips, chalta
   hua marquee, aur neeche ka stats box. Pehle har jagah alag likhi thi,
   isliye ek badalne par baaki purani reh jaati thi.

   Ab sirf yahan badaliye, poore page par apne aap badal jayegi. */
const SITE_STATS = {
  runners:      6500,        // ginti; "+" apne aap lagta hai
  runnersLabel: "6500+",
  events:       "9",
  rating:       "4.9★",
};

/* ─── HERO ─── */
function Hero({ router }) {
  // ✅ Countdown 1 → 2000
  const [count, setCount] = useState(1);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let c = 1;
    const t = setInterval(() => {
      c += 28;
      if (c >= SITE_STATS.runners) { setCount(SITE_STATS.runners); setDone(true); clearInterval(t); }
      else setCount(c);
    }, 16);
    return () => clearInterval(t);
  }, []);

  return (
    <section style={{ position:"relative", minHeight:"100vh", display:"flex", flexDirection:"column", justifyContent:"center", overflow:"hidden", background:"#0a0a0a" }}>
      <div style={{ position:"absolute", inset:0, backgroundImage:"radial-gradient(circle at 20% 50%, rgba(192,57,43,.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(192,57,43,.08) 0%, transparent 40%)", pointerEvents:"none" }} />
      <div style={{ position:"absolute", inset:0, backgroundImage:"linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px)", backgroundSize:"80px 80px", pointerEvents:"none" }} />
      <div className="desk-only" style={{ position:"absolute", right:0, top:0, bottom:0, width:"48%", backgroundImage:"url('/hero.jpg')", backgroundSize:"cover", backgroundPosition:"center", opacity:.25 }} />
      <div className="desk-only" style={{ position:"absolute", right:0, top:0, bottom:0, width:"48%", background:"linear-gradient(to right, #0a0a0a 0%, transparent 40%)" }} />
      <div style={{ position:"absolute", bottom:0, left:0, right:0, height:160, background:"linear-gradient(to top,#fff,transparent)", pointerEvents:"none", zIndex:5 }} />

      <div style={{ position:"relative", zIndex:10, maxWidth:1200, margin:"0 auto", padding:"140px 60px 100px", width:"100%" }} className="mob-pad mob-center">

        {/* ✅ Badge with countdown */}
        <div style={{ display:"inline-flex", alignItems:"center", gap:10, marginBottom:32, padding:"8px 20px 8px 10px", borderRadius:100, border:"1px solid rgba(255,255,255,.12)", background:"rgba(255,255,255,.05)" }}>
          <span style={{ background:"#c0392b", color:"#fff", fontSize:10, fontWeight:800, padding:"4px 12px", borderRadius:100, letterSpacing:1.5, textTransform:"uppercase", minWidth:40, textAlign:"center" }}>
            {done ? SITE_STATS.runnersLabel : count}
          </span>
          <span style={{ fontSize:13, color:"rgba(255,255,255,.6)", fontWeight:500 }}>
            Runners completed across India
          </span>
        </div>

        <h1 className="mob-h1" style={{ fontSize:"clamp(52px,8vw,96px)", fontWeight:900, lineHeight:1.0, letterSpacing:"-3px", color:"#fff", maxWidth:700, marginBottom:0 }}>
          Discipline<br />
          <em style={{ fontStyle:"italic", color:"#c0392b" }}>Builds</em><br />
          <span style={{ color:"rgba(255,255,255,.85)" }}>Legends.</span>
        </h1>

        <div style={{ width:64, height:4, background:"#c0392b", borderRadius:2, margin:"28px 0", opacity:.8 }} />

        <p style={{ fontSize:18, color:"rgba(255,255,255,.5)", lineHeight:1.85, maxWidth:420, marginBottom:48, fontWeight:400 }}>
          Complete your distance. Submit your proof. Receive a real medal at your door — free shipping, pan-India.
        </p>

        <div style={{ display:"flex", gap:14, flexWrap:"wrap", marginBottom:72 }} className="mob-stack mob-center">
          <button className="vr-btn-primary" onClick={() => document.getElementById("events-section")?.scrollIntoView({ behavior:"smooth" })}>
            Explore Challenges →
          </button>
          <button className="vr-btn-secondary" style={{ color:"rgba(255,255,255,.7)", borderColor:"rgba(255,255,255,.15)" }} onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior:"smooth" })}>
            How It Works
          </button>
        </div>

        {/* Floating stats */}
        <div style={{ display:"flex", gap:12, flexWrap:"wrap" }} className="mob-center">
          {[
            { n:SITE_STATS.runnersLabel, l:"Runners", e:"🏃" },
            { n:SITE_STATS.events, l:"Events Done", e:"🏆" },
            { n:"Free", l:"Delivery", e:"📦" },
            { n:"24hr", l:"Verify", e:"⚡" },
          ].map((s,i) => (
            <div key={i} style={{
              display:"flex", alignItems:"center", gap:12, padding:"14px 20px", borderRadius:16,
              background:"rgba(255,255,255,.06)", backdropFilter:"blur(20px)",
              border:"1px solid rgba(255,255,255,.08)",
              animation:`float ${2.5+i*.3}s ease-in-out ${i*.2}s infinite`
            }}>
              <span style={{ fontSize:22 }}>{s.e}</span>
              <div>
                <div style={{ fontSize:20, fontWeight:900, color:"#fff", lineHeight:1 }}>{s.n}</div>
                <div style={{ fontSize:10, color:"rgba(255,255,255,.35)", marginTop:3, textTransform:"uppercase", letterSpacing:1.5 }}>{s.l}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── MARQUEE ─── */
function Marquee() {
  const items = ["Real Zinc Alloy Medals","Free Pan-India Shipping","GPS App Proof Accepted","Verified in 24 Hours",`${SITE_STATS.runnersLabel} Happy Runners`,"Razorpay Secured","Digital Certificate","Leaderboard Rankings","Run Anywhere in India"];
  return (
    <div style={{ background:"#fff", borderTop:"1px solid #f0f0f0", borderBottom:"1px solid #f0f0f0", padding:"14px 0", overflow:"hidden" }}>
      <div style={{ display:"flex", gap:64, width:"max-content", animation:"marquee 30s linear infinite" }}>
        {[...items,...items].map((x,i) => (
          <span key={i} style={{ fontSize:11, fontWeight:700, letterSpacing:2, textTransform:"uppercase", color:"#ccc", whiteSpace:"nowrap" }}>
            {x}<span style={{ color:"#c0392b", marginLeft:32 }}>·</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─── STATS ─── */
function Stats() {
  return (
    <section style={{ padding:"80px 60px", background:"#fff" }} className="mob-pad">
      <div style={{ maxWidth:1200, margin:"0 auto" }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", border:"1px solid #f0f0f0", borderRadius:20 }} className="mob-grid2">
          {[
            { n:SITE_STATS.runnersLabel, l:"Finishers", d:"Runners who completed & earned" },
            { n:SITE_STATS.events, l:"Events Hosted", d:"Pan-India virtual challenges" },
            { n:"24hr", l:"Avg Verify", d:"Fastest proof verification" },
            { n:SITE_STATS.rating, l:"Avg Rating", d:`From ${SITE_STATS.runnersLabel} verified finishers` },
          ].map((s,i) => (
            <div key={i} style={{ padding:"40px 32px", borderRight:i<3?"1px solid #f0f0f0":"none", position:"relative" }}>
              {i===0 && <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:"#c0392b", borderRadius:"20px 0 0 0" }} />}
              <div style={{ fontSize:44, fontWeight:900, color:"#c0392b", letterSpacing:-1.5, marginBottom:8, lineHeight:1 }}>{s.n}</div>
              <div style={{ fontSize:12, fontWeight:800, letterSpacing:2, textTransform:"uppercase", color:"#111", marginBottom:8 }}>{s.l}</div>
              <div style={{ fontSize:13, color:"#bbb", lineHeight:1.6 }}>{s.d}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── EVENTS ─── */
// function Events({ events, router }) {
//   return (
//     <section id="events-section" style={{ padding:"80px 60px", background:"#fafafa" }} className="mob-pad">
//       <div style={{ maxWidth:1200, margin:"0 auto" }}>
//         <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:48, flexWrap:"wrap", gap:16 }}>
//           <div>
//             <span className="vr-tag">Open Now</span>
//             <h2 className="mob-h2" style={{ fontSize:48, fontWeight:900, letterSpacing:"-2px", lineHeight:1.05 }}>Active Challenges</h2>
//           </div>
//           <button className="vr-btn-secondary" style={{ fontSize:13 }} onClick={() => router.push("/challenges")}>See All →</button>
//         </div>

//         {events.length === 1 && <EventCardLarge event={events[0]} router={router} />}
//         {events.length === 2 && (
//           <div style={{ display:"grid", gridTemplateColumns:"1.5fr 1fr", gap:20 }} className="mob-grid1">
//             <EventCardLarge event={events[0]} router={router} />
//             <EventCardSmall event={events[1]} router={router} />
//           </div>
//         )}
//         {events.length >= 3 && (
//           <div style={{ display:"grid", gridTemplateColumns:"1.4fr 1fr 1fr", gap:20 }} className="mob-grid1">
//             <EventCardLarge event={events[0]} router={router} />
//             <div style={{ display:"grid", gap:20 }}>
//               {events.slice(1,3).map(ev => <EventCardSmall key={ev._id} event={ev} router={router} />)}
//             </div>
//             {events.length > 3 && (
//               <div style={{ display:"grid", gap:20 }}>
//                 {events.slice(3,5).map(ev => <EventCardSmall key={ev._id} event={ev} router={router} />)}
//               </div>
//             )}
//           </div>
//         )}
//       </div>
//     </section>
//   );
// }

// function EventCardLarge({ event, router }) {
//   const [hover, setHover] = useState(false);
//   const now = new Date();
//   const regClosed = event.isRegistrationOpen === false || (event.registrationDeadline && new Date(event.registrationDeadline) < now);
//   return (
//     <div className="hover-card" onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}
//       onClick={() => router.push(regClosed?`/activity-submission?event=${event.slug}`:`/challenges/${event.slug}`)}
//       style={{ borderRadius:24, overflow:"hidden", cursor:"pointer", position:"relative", height:480, background:"#111", boxShadow:"0 8px 32px rgba(0,0,0,.08)" }}>
//       {(event.coverImage||event.image) && (
//         <img src={event.coverImage||event.image} alt={event.title}
//           style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover", opacity:.55, transform:hover?"scale(1.04)":"scale(1)", transition:"transform .6s ease" }}/>
//       )}
//       <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top, rgba(0,0,0,.92) 0%, rgba(0,0,0,.3) 50%, rgba(0,0,0,.1) 100%)" }} />
//       <div style={{ position:"absolute", top:20, left:20, display:"flex", gap:8 }}>
//         {regClosed ? (
//           <span style={{ display:"inline-flex", alignItems:"center", gap:6, background:"rgba(22,163,74,.9)", color:"#fff", fontSize:11, fontWeight:700, padding:"6px 14px", borderRadius:100 }}>
//             <span style={{ width:6, height:6, borderRadius:"50%", background:"#fff", display:"inline-block", animation:"livePulse 1.5s infinite" }}/>Event Running
//           </span>
//         ) : (
//           <span style={{ display:"inline-flex", alignItems:"center", gap:6, background:"rgba(192,57,43,.9)", color:"#fff", fontSize:11, fontWeight:700, padding:"6px 14px", borderRadius:100 }}>
//             <span style={{ position:"relative", width:7, height:7, display:"inline-flex" }}>
//               <span style={{ position:"absolute", inset:0, borderRadius:"50%", background:"rgba(255,255,255,.6)", animation:"ping 1.2s infinite" }}/>
//               <span style={{ width:7, height:7, borderRadius:"50%", background:"#fff", display:"block" }}/>
//             </span>
//             Live Now
//           </span>
//         )}
//         <span style={{ background:"rgba(0,0,0,.5)", color:"rgba(255,255,255,.8)", fontSize:11, fontWeight:700, padding:"6px 14px", borderRadius:100, backdropFilter:"blur(10px)" }}>
//           ₹{event.price||399}
//         </span>
//       </div>
//       <div style={{ position:"absolute", bottom:0, left:0, right:0, padding:"28px 28px 24px" }}>
//         <div style={{ display:"flex", gap:8, marginBottom:14 }}>
//           {["🏅 Medal","📜 Certificate","📦 Free Delivery"].map((t,i) => (
//             <span key={i} style={{ background:"rgba(255,255,255,.12)", color:"rgba(255,255,255,.8)", fontSize:10, fontWeight:600, padding:"4px 10px", borderRadius:100, backdropFilter:"blur(8px)", whiteSpace:"nowrap" }}>{t}</span>
//           ))}
//         </div>
//         <div style={{ fontSize:12, color:"rgba(255,255,255,.4)", fontWeight:600, letterSpacing:1, textTransform:"uppercase", marginBottom:8 }}>{event.dates}</div>
//         <h3 style={{ fontSize:26, fontWeight:900, color:"#fff", lineHeight:1.2, marginBottom:20 }}>{event.title}</h3>
//         <button style={{
//           display:"inline-flex", alignItems:"center", gap:8, padding:"12px 24px",
//           background:regClosed?"#16a34a":"#c0392b", color:"#fff", border:"none",
//           borderRadius:100, fontSize:14, fontWeight:700, cursor:"pointer",
//           boxShadow:regClosed?"0 6px 20px rgba(22,163,74,.4)":"0 6px 20px rgba(192,57,43,.4)"
//         }}>
//           {regClosed?"📸 Submit Activity":"Register Now"} →
//         </button>
//       </div>
//     </div>
//   );
// }

// function EventCardSmall({ event, router }) {
//   const [hover, setHover] = useState(false);
//   const now = new Date();
//   const regClosed = event.isRegistrationOpen === false || (event.registrationDeadline && new Date(event.registrationDeadline) < now);
//   return (
//     <div className="hover-card" onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}
//       onClick={() => router.push(regClosed?`/activity-submission?event=${event.slug}`:`/challenges/${event.slug}`)}
//       style={{ borderRadius:20, overflow:"hidden", cursor:"pointer", position:"relative", height:220, background:"#111", boxShadow:"0 4px 20px rgba(0,0,0,.06)" }}>
//       {(event.coverImage||event.image) && (
//         <img src={event.coverImage||event.image} alt={event.title}
//           style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover", opacity:.5, transform:hover?"scale(1.05)":"scale(1)", transition:"transform .5s ease" }}/>
//       )}
//       <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top,rgba(0,0,0,.88) 0%,rgba(0,0,0,.2) 100%)" }}/>
//       <div style={{ position:"absolute", top:14, left:14 }}>
//         {regClosed ? (
//           <span style={{ background:"rgba(22,163,74,.85)", color:"#fff", fontSize:10, fontWeight:700, padding:"4px 10px", borderRadius:100, display:"inline-flex", alignItems:"center", gap:5 }}>
//             <span style={{ width:5, height:5, borderRadius:"50%", background:"#fff", display:"inline-block", animation:"livePulse 1.5s infinite" }}/>Running
//           </span>
//         ) : (
//           <span style={{ background:"rgba(192,57,43,.85)", color:"#fff", fontSize:10, fontWeight:700, padding:"4px 10px", borderRadius:100 }}>● Live</span>
//         )}
//       </div>
//       <div style={{ position:"absolute", bottom:0, left:0, right:0, padding:"16px 18px" }}>
//         <div style={{ fontSize:10, color:"rgba(255,255,255,.4)", fontWeight:600, letterSpacing:1, textTransform:"uppercase", marginBottom:5 }}>{event.dates}</div>
//         <h3 style={{ fontSize:15, fontWeight:800, color:"#fff", lineHeight:1.3, marginBottom:12 }}>{event.title}</h3>
//         <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
//           <span style={{ fontSize:13, fontWeight:700, color:regClosed?"#4ade80":"#f87171" }}>
//             {regClosed?"📸 Submit →":"Register →"}
//           </span>
//           <span style={{ fontSize:13, fontWeight:800, color:"rgba(255,255,255,.7)" }}>₹{event.price||399}</span>
//         </div>
//       </div>
//     </div>
//   );
// }

import Link from "next/link";
import {
  UrgencyBadge, UrgencyCountdown, PriceRise,
  useTimeLeft, urgencyLevel, ctaLabel,
} from "./components/RegistrationUrgency";

/* ─── EVENTS SECTION — homepage ─── */
function Events({ events, router }) { 
  return (
    <section id="events-section" style={{ padding: "80px 60px", background: "#fafafa" }} className="mob-pad">
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 48, flexWrap: "wrap", gap: 16 }}>
          <div>
            <span className="vr-tag">Open Now</span>
            <h2 className="mob-h2" style={{ fontSize: 48, fontWeight: 900, letterSpacing: "-2px", lineHeight: 1.05 }}>
              Active Challenges
            </h2>
          </div>
          <button
            className="vr-btn-secondary"
            style={{ fontSize: 13 }}
            onClick={() => router.push("/challenges")}
          >
            See All →
          </button>
        </div>

        {/* Portrait cards grid — same as challenges page */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: 24,
        }}>
          {events.map(ev => (
            <HomeEventCard key={ev._id} event={ev} router={router} />
          ))}

          {events.length === 0 && (
            <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "80px 0" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🏃</div>
              <p style={{ fontWeight: 700, fontSize: 18, color: "#ccc" }}>Loading challenges...</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ─── PORTRAIT CARD — same style as ChallengeCard ─── */
function MiniCountdown({ deadline }) {
  const calc = () => {
    if (!deadline) return null;
    const diff = new Date(deadline).getTime() - Date.now();
    if (diff <= 0) return null;
    return {
      d: Math.floor(diff / 86400000),
      h: Math.floor((diff / 3600000) % 24),
      m: Math.floor((diff / 60000) % 60),
      s: Math.floor((diff / 1000) % 60),
    };
  };
  const [t, setT] = useState(null);
  useEffect(() => {
    setT(calc());
    const i = setInterval(() => setT(calc()), 1000);
    return () => clearInterval(i);
  }, [deadline]);
  if (!t) return null;
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:14, flexWrap:"wrap" }}>
      <span style={{ fontSize:11, color:"#aaa", fontWeight:500 }}>Closes in:</span>
      {[[t.d,"d"],[t.h,"h"],[t.m,"m"],[t.s,"s"]].map(([v,l]) => (
        <span key={l} style={{
          background:"#fef2f2", color:"#c0392b", fontSize:11, fontWeight:800,
          padding:"3px 8px", borderRadius:6, border:"1px solid #fca5a5",
          fontVariantNumeric:"tabular-nums", letterSpacing:.3
        }}>
          {String(v).padStart(2,"0")}{l}
        </span>
      ))}
    </div>
  );
}
function HomeEventCard({ event, router }) {
  const [hover, setHover] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  // Button ka text aakhri ghanton mein badal jata hai
  const level = urgencyLevel(useTimeLeft(event.registrationDeadline));

  const now = new Date();
  const regClosed = mounted && (
    event.isRegistrationOpen === false ||
    (event.registrationDeadline && new Date(event.registrationDeadline) < now)
  );

  const handleClick = () => {
    router.push(regClosed
      ? `/activity-submission?event=${event.slug}`
      : `/challenges/${event.slug}`
    );
  };

  return (
    <div
      onClick={handleClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: "#fff",
        borderRadius: 20,
        overflow: "hidden",
        border: `1px solid ${hover ? "#e0e0e0" : "#eee"}`,
        boxShadow: hover ? "0 20px 48px rgba(0,0,0,.1)" : "0 2px 12px rgba(0,0,0,.04)",
        transform: hover ? "translateY(-6px)" : "translateY(0)",
        transition: "all .3s ease",
        cursor: "pointer",
        width: "100%",
      }}
    >
      {/* ── Image (portrait tall) ── */}
      <div style={{ position: "relative", paddingBottom: "100%", overflow: "hidden", background: "#f3f3f3" }}>
        {(event.coverImage || event.image) && (
          <img
            src={event.coverImage || event.image}
            alt={event.title}
            style={{
              position: "absolute", inset: 0, width: "100%", height: "100%",
              objectFit: "cover",
              transform: hover ? "scale(1.05)" : "scale(1)",
              transition: "transform .5s ease",
            }}
          />
        )}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,.22) 0%, transparent 40%)" }} />

        {/* Badge */}
        <div style={{ position: "absolute", top: 14, left: 14, zIndex: 10 }}>
          {regClosed ? (
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 7,
              background: "#16a34a", color: "#fff", fontSize: 11, fontWeight: 700,
              padding: "6px 14px", borderRadius: 30, letterSpacing: .5,
            }}>
              <span style={{ position: "relative", display: "inline-flex", width: 7, height: 7 }}>
                <span style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "rgba(255,255,255,.7)", animation: "ping 1.2s infinite" }} />
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#fff", display: "inline-block" }} />
              </span>
              Event Running
            </span>
          ) : (
            // Aakhri 24 ghante mein "LAST DAY" ban jata hai
            <UrgencyBadge deadline={event.registrationDeadline} />
          )}
        </div>
      </div>

      {/* ── Content ── */}
      <div style={{ padding: "20px 20px 18px" }}>

        {/* Title */}
        <h3 style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.3, color: "#111", margin: "0 0 4px" }}>
          {event.title}
        </h3>

        {/* Dates */}
        <div style={{ fontSize: 13, color: "#c0392b", fontWeight: 600, marginBottom: 12 }}>
          {event.dates}
        </div>

        {/* Description */}
        {event.description && (
          <p style={{ fontSize: 13, color: "#666", lineHeight: 1.6, margin: "0 0 14px" }}>
            {event.description}
          </p>
        )}

        {/* Daam badhne wala ho to sabse upar */}
        {!regClosed && <PriceRise event={event} />}

        {/* Countdown — aakhri din bada aur laal */}
        {!regClosed && event.registrationDeadline && (
          <UrgencyCountdown deadline={event.registrationDeadline} />
        )}

        <div style={{ display: "flex", gap: 20, marginBottom: 18 }}>
          {[
            { icon: "🏃", label: "Run / Walk / Ride" },
            { icon: "🏅", label: "Medal" },
            { icon: "🚚", label: "Free ship" },   
          ].map((f) => (
            <div key={f.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <span style={{ fontSize: 20 }}>{f.icon}</span>
              <span style={{ fontSize: 10, color: "#888", fontWeight: 600, textAlign: "center", whiteSpace: "nowrap" }}>
                {f.label}
              </span>
            </div>
          ))}
        </div>

        {/* ── Package cards ──────────────────────────────────
            Sirf tab jab is event par Premium Kit sach mein hai.

            Kit na hone par kuch bhi extra nahi dikhta — card bilkul
            aaj jaisa rehta hai. Akela "Medal Only" card dikhana har
            event ka look badal deta, jabki unmein chunne ko kuch hai
            hi nahi.

            Kit band ho (flag off, ya photo/stock adhoora) to server
            use bhejta hi nahi, yaani yahan apne aap gayab. */}
        {!regClosed && (() => {
          const pk = event.packages || [];
          const medal = pk.find((x) => x.id === "medal-only");
          const kit   = pk.find((x) => x.requiresSize && x.buyable !== false);
          if (!medal || !kit) return null;

          const kitImg =
            kit.designs?.[0]?.images?.[0]?.url ||
            kit.product?.images?.[0]?.url || "";

          const go = (e, path) => { e.stopPropagation(); router.push(path); };

          const cardStyle = {
            flex: "1 1 0", minWidth: 0, textAlign: "left",
            background: "#fff", border: "1px solid #eee", borderRadius: 14,
            padding: 10, cursor: "pointer", fontFamily: "inherit",
            display: "flex", gap: 10, alignItems: "center",
          };
          const thumb = {
            width: 42, height: 42, borderRadius: 10, objectFit: "cover",
            background: "#f5f5f5", flexShrink: 0,
          };

          return (
            <div style={{ display: "flex", gap: 8, marginBottom: 10, marginTop: 8 }} className="mob-stack">
              {/* Medal Only — purana raasta, bilkul wahi */}
              <button
                type="button"
                onClick={(e) => go(e, `/challenges/${event.slug}`)}
                style={cardStyle}
              >
                {event.medalImage
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={event.medalImage} alt="" style={thumb} />
                  : <span style={{ ...thumb, display: "grid", placeItems: "center", fontSize: 20 }}>🏅</span>}
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#1f2937" }}>
                    Medal Only
                  </span>
                  <span style={{ display: "block", fontSize: 13, fontWeight: 800, color: "#c0392b" }}>
                    ₹{medal.price}
                  </span>
                  <span style={{ display: "block", fontSize: 10, color: "#999", fontWeight: 600 }}>
                    Select →
                  </span>
                </span>
              </button>

              {/* Premium Race Kit — apna product page */}
              <button
                type="button"
                onClick={(e) => go(e, `/challenges/${event.slug}/premium-kit`)}
                style={{ ...cardStyle, position: "relative", borderColor: "#e6cf9a", background: "#fffdf5" }}
              >
                {/* BEST VALUE — register page wale card se mila hua,
                    taaki dono jagah ek hi baat ek hi tarah dikhe */}
                <span style={{
                  position: "absolute", top: -8, left: 10,
                  background: "linear-gradient(90deg,#b8860b,#d4a93c)", color: "#fff",
                  fontSize: 8, fontWeight: 800, letterSpacing: .8,
                  padding: "2px 7px", borderRadius: 20, whiteSpace: "nowrap",
                }}>
                  ★ BEST VALUE
                </span>
                {kitImg
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={kitImg} alt="" style={thumb} />
                  : <span style={{ ...thumb, display: "grid", placeItems: "center", fontSize: 20 }}>👕</span>}
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 9, fontWeight: 800, color: "#c0392b", letterSpacing: .6 }}>
                    {kit.badge || "PREMIUM RACE KIT"}
                  </span>
                  <span style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#1f2937", lineHeight: 1.25 }}>
                    Medal + T-Shirt
                  </span>
                  <span style={{ display: "block", fontSize: 13, fontWeight: 800, color: "#92400e" }}>
                    ₹{kit.price}
                  </span>
                  {/* Medal Only se kitna zyada — gina hua, likha nahi */}
                  {kit.price > medal.price && (
                    <span style={{ display: "block", fontSize: 9, color: "#8a6508", fontWeight: 700 }}>
                      +₹{kit.price - medal.price} over Medal Only
                    </span>
                  )}
                  <span style={{ display: "block", fontSize: 10, color: "#b45309", fontWeight: 700 }}>
                    Explore →
                  </span>
                </span>
              </button>
            </div>
          );
        })()}

        {/* CTA Button */}
        {regClosed ? (
          <button style={{
            width: "100%", background: "#16a34a", color: "#fff", border: "none",
            padding: "14px 0", borderRadius: 14, fontSize: 15, fontWeight: 700,
            cursor: "pointer", boxShadow: "0 4px 14px rgba(22,163,74,.25)",
            fontFamily: "inherit",
          }}>
            📸 Submit Your Activity
          </button>
        ) : (
          <button style={{
            width: "100%",
            background: level ? "#dc2626" : "#c0392b",
            color: "#fff", border: "none",
            padding: "14px 0", borderRadius: 14, fontSize: 15, fontWeight: level ? 800 : 700,
            cursor: "pointer",
            boxShadow: level ? "0 6px 22px rgba(220,38,38,.45)" : "0 4px 18px rgba(192,57,43,.3)",
            fontFamily: "inherit",
          }}>
            {ctaLabel(level)}
          </button>
        )}
      </div>

      {/* Bottom glow on hover */}
      <div style={{
        height: 3,
        background: "linear-gradient(90deg,transparent,#c0392b,transparent)",
        opacity: hover ? 1 : 0,
        transition: "opacity .3s",
      }} />
    </div>
  );
}





/* ─── REVIEWS — challenge ke baad, slow + pause on hover/touch ─── */
function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [dbLoaded, setDbLoaded] = useState(false);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/reviews`)
      .then(r => r.json())
      .then(d => {
        if (d.reviews?.length > 0) {
          setReviews(d.reviews);
          setDbLoaded(true);
        }
      })
      .catch(() => {});
  }, []);

  // Fallback to hardcoded if DB empty
  const displayReviews = dbLoaded ? reviews : REVIEWS;
  const trackRef = useRef(null);
  const pause  = () => { if (trackRef.current) trackRef.current.style.animationPlayState = "paused"; };
  const resume = () => { if (trackRef.current) trackRef.current.style.animationPlayState = "running"; };

  return (
    <section style={{ padding:"80px 0", background:"#fff", overflow:"hidden" }}>
      <div style={{ maxWidth:1200, margin:"0 auto", padding:"0 60px", marginBottom:48 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", flexWrap:"wrap", gap:16 }}>
          <div>
            <span className="vr-tag">Finishers</span>
            <h2 className="mob-h2" style={{ fontSize:48, fontWeight:900, letterSpacing:"-2px", lineHeight:1.05 }}>What They Say</h2>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            {Array(5).fill(0).map((_,i)=><span key={i} style={{fontSize:20,color:"#f59e0b"}}>★</span>)}
            <span style={{ fontSize:14, color:"#aaa", marginLeft:8, fontWeight:600 }}>4.9 · 2000+ runners</span>
          </div>
        </div>
      </div>

      <div style={{ overflow:"hidden", maskImage:"linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)", WebkitMaskImage:"linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)" }}>
        <div ref={trackRef} className="rev-track"
          style={{ display:"flex", gap:18, width:"max-content", animation:"revScroll 60s linear infinite", cursor:"grab" }}
          onMouseEnter={pause} onMouseLeave={resume}
          onTouchStart={pause} onTouchEnd={resume}>
          {[...displayReviews,...displayReviews].map((r,i)=>(
            <div key={i} style={{ width:310, borderRadius:20, overflow:"hidden", flexShrink:0, border:"1px solid #f0f0f0", background:"#fff", boxShadow:"0 4px 20px rgba(0,0,0,.05)", transition:"transform .2s,box-shadow .2s" }}
              onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-4px)";e.currentTarget.style.boxShadow="0 12px 32px rgba(0,0,0,.1)";}}
              onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="0 4px 20px rgba(0,0,0,.05)";}}>
              <div style={{ height:180, overflow:"hidden", position:"relative" }}>
                <img src={r.imageUrl} alt={r.name} style={{width:"100%",height:"100%",objectFit:"cover"}}/>
                <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,rgba(0,0,0,.6),transparent)"}}/>
                <div style={{position:"absolute",top:10,left:12,display:"flex",gap:1}}>
                  {Array(r.rating||5).fill(0).map((_,i)=><span key={i} style={{color:"#fbbf24",fontSize:12}}>★</span>)}
                </div>
              </div>
              <div style={{padding:"18px 20px 20px"}}>
                <p style={{fontSize:13,color:"#555",lineHeight:1.8,fontStyle:"italic",marginBottom:14}}>"{r.review}"</p>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span style={{fontSize:14,fontWeight:700,color:"#111"}}>{r.name}</span>
                  <span style={{fontSize:10,fontWeight:700,padding:"3px 9px",borderRadius:100,background:"#fef2f2",color:"#c0392b",border:"1px solid #fecaca"}}>Verified ✓</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── MEDAL SHOWCASE ───
   Pehle medal 300x300 ke GOL dabbe mein "cover" hokar aata tha — yaani
   lamba medal upar-neeche se kat jaata tha (aadha dikhta tha).
   Ab poora medal dikhta hai: gol crop hata, "contain" laga, aur peeche
   gehra backdrop + spotlight + parchhai — taaki dhaatu chamke. */

const MedalStyles = () => (
  <style>{`
    @keyframes vr-shine {
      0%   { transform: translateX(-120%) rotate(18deg); opacity: 0; }
      35%  { opacity: .55; }
      100% { transform: translateX(220%) rotate(18deg); opacity: 0; }
    }
    @keyframes vr-hover { 0%,100%{ transform: translateY(0) } 50%{ transform: translateY(-10px) } }
    @media (prefers-reduced-motion: reduce) {
      .vr-shine, .vr-hover { animation: none !important; }
    }
  `}</style>
);

function Medal3D({ event }) {
  const rotY = useRef(0), rotX = useRef(-6);
  const drag = useRef({ active:false, lastX:0, lastY:0 });
  const auto = useRef(true), raf = useRef(null), timer = useRef(null), inner = useRef(null);

  const apply = () => {
    if (inner.current) inner.current.style.transform = `rotateX(${rotX.current}deg) rotateY(${rotY.current}deg)`;
  };

  useEffect(() => {
    const slow = typeof window !== "undefined"
      && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (slow) { apply(); return; }
    const tick = () => { if (auto.current) { rotY.current += .3; apply(); } raf.current = requestAnimationFrame(tick); };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, []);

  const pause = () => { auto.current = false; clearTimeout(timer.current); timer.current = setTimeout(() => { auto.current = true; }, 3500); };
  const onD = (x, y) => { drag.current = { active:true, lastX:x, lastY:y }; pause(); };
  const onM = (x, y) => {
    if (!drag.current.active) return;
    rotY.current += (x - drag.current.lastX) * .65;
    rotX.current  = Math.max(-28, Math.min(28, rotX.current - (y - drag.current.lastY) * .4));
    drag.current.lastX = x; drag.current.lastY = y;
    apply();
  };
  const onU = () => { drag.current.active = false; };

  /* Dono taraf ka chehra — koi gol crop nahi, poora medal dikhta hai */
  const face = (extra = {}) => ({
    position: "absolute", inset: 0,
    display: "flex", alignItems: "center", justifyContent: "center",
    WebkitBackfaceVisibility: "hidden", backfaceVisibility: "hidden",
    ...extra,
  });
  const img = { width:"100%", height:"100%", objectFit:"contain", pointerEvents:"none",
                filter:"drop-shadow(0 22px 34px rgba(0,0,0,.55))" };

  const back = event.medalImageBack || event.medalImage;

  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:14 }}>
      <div
        className="vr-hover"
        style={{ width:290, height:330, perspective:"1100px", cursor:"grab", userSelect:"none",
                 position:"relative", animation:"vr-hover 6s ease-in-out infinite", touchAction:"none" }}
        onMouseDown={e => { e.preventDefault(); onD(e.clientX, e.clientY); }}
        onMouseMove={e => onM(e.clientX, e.clientY)}
        onMouseUp={onU} onMouseLeave={onU}
        onTouchStart={e => onD(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchMove={e => { e.preventDefault(); onM(e.touches[0].clientX, e.touches[0].clientY); }}
        onTouchEnd={onU}
      >
        {/* Peeche ki roshni — dhaatu isi se chamakti hai */}
        <div style={{ position:"absolute", inset:"-18%", borderRadius:"50%", pointerEvents:"none",
          background:"radial-gradient(circle at 50% 42%, rgba(214,158,63,.38) 0%, rgba(192,57,43,.14) 38%, transparent 68%)",
          filter:"blur(18px)" }} />

        <div ref={inner} style={{ width:"100%", height:"100%", position:"relative", transformStyle:"preserve-3d" }}>
          {/* Aage */}
          <div style={face()}>
            {event.medalImage && <img src={event.medalImage} alt={`${event.title} finisher medal`} draggable={false} style={img} />}
            {/* Chamak — dhaatu par phisalti hui roshni */}
            <div style={{ position:"absolute", inset:0, overflow:"hidden", pointerEvents:"none" }}>
              <div className="vr-shine" style={{ position:"absolute", top:"-30%", left:0, width:"45%", height:"160%",
                background:"linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent)",
                animation:"vr-shine 5.5s ease-in-out infinite" }} />
            </div>
          </div>

          {/* Peeche */}
          <div style={face({ transform:"rotateY(180deg)" })}>
            {back
              ? <img src={back} alt="" draggable={false} style={img} />
              : <div style={{ fontSize:56 }}>🏅</div>}
          </div>
        </div>

        {/* Farsh par parchhai */}
        <div style={{ position:"absolute", bottom:-18, left:"50%", transform:"translateX(-50%)",
          width:190, height:22, pointerEvents:"none", filter:"blur(11px)",
          background:"radial-gradient(ellipse, rgba(0,0,0,.62), transparent 72%)" }} />
      </div>

      <p style={{ fontSize:10, color:"rgba(255,255,255,.42)", letterSpacing:2.5, textTransform:"uppercase", fontWeight:700 }}>
        Drag to rotate
      </p>

      <div style={{ textAlign:"center" }}>
        <p style={{ fontSize:15, fontWeight:800, color:"#fff", marginBottom:3 }}>{event.title}</p>
        <p style={{ fontSize:11, color:"rgba(255,255,255,.42)", letterSpacing:1.5, textTransform:"uppercase", fontWeight:700 }}>
          Premium Finisher Medal
        </p>
      </div>
    </div>
  );
}

function Medal({ events }) {
  return (
    <section className="mob-pad" style={{ padding:"96px 60px", background:"#0c0c0e", position:"relative", overflow:"hidden" }}>
      <MedalStyles />

      {/* Halki warm roshni aur baareek grid — gehre background ko jaan deti hai */}
      <div style={{ position:"absolute", inset:0, pointerEvents:"none",
        background:"radial-gradient(ellipse at 72% 42%, rgba(214,158,63,.13) 0%, transparent 58%), radial-gradient(ellipse at 12% 85%, rgba(192,57,43,.10) 0%, transparent 52%)" }} />
      <div style={{ position:"absolute", inset:0, pointerEvents:"none", opacity:.35,
        backgroundImage:"linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px)",
        backgroundSize:"90px 90px" }} />

      <div style={{ maxWidth:1200, margin:"0 auto", position:"relative", zIndex:2 }}>
        <div className="mob-grid1" style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:72, alignItems:"center" }}>

          <div>
            <span style={{ display:"inline-block", fontSize:10, fontWeight:800, letterSpacing:2.5,
              textTransform:"uppercase", color:"#d69e3f", border:"1px solid rgba(214,158,63,.35)",
              background:"rgba(214,158,63,.08)", padding:"6px 14px", borderRadius:100, marginBottom:22 }}>
              Your Reward
            </span>

            <h2 className="mob-h2" style={{ fontSize:48, fontWeight:900, letterSpacing:"-2px", lineHeight:1.05, marginBottom:20, color:"#fff" }}>
              A Real Medal.<br />
              <span style={{
                fontStyle:"italic",
                background:"linear-gradient(100deg,#f0c46a,#d69e3f 45%,#b9822c)",
                WebkitBackgroundClip:"text", backgroundClip:"text",
                WebkitTextFillColor:"transparent", color:"#d69e3f",
              }}>Earned.</span> Not Bought.
            </h2>

            <p style={{ fontSize:16, color:"rgba(255,255,255,.55)", lineHeight:1.85, marginBottom:34, maxWidth:460 }}>
              Every finisher receives a premium zinc-alloy medal, couriered to their door at no extra cost.
              Heavy in the hand, sharp in detail, and built to outlast the run itself.
            </p>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              {[
                ["📦", "Free Shipping", "Pan-India, always"],
                ["⚡", "7–10 Days",     "After dispatch"],
                ["⭐", "Zinc Alloy",     "Premium metal"],
                ["🏅", "Earned Only",   "Verified finishers"],
              ].map(([icon, title, sub]) => (
                <div key={title} style={{ display:"flex", gap:12, alignItems:"flex-start",
                  background:"rgba(255,255,255,.04)", border:"1px solid rgba(255,255,255,.07)",
                  borderRadius:14, padding:"14px 16px" }}>
                  <span style={{ fontSize:20, lineHeight:1.2 }}>{icon}</span>
                  <div>
                    <div style={{ fontSize:13.5, fontWeight:800, color:"#fff" }}>{title}</div>
                    <div style={{ fontSize:11.5, color:"rgba(255,255,255,.42)", marginTop:2 }}>{sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display:"flex", justifyContent:"center", gap:44, flexWrap:"wrap" }}>
            {events.slice(0, 2).map(ev => <Medal3D key={ev._id} event={ev} />)}
          </div>

        </div>
      </div>
    </section>
  );
}

/* ─── HOW IT WORKS ─── */
function HowItWorks() {
  const steps = [
    { n:"01", e:"🏃", t:"Register", d:"Choose your distance. Pay securely via Razorpay. Get instant confirmation." },
    { n:"02", e:"📍", t:"Run Anywhere", d:"Road, treadmill, or track — anywhere in India during the event window." },
    { n:"03", e:"📸", t:"Submit Proof", d:"Screenshot from Strava, Nike Run Club, Google Fit, or any GPS app." },
    { n:"04", e:"🏅", t:"Receive Medal", d:"Premium zinc-alloy medal shipped to your door. Free delivery, 7–10 days." },
  ];
  return (
    <section id="how-it-works" style={{ padding:"80px 60px", background:"#fff" }} className="mob-pad">
      <div style={{ maxWidth:1200, margin:"0 auto" }}>
        <div style={{ marginBottom:52 }}>
          <span className="vr-tag">The Process</span>
          <h2 className="mob-h2" style={{ fontSize:48, fontWeight:900, letterSpacing:"-2px", lineHeight:1.05 }}>Four Steps.<br />One Medal.</h2>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:0, border:"1px solid #eee", borderRadius:20, overflow:"hidden" }} className="mob-grid2">
          {steps.map((s,i)=>(
            <div key={i} style={{ padding:"36px 28px", borderRight:i<3?"1px solid #eee":"none", position:"relative", background:"#fff" }}>
              {i===0 && <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:"#c0392b" }}/>}
              <div style={{ fontSize:40, marginBottom:16 }}>{s.e}</div>
              <div style={{ fontSize:11, color:"#ddd", fontWeight:800, letterSpacing:1, marginBottom:8 }}>{s.n}</div>
              <div style={{ fontSize:16, fontWeight:800, color:"#111", marginBottom:10 }}>{s.t}</div>
              <div style={{ fontSize:13, color:"#aaa", lineHeight:1.7 }}>{s.d}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── GALLERY ─── */
/* ─── PAST ─── */
function Past({ events, router }) {
  return (
    <section style={{ padding:"72px 60px", background:"#fff" }} className="mob-pad">
      <div style={{ maxWidth:1200, margin:"0 auto" }}>
        <div style={{ marginBottom:36 }}>
          <span style={{ fontSize:11, fontWeight:700, letterSpacing:2, textTransform:"uppercase", color:"#ddd" }}>Past Events</span>
          <h2 style={{ fontSize:32, fontWeight:900, letterSpacing:-1, color:"#ddd", marginTop:8 }}>Previous Challenges</h2>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:14 }} className="mob-grid2">
          {events.map(ev=>(
            <div key={ev._id} style={{ borderRadius:16, overflow:"hidden", border:"1px solid #f5f5f5", background:"#fafafa" }}>
              <div style={{ position:"relative", height:130, overflow:"hidden" }}>
                {(ev.coverImage||ev.image)&&<img src={ev.coverImage||ev.image} alt="" style={{width:"100%",height:"100%",objectFit:"cover",filter:"grayscale(80%) brightness(.8)"}}/>}
                <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,.3)"}}/>
                <div style={{position:"absolute",top:10,left:10,background:"rgba(0,0,0,.6)",padding:"3px 10px",borderRadius:4}}>
                  <span style={{fontSize:9,fontWeight:700,color:"rgba(255,255,255,.45)",letterSpacing:1.5,textTransform:"uppercase"}}>Completed</span>
                </div>
              </div>
              <div style={{padding:"14px 16px 16px"}}>
                <div style={{fontSize:10,color:"#ddd",fontWeight:600,letterSpacing:1,textTransform:"uppercase",marginBottom:4}}>{ev.dates}</div>
                <h3 style={{fontSize:13,fontWeight:700,color:"#aaa",marginBottom:12,lineHeight:1.4}}>{ev.title}</h3>
                <button onClick={()=>router.push(`/leaderboard/${ev.slug}`)}
                  style={{width:"100%",padding:"8px 0",border:"1px solid #eee",borderRadius:8,background:"transparent",color:"#ccc",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all .2s"}}
                  onMouseEnter={e=>{e.target.style.borderColor="#c0392b";e.target.style.color="#c0392b";}}
                  onMouseLeave={e=>{e.target.style.borderColor="#eee";e.target.style.color="#ccc";}}>
                  View Results →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── CTA ─── */
function CTA({ router }) {
  return (
    <section style={{ padding:"100px 60px", background:"#0a0a0a", position:"relative", overflow:"hidden", textAlign:"center" }} className="mob-pad">
      <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", width:700, height:300, background:"radial-gradient(ellipse,rgba(192,57,43,.12),transparent)", pointerEvents:"none" }} />
      <div style={{ position:"absolute", inset:0, backgroundImage:"linear-gradient(rgba(255,255,255,.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.02) 1px,transparent 1px)", backgroundSize:"60px 60px", pointerEvents:"none" }} />
      <div style={{ position:"relative", zIndex:10, maxWidth:560, margin:"0 auto" }}>
        <span style={{ fontSize:11, fontWeight:700, letterSpacing:2, textTransform:"uppercase", color:"#c0392b" }}>Valley Run</span>
        <h2 className="mob-h2" style={{ fontSize:"clamp(40px,6vw,68px)", fontWeight:900, color:"#fff", lineHeight:1.05, letterSpacing:"-2px", margin:"18px 0 20px" }}>
          Your Discipline<br />Has a Deadline.
        </h2>
        <p style={{ fontSize:16, color:"rgba(255,255,255,.4)", lineHeight:1.85, maxWidth:380, margin:"0 auto 44px" }}>
          Join now. Finish strong. Earn something that reminds you who you are.
        </p>
        <button className="vr-btn-primary" style={{ fontSize:15, padding:"16px 44px" }} onClick={() => document.getElementById("events-section")?.scrollIntoView({ behavior:"smooth" })}>
          Start Your Challenge →
        </button>
        <div style={{ display:"flex", justifyContent:"center", gap:24, marginTop:32, flexWrap:"wrap" }}>
          {["🏅 Real Medal","📦 Free Shipping","⚡ 24hr Verify"].map((t,i)=>(
            <span key={i} style={{ fontSize:12, color:"rgba(255,255,255,.25)", fontWeight:600 }}>{t}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
