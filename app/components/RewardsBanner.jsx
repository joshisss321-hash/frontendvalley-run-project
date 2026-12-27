'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { trackRewards } from '@/lib/rewardsTrack';

/* ═══════════════════════════════════════════════════════════════
   VALLEYRUN REWARDS — banner

   Ek hi component teen jagah chalta hai:
     variant="home"  → homepage ka bada section
     variant="event" → event page ka chhota box

   ⚠️ Yahan kabhi koi coupon code nahi aata — na asli, na namuna.
   Server `/api/coupon/rewards-offer` se sirf darein aur event ke
   naam bhejta hai. Code sirf apne profile par, apne token se.

   ⚠️ Darein bhi hardcode nahi. Campaign band ho to banner gayab —
   band offer ka wada karna sabse bura hai.
   ═══════════════════════════════════════════════════════════════ */

export default function RewardsBanner({ variant = 'home', eventSlug }) {
  const router = useRouter();
  const [offer, setOffer] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/coupon/rewards-offer`)
      .then((r) => r.json())
      .then((d) => { if (alive && d?.live) setOffer(d); })
      .catch(() => {});       // banner na dikhe to page phir bhi chale
    return () => { alive = false; };
  }, []);

  /* Event page par: sirf tab dikhao jab YE event offer mein ho */
  const relevant = !eventSlug
    || offer?.events?.some((e) => e.slug === eventSlug);

  useEffect(() => {
    if (offer && relevant) trackRewards('banner_view', { variant });
  }, [offer, relevant, variant]);

  if (!offer || !relevant) return null;

  const go = () => {
    trackRewards('cta_click', { variant });
    /* Logged out ho to login, phir seedha rewards par wapas.
       `next` ko login page padhta hai. */
    const token = typeof window !== 'undefined'
      && (localStorage.getItem('userToken') || localStorage.getItem('token'));
    router.push(token ? '/profile?tab=reward' : '/login?next=/profile%3Ftab%3Dreward');
  };

  const day = (d) => (d
    ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : '');

  /* ── Event page ka chhota box ── */
  if (variant === 'event') {
    return (
      <div className="rounded-2xl ring-1 ring-amber-200 bg-amber-50 overflow-hidden">
        <div className="p-5 sm:p-6">
          <div className="text-[11px] font-bold tracking-[1.5px] uppercase text-amber-700">
            Already a ValleyRun participant?
          </div>
          <h3 className="text-lg sm:text-xl font-black text-gray-900 mt-2 leading-snug">
            Your exclusive returning participant reward is waiting!
          </h3>

          <div className="flex flex-wrap gap-2 mt-4">
            <span className="px-3 py-1.5 rounded-full bg-white ring-1 ring-amber-200 text-[13px] font-bold text-gray-800">
              {offer.normalPercent}% OFF <span className="font-medium text-gray-500">normal registration</span>
            </span>
            <span className="px-3 py-1.5 rounded-full bg-gray-900 text-[13px] font-bold text-white">
              {offer.tshirtPercent}% OFF <span className="font-medium text-white/70">with T-shirt</span>
            </span>
          </div>

          <ol className="mt-4 space-y-1 text-[13px] text-gray-700 list-decimal list-inside leading-relaxed">
            <li>Login to your ValleyRun account.</li>
            <li>Open My Profile.</li>
            <li>Select ValleyRun Rewards.</li>
            <li>Copy your personal coupon code.</li>
            <li>Apply it during checkout.</li>
          </ol>

          <button onClick={go}
            className="mt-5 w-full sm:w-auto px-6 py-3 rounded-xl bg-gray-900 text-white font-bold text-sm hover:bg-black transition">
            Check my reward
          </button>

          <p className="text-[11.5px] text-amber-800/70 mt-3 leading-relaxed">
            Rewards are for runners who have completed an earlier ValleyRun event.
            Sign in to see if one is waiting for you.
          </p>
        </div>
      </div>
    );
  }

  /* ── Homepage ka section ──
     Jaan-boojh kar event cards se halka: sir par event hi rehna
     chahiye, ye uske baad aata hai. */
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="rounded-3xl overflow-hidden ring-1 ring-gray-200 bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="p-7 sm:p-10">
          <div className="text-[11px] font-bold tracking-[2px] uppercase text-amber-300">
            ValleyRun Rewards
          </div>

          <h2 className="text-2xl sm:text-4xl font-black text-white mt-3 leading-[1.15]">
            You ran with us.<br className="hidden sm:block" /> Now run with rewards.
          </h2>

          <div className="mt-5 inline-flex items-baseline gap-2">
            <span className="text-3xl sm:text-5xl font-black text-amber-300 leading-none">
              GET UP TO {offer.maxPercent}% OFF
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 mt-6 max-w-xl">
            <div className="rounded-2xl bg-white/10 ring-1 ring-white/15 px-4 py-3">
              <div className="text-xl font-black text-white">{offer.normalPercent}% OFF</div>
              <div className="text-[12.5px] text-white/60 mt-0.5">Normal event registration</div>
            </div>
            <div className="rounded-2xl bg-amber-300/15 ring-1 ring-amber-300/30 px-4 py-3">
              <div className="text-xl font-black text-amber-200">{offer.tshirtPercent}% OFF</div>
              <div className="text-[12.5px] text-amber-200/70 mt-0.5">T-shirt registration</div>
            </div>
          </div>

          <p className="text-white/70 text-sm sm:text-[15px] mt-6 leading-relaxed max-w-xl">
            Already participated in a ValleyRun event? Your exclusive loyalty
            reward is waiting!
          </p>

          <button onClick={go}
            className="mt-6 w-full sm:w-auto px-7 py-3.5 rounded-xl bg-amber-400 text-gray-900 font-black text-sm tracking-wide hover:bg-amber-300 transition">
            LOGIN TO CLAIM YOUR REWARD
          </button>

          <p className="text-[11.5px] text-white/40 mt-4 leading-relaxed max-w-xl">
            Rewards are for runners who have completed an earlier ValleyRun event.
            Sign in with the account you used then — your coupon is on your profile.
            {offer.expiresAt ? ` Offer ends ${day(offer.expiresAt)}.` : ''}
          </p>
        </div>
      </div>
    </section>
  );
}
