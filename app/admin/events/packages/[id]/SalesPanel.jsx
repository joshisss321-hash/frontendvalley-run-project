'use client';

import { useEffect, useMemo, useState } from 'react';
import { adminAPI } from '@/lib/api';

/* Kaunsi size, kaunsa design, kitne bike.
 *
 * ── Ye page kis din ke liye hai ──
 *
 * Dispatch wale din. Us waqt do hi sawaal hote hain: "kitne packet
 * banane hain" aur "kaunsa T-shirt kis dabbe se nikalna hai".
 * Isliye sabse upar ek hi table hai — design neeche, size bagal
 * mein, har khaane mein ginti. Ek nazar mein poora kaam saamne.
 *
 * Neeche naam-waar list hai, filter ke saath, taaki ek parcel
 * pack karte waqt us bande ka naam, BIB aur pata ek jagah mile.
 *
 * ── Ginti kahan se aati hai ──
 *
 * Seedha PAID registrations se, server par. Stock se nahi — stock
 * batata hai kitna bacha, ye batata hai kitna sach mein bika. Do
 * alag cheezein hain, aur packing wale din bikri wali chahiye.
 */

const BADGE = {
  pending:    'bg-amber-50 text-amber-800 border-amber-200',
  verified:   'bg-blue-50 text-blue-800 border-blue-200',
  dispatched: 'bg-purple-50 text-purple-800 border-purple-200',
  delivered:  'bg-green-50 text-green-800 border-green-200',
};

