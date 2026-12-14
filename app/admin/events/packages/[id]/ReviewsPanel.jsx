'use client';

import { useEffect, useState, useCallback } from 'react';
import { adminAPI } from '@/lib/api';

/* Reviews padhne aur faisla lene ka hissa.
 *
 * ── Text badalne ka koi raasta jaan-boojh kar nahi diya gaya ──
 *
 * Kisi aur ke shabd theek karke publish kar dena review ko jhooth
 * bana deta hai — padhne wala samajhta hai ki ye runner ne likha
 * hai. Isliye sirf do hi faisle hain: dikhao, ya mat dikhao.
 *
 * Kuch bhi apne aap public nahi hota. Naya review `pending` par
 * baithta hai jab tak koi padh na le.
 */

const Stars = ({ n }) => (
  <span>
    {[1, 2, 3, 4, 5].map((i) => (
      <span key={i} style={{ color: i <= n ? '#f59e0b' : '#e5e7eb' }}>★</span>
    ))}
  </span>
);

const BADGE = {
  pending:  'bg-amber-50 text-amber-800 border-amber-200',
  approved: 'bg-green-50 text-green-800 border-green-200',
  rejected: 'bg-gray-100 text-gray-500 border-gray-200',
};

export default function ReviewsPanel({ eventId, packageId }) {
  const [data, setData]   = useState(null);
  const [tab, setTab]     = useState('pending');
  const [busy, setBusy]   = useState('');

  const load = useCallback(async () => {
    const r = await adminAPI.packages.reviews(eventId, packageId, tab);
    setData(r);
  }, [eventId, packageId, tab]);

  useEffect(() => { load(); }, [load]);

  const act = async (id, status) => {
    setBusy(id);
    await adminAPI.packages.setReviewStatus(id, status);
    await load();
    setBusy('');
  };

  if (!data) {
    return (
      <section className="bg-white rounded-2xl border border-gray-200 p-5 mb-5">
        <div className="h-5 w-32 bg-gray-100 rounded animate-pulse" />
      </section>
    );
  }

  const counts = data.counts || {};
  const rows   = data.reviews || [];

  return (
    <section className="bg-white rounded-2xl border border-gray-200 p-5 mb-5">
      <h2 className="font-bold text-gray-900 mb-1">Reviews</h2>
      <p className="text-xs text-gray-500 mb-4 leading-relaxed">
        Only runners who actually bought this package can write one, and
        nothing appears on the site until you approve it. You can show or hide
        a review — the wording stays as the runner wrote it.
      </p>

      <div className="flex gap-2 mb-4 flex-wrap">
        {['pending', 'approved', 'rejected'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-3.5 py-1.5 rounded-full text-sm font-bold border-2 capitalize transition
              ${tab === t
                ? 'border-gray-900 bg-gray-900 text-white'
                : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}
          >
            {t} {counts[t] ? `(${counts[t]})` : ''}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-gray-400 py-6 text-center">
          Nothing {tab} right now.
        </p>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.id} className="rounded-xl border border-gray-200 p-4">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <p className="font-bold text-gray-900">{r.name}</p>
                  <p className="text-xs text-gray-400 break-all">{r.email}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {r.tshirtSize && (
                    <span className="text-xs font-bold text-gray-500 bg-gray-50 border border-gray-200 px-2 py-1 rounded-lg">
                      Size {r.tshirtSize}
                    </span>
                  )}
                  <span className={`text-xs font-bold px-2 py-1 rounded-lg border capitalize ${BADGE[r.status]}`}>
                    {r.status}
                  </span>
                </div>
              </div>

              <div className="mt-2"><Stars n={r.rating} /></div>

              <p className="text-sm text-gray-700 mt-2 leading-relaxed whitespace-pre-line">
                {r.text}
              </p>

              {r.photo && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={r.photo} alt="" className="mt-3 rounded-lg max-h-48 border border-gray-100" />
              )}

              <div className="flex gap-2 mt-3">
                {r.status !== 'approved' && (
                  <button
                    type="button"
                    disabled={busy === r.id}
                    onClick={() => act(r.id, 'approved')}
                    className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 disabled:bg-gray-300
                               text-white text-sm font-bold"
                  >
                    Show on site
                  </button>
                )}
                {r.status !== 'rejected' && (
                  <button
                    type="button"
                    disabled={busy === r.id}
                    onClick={() => act(r.id, 'rejected')}
                    className="px-4 py-2 rounded-lg border-2 border-gray-200 hover:border-gray-400
                               disabled:opacity-50 text-gray-600 text-sm font-bold"
                  >
                    {r.status === 'approved' ? 'Hide' : 'Reject'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
