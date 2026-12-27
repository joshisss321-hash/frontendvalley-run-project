"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import MedalTracker from "../components/profile/MedalTracker";
import SubmitActivity from "../components/profile/SubmitActivity";
import StreakCard from "../components/profile/StreakCard";
import { userAPI, clearUserSession, isLoggedIn, getUserToken } from "../../lib/userApi";
import { trackRewards } from "../../lib/rewardsTrack";

/* ═══════════════ Small building blocks ═══════════════ */

const StatCard = ({ label, value, sub, accent = "text-gray-900" }) => (
  <div className="bg-white rounded-2xl border border-gray-200 p-5">
    <p className="text-[11px] uppercase tracking-wide text-gray-500 font-semibold">{label}</p>
    <p className={`text-2xl font-extrabold mt-1 ${accent}`}>{value}</p>
    {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
  </div>
);

const SUB_BADGE = {
  approved: "bg-green-100 text-green-700",
  pending:  "bg-amber-100 text-amber-800",
  rejected: "bg-red-100 text-red-700",
};

const fmtDate = (d) => {
  if (!d) return "—";
  try {
    return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch { return "—"; }
};

/* ═══════════════ Page ═══════════════ */

export default function ProfilePage() {
  /* useSearchParams Suspense ke bina `next build` ko gira deta hai */
  return (
    <Suspense fallback={null}>
      <ProfileInner />
    </Suspense>
  );
}

function ProfileInner() {
  const router = useRouter();

  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  /* ⚠️ Shuruaati tab URL se aata hai.

     Rewards banner `/profile?tab=reward` par bhejta hai. Agar
     yahan hamesha "overview" se shuru karte, to banda login karne
     ke baad profile par pahunchta aur coupon phir bhi dhoondhta —
     yaani poora CTA bekaar. */
  /* ⚠️ `?tab=reward` abhi bhi kaam karta hai — bas ab wo tab
     nahi badalta, kyunki Rewards tabs se bahar sabse upar hai.
     Homepage ka CTA, navbar aur checkout ka link sab isi URL par
     bhejte hain; unhe badalne ki zaroorat nahi padi. */
  const search = useSearchParams();
  const [tab,     setTab]     = useState("overview");
  const [copied,  setCopied]  = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSync,   setLastSync]   = useState(null);

  /* Loyalty alag se load hota hai, profile ke saath nahi.

     Wajah: profile roz khulta hai aur wo call bhaari hai. Loyalty
     fail ho jaye to poora profile nahi girna chahiye — isliye
     uska apna state aur apna catch. */
  const [loyalty, setLoyalty] = useState(null);

  /** Profile dobara load — spinner ke bina, taaki screen na jhatke */
  const reload = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setRefreshing(true);

    const res = await userAPI.getProfile();

    if (res.status === 401) {
      router.replace("/login");
      return;
    }

    if (res.success) {
      setData(res);
      setError("");
      setLastSync(new Date());

      userAPI.getLoyalty()
        .then((r) => { setLoyalty(r || { coupon: null }); })
        .catch(() => setLoyalty({ coupon: null }));   // reward na mile to profile phir bhi chale
    } else if (!silent) {
      setError(res.message || "Could not load your profile");
    }

    setRefreshing(false);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/login");
      return;
    }
    reload({ silent: true });
  }, [router, reload]);

  /* ── Live tracking ──
     Medal Tracking tab khula ho to har 60 second mein chupchap
     refresh — admin tracking upload karte hi status apne aap badal
     jaata hai, page reload nahi karna padta.
     Tab background mein chala jaye to polling ruk jaati hai. */
  useEffect(() => {
    if (tab !== "medals") return;

    const tick = () => {
      if (document.visibilityState === "visible") reload({ silent: true });
    };

    const id = setInterval(tick, 60000);
    document.addEventListener("visibilitychange", tick);

    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [tab, reload]);

  const logout = () => {
    clearUserSession();
    router.replace("/login");
  };

  /* Rewards ab hamesha dikhta hai, isliye page khulte hi ginti */
  useEffect(() => { trackRewards("page_view"); }, []);

  const copyCoupon = () => {
    if (!loyalty?.coupon?.code) return;
    navigator.clipboard?.writeText(loyalty.coupon.code);
    /* Sirf "copy hua" ki ginti jaati hai — code kabhi nahi */
    trackRewards("copy_click", { once: false });
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const copyReferral = () => {
    if (!data?.referral?.link) return;
    navigator.clipboard?.writeText(data.referral.link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  /* ── Loading / error ── */
  if (loading) {
    return (
      <main className="bg-gray-50 min-h-screen flex flex-col">
        <div className="flex-1 flex items-center justify-center py-24">
          <div className="text-center">
            <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500">Loading your profile...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="bg-gray-50 min-h-screen flex flex-col">
        <div className="flex-1 flex items-center justify-center px-6 py-24">
          <div className="text-center max-w-sm">
            <p className="text-red-600 font-semibold mb-4">{error || "Something went wrong"}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-red-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-red-700 transition"
            >
              Try again
            </button>
          </div>
        </div>
      </main>
    );
  }

  const { user, stats, coachTip, events, referral } = data;
  const streaks = data.streaks || [];
  const strava  = data.strava  || { connected: false };

  /* Strava par bhejo. Wapas aakar profile khulegi, isliye kahan se gaye
     the wo yaad rakhna zaroori nahi. */
  const connectStrava = () => {
    const token = getUserToken();
    if (!token) { alert("Please log in again to connect Strava"); return; }
    window.location.href =
      `${process.env.NEXT_PUBLIC_API_URL}/api/strava/connect?token=${encodeURIComponent(token)}`;
  };

  const TABS = [
    { key: "overview",  label: "Overview" },
    ...(streaks.length ? [{ key: "streaks", label: `Streaks (${streaks.length})` }] : []),
    { key: "events",    label: `My Events (${events.length})` },
    { key: "medals",    label: "Medal Tracking" },
    { key: "stats",     label: "Stats & Coach" },
    { key: "referrals", label: "Refer & Earn" },
  ];
  /* ⚠️ "ValleyRun Rewards" ab TAB NAHI hai.

     Tab mein rakhne se banda use dekhta hi nahi tha — profile
     kholta, Overview padhta, aur chala jaata. Coupon mojood
     hone ke bawajood wo support ko likhta ki "mera coupon kahan
     hai". Isliye ab wo header ke theek neeche hai, har baar,
     bina kisi click ke.

     Tab bhi rakhte to ek hi cheez do jagah dikhti. */

  return (
    <main className="bg-gray-50 min-h-screen flex flex-col">
      <section className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10">

        {/* ─── Header ─── */}
        <div className="bg-gradient-to-br from-red-600 to-red-800 rounded-3xl p-6 sm:p-8 text-white mb-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-white/70 text-sm">Welcome back 👋</p>
              <h1 className="text-2xl sm:text-3xl font-extrabold truncate">{user.name}</h1>
              <p className="text-white/70 text-sm mt-1 truncate">{user.email}</p>
              <p className="text-white/60 text-xs mt-2">
                Member since {fmtDate(user.joinedAt)}
              </p>
            </div>

            <button
              onClick={logout}
              className="shrink-0 bg-white/15 hover:bg-white/25 backdrop-blur px-4 py-2 rounded-xl text-sm font-semibold transition"
            >
              Logout
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            {[
              { label: "Events",     value: stats.totalEvents },
              { label: "Completed",  value: stats.completedEvents },
              { label: "Distance",   value: `${stats.totalKm} km` },
              { label: "Best Pace",  value: stats.bestPaceLabel },
            ].map((s) => (
              <div key={s.label} className="bg-white/10 backdrop-blur rounded-xl px-4 py-3">
                <p className="text-[11px] uppercase tracking-wide text-white/60 font-semibold">{s.label}</p>
                <p className="text-lg font-extrabold">{s.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ═══════════ VALLEYRUN REWARDS — SABSE UPAR ═══════════

            Header ke theek neeche, tabs se PEHLE. Jaan-boojh kar:
            jab tak ye tab ke andar tha, log ise dekhte hi nahi
            the.

            Teen haalat, teenon saaf:
              loyalty null  → abhi pata nahi, "checking" dikhao.
                              "aap eligible nahi" likhna sabse
                              bura hota — wo jhooth bhi ho sakta
                              hai aur banda wapas nahi aata.
              coupon hai    → poora card
              coupon nahi   → wajah aur support ka raasta        */}
        <div className="mb-6">
          {loyalty === null ? (
            <div className="rounded-3xl ring-1 ring-gray-200 bg-white p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full border-2 border-gray-200 border-t-gray-500 animate-spin" aria-hidden="true" />
                <div>
                  <div className="text-[11px] font-bold tracking-[2px] uppercase text-gray-400">
                    ValleyRun Rewards
                  </div>
                  <div className="text-[14px] text-gray-600 mt-1">
                    Checking if a reward is waiting for you…
                  </div>
                </div>
              </div>
            </div>
          ) : loyalty?.coupon ? (
            <RewardCard loyalty={loyalty} copied={copied} onCopy={copyCoupon} />
          ) : (
            <NoReward sibling={loyalty?.sibling}
              eligible={loyalty?.eligible} pending={loyalty?.pending} />
          )}
        </div>

        {/* ─── Tabs ─── */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 -mx-4 px-4 sm:mx-0 sm:px-0">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                tab === t.key
                  ? "bg-gray-900 text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-gray-400"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ═══════════ STREAKS ═══════════ */}
        {tab === "streaks" && (
          <div>
            {streaks.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center">
                <div className="text-4xl mb-3">🔥</div>
                <p className="font-bold text-lg mb-2">No streak challenge yet</p>
                <p className="text-gray-500 text-sm">
                  Streak challenges ask you to move on a set number of days — not to run far.
                  Join one and your days show up here.
                </p>
              </div>
            ) : (
              streaks.map((s) => (
                <StreakCard key={s._id} s={s} strava={strava} onConnectStrava={connectStrava} />
              ))
            )}
          </div>
        )}

        {/* ═══════════ OVERVIEW ═══════════ */}
        {tab === "overview" && (
          <div className="space-y-6">

            {/* Chalu streak sabse upar — roz yahi dekhna hai */}
            {streaks.filter((s) => s.status === "active" || s.status === "upcoming").map((s) => (
              <StreakCard key={s._id} s={s} strava={strava} onConnectStrava={connectStrava} />
            ))}

            {coachTip && (
              <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 text-white">
                <p className="text-[11px] uppercase tracking-wide text-white/50 font-bold mb-2">
                  🤖 Your Coach
                </p>
                <p className="leading-relaxed">{coachTip}</p>
              </div>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Completion Rate"
                value={`${stats.completionRate}%`}
                sub={`${stats.completedEvents} of ${stats.totalEvents} events`}
                accent="text-green-600"
              />
              <StatCard label="Total Time" value={stats.totalTimeLabel} sub="Across all approved runs" />
              <StatCard
                label="Pending Review"
                value={stats.pendingReviews}
                sub={stats.pendingReviews ? "Awaiting verification" : "All clear"}
                accent={stats.pendingReviews ? "text-amber-600" : "text-gray-900"}
              />
              <StatCard
                label="Referrals"
                value={referral.count}
                sub={referral.currentPercent
                  ? `Your coupon: ${referral.currentPercent}% off`
                  : `${referral.perReferralPercent}% off on your first referral`}
                accent="text-red-600"
              />
            </div>

            {stats.improvement && (
              <div className={`rounded-2xl p-6 border ${
                stats.improvement.improved
                  ? "bg-green-50 border-green-200"
                  : "bg-amber-50 border-amber-200"
              }`}>
                <p className="font-bold text-gray-900 mb-1">
                  {stats.improvement.improved ? "📈 You are getting faster!" : "📉 A little slower this time"}
                </p>
                <p className="text-sm text-gray-700">
                  {stats.improvement.from.paceLabel} → {stats.improvement.to.paceLabel}
                  {" "}({stats.improvement.percent}% {stats.improvement.improved ? "faster" : "slower"})
                </p>
              </div>
            )}

            {events.length === 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
                <p className="text-gray-500 mb-4">You have not joined any events yet.</p>
                <Link
                  href="/challenges"
                  className="inline-block bg-red-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-red-700 transition"
                >
                  Browse events →
                </Link>
              </div>
            )}
          </div>
        )}

        {/* ═══════════ MY EVENTS ═══════════ */}
        {tab === "events" && (
          <div className="space-y-4">
            {events.length === 0 && (
              <p className="text-gray-500 text-center py-10">No registrations found.</p>
            )}

            {events.map((ev) => (
              <div key={ev.registrationId} className="bg-white rounded-2xl border border-gray-200 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-gray-900">{ev.event.title}</h3>
                    <p className="text-sm text-gray-500">
                      {ev.category} · Registered {fmtDate(ev.registeredAt)}
                    </p>
                    {/* T-shirt li hui ho to size yahan — sabse pehla
                        sawaal yahi hota hai, aur abhi uska jawab
                        kahin tha hi nahi. Medal Only par ye line
                        aati hi nahi, yaani page waisa ka waisa. */}
                    {ev.tshirtSize && (
                      <p className="text-sm text-amber-700 font-semibold mt-1">
                        👕 {ev.tshirtDesign || ev.packageLabel || "Event T-Shirt"} · Size {ev.tshirtSize}
                      </p>
                    )}
                  </div>

                  {ev.bibNumber && (
                    <div className="shrink-0 text-right">
                      <p className="text-[11px] uppercase tracking-wide text-gray-500 font-semibold">BIB</p>
                      <p className="font-mono font-bold text-gray-900">{ev.bibNumber}</p>
                    </div>
                  )}
                </div>

                <div className="grid sm:grid-cols-3 gap-4 mb-4">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-[11px] uppercase tracking-wide text-gray-500 font-semibold mb-1">Activity</p>
                    {ev.submission ? (
                      <>
                        <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full ${SUB_BADGE[ev.submission.status]}`}>
                          {ev.submission.status}
                        </span>
                        <p className="text-sm text-gray-700 mt-2">
                          {ev.submission.distance} · {ev.submission.timing || "no timing"}
                        </p>
                      </>
                    ) : ev.submission_window?.open ? (
                      <p className="text-sm font-semibold text-red-600">Ready to submit ↓</p>
                    ) : (
                      <p className="text-sm text-gray-400">
                        {ev.submission_window?.reason || "Not submitted"}
                      </p>
                    )}
                  </div>

                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-[11px] uppercase tracking-wide text-gray-500 font-semibold mb-1">Rank</p>
                    {ev.rank ? (
                      <>
                        <p className="text-xl font-extrabold text-gray-900">#{ev.rank.rank}</p>
                        <p className="text-xs text-gray-500">
                          of {ev.rank.outOf} in {ev.rank.category} · top {100 - ev.rank.percentile}%
                        </p>
                      </>
                    ) : (
                      <p className="text-sm text-gray-400">After approval</p>
                    )}
                  </div>

                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-[11px] uppercase tracking-wide text-gray-500 font-semibold mb-1">Paid</p>
                    <p className="text-xl font-extrabold text-gray-900">₹{ev.amount}</p>
                    {ev.discountAmount > 0 && (
                      <p className="text-xs text-green-600">
                        ₹{ev.discountAmount} saved ({ev.couponCode})
                      </p>
                    )}
                  </div>
                </div>

                {/* Submit activity — sirf jab window khula ho aur submit na kiya ho */}
                {ev.canSubmit && (
                  <div className="mb-4">
                    <SubmitActivity event={ev} onDone={() => reload({ silent: true })} />
                  </div>
                )}

                <MedalTracker
                  medal={ev.medal}
                  registrationId={ev.registrationId}
                  onDelivered={() => reload({ silent: true })}
                  compact
                />
              </div>
            ))}
          </div>
        )}

        {/* ═══════════ MEDAL TRACKING ═══════════ */}
        {tab === "medals" && (
          <>
            {/* Live status bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-gray-200 px-5 py-3 mb-5">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
                </span>
                <span className="text-sm font-semibold text-gray-700">Live</span>
                <span className="text-xs text-gray-400">
                  {lastSync
                    ? `updated ${lastSync.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`
                    : "checking..."}
                </span>
              </div>

              <button
                onClick={() => reload()}
                disabled={refreshing}
                className="text-xs font-bold px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 transition"
              >
                {refreshing ? "Refreshing..." : "↻ Refresh now"}
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
            {events.length === 0 && (
              <p className="text-gray-500 col-span-full text-center py-10">No medals yet.</p>
            )}

            {events.map((ev) => (
              <div key={ev.registrationId} className="bg-white rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
                  {ev.event.medalImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={ev.event.medalImage}
                      alt={ev.event.title}
                      className="w-14 h-14 object-contain shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900 truncate">{ev.event.title}</p>
                    {ev.bibNumber && (
                      <p className="text-xs font-mono text-gray-500">{ev.bibNumber}</p>
                    )}
                  </div>
                </div>

                <MedalTracker
                  medal={ev.medal}
                  registrationId={ev.registrationId}
                  onDelivered={() => reload({ silent: true })}
                  compact
                />
              </div>
            ))}
            </div>
          </>
        )}

        {/* ═══════════ STATS & COACH ═══════════ */}
        {tab === "stats" && (
          <div className="space-y-6">

            {coachTip && (
              <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 text-white">
                <p className="text-[11px] uppercase tracking-wide text-white/50 font-bold mb-2">
                  🤖 Your Coach
                </p>
                <p className="leading-relaxed">{coachTip}</p>
              </div>
            )}

            <div className="grid sm:grid-cols-3 gap-4">
              <StatCard label="Running"  value={`${stats.kmByActivity.running} km`} />
              <StatCard label="Walking"  value={`${stats.kmByActivity.walking} km`} />
              <StatCard label="Cycling"  value={`${stats.kmByActivity.cycling} km`} />
            </div>

            {/* Personal bests */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h3 className="font-bold text-gray-900 mb-4">🏆 Personal Bests</h3>
              {stats.personalBests.length === 0 ? (
                <p className="text-sm text-gray-400">
                  Submit an activity with a timing and your personal bests will show up here.
                </p>
              ) : (
                <div className="space-y-2">
                  {stats.personalBests.map((pb) => (
                    <div key={pb.distance} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                      <div>
                        <p className="font-semibold text-gray-900">{pb.distance}</p>
                        <p className="text-xs text-gray-500">{fmtDate(pb.achievedAt)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">{pb.timing}</p>
                        <p className="text-xs text-gray-500">{pb.paceLabel}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Next target */}
            {stats.nextTarget && (
              <div className="bg-white rounded-2xl border-2 border-red-200 p-6">
                <h3 className="font-bold text-gray-900 mb-1">🎯 Next Target</h3>
                <p className="text-sm text-gray-600 mb-4">
                  3% faster than your best — a realistic next goal
                </p>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-[11px] uppercase text-gray-500 font-semibold">Current</p>
                    <p className="text-lg font-bold text-gray-900">{stats.nextTarget.currentTiming}</p>
                    <p className="text-xs text-gray-500">{stats.nextTarget.currentPace}</p>
                  </div>
                  <div className="flex items-center justify-center text-2xl text-gray-300">→</div>
                  <div>
                    <p className="text-[11px] uppercase text-gray-500 font-semibold">Target</p>
                    <p className="text-lg font-bold text-red-600">{stats.nextTarget.targetTiming}</p>
                    <p className="text-xs text-gray-500">{stats.nextTarget.targetPace}</p>
                  </div>
                </div>
                <p className="text-center text-sm text-gray-600 mt-4">
                  Just <strong>{stats.nextTarget.secondsToSave} seconds</strong> to shave off
                  your {stats.nextTarget.distance}
                </p>
              </div>
            )}

            {/* History */}
            {stats.history.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4">📋 Run History</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 border-b border-gray-200">
                        <th className="pb-3 font-semibold">Event</th>
                        <th className="pb-3 font-semibold">Distance</th>
                        <th className="pb-3 font-semibold">Timing</th>
                        <th className="pb-3 font-semibold">Pace</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...stats.history].reverse().map((h, i) => (
                        <tr key={i} className="border-b border-gray-50 last:border-0">
                          <td className="py-3 text-gray-900">{h.eventSlug}</td>
                          <td className="py-3 text-gray-600">{h.distance}</td>
                          <td className="py-3 font-semibold text-gray-900">{h.timing}</td>
                          <td className="py-3 text-gray-600">{h.paceLabel}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═══════════ REFERRALS ═══════════ */}
        {tab === "referrals" && (
          <div className="space-y-6">

            <div className="bg-gradient-to-br from-red-600 to-red-800 rounded-2xl p-6 sm:p-8 text-white">
              <h3 className="text-xl font-extrabold mb-2">Refer friends, grow your discount 🎁</h3>
              <p className="text-white/80 text-sm mb-6">
                When someone registers with your code they get <strong>{referral.welcomePercent}% off</strong> —
                and your own discount grows by <strong>{referral.perReferralPercent}%</strong>, all the way up
                to <strong>{referral.maxPercent}%</strong>.
              </p>

              <div className="bg-white/15 backdrop-blur rounded-xl p-4 mb-4">
                <p className="text-[11px] uppercase tracking-wide text-white/60 font-semibold mb-1">
                  Your referral code
                </p>
                <p className="text-2xl font-extrabold font-mono tracking-wider">{referral.code}</p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={copyReferral}
                  className="bg-white text-red-700 font-bold px-5 py-3 rounded-xl hover:bg-gray-100 transition text-sm"
                >
                  {copied ? "✓ Copied!" : "Copy referral link"}
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `I run with Valley Run 🏃 Join me — use my code ${referral.code} for ${referral.welcomePercent}% off: ${referral.link}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-green-500 text-white font-bold px-5 py-3 rounded-xl hover:bg-green-600 transition text-sm"
                >
                  Share on WhatsApp
                </a>
              </div>
            </div>

            {/* Progress */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-bold text-gray-900">Your current discount</h4>
                <span className="text-sm text-gray-500">
                  {referral.count} referral{referral.count === 1 ? "" : "s"}
                </span>
              </div>

              <p className="text-4xl font-extrabold text-red-600 mb-4">
                {referral.currentPercent}% off
              </p>

              <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-2">
                <div
                  className="h-full bg-red-600 rounded-full transition-all"
                  style={{
                    width: `${Math.min(
                      (referral.currentPercent / referral.maxPercent) * 100,
                      100
                    )}%`,
                  }}
                />
              </div>

              <div className="flex justify-between text-xs text-gray-400 mb-3">
                <span>0%</span>
                <span>{referral.maxPercent}% (max)</span>
              </div>

              <p className="text-sm text-gray-600">
                {referral.atMax
                  ? `You have reached the maximum ${referral.maxPercent}% — time to use it!`
                  : referral.currentPercent > 0
                    ? `One more referral takes you to ${referral.nextPercent}% off. Hold on to your coupon and let it grow.`
                    : `Your first referral unlocks a ${referral.perReferralPercent}% coupon.`}
              </p>
            </div>

            {/* Coupons */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h4 className="font-bold text-gray-900 mb-4">🎟️ Your Coupons</h4>

              {referral.coupons.length === 0 ? (
                <p className="text-sm text-gray-400">
                  No coupons yet. Just one person joining with your code unlocks a{" "}
                  {referral.perReferralPercent}% coupon.
                </p>
              ) : (
                <div className="space-y-3">
                  {referral.coupons.map((c) => (
                    <div
                      key={c.code}
                      className={`flex items-center justify-between p-4 rounded-xl border-2 border-dashed ${
                        c.used ? "border-gray-200 bg-gray-50 opacity-60" : "border-green-300 bg-green-50"
                      }`}
                    >
                      <div>
                        <p className="font-mono font-bold text-gray-900">{c.code}</p>
                        <p className="text-xs text-gray-500">
                          {c.type === "percent" ? `${c.value}% off` : `₹${c.value} off`}
                          {c.expiresAt && ` · valid till ${fmtDate(c.expiresAt)}`}
                        </p>
                      </div>

                      {c.used ? (
                        <span className="text-xs font-bold text-gray-400">USED</span>
                      ) : (
                        <button
                          onClick={() => navigator.clipboard?.writeText(c.code)}
                          className="text-xs font-bold px-3 py-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-50 transition"
                        >
                          Copy
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

/* ═══════════════════════════════════════════════════════════════
   YOUR RETURNING RUNNER REWARD

   ⚠️ Har number backend se aata hai — 10 aur 16 yahan kahin
   likhe hue nahi hain. Admin dar badle to ye apne aap badal
   jaata hai. Hardcode karte to profile purana daam dikhata
   rehta aur checkout kuch aur leta.
   ═══════════════════════════════════════════════════════════════ */

const REWARD_STATE = {
  active:   { label: "Ready to use",     bg: "bg-green-50",  text: "text-green-700",  ring: "ring-green-200" },
  reserved: { label: "Payment pending",  bg: "bg-amber-50",  text: "text-amber-700",  ring: "ring-amber-200" },
  used:     { label: "Used",             bg: "bg-gray-100",  text: "text-gray-600",   ring: "ring-gray-200" },
  expired:  { label: "Expired",          bg: "bg-red-50",    text: "text-red-700",    ring: "ring-red-200" },
  disabled: { label: "Not available",    bg: "bg-gray-100",  text: "text-gray-600",   ring: "ring-gray-200" },
  inactive: { label: "Not active yet",   bg: "bg-gray-100",  text: "text-gray-600",   ring: "ring-gray-200" },
};

function RewardCard({ loyalty, copied, onCopy }) {
  const { coupon, offer, previousRegistrations } = loyalty;
  const st = REWARD_STATE[coupon.status] || REWARD_STATE.inactive;
  const usable = coupon.status === "active";

  const day = (d) =>
    d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "";

  return (
    <div className="space-y-5">
      <div className="rounded-3xl overflow-hidden ring-1 ring-gray-200 bg-white">

        {/* ── Sir ──

            ⚠️ Mobile par jaan-boojh kar chhota. Pehle ye bada tha
            aur coupon 927px par chala jaata tha — yaani 844px ki
            screen par banda ko scroll karna padta, jabki wo yahan
            aaya hi coupon ke liye hai. Padding, heading aur sub-line
            teenon mobile par kam hain; desktop par jaise the. */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white px-5 py-4 sm:p-8">
          <div className="text-[11px] font-bold tracking-[2px] uppercase text-amber-300">
            ValleyRun Rewards
          </div>
          <h2 className="text-lg sm:text-3xl font-black mt-1.5 sm:mt-3 leading-tight">
            Thank you for coming back.
          </h2>
          <p className="hidden sm:block text-white/70 text-sm mt-3 leading-relaxed">
            You have finished{" "}
            <strong className="text-white">
              {previousRegistrations} {previousRegistrations === 1 ? "challenge" : "challenges"}
            </strong>{" "}
            with us. Here is something for the next one.
          </p>
        </div>

        <div className="p-6 sm:p-8">

          {/* ── Coupon — SABSE PEHLE ──

              ⚠️ Pehle do percent tiles upar thin aur coupon unke
              neeche. Mobile par us se code fold ke neeche chala
              jaata tha. Banda yahan "16% OFF" padhne nahi, apna
              code lene aaya hai — isliye code pehle. */}
          {/* ── Coupon ── */}
          <div className="text-[11px] font-bold tracking-wider uppercase text-gray-400 mb-2">
            Your coupon
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <code className={`flex-1 min-w-[180px] text-center text-xl sm:text-2xl font-black tracking-[3px] py-4 px-5 rounded-2xl ring-1 ${st.bg} ${st.text} ${st.ring}`}>
              {coupon.code}
            </code>

            <button
              onClick={onCopy}
              disabled={!usable}
              className={
                "px-6 py-4 rounded-2xl font-bold text-sm transition " +
                (usable
                  ? "bg-gray-900 text-white hover:bg-black"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed")
              }
            >
              {copied ? "✓ Copied" : "Copy coupon"}
            </button>
          </div>


          {/* ── Do darein — dono backend se ──
              Code ke NEECHE, jaan-boojh kar. */}
          {offer && (
            <div className="grid sm:grid-cols-2 gap-3 mt-5 mb-1">
              <div className="rounded-2xl bg-gray-50 ring-1 ring-gray-200 p-4">
                <div className="text-3xl font-black text-gray-900">{offer.normalPercent}% OFF</div>
                <div className="text-[13px] text-gray-500 mt-1">Normal registration</div>
              </div>
              <div className="rounded-2xl bg-amber-50 ring-1 ring-amber-200 p-4">
                <div className="text-3xl font-black text-amber-800">{offer.tshirtPercent}% OFF</div>
                <div className="text-[13px] text-amber-700 mt-1">Registration with T-shirt</div>
              </div>
            </div>
          )}

          {/* ── Haalat ── */}
          <div className={`inline-flex items-center gap-2 mt-4 px-3 py-1.5 rounded-full text-[12px] font-bold ${st.bg} ${st.text}`}>
            {st.label}
          </div>

          {/* Har haalat ki apni baat — sirf tag dikha dena kaafi nahi,
              customer ko pata hona chahiye ab kya kare */}
          {coupon.status === "reserved" && (
            <p className="text-[13px] text-amber-700 mt-3 leading-relaxed">
              This coupon is held for a checkout you started. If that payment does not
              go through, it frees up again within 20 minutes.
            </p>
          )}
          {coupon.status === "used" && (
            <p className="text-[13px] text-gray-500 mt-3 leading-relaxed">
              You used this on {day(coupon.usedAt)}. One reward per runner.
            </p>
          )}
          {coupon.status === "expired" && (
            <p className="text-[13px] text-red-600 mt-3 leading-relaxed">
              This reward ended on {day(coupon.expiresAt)}.
            </p>
          )}

          {/* ── Kahan chalega ── */}
          {offer?.events?.length > 0 && usable && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="text-[11px] font-bold tracking-wider uppercase text-gray-400 mb-3">
                Valid for
              </div>
              {offer.events.map((e) => (
                <Link
                  key={e.slug}
                  href={`/challenges/${e.slug}/register`}
                  className="flex items-center justify-between gap-3 py-3 border-b border-gray-50 last:border-0 group"
                >
                  <span className="font-semibold text-gray-800 group-hover:text-red-600 transition">
                    {e.title}
                  </span>
                  <span className="text-[13px] font-bold text-red-600 whitespace-nowrap">
                    Register →
                  </span>
                </Link>
              ))}
              {offer.expiresAt && (
                <p className="text-[12px] text-gray-400 mt-3">
                  Offer ends {day(offer.expiresAt)}
                </p>
              )}
            </div>
          )}

          {/* ── Kaise lagayein ── */}
          {usable && (
            <div className="mt-6 rounded-2xl bg-gray-50 p-4">
              <div className="text-[11px] font-bold tracking-wider uppercase text-gray-400 mb-2">
                How to use it
              </div>
              <ol className="text-[13px] text-gray-600 space-y-1.5 list-decimal list-inside leading-relaxed">
                <li>Open the registration form for an eligible challenge.</li>
                <li>Paste this coupon in the coupon box and press Apply.</li>
                <li>
                  The discount shows before you pay —{" "}
                  {offer?.normalPercent}% on a normal registration,{" "}
                  {offer?.tshirtPercent}% if you pick the T-shirt package.
                </li>
              </ol>
              <p className="text-[12px] text-gray-400 mt-3">
                Stay signed in with this account — the coupon only works for you.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   REWARD NAHI MILA

   ⚠️ Ye page khali nahi chhod sakte.

   Homepage ka CTA har kisi ko yahan bhejta hai, chahe wo pehle
   kabhi daudaa ho ya nahi. Jise reward nahi mila use yahin pata
   chalna chahiye ki kyun, aur agar use lagta hai ki galti hai to
   wo kahan likhe. Warna wahi banda support ko message karta hai —
   aur yahi cheez roknі thi.
   ═══════════════════════════════════════════════════════════════ */
function NoReward({ sibling, eligible, pending }) {
  /* ⚠️ Teen bilkul alag haalat, teenon ka alag jawab.

     Sabse khatarnak ye hai: banda ELIGIBLE hai, par uska coupon
     abhi bana nahi (campaign chalu nahi, ya uska number admin ke
     faisle ka intezaar kar raha hai). Use "aap eligible nahi"
     dikhana saaf jhooth hai — aur wahi banda support ko likhta
     hai, ya dobara kabhi nahi aata. */
  const waiting = eligible && !sibling;

  if (waiting) {
    return (
      <div className="rounded-3xl ring-1 ring-amber-200 bg-amber-50 overflow-hidden">
        <div className="p-6 sm:p-7">
          <div className="text-[11px] font-bold tracking-[2px] uppercase text-amber-700">
            ValleyRun Rewards
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 mt-2.5 leading-snug">
            You qualify — your reward is on the way
          </h2>
          <p className="text-[14px] text-amber-900/80 mt-3 leading-relaxed">
            {pending === "shared-phone"
              ? "Your mobile number is linked to more than one ValleyRun account, so our team is confirming which one the reward belongs to."
              : "You have run with us before, so a returning runner reward is being prepared for your account."}
          </p>
          <p className="text-[13px] text-amber-800/70 mt-3 leading-relaxed">
            Check back here shortly — your coupon will appear on this page.
          </p>

          {pending === "shared-phone" && (
            <a
              href="mailto:support@valleyrun.com?subject=ValleyRun%20Rewards%20-%20shared%20mobile%20number"
              className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-gray-900 text-white font-bold text-[13px] hover:bg-black transition"
            >
              Contact support
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl ring-1 ring-gray-200 bg-white overflow-hidden">
      <div className="bg-gray-900 text-white p-6 sm:p-8">
        <div className="text-[11px] font-bold tracking-[2px] uppercase text-gray-400">
          ValleyRun Rewards
        </div>
        <h2 className="text-xl sm:text-2xl font-black mt-3 leading-tight">
          {sibling
            ? "Your reward is on another account"
            : "No reward on this account yet"}
        </h2>
      </div>

      <div className="p-6 sm:p-8">
        {/* ⚠️ Yahan coupon ka CODE kabhi nahi aata.

            Redemption us account ki user id se bandha hai jispar
            coupon bana. Code dikha dete to banda copy karke
            checkout par lagata aur "not yours" milta — usse to
            kuch na dikhana behtar tha. Isliye sirf itna batate
            hain ki reward hai, aur kahan baat karni hai. */}
        {sibling ? (
          <>
            <div className="rounded-2xl bg-amber-50 ring-1 ring-amber-200 p-4 mb-5">
              <p className="text-[14px] text-amber-900 leading-relaxed">
                A ValleyRun Reward already exists for your mobile number ending{" "}
                <strong>{sibling.phoneTail}</strong> — but it is linked to a
                different ValleyRun account.
              </p>
              <p className="text-[13px] text-amber-800/80 mt-2 leading-relaxed">
                Each reward works only on the account it belongs to, so we cannot
                show the code here. Sign in with your other account, or write to
                us and we will move it.
              </p>
            </div>
            <a
              href="mailto:support@valleyrun.com?subject=ValleyRun%20Rewards%20-%20move%20my%20coupon"
              className="inline-block px-5 py-2.5 rounded-xl bg-gray-900 text-white font-bold text-[13px] hover:bg-black transition"
            >
              Ask support to move it
            </a>
          </>
        ) : (
        <p className="text-[14.5px] text-gray-600 leading-relaxed">
          ValleyRun Rewards are for runners who have already registered for a
          ValleyRun event. We could not find a completed registration on this
          account — please sign in with the account you used back then.
        </p>
        )}

        <div className="mt-6 rounded-2xl bg-gray-50 p-4" hidden={!!sibling}>
          <div className="text-[11px] font-bold tracking-wider uppercase text-gray-400 mb-2">
            Common reasons
          </div>
          {/* ⚠️ Yahan pehle likha tha "Your first ValleyRun event
              has not finished yet" — ab wo JHOOTH hai. Reward ke
              liye event khatam hona zaroori nahi; sirf ek
              successful (paid) registration chahiye. Galat wajah
              batane se banda intezaar karta rehta hai jabki
              masla kuch aur hai. */}
          <ul className="text-[13px] text-gray-600 space-y-1.5 list-disc list-inside leading-relaxed">
            <li>You registered earlier with a different email address.</li>
            <li>Your earlier payment did not go through, so the registration was never completed.</li>
            <li>The rewards campaign has not started yet.</li>
          </ul>
        </div>

        {/* Pichhla participant hai par reward nahi mila — raasta do */}
        <div className="mt-6 pt-6 border-t border-gray-100" hidden={!!sibling}>
          <div className="text-[13.5px] font-bold text-gray-800">
            Ran with us before but see nothing here?
          </div>
          <p className="text-[13px] text-gray-500 mt-1.5 leading-relaxed">
            Write to us with the email address or phone number you used for that
            registration and we will check it for you.
          </p>
          <a
            /* ⚠️ Yahi address Footer.jsx bhi dikhata hai. Site par
               teen alag address hain (footer .com, register page
               info@valleyrun.in) — maine chautha nahi banaya,
               public wala hi uthaya hai. */
            href="mailto:support@valleyrun.com?subject=ValleyRun%20Rewards%20-%20cannot%20find%20my%20coupon"
            className="inline-block mt-3 px-5 py-2.5 rounded-xl bg-gray-900 text-white font-bold text-[13px] hover:bg-black transition"
          >
            Contact support
          </a>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-100">
          <Link href="/challenges" className="text-[13.5px] font-bold text-red-600 hover:text-red-700">
            Browse upcoming challenges →
          </Link>
        </div>
      </div>
    </div>
  );
}
