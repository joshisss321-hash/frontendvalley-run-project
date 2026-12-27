'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import StoreShell, { Card } from './StoreShell';
import { adminAPI } from '@/lib/api';

/* Valley Store ka admin dashboard.

   Har number seedha database se aata hai (`/api/admin/store/overview`).
   Yahan koi hisaab dobara nahi hota — warna do jagah ginti hoti aur
   ek din dono alag ho jaatin.

   ⚠️ Kamai sirf PAID order ki hai. Pending aur failed jodna sabse aam
   galti hai; dashboard par kamai asli se bahut zyada dikhti hai aur
   admin usi par bharosa kar leta hai. */

const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const STATUS_COLOR = {
  paid: '#15803d', pending: '#b45309', failed: '#b91c1c',
  cancelled: '#6b7280', refunded: '#7c3aed',
};

export default function StoreOverview() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    adminAPI.store.overview()
      .then((r) => (r.success ? setD(r) : setErr(r.message || 'Could not load')))
      .catch((e) => setErr(e.message));
  }, []);

  return (
    <StoreShell
      title="Valley Store"
      subtitle="The Himalayan Collection"
      back="/admin/dashboard"
      right={
        <Link href="/admin/store/products/new" style={newBtn}>+ New product</Link>
      }
    >
      {err && <Card><div style={{ color: '#b91c1c' }}>{err}</div></Card>}
      {!d && !err && <Card><div style={{ color: '#868e96' }}>Loading…</div></Card>}

      {d && (
        <>
          {/* ── Switch ki haalat ──
              Sabse upar, kyunki iske bina admin products bharta rehta
              hai aur samajhta hai ki store live hai. */}
          <div style={warnBox}>
            <strong>The public store is not open yet.</strong>
            <div style={{ fontSize: 13, marginTop: 4, lineHeight: 1.6 }}>
              You can add products, stock, categories and settings here now.
              Shoppers will not see any of it until <code>STORE_ENABLED</code> is
              switched on in the server settings.
            </div>
          </div>

          {/* ── Paisa ── */}
          <div style={grid4}>
            <Stat label="Revenue" value={money(d.money.revenue)} hint="Paid orders only" big />
            <Stat label="Paid orders" value={d.orders.paid} />
            <Stat label="Average order" value={money(d.money.avgOrder)} />
            <Stat label="Discount given" value={money(d.money.discount)} />
          </div>

          {/* ── Kaam jo baaki hai ── */}
          <Card title="Orders">
            <div style={grid4}>
              <Stat label="To pack" value={d.fulfilment.toPack} accent="#b45309" />
              <Stat label="Shipped" value={d.fulfilment.shipped} />
              <Stat label="Delivered" value={d.fulfilment.delivered} />
              <Stat label="Awaiting payment" value={d.orders.pending} />
            </div>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 12, fontSize: 12, color: '#6b7280' }}>
              <span>Failed {d.orders.failed}</span>
              <span>Cancelled {d.orders.cancelled}</span>
              <span>Refunded {d.orders.refunded}</span>
              <Link href="/admin/store/orders" style={{ color: '#14532d', fontWeight: 700 }}>
                See all orders →
              </Link>
            </div>
          </Card>

          {/* ── Stock ── */}
          <Card title="Stock">
            <div style={grid4}>
              <Stat label="Live products" value={d.products.published} />
              <Stat label="Drafts" value={d.products.draft} />
              <Stat label="Low stock" value={d.products.lowStockCount} accent={d.products.lowStockCount ? '#b45309' : undefined} />
              <Stat label="Out of stock" value={d.products.outOfStock} accent={d.products.outOfStock ? '#b91c1c' : undefined} />
            </div>

            {d.lowStock.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <div style={smallHead}>Running low</div>
                <div style={{ display: 'grid', gap: 6 }}>
                  {d.lowStock.map((l, i) => (
                    <div key={i} style={row}>
                      <span style={{ flex: 1 }}>
                        {l.name}
                        {l.label && <span style={{ color: '#6b7280' }}> · {l.label}</span>}
                      </span>
                      <strong style={{ color: l.left <= 0 ? '#b91c1c' : '#b45309' }}>
                        {l.left <= 0 ? 'Out of stock' : `${l.left} left`}
                      </strong>
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 8 }}>
                  &ldquo;Left&rdquo; already takes out anything held in a checkout right now.
                </div>
              </div>
            )}
          </Card>

          {/* ── Recent ── */}
          <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))' }}>
            <Card title="Latest orders">
              {d.recentOrders.length === 0 && <Empty>No orders yet.</Empty>}
              {d.recentOrders.map((o) => (
                <div key={o.orderNo} style={row}>
                  <span style={{ flex: 1 }}>
                    <strong>{o.orderNo}</strong>
                    <span style={{ color: '#6b7280' }}> · {o.name}</span>
                  </span>
                  <span style={{ color: STATUS_COLOR[o.paymentStatus] || '#6b7280', fontWeight: 700, fontSize: 12 }}>
                    {o.paymentStatus}
                  </span>
                  <strong style={{ minWidth: 70, textAlign: 'right' }}>{money(o.total)}</strong>
                </div>
              ))}
            </Card>

            <Card title="Best sellers">
              {d.bestSellers.length === 0 && <Empty>Nothing sold yet.</Empty>}
              {d.bestSellers.map((p) => (
                <div key={p.slug} style={row}>
                  <span style={{ flex: 1 }}>{p.name}</span>
                  <strong>{p.soldCount} sold</strong>
                </div>
              ))}
            </Card>
          </div>

          <Card title="Recent stock changes">
            {d.recentStock.length === 0 && <Empty>Nothing yet.</Empty>}
            {d.recentStock.map((l, i) => (
              <div key={i} style={row}>
                <span style={{ flex: 1 }}>
                  {l.product}
                  {l.kind === 'medal' && <span style={medalTag}>medal store</span>}
                </span>
                <span style={{ color: '#6b7280', fontSize: 12 }}>{l.reason}</span>
                <strong style={{ minWidth: 50, textAlign: 'right', color: l.delta < 0 ? '#b91c1c' : l.delta > 0 ? '#15803d' : '#6b7280' }}>
                  {l.delta > 0 ? `+${l.delta}` : l.delta === 0 ? 'hold' : l.delta}
                </strong>
              </div>
            ))}
          </Card>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
            <Link href="/admin/store/products"   style={linkBtn}>Products</Link>
            <Link href="/admin/store/orders"     style={linkBtn}>Orders</Link>
            <Link href="/admin/store/categories" style={linkBtn}>Categories</Link>
            <Link href="/admin/store/coupons"    style={linkBtn}>Coupons</Link>
            <Link href="/admin/store/settings"   style={linkBtn}>Settings</Link>
          </div>
        </>
      )}
    </StoreShell>
  );
}

