'use client';

import { useEffect, useState } from 'react';
import { adminAPI } from '@/lib/api';
import StoreShell, { Card, Field, input, btnPrimary, btnLight } from '../StoreShell';

export default function StoreSettingsPage() {
  const [s, setS] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState('');

  const set = (k, v) => { setS((x) => ({ ...x, [k]: v })); setSaved(false); };

  useEffect(() => {
    adminAPI.store.settings.get().then((r) => {
      if (r?.success === false) { alert(r.message); return; }
      setS(r.settings);
    });
  }, []);

  const save = async () => {
    setSaving(true);
    const res = await adminAPI.store.settings.save(s);
    setSaving(false);
    if (res?.success === false) { alert('Could not save — ' + res.message); return; }
    setS(res.settings);
    setSaved(true);
  };

  const pickImage = async (field, file) => {
    if (!file) return;
    setUploading(field);
    const res = await adminAPI.store.products.uploadImage(file);
    setUploading('');
    if (res?.success === false || !res?.url) { alert('Photo upload failed — ' + (res?.message || '')); return; }
    set(field, res.url);
  };

  if (!s) return <StoreShell title="Store Settings" back="/admin/store"><div style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>Loading…</div></StoreShell>;

  const money = (k, label, hint) => (
    <Field label={label} hint={hint}>
      <input type="number" style={{ ...input, maxWidth: 170 }} value={s[k] ?? 0}
        onChange={(e) => set(k, Number(e.target.value) || 0)} />
    </Field>
  );

  return (
    <StoreShell title="Store Settings" subtitle="Shipping, charges aur content" back="/admin/store">

      {/* ── SHIPPING ── */}
      <Card>
        <Sec>Shipping charge</Sec>

        <Field label="How shipping is charged">
          <select style={{ ...input, maxWidth: 300 }} value={s.shippingMode}
            onChange={(e) => set('shippingMode', e.target.value)}>
            <option value="flat">Flat — the same charge on every order</option>
            <option value="weight">By weight (per kg)</option>
            <option value="free">Always free</option>
          </select>
        </Field>

        {s.shippingMode === 'flat' && money('shippingFlat', 'Flat charge (₹)', 'Charged on every order')}
        {s.shippingMode === 'weight' && money('shippingPerKg', 'Per kg charge (₹)', 'Part kilos round up — 1.2 kg counts as 2 kg')}

        {s.shippingMode !== 'free' &&
          money('freeShippingOver', 'Free above (₹)', 'Set 0 to switch this off')}

        <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 9, padding: '12px 14px', fontSize: 13, color: '#166534', lineHeight: 1.65 }}>
          <strong>Right now:</strong>{' '}
          {s.shippingMode === 'free'
            ? 'Shipping is free on every order.'
            : s.shippingMode === 'weight'
              ? `₹${s.shippingPerKg || 0} per kg` + (s.freeShippingOver > 0 ? `, and free above ₹${s.freeShippingOver}.` : '.')
              : `₹${s.shippingFlat || 0} on every order` + (s.freeShippingOver > 0 ? `, and free above ₹${s.freeShippingOver}.` : '.')}
        </div>
      </Card>

      {/* ── PINCODE ──
          ⚠️ Ye list abhi SIRF save hoti hai — checkout ise padhta hi
          nahi, yaani koi pincode block nahi hota. Aur jis din ye
          chalu hogi, khali list ka matlab "sab chalega" hai par EK
          pincode daal dene ka matlab "sirf wahi" — yaani galti se
          poora desh band. Dono baatein saaf likhni zaroori hain. */}
      <Card>
        <Sec>Where you deliver</Sec>

        <div style={{
          background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 10,
          padding: '12px 14px', marginBottom: 14, color: '#92400e', lineHeight: 1.65,
        }}>
          <strong>No PIN code is being blocked right now.</strong>
          <div style={{ fontSize: 12.5, marginTop: 4 }}>
            The list below is saved, but checkout does not check it yet — every PIN
            code in India goes through. Blocking will only start once you ask for it.
          </div>
        </div>

        <Field
          label="Serviceable PIN codes"
          hint="One per line, 6 digits each"
        >
          <textarea
            style={{ ...input, minHeight: 90, fontFamily: 'monospace' }}
            value={(s.serviceablePincodes || []).join('\n')}
            onChange={(e) => set('serviceablePincodes',
              e.target.value.split(/[\s,]+/).map((x) => x.trim()).filter(Boolean))}
            placeholder={'248001\n110001'}
          />
        </Field>

        <div style={{
          fontSize: 12.5, lineHeight: 1.65, marginTop: 10,
          color: (s.serviceablePincodes || []).length === 0 ? '#166534' : '#b45309',
          background: (s.serviceablePincodes || []).length === 0 ? '#f0fdf4' : '#fffbeb',
          border: `1px solid ${(s.serviceablePincodes || []).length === 0 ? '#86efac' : '#fcd34d'}`,
          borderRadius: 9, padding: '11px 13px',
        }}>
          {(s.serviceablePincodes || []).length === 0 ? (
            <>
              <strong>The list is empty, which means every PIN code is allowed.</strong>
              <div style={{ marginTop: 4 }}>
                That is almost always what you want. Leave it empty unless you really
                deliver to only a few places.
              </div>
            </>
          ) : (
            <>
              <strong>
                ⚠ Careful — {(s.serviceablePincodes || []).length} PIN code
                {(s.serviceablePincodes || []).length === 1 ? '' : 's'} listed.
              </strong>
              <div style={{ marginTop: 4 }}>
                Once blocking is switched on, orders will be refused from{' '}
                <strong>everywhere else in India</strong>. Adding one PIN code by
                mistake shuts out the whole country. Empty the box to allow everyone.
              </div>
            </>
          )}
        </div>
      </Card>

      {/* ── COD ── */}
      <Card>
        <Sec>Cash on Delivery</Sec>

        <div style={{
          background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 10,
          padding: '12px 14px', marginBottom: 14, color: '#92400e', lineHeight: 1.65,
        }}>
          <strong>Cash on Delivery is not built yet.</strong>
          <div style={{ fontSize: 12.5, marginTop: 4 }}>
            This switch is saved, but checkout only takes online payment. COD needs its
            own protection first — without a payment to verify, anyone could place
            unlimited orders and empty your stock.
          </div>
        </div>

        <Check label="Enable Cash on Delivery" checked={s.codEnabled} onChange={(v) => set('codEnabled', v)} />

        {!s.codEnabled ? (
          <div style={{ fontSize: 13, color: '#6b7280', marginTop: 10, lineHeight: 1.65 }}>
            Off — online payment only. Food orders see a lot of COD returns, so leaving
            it off at the start is usually the right call.
          </div>
        ) : (
          <div style={{ marginTop: 14 }}>
            {money('codCharge', 'COD charge (₹)', 'Added to the order')}
            {money('codMaxOrder', 'COD order limit (₹)', '0 = no limit')}
          </div>
        )}
      </Card>

      {/* ── TAX ──
          ⚠️ Ye setting abhi SIRF save hoti hai — checkout ispar tax
          ginta hi nahi. Isliye yahan saaf likha hai, warna admin
          "Charge tax" tick karke samajh lega ki GST lag raha hai
          aur mahine baad pata chalega ki ek rupaya bhi nahi liya
          gaya. */}
      <Card>
        <Sec>Tax (GST)</Sec>

        <div style={{
          background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 10,
          padding: '12px 14px', marginBottom: 14, color: '#92400e', lineHeight: 1.65,
        }}>
          <strong>Tax is not being charged yet.</strong>
          <div style={{ fontSize: 12.5, marginTop: 4 }}>
            These two settings are saved, but checkout does not add any tax to an
            order — whatever you set here. Tax will only start working once you
            confirm whether your prices already include GST, and which rate applies
            to each kind of product. Clothing, food and wellness items are not all
            at the same rate.
          </div>
        </div>

        <Check label="Charge tax" checked={s.taxEnabled} onChange={(v) => set('taxEnabled', v)} />
        {s.taxEnabled && money('taxPercent', 'Tax %', 'Between 0 and 100')}
        {s.taxEnabled && (
          <div style={{ fontSize: 12.5, color: '#92400e', marginTop: 8 }}>
            ⚠ Saved, but still not applied to any order.
          </div>
        )}
      </Card>

      {/* ── KANOONI ── */}
      <Card style={{ background: '#fffbeb', border: '1px solid #fcd34d' }}>
        <Sec color="#92400e">Legal details — later</Sec>
        <div style={{ fontSize: 12.5, color: '#a16207', marginBottom: 14, lineHeight: 1.65 }}>
          Leave these blank and the section simply will not appear on the website.
          Fill them in once your licences come through — they will then show on every
          product page and in the footer automatically.
        </div>
        <Field label="FSSAI License Number">
          <input style={input} value={s.fssaiNumber || ''} onChange={(e) => set('fssaiNumber', e.target.value)} />
        </Field>
        <Field label="GST Number">
          <input style={input} value={s.gstNumber || ''} onChange={(e) => set('gstNumber', e.target.value)} />
        </Field>
        <Field label="Selling under which name">
          <input style={input} value={s.legalEntityName || ''} onChange={(e) => set('legalEntityName', e.target.value)} />
        </Field>
        <Field label="Address">
          <textarea style={{ ...input, minHeight: 64, resize: 'vertical' }} value={s.legalAddress || ''}
            onChange={(e) => set('legalAddress', e.target.value)} />
        </Field>
      </Card>

      {/* ── SAMPARK ── */}
      <Card>
        <Sec>Store identity</Sec>
        <Field label="Store name">
          <input style={input} value={s.storeName || ''} onChange={(e) => set('storeName', e.target.value)} />
        </Field>
        <Field label="One line (shown in the footer)">
          <input style={input} value={s.tagline || ''} onChange={(e) => set('tagline', e.target.value)} />
        </Field>
        <Field label="Support email">
          <input style={input} value={s.supportEmail || ''} onChange={(e) => set('supportEmail', e.target.value)} />
        </Field>
        <Field label="Support phone">
          <input style={input} value={s.supportPhone || ''} onChange={(e) => set('supportPhone', e.target.value)} />
        </Field>
      </Card>

      {/* ── HOMEPAGE ── */}
      <Card>
        <Sec>Homepage</Sec>
        <Field label="Main heading">
          <input style={input} value={s.heroHeading || ''} onChange={(e) => set('heroHeading', e.target.value)} />
        </Field>
        <Field label="Line below it">
          <textarea style={{ ...input, minHeight: 64, resize: 'vertical' }} value={s.heroSubtext || ''}
            onChange={(e) => set('heroSubtext', e.target.value)} />
        </Field>
        <ImgField label="Hero photo" value={s.heroImage} field="heroImage"
          uploading={uploading} onPick={pickImage} onClear={() => set('heroImage', '')} />
        <Field label="Button text">
          <input style={input} value={s.heroCtaText || ''} onChange={(e) => set('heroCtaText', e.target.value)} />
        </Field>
      </Card>

      <Card>
        <Sec>Pahadi Story</Sec>
        <Field label="Heading">
          <input style={input} value={s.storyHeading || ''} onChange={(e) => set('storyHeading', e.target.value)} />
        </Field>
        <Field label="Kahani" hint="Left empty, this section does not appear">
          <textarea style={{ ...input, minHeight: 130, resize: 'vertical' }} value={s.storyBody || ''}
            onChange={(e) => set('storyBody', e.target.value)} />
        </Field>
        <ImgField label="Story photo" value={s.storyImage} field="storyImage"
          uploading={uploading} onPick={pickImage} onClear={() => set('storyImage', '')} />
      </Card>

      {/* ── FAQ ── */}
      <Card>
        <Sec>FAQ</Sec>
        {(s.faqs || []).map((f, i) => (
          <div key={i} style={{ background: '#f9fafb', borderRadius: 10, padding: 12, marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 12.5, color: '#14532d' }}>Question #{i + 1}</span>
              <button onClick={() => set('faqs', s.faqs.filter((_, j) => j !== i))}
                style={{ background: 'none', border: 'none', color: '#dc2626', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
                Delete
              </button>
            </div>
            <input style={{ ...input, marginBottom: 8 }} placeholder="Question" value={f.q}
              onChange={(e) => set('faqs', s.faqs.map((x, j) => j === i ? { ...x, q: e.target.value } : x))} />
            <textarea style={{ ...input, minHeight: 64, resize: 'vertical' }} placeholder="Answer" value={f.a}
              onChange={(e) => set('faqs', s.faqs.map((x, j) => j === i ? { ...x, a: e.target.value } : x))} />
          </div>
        ))}
        <button onClick={() => set('faqs', [...(s.faqs || []), { q: '', a: '' }])} style={btnLight}>
          + Add a question
        </button>
      </Card>

      {/* ── POLICIES ── */}
      <Card>
        <Sec>Policies</Sec>
        {[
          ['shippingPolicy', 'Shipping Policy'],
          ['returnPolicy', 'Return & Refund Policy'],
          ['cancellationPolicy', 'Cancellation Policy'],
          ['aboutStore', 'About Valley Store'],
        ].map(([k, label]) => (
          <Field key={k} label={label}>
            <textarea style={{ ...input, minHeight: 90, resize: 'vertical' }} value={s[k] || ''}
              onChange={(e) => set(k, e.target.value)} />
          </Field>
        ))}
      </Card>

      {/* ── SAVE ── */}
      <div style={{
        position: 'sticky', bottom: 0, background: '#fff', padding: 14, borderRadius: 14,
        boxShadow: '0 -4px 16px rgba(0,0,0,.08)', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap',
      }}>
        <button onClick={save} disabled={saving} style={{ ...btnPrimary, flex: 1, minWidth: 150 }}>
          {saving ? 'Saving…' : '✓ Save settings'}
        </button>
        {saved && <span style={{ fontSize: 13, fontWeight: 700, color: '#15803d' }}>✓ Saved</span>}
      </div>
    </StoreShell>
  );
}

const Sec = ({ children, color = '#14532d' }) => (
  <div style={{ fontWeight: 800, fontSize: 15, color, marginBottom: 14 }}>{children}</div>
);

const Check = ({ label, checked, onChange }) => (
  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 700, cursor: 'pointer' }}>
    <input type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)}
      style={{ width: 17, height: 17, cursor: 'pointer' }} />
    {label}
  </label>
);

const ImgField = ({ label, value, field, uploading, onPick, onClear }) => (
  <Field label={label}>
    {value && (
      <img src={value} alt="" style={{ width: 190, height: 110, objectFit: 'cover', borderRadius: 9, marginBottom: 8, display: 'block' }} />
    )}
    <input type="file" accept="image/*" onChange={(e) => { onPick(field, e.target.files?.[0]); e.target.value = ''; }} />
    {uploading === field && <div style={{ fontSize: 12, color: '#14532d', marginTop: 6 }}>Uploading…</div>}
    {value && (
      <button onClick={onClear} style={{ ...btnLight, marginTop: 8, padding: '6px 12px', fontSize: 12 }}>
        Remove photo
      </button>
    )}
  </Field>
);