export default function SalesPanel({ eventId, packageId }) {
  const [data, setData] = useState(null);
  const [err, setErr]   = useState('');

  const [design, setDesign] = useState('');
  const [size, setSize]     = useState('');
  const [status, setStatus] = useState('');
  const [q, setQ]           = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      const r = await adminAPI.packages.orders(eventId, packageId);
      if (!alive) return;
      if (!r.success) { setErr(r.message || 'Could not load'); return; }
      setData(r);
    })();
    return () => { alive = false; };
  }, [eventId, packageId]);

  /* Saari sizes jo kahin bhi bikin — table ke column isi se bante
     hain. Hardcode nahi kiya: admin koi bhi size bana sakta hai. */
  const allSizes = useMemo(() => {
    const set = new Set();
    for (const row of Object.values(data?.byDesign || {})) {
      Object.keys(row).forEach((s) => set.add(s));
    }
    const order = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
    return [...set].sort((a, b) => {
      const ia = order.indexOf(a), ib = order.indexOf(b);
      /* Jo list mein nahi hai wo aakhir mein, warna wo chup-chaap
         aage aakar ginti padhna mushkil kar deti hai */
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
    });
  }, [data]);

  const designs = useMemo(() => Object.keys(data?.byDesign || {}), [data]);

  const rows = useMemo(() => {
    const list = data?.rows || [];
    const needle = q.trim().toLowerCase();
    return list.filter((r) => {
      if (design && (r.tshirtDesign || '(first design)') !== design) return false;
      if (size   && r.tshirtSize !== size) return false;
      if (status && (r.medalStatus || 'pending') !== status) return false;
      if (needle) {
        const hay = `${r.name} ${r.email} ${r.phone} ${r.bibNumber}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [data, design, size, status, q]);

  const download = async () => {
    const XLSX = await import('xlsx');
    const headers = ['Sr', 'BIB', 'Name', 'Phone', 'Email', 'Design', 'Size',
                     'Amount', 'Status', 'Tracking ID', 'Address', 'Date'];
    const body = rows.map((r, i) => [
      i + 1, r.bibNumber, r.name, r.phone, r.email,
      r.tshirtDesign || '(first design)', r.tshirtSize,
      r.amount, r.medalStatus, r.trackingId, r.address, r.date,
    ]);
    const ws = XLSX.utils.aoa_to_sheet([headers, ...body]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'T-Shirt orders');
    /* File ka naam filter batata hai — warna 5 download ke baad
       pata hi nahi chalta kaunsi kaunsi hai */
    const bits = ['tshirt-orders', design && design.replace(/\W+/g, '-'), size, status]
      .filter(Boolean).join('_');
    XLSX.writeFile(wb, `${bits}.xlsx`);
  };

  const clear = () => { setDesign(''); setSize(''); setStatus(''); setQ(''); };
  const filtered = design || size || status || q.trim();

  if (err) {
    return (
      <section className="bg-white rounded-2xl border border-gray-200 p-5 mb-5">
        <h2 className="font-bold text-gray-900 mb-1">T-shirt sales</h2>
        <p className="text-sm text-red-700">{err}</p>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="bg-white rounded-2xl border border-gray-200 p-5 mb-5">
        <div className="h-5 w-40 bg-gray-100 rounded animate-pulse mb-3" />
        <div className="h-24 bg-gray-50 rounded-xl animate-pulse" />
      </section>
    );
  }

  if (!data.total) {
    return (
      <section className="bg-white rounded-2xl border border-gray-200 p-5 mb-5">
        <h2 className="font-bold text-gray-900 mb-1">T-shirt sales</h2>
        <p className="text-sm text-gray-400 py-6 text-center">
          No T-shirt packages sold yet.
        </p>
      </section>
    );
  }

  return (
    <section className="bg-white rounded-2xl border border-gray-200 p-5 mb-5">
      <div className="flex items-baseline justify-between gap-3 flex-wrap mb-1">
        <h2 className="font-bold text-gray-900">T-shirt sales</h2>
        <span className="text-sm text-gray-500">
          <strong className="text-gray-900">{data.total}</strong> sold in total
        </span>
      </div>
      <p className="text-xs text-gray-500 mb-4 leading-relaxed">
        Counted from paid registrations — this is what you actually have to
        pack, not what is left in stock.
      </p>

      {/* ══ Ek nazar ki ginti ══ */}
      <div className="overflow-x-auto mb-5">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr>
              <th className="text-left text-xs font-bold text-gray-400 uppercase p-2 border-b border-gray-200">
                Design
              </th>
              {allSizes.map((s) => (
                <th key={s} className="text-center text-xs font-bold text-gray-400 uppercase p-2 border-b border-gray-200 w-16">
                  {s}
                </th>
              ))}
              <th className="text-center text-xs font-bold text-gray-500 uppercase p-2 border-b border-gray-200 w-16">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {designs.map((d) => {
              const row = data.byDesign[d] || {};
              const sum = Object.values(row).reduce((a, b) => a + b, 0);
              return (
                <tr key={d} className="hover:bg-gray-50">
                  <td className="p-2 font-semibold text-gray-900 border-b border-gray-100">
                    <button
                      type="button"
                      onClick={() => setDesign(design === d ? '' : d)}
                      className={`text-left underline-offset-2 ${design === d ? 'underline text-gray-900' : 'hover:underline'}`}
                      title="Filter the list below by this design"
                    >
                      {d}
                    </button>
                  </td>
                  {allSizes.map((s) => (
                    <td
                      key={s}
                      className={`text-center p-2 border-b border-gray-100 tabular-nums
                        ${row[s] ? 'font-bold text-gray-900' : 'text-gray-300'}`}
                    >
                      {row[s] ? (
                        <button
                          type="button"
                          onClick={() => { setDesign(d); setSize(size === s && design === d ? '' : s); }}
                          className="hover:underline underline-offset-2"
                          title={`${d} · size ${s}`}
                        >
                          {row[s]}
                        </button>
                      ) : '·'}
                    </td>
                  ))}
                  <td className="text-center p-2 border-b border-gray-100 font-extrabold text-gray-900 tabular-nums">
                    {sum}
                  </td>
                </tr>
              );
            })}

            {/* Size-wise jod — alag designs ke same size ka total */}
            <tr className="bg-gray-50">
              <td className="p-2 text-xs font-bold text-gray-500 uppercase">All designs</td>
              {allSizes.map((s) => (
                <td key={s} className="text-center p-2 font-extrabold text-gray-900 tabular-nums">
                  {data.bySize[s] || 0}
                </td>
              ))}
              <td className="text-center p-2 font-extrabold text-gray-900 tabular-nums">
                {data.total}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ══ Filter ══ */}
      <div className="flex flex-wrap gap-2 items-center mb-3">
        <select value={design} onChange={(e) => setDesign(e.target.value)}
          className="border-2 border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-gray-400">
          <option value="">All designs</option>
          {designs.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>

        <select value={size} onChange={(e) => setSize(e.target.value)}
          className="border-2 border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-gray-400">
          <option value="">All sizes</option>
          {allSizes.map((s) => <option key={s} value={s}>Size {s}</option>)}
        </select>

        <select value={status} onChange={(e) => setStatus(e.target.value)}
          className="border-2 border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-gray-400">
          <option value="">Any status</option>
          <option value="pending">Pending</option>
          <option value="verified">Verified</option>
          <option value="dispatched">Dispatched</option>
          <option value="delivered">Delivered</option>
        </select>

        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Name, phone, BIB…"
          className="flex-1 min-w-[160px] border-2 border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-gray-400"
        />

        {filtered && (
          <button type="button" onClick={clear}
            className="px-3 py-1.5 text-sm font-bold text-gray-500 hover:text-gray-900">
            Clear
          </button>
        )}

        <button type="button" onClick={download}
          className="px-4 py-1.5 rounded-lg bg-gray-900 hover:bg-black text-white text-sm font-bold">
          ⬇ Excel
        </button>
      </div>

      <p className="text-xs text-gray-500 mb-2">
        Showing <strong className="text-gray-900">{rows.length}</strong>
        {filtered ? ` of ${data.total}` : ''} {rows.length === 1 ? 'order' : 'orders'}
      </p>

      {/* ══ Naam-waar list ══ */}
      {rows.length === 0 ? (
        <p className="text-sm text-gray-400 py-6 text-center">
          Nothing matches those filters.
        </p>
      ) : (
        <div className="overflow-x-auto border border-gray-100 rounded-xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {['#', 'BIB', 'Name', 'Design', 'Size', 'Status', 'Tracking'].map((h) => (
                  <th key={h} className="p-2.5 text-left text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.map((r, i) => (
                <tr key={r.bibNumber + i} className="hover:bg-gray-50">
                  <td className="p-2.5 text-gray-400 text-xs">{i + 1}</td>
                  <td className="p-2.5 font-mono text-xs text-gray-600 whitespace-nowrap">{r.bibNumber || '—'}</td>
                  <td className="p-2.5">
                    <div className="font-semibold text-gray-800">{r.name || '—'}</div>
                    <div className="text-gray-400 text-xs">{r.phone}</div>
                  </td>
                  <td className="p-2.5 text-gray-700 text-xs">{r.tshirtDesign || '(first design)'}</td>
                  <td className="p-2.5">
                    <span className="bg-amber-50 text-amber-800 text-xs font-extrabold px-2.5 py-1 rounded-lg border border-amber-200">
                      {r.tshirtSize || '—'}
                    </span>
                  </td>
                  <td className="p-2.5">
                    <span className={`text-xs font-bold px-2 py-1 rounded-lg border capitalize ${BADGE[r.medalStatus] || BADGE.pending}`}>
                      {r.medalStatus || 'pending'}
                    </span>
                  </td>
                  <td className="p-2.5 text-xs text-gray-500">{r.trackingId || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
