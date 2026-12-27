'use client';

import { useEffect, useState, useCallback } from 'react';
import StoreShell, { Card, Field, input, btnPrimary, btnLight } from '../StoreShell';
import { adminAPI } from '@/lib/api';

/* Valley Store ke orders.

   ⚠️ Yahan se purane order ka PAISA kabhi nahi badalta — na daam,
   na total, na payment id. Sirf aage ka safar likha jaata hai:
   status, courier, tracking, note. Backend bhi yahi maanta hai;
   agar koi aur field bhej bhi de to wo chup-chaap gir jaati hai.

   Medal store ke orders yahan aate hi nahi — unka apna panel hai. */

const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const when = (d) => (d ? new Date(d).toLocaleString('en-IN', {
  day: '2-digit', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit',
}) : '—');

const PAY_COLOR = {
  paid: '#15803d', pending: '#b45309', failed: '#b91c1c',
  cancelled: '#6b7280', refunded: '#7c3aed',
};

const PAY_FILTERS  = ['', 'paid', 'pending', 'failed', 'cancelled', 'refunded'];
const SHIP_FILTERS = ['', 'confirmed', 'processing', 'packed', 'shipped', 'delivered', 'cancelled', 'returned', 'refunded'];

export default function StoreOrders() {
  const [rows, setRows]   = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage]   = useState(1);
  const [busy, setBusy]   = useState(true);
  const [err, setErr]     = useState('');

  const [q, setQ]       = useState('');
  const [pay, setPay]   = useState('');
  const [ship, setShip] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo]     = useState('');

  const [open, setOpen] = useState(null);   // khula hua order

  const load = useCallback(async (p = page) => {
    setBusy(true); setErr('');
    try {
      const r = await adminAPI.store.orders.list({
        page: p, limit: 25,
        ...(q ? { q } : {}),
        ...(pay ? { paymentStatus: pay } : {}),
        ...(ship ? { orderStatus: ship } : {}),
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
      });
      if (!r.success) { setErr(r.message || 'Could not load orders'); return; }
      setRows(r.orders); setTotal(r.total); setPages(r.pages); setPage(r.page);
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  }, [q, pay, ship, from, to, page]);

  useEffect(() => { load(1); /* eslint-disable-next-line */ }, []);

  const exportCsv = () => {
    /* Jo screen par dikh raha hai wahi — taaki admin ko lage ki
       jo download hua wahi tha jo usne filter kiya tha. */
    const head = ['Order', 'Date', 'Name', 'Email', 'Phone', 'Items', 'Total', 'Payment', 'Status', 'Courier', 'Tracking'];
    const body = rows.map((o) => [
      o.orderNo, when(o.createdAt), o.name, o.email, o.phone,
      o.itemCount, o.total, o.paymentStatus, o.orderStatus,
      o.courier || '', o.trackingId || '',
    ]);
    const csv = [head, ...body]
      .map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url; a.download = `valley-store-orders-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <StoreShell
      title="Orders"
      subtitle={`${total} order${total === 1 ? '' : 's'}`}
      right={<button onClick={exportCsv} style={{ ...btnLight, color: '#14532d' }}>Export CSV</button>}
    >
      <Card title="Find">
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
          <Field label="Search" hint="Order number, name, email, phone or tracking id">
            <input style={input} value={q} onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load(1)} placeholder="VS-2026-0001" />
          </Field>
          <Field label="Payment">
            <select style={input} value={pay} onChange={(e) => setPay(e.target.value)}>
              {PAY_FILTERS.map((s) => <option key={s} value={s}>{s || 'Any'}</option>)}
            </select>
          </Field>
          <Field label="Shipping status">
            <select style={input} value={ship} onChange={(e) => setShip(e.target.value)}>
              {SHIP_FILTERS.map((s) => <option key={s} value={s}>{s || 'Any'}</option>)}
            </select>
          </Field>
          <Field label="From"><input type="date" style={input} value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
          <Field label="To"><input type="date" style={input} value={to} onChange={(e) => setTo(e.target.value)} /></Field>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <button onClick={() => load(1)} style={btnPrimary}>Apply</button>
          <button
            onClick={() => { setQ(''); setPay(''); setShip(''); setFrom(''); setTo(''); setTimeout(() => load(1), 0); }}
            style={btnLight}
          >
            Clear
          </button>
        </div>
      </Card>

      {err && <Card><div style={{ color: '#b91c1c' }}>{err}</div></Card>}
      {busy && <Card><div style={{ color: '#868e96' }}>Loading…</div></Card>}

      {!busy && rows.length === 0 && (
        <Card><div style={{ color: '#9ca3af' }}>No orders match that.</div></Card>
      )}

      {!busy && rows.map((o) => (
        <Card key={o._id} style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 190 }}>
              <div style={{ fontWeight: 800 }}>{o.orderNo}</div>
              <div style={{ fontSize: 12, color: '#6b7280' }}>
                {o.name} · {o.phone} · {when(o.createdAt)}
              </div>
            </div>
            <span style={{ ...tag, background: '#f1f3f5', color: PAY_COLOR[o.paymentStatus] || '#6b7280' }}>
              {o.paymentStatus}
            </span>
            <span style={{ ...tag, background: '#ecfdf5', color: '#14532d' }}>{o.orderStatus}</span>
            <div style={{ minWidth: 70, textAlign: 'right', fontWeight: 800 }}>{money(o.total)}</div>
            <button
              onClick={() => setOpen(open === o._id ? null : o._id)}
              style={btnLight}
            >
              {open === o._id ? 'Close' : 'Open'}
            </button>
          </div>

          {open === o._id && <Detail id={o._id} onChanged={() => load(page)} />}
        </Card>
      ))}

      {pages > 1 && (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', padding: 10 }}>
          <button disabled={page <= 1} onClick={() => load(page - 1)} style={btnLight}>← Prev</button>
          <span style={{ alignSelf: 'center', fontSize: 13, color: '#6b7280' }}>{page} / {pages}</span>
          <button disabled={page >= pages} onClick={() => load(page + 1)} style={btnLight}>Next →</button>
        </div>
      )}
    </StoreShell>
  );
}

/* ── Ek order ka poora byora ─────────────────────────────── */
function Detail({ id, onChanged }) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const [courier, setCourier] = useState('');
  const [trackingId, setTrackingId] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const [note, setNote] = useState('');

  const load = async () => {
    const r = await adminAPI.store.orders.get(id);
    if (!r.success) { setErr(r.message); return; }
    setD(r);
    setCourier(r.order.courier || '');
    setTrackingId(r.order.trackingId || '');
    setTrackingUrl(r.order.trackingUrl || '');
    setNote(r.order.adminNote || '');
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  if (err) return <div style={{ color: '#b91c1c', paddingTop: 12 }}>{err}</div>;
  if (!d) return <div style={{ color: '#868e96', paddingTop: 12 }}>Loading…</div>;

  const o = d.order;
  const a = o.address || {};

  const move = async (status) => {
    const label = status === 'cancelled'
      ? 'Cancel this order? Anything held in stock for it will be released.'
      : status === 'refunded'
        ? 'Mark as refunded?\n\nThis only writes it here. The money must be refunded from the Razorpay dashboard separately.'
        : `Move this order to "${status}"?`;
    if (!confirm(label)) return;

    setSaving(true);
    const r = await adminAPI.store.orders.setStatus(id, status);
    setSaving(false);
    if (!r.success) { alert(r.message || 'Could not update'); return; }
    if (r.notice) alert(r.notice);
    await load(); onChanged?.();
  };

  const saveTracking = async () => {
    setSaving(true);
    const r = await adminAPI.store.orders.setTracking(id, { courier, trackingId, trackingUrl });
    setSaving(false);
    if (!r.success) { alert(r.message || 'Could not save'); return; }
    await load(); onChanged?.();
  };

  const saveNote = async () => {
    setSaving(true);
    const r = await adminAPI.store.orders.setNote(id, note);
    setSaving(false);
    if (!r.success) alert(r.message || 'Could not save');
  };

  return (
    <div style={{ borderTop: '1px solid #f1f3f5', marginTop: 12, paddingTop: 14 }}>
      {/* ── Saamaan ── */}
      <div style={smallHead}>Items</div>
      {o.items.map((i, k) => (
        <div key={k} style={rowLine}>
          <span style={{ flex: 1 }}>
            {i.name}{i.variant ? <span style={{ color: '#6b7280' }}> · {i.variant}</span> : ''}
            <span style={{ color: '#9ca3af' }}> × {i.qty}</span>
          </span>
          <strong>{money(i.lineTotal)}</strong>
        </div>
      ))}
      <div style={rowLine}><span style={{ flex: 1, color: '#6b7280' }}>Subtotal</span><span>{money(o.subtotal)}</span></div>
      {o.discount > 0 && (
        <div style={rowLine}>
          <span style={{ flex: 1, color: '#15803d' }}>Discount{o.couponCode ? ` (${o.couponCode})` : ''}</span>
          <span style={{ color: '#15803d' }}>−{money(o.discount)}</span>
        </div>
      )}
      <div style={rowLine}><span style={{ flex: 1, color: '#6b7280' }}>Shipping</span><span>{o.shipping > 0 ? money(o.shipping) : 'Free'}</span></div>
      <div style={{ ...rowLine, borderTop: '2px solid #14532d', fontWeight: 800 }}>
        <span style={{ flex: 1 }}>Total</span><span>{money(o.total)}</span>
      </div>

      {/* ── Customer ── */}
      <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', marginTop: 16 }}>
        <div>
          <div style={smallHead}>Customer</div>
          <div style={{ fontSize: 14, lineHeight: 1.7 }}>
            <strong>{o.name}</strong><br />
            {o.email}<br />{o.phone}
          </div>
        </div>
        <div>
          <div style={smallHead}>Delivering to</div>
          <div style={{ fontSize: 14, lineHeight: 1.7 }}>
            {[a.line1, a.line2, a.landmark, a.city, a.state, a.pincode].filter(Boolean).join(', ')}
          </div>
        </div>
        <div>
          <div style={smallHead}>Payment</div>
          <div style={{ fontSize: 13, lineHeight: 1.7, color: '#6b7280' }}>
            {o.paymentStatus}
            {o.paidAt && <> · {when(o.paidAt)}</>}
            {o.razorpayPaymentId && <><br /><code style={{ fontSize: 11 }}>{o.razorpayPaymentId}</code></>}
          </div>
        </div>
      </div>

      {/* ── Status ── */}
      <div style={{ marginTop: 18 }}>
        <div style={smallHead}>Move this order</div>
        {d.canMoveTo.length === 0 ? (
          <div style={{ color: '#9ca3af', fontSize: 13 }}>
            This order is {o.orderStatus} — it cannot be moved any further.
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {d.canMoveTo.map((s) => (
              <button
                key={s} disabled={saving} onClick={() => move(s)}
                style={s === 'cancelled' || s === 'refunded'
                  ? { ...btnLight, color: '#b91c1c', borderColor: '#fecaca' }
                  : btnPrimary}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Tracking ── */}
      <div style={{ marginTop: 18 }}>
        <div style={smallHead}>Shipping &amp; tracking</div>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))' }}>
          <Field label="Courier"><input style={input} value={courier} onChange={(e) => setCourier(e.target.value)} placeholder="Delhivery" /></Field>
          <Field label="Tracking id"><input style={input} value={trackingId} onChange={(e) => setTrackingId(e.target.value)} /></Field>
          <Field label="Tracking link" hint="Must start with http:// or https://">
            <input style={input} value={trackingUrl} onChange={(e) => setTrackingUrl(e.target.value)} placeholder="https://" />
          </Field>
        </div>
        <button onClick={saveTracking} disabled={saving} style={{ ...btnPrimary, marginTop: 8 }}>
          {saving ? 'Saving…' : 'Save tracking'}
        </button>
      </div>

      {/* ── Admin note ── */}
      <div style={{ marginTop: 18 }}>
        <Field label="Private note" hint="Only you can see this — it never goes to the customer">
          <textarea style={{ ...input, minHeight: 60 }} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        <button onClick={saveNote} disabled={saving} style={btnLight}>Save note</button>
      </div>

      {/* ── History ── */}
      {(o.statusHistory || []).length > 0 && (
        <div style={{ marginTop: 18 }}>
          <div style={smallHead}>History</div>
          {o.statusHistory.slice().reverse().map((h, k) => (
            <div key={k} style={{ fontSize: 12, color: '#6b7280', padding: '3px 0' }}>
              <strong style={{ color: '#374151' }}>{h.status}</strong>
              {h.note ? ` — ${h.note}` : ''} · {when(h.at)} · {h.by}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const tag = {
  fontSize: 11, fontWeight: 800, padding: '3px 9px',
  borderRadius: 100, textTransform: 'uppercase', letterSpacing: .4,
};
const rowLine = {
  display: 'flex', gap: 10, padding: '6px 0',
  borderBottom: '1px solid #f8f9fa', fontSize: 14,
};
const smallHead = {
  fontSize: 11, fontWeight: 800, letterSpacing: .6, color: '#9ca3af',
  textTransform: 'uppercase', marginBottom: 8,
};
