'use client';

import { useEffect, useState } from 'react';
import StoreShell, { Card, Field, input, btnPrimary, btnLight } from '../StoreShell';
import { adminAPI } from '@/lib/api';

/* Valley Store ke coupon.

   ⚠️ `usedCount` yahan se kabhi nahi badalta. Wo bikri ka record
   hai, setting nahi — use haath lagane se "100 baar chalega" wali
   hadd bemaani ho jaati aur khatam hua coupon dobara zinda ho
   jaata. Backend bhi use client se leta hi nahi.

   Discount ka hisaab bhi yahan nahi hota — wo checkout par server
   karta hai. Yahan sirf niyam likhe jaate hain. */

const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

const STATE = {
  live:      { label: 'Live',      bg: '#dcfce7', fg: '#15803d' },
  off:       { label: 'Off',       bg: '#f1f3f5', fg: '#6b7280' },
  upcoming:  { label: 'Upcoming',  bg: '#dbeafe', fg: '#1d4ed8' },
  expired:   { label: 'Expired',   bg: '#fee2e2', fg: '#b91c1c' },
  'used-up': { label: 'Used up',   bg: '#fef3c7', fg: '#92400e' },
};

const BLANK = {
  code: '', discountType: 'percent', value: 10,
  maxDiscount: 0, minOrder: 0,
  startsAt: '', expiresAt: '',
  totalLimit: 0, perCustomerLimit: 0,
  firstOrderOnly: false, active: true, note: '',
};