const Stat = ({ label, value, hint, accent, big }) => (
  <div style={{ background: '#fff', border: '1px solid #e9ecef', borderRadius: 10, padding: '14px 16px' }}>
    <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: .6, color: '#9ca3af', textTransform: 'uppercase' }}>
      {label}
    </div>
    <div style={{ fontSize: big ? 26 : 22, fontWeight: 900, marginTop: 4, color: accent || '#14532d' }}>
      {value}
    </div>
    {hint && <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>{hint}</div>}
  </div>
);

const Empty = ({ children }) => (
  <div style={{ color: '#9ca3af', fontSize: 13, padding: '6px 0' }}>{children}</div>
);

const grid4 = {
  display: 'grid', gap: 12,
  gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))',
};
const row = {
  display: 'flex', alignItems: 'center', gap: 10,
  padding: '8px 0', borderBottom: '1px solid #f1f3f5', fontSize: 14,
};
const smallHead = {
  fontSize: 11, fontWeight: 800, letterSpacing: .6, color: '#9ca3af',
  textTransform: 'uppercase', marginBottom: 6,
};
const warnBox = {
  background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 10,
  padding: '12px 14px', marginBottom: 16, color: '#92400e',
};
const medalTag = {
  marginLeft: 8, fontSize: 10, fontWeight: 800, padding: '2px 6px',
  borderRadius: 4, background: '#fef3c7', color: '#92400e',
};
const newBtn = {
  background: '#fff', color: '#14532d', padding: '7px 14px', borderRadius: 8,
  fontWeight: 800, fontSize: 13, textDecoration: 'none',
};
const linkBtn = {
  background: '#fff', border: '1px solid #e9ecef', color: '#14532d',
  padding: '9px 16px', borderRadius: 8, fontWeight: 700, fontSize: 13,
  textDecoration: 'none',
};