export default function StoreCoupons() {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(true);
  const [err, setErr] = useState('');
  const [editing, setEditing] = useState(null);   // null | 'new' | id
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setBusy(true); setErr('');
    try {
      const r = await adminAPI.store.coupons.list();
      if (!r.success) setErr(r.message || 'Could not load');
      else setRows(r.coupons);
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  };

  useEffect(() => { load(); }, []);

  const startNew = () => { setForm(BLANK); setEditing('new'); };

  const startEdit = (c) => {
    setForm({
      code: c.code,
      discountType: c.discountType || 'percent',
      value: c.value || 0,
      maxDiscount: c.maxDiscount || 0,
      minOrder: c.minOrder || 0,
      startsAt: day(c.startsAt), expiresAt: day(c.expiresAt),
      totalLimit: c.totalLimit || 0,
      perCustomerLimit: c.perCustomerLimit || 0,
      firstOrderOnly: !!c.firstOrderOnly,
      active: c.active !== false,
      note: c.note || '',
    });
    setEditing(c._id);
  };

  const save = async () => {
    setSaving(true);
    const body = { ...form };
    const r = editing === 'new'
      ? await adminAPI.store.coupons.create(body)
      : await adminAPI.store.coupons.update(editing, body);
    setSaving(false);
    if (!r.success) { alert(r.message || 'Could not save'); return; }
    setEditing(null); await load();
  };

  const toggle = async (c) => {
    const r = await adminAPI.store.coupons.toggle(c._id, !(c.active !== false));
    if (!r.success) alert(r.message || 'Could not change');
    await load();
  };

  const remove = async (c) => {
    const msg = (c.usedCount || 0) > 0
      ? `${c.code} has been used on ${c.usedCount} order${c.usedCount === 1 ? '' : 's'}.\n\nIt cannot be deleted — it will be switched off instead, so old orders still make sense. Continue?`
      : `Delete ${c.code}?`;
    if (!confirm(msg)) return;
    const r = await adminAPI.store.coupons.remove(c._id);
    if (!r.success) { alert(r.message || 'Could not delete'); return; }
    if (r.archived) alert(r.message);
    await load();
  };

  return (
    <StoreShell
      title="Coupons"
      subtitle={`${rows.length} coupon${rows.length === 1 ? '' : 's'}`}
      right={<button onClick={startNew} style={{ ...btnLight, color: '#14532d' }}>+ New coupon</button>}
    >
      {err && <Card><div style={{ color: '#b91c1c' }}>{err}</div></Card>}
      {busy && <Card><div style={{ color: '#868e96' }}>Loading…</div></Card>}

      {editing && (
        <Card title={editing === 'new' ? 'New coupon' : `Editing ${form.code}`}>
          <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))' }}>
            <Field label="Code" hint={editing === 'new' ? '3–24 characters: A–Z, 0–9, - or _' : 'The code cannot be changed'}>
              <input
                style={{ ...input, textTransform: 'uppercase', opacity: editing === 'new' ? 1 : .55 }}
                value={form.code} disabled={editing !== 'new'}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              />
            </Field>

            <Field label="Type">
              <select style={input} value={form.discountType}
                onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
                <option value="percent">Percentage off</option>
                <option value="flat">Flat amount off</option>
              </select>
            </Field>

            <Field label={form.discountType === 'percent' ? 'Percent off' : 'Amount off (₹)'}>
              <input type="number" min={0} style={input} value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })} />
            </Field>

            <Field label="Maximum discount (₹)" hint="0 = no cap">
              <input type="number" min={0} style={input} value={form.maxDiscount}
                onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} />
            </Field>

            <Field label="Minimum order (₹)" hint="0 = any order">
              <input type="number" min={0} style={input} value={form.minOrder}
                onChange={(e) => setForm({ ...form, minOrder: e.target.value })} />
            </Field>

            <Field label="Starts" hint="Leave blank to start now">
              <input type="date" style={input} value={form.startsAt}
                onChange={(e) => setForm({ ...form, startsAt: e.target.value })} />
            </Field>

            <Field label="Ends" hint="Leave blank for no end date">
              <input type="date" style={input} value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
            </Field>

            <Field label="Total uses" hint="0 = unlimited">
              <input type="number" min={0} style={input} value={form.totalLimit}
                onChange={(e) => setForm({ ...form, totalLimit: e.target.value })} />
            </Field>

            <Field label="Uses per customer" hint="0 = unlimited. Counted by email">
              <input type="number" min={0} style={input} value={form.perCustomerLimit}
                onChange={(e) => setForm({ ...form, perCustomerLimit: e.target.value })} />
            </Field>
          </div>

          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginTop: 10 }}>
            <label style={check}>
              <input type="checkbox" checked={form.firstOrderOnly}
                onChange={(e) => setForm({ ...form, firstOrderOnly: e.target.checked })} />
              First order only
            </label>
            <label style={check}>
              <input type="checkbox" checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })} />
              Switched on
            </label>
          </div>

          <div style={{ marginTop: 10 }}>
            <Field label="Note" hint="Only for you — where you used this code, who it is for">
              <input style={input} value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })} />
            </Field>
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button onClick={save} disabled={saving} style={btnPrimary}>
              {saving ? 'Saving…' : editing === 'new' ? 'Create coupon' : 'Save changes'}
            </button>
            <button onClick={() => setEditing(null)} style={btnLight}>Cancel</button>
          </div>
        </Card>
      )}

      {!busy && rows.length === 0 && !editing && (
        <Card><div style={{ color: '#9ca3af' }}>No coupons yet.</div></Card>
      )}

      {rows.map((c) => {
        const st = STATE[c.state] || STATE.off;
        return (
          <Card key={c._id} style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 190 }}>
                <div style={{ fontWeight: 900, fontSize: 16, letterSpacing: .5 }}>{c.code}</div>
                <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>
                  {c.discountType === 'percent' ? `${c.value}% off` : `${money(c.value)} off`}
                  {c.maxDiscount > 0 && ` · up to ${money(c.maxDiscount)}`}
                  {c.minOrder > 0 && ` · min ${money(c.minOrder)}`}
                  {c.firstOrderOnly && ' · first order only'}
                </div>
                <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>
                  Used {c.usedCount}
                  {c.totalLimit > 0 ? ` of ${c.totalLimit}` : ' time' + (c.usedCount === 1 ? '' : 's')}
                  {c.perCustomerLimit > 0 && ` · max ${c.perCustomerLimit} per customer`}
                  {c.expiresAt && ` · ends ${day(c.expiresAt)}`}
                </div>
                {c.note && <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2, fontStyle: 'italic' }}>{c.note}</div>}
              </div>

              <span style={{ ...tag, background: st.bg, color: st.fg }} title={c.why}>
                {st.label}
              </span>

              <button onClick={() => startEdit(c)} style={btnLight}>Edit</button>
              <button onClick={() => toggle(c)} style={btnLight}>
                {c.active !== false ? 'Switch off' : 'Switch on'}
              </button>
              <button onClick={() => remove(c)} style={{ ...btnLight, color: '#b91c1c', borderColor: '#fecaca' }}>
                Delete
              </button>
            </div>

            {c.state !== 'live' && c.why && (
              <div style={{ fontSize: 12, color: st.fg, marginTop: 8 }}>
                Not working right now — {c.why.toLowerCase()}.
              </div>
            )}
          </Card>
        );
      })}
    </StoreShell>
  );
}

const tag = {
  fontSize: 11, fontWeight: 800, padding: '4px 10px',
  borderRadius: 100, textTransform: 'uppercase', letterSpacing: .4,
};
const check = {
  display: 'flex', alignItems: 'center', gap: 7,
  fontSize: 13, fontWeight: 600, color: '#374151', cursor: 'pointer',
};
