'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminAPI } from '@/lib/api';
import { Card, Field, input, btnPrimary, btnLight } from '../StoreShell';

const BLANK = {
  name: '', shortDesc: '', longDesc: '', categories: [],
  images: [], featuredImage: '',
  price: 0, mrp: '', sku: '', stock: 0, unit: '', weightGm: 0,
  variants: [], lowStockAt: 5,
  ingredients: '', sourceRegion: '', storage: '', shelfLife: '',
  fssaiNumber: '', gstHsnCode: '', sellerName: '', sellerAddress: '',
  packerName: '', packerAddress: '', countryOrigin: 'India',
  isPublished: false, isFeatured: false, isBestSeller: false, isNewArrival: false,
  sortOrder: 0,
  shippingNote: '', returnNote: '', isReturnable: false,
  seoTitle: '', seoDescription: '',
};

export default function ProductForm({ productId }) {
  const router = useRouter();
  const [form, setForm] = useState({ ...BLANK });
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(Boolean(productId));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [useVariants, setUseVariants] = useState(false);
  const [showLegal, setShowLegal] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    adminAPI.store.categories.list().then((r) => setCats(r?.categories || []));

    if (!productId) return;
    adminAPI.store.products.get(productId).then((r) => {
      if (r?.success === false) { alert(r.message); router.push('/admin/store/products'); return; }
      const p = r.product;
      setForm({
        ...BLANK,
        ...p,
        mrp: p.mrp ?? '',
        categories: (p.categories || []).map((c) => c._id || c),
      });
      setUseVariants((p.variants || []).length > 0);
      setLoading(false);
    });
  }, [productId]);

  /* ── Photos ── */
  const addImage = async (file) => {
    if (!file) return;
    setUploading(true);
    const res = await adminAPI.store.products.uploadImage(file);
    setUploading(false);

    if (res?.success === false || !res?.url) {
      alert('Photo upload failed — ' + (res?.message || 'please try again'));
      return;
    }
    setForm((f) => ({
      ...f,
      images: [...(f.images || []), { url: res.url, alt: '' }],
      featuredImage: f.featuredImage || res.url,   // pehli photo khud featured
    }));
  };

  const removeImage = (url) =>
    setForm((f) => ({
      ...f,
      images: f.images.filter((i) => i.url !== url),
      featuredImage: f.featuredImage === url ? (f.images.find((i) => i.url !== url)?.url || '') : f.featuredImage,
    }));

  /* ── Variants ── */
  const addVariant = () =>
    setForm((f) => ({ ...f, variants: [...f.variants, { label: '', price: 0, mrp: '', stock: 0, sku: '', weightGm: 0, isActive: true, reserved: 0, soldCount: 0 }] }));

  const setVariant = (i, k, v) =>
    setForm((f) => ({ ...f, variants: f.variants.map((x, j) => (j === i ? { ...x, [k]: v } : x)) }));

  const removeVariant = (i) =>
    setForm((f) => ({ ...f, variants: f.variants.filter((_, j) => j !== i) }));

  /* ── Save ── */
  const save = async () => {
    if (!form.name.trim()) { alert('Please enter a product name'); return; }

    if (useVariants) {
      if (form.variants.length === 0) { alert('Add at least one size or pack, or switch options off.'); return; }
      const bad = form.variants.findIndex((v) => !String(v.label).trim() || Number(v.price) <= 0);
      if (bad >= 0) { alert(`Pack size #${bad + 1} needs both a label and a price`); return; }
    } else if (Number(form.price) <= 0) {
      alert('Please enter a price');
      return;
    }

    const payload = {
      ...form,
      mrp: form.mrp === '' ? null : Number(form.mrp),
      variants: useVariants
        ? form.variants.map((v) => ({ ...v, mrp: v.mrp === '' ? null : Number(v.mrp) }))
        : [],
    };

    setSaving(true);
    const res = productId
      ? await adminAPI.store.products.update(productId, payload)
      : await adminAPI.store.products.create(payload);
    setSaving(false);

    if (res?.success === false) { alert('Could not save — ' + res.message); return; }
    router.push('/admin/store/products');
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>Loading…</div>;

  return (
    <>
      {/* ── Basic ── */}
      <Card>
        <Section>Product details</Section>

        <Field label="Name *" hint="For example: Premium Trail Tee">
          <input style={input} value={form.name} onChange={(e) => set('name', e.target.value)} />
        </Field>

        <Field label="One-line description" hint="Shown on the card">
          <input style={input} value={form.shortDesc} onChange={(e) => set('shortDesc', e.target.value)} />
        </Field>

        <Field label="Full description">
          <textarea style={{ ...input, minHeight: 110, resize: 'vertical' }} value={form.longDesc}
            onChange={(e) => set('longDesc', e.target.value)} />
        </Field>

        <Field label="Category" hint={cats.length === 0 ? '⚠️ Create a category first' : 'You can pick more than one'}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {cats.map((c) => {
              const on = form.categories.includes(c._id);
              return (
                <button key={c._id} type="button"
                  onClick={() => set('categories', on ? form.categories.filter((x) => x !== c._id) : [...form.categories, c._id])}
                  style={{
                    padding: '7px 14px', borderRadius: 100, fontSize: 12.5, fontWeight: 700, cursor: 'pointer',
                    fontFamily: 'inherit',
                    background: on ? '#14532d' : '#fff', color: on ? '#fff' : '#374151',
                    border: `1.5px solid ${on ? '#14532d' : '#e5e7eb'}`,
                  }}>
                  {c.name}
                </button>
              );
            })}
          </div>
        </Field>
      </Card>

      {/* ── Photos ── */}
      <Card>
        <Section>Photos</Section>

        {form.images?.length > 0 && (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            {form.images.map((img) => {
              const isFeatured = form.featuredImage === img.url;
              return (
                <div key={img.url} style={{ position: 'relative' }}>
                  <img src={img.url} alt=""
                    style={{
                      width: 108, height: 108, objectFit: 'cover', borderRadius: 10, display: 'block',
                      border: isFeatured ? '3px solid #14532d' : '3px solid transparent',
                    }} />
                  <button type="button" onClick={() => removeImage(img.url)}
                    style={{ position: 'absolute', top: 4, right: 4, width: 24, height: 24, borderRadius: '50%', border: 'none', background: '#dc2626', color: '#fff', cursor: 'pointer', fontSize: 13 }}>
                    ×
                  </button>
                  <button type="button" onClick={() => set('featuredImage', img.url)}
                    style={{
                      display: 'block', width: '100%', marginTop: 5, padding: '4px 0', borderRadius: 6,
                      border: 'none', cursor: 'pointer', fontSize: 10.5, fontWeight: 700, fontFamily: 'inherit',
                      background: isFeatured ? '#14532d' : '#f3f4f6', color: isFeatured ? '#fff' : '#6b7280',
                    }}>
                    {isFeatured ? 'MAIN' : 'Make main'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <input type="file" accept="image/*" onChange={(e) => { addImage(e.target.files?.[0]); e.target.value = ''; }} />
        {uploading && <div style={{ fontSize: 12, color: '#14532d', marginTop: 6 }}>Uploading…</div>}
        <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 6 }}>
          Photos are resized automatically — large files are fine.
        </div>
      </Card>

      {/* ── Price and stock ── */}
      <Card>
        <Section>Price and stock</Section>

        <label style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13.5, fontWeight: 700, marginBottom: 14, cursor: 'pointer' }}>
          <input type="checkbox" checked={useVariants} onChange={(e) => setUseVariants(e.target.checked)}
            style={{ width: 17, height: 17, cursor: 'pointer' }} />
          Alag-alag pack sizes hain (250g / 500g / 1kg)
        </label>

        {!useVariants ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 12 }}>
            <Field label="Price (₹) *">
              <input type="number" style={input} value={form.price}
                onChange={(e) => set('price', Number(e.target.value) || 0)} />
            </Field>
            <Field label="MRP (₹)" hint="Only shown when higher than the price">
              <input type="number" style={input} value={form.mrp}
                onChange={(e) => set('mrp', e.target.value)} />
            </Field>
            <Field label="Stock">
              <input type="number" style={input} value={form.stock}
                onChange={(e) => set('stock', Number(e.target.value) || 0)} />
            </Field>
            <Field label="Unit" hint="500 g, 1 L">
              <input style={input} value={form.unit} onChange={(e) => set('unit', e.target.value)} />
            </Field>
            <Field label="Weight (gram)" hint="For shipping">
              <input type="number" style={input} value={form.weightGm}
                onChange={(e) => set('weightGm', Number(e.target.value) || 0)} />
            </Field>
            <Field label="SKU">
              <input style={input} value={form.sku} onChange={(e) => set('sku', e.target.value)} />
            </Field>
          </div>
        ) : (
          <>
            {form.variants.map((v, i) => {
              /* `reserved` aur `soldCount` sirf DIKHANE ke liye hain.
                 Form inhe bhejta hi nahi — server apni asli ginti
                 khud chipkata hai. Isliye koi input nahi, sirf
                 padhne ko. */
              const held = Number(v.reserved) || 0;
              const sold = Number(v.soldCount) || 0;
              const left = Math.max(0, (Number(v.stock) || 0) - held);
              const locked = held > 0 || sold > 0;

              return (
              <div key={v._id || i} style={{ background: '#f9fafb', borderRadius: 10, padding: 12, marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, fontSize: 12.5, color: '#14532d' }}>
                    {v.label ? v.label : `Option #${i + 1}`}
                  </span>

                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: '#374151', cursor: 'pointer' }}>
                    <input type="checkbox" checked={v.isActive !== false}
                      onChange={(e) => setVariant(i, 'isActive', e.target.checked)} />
                    On sale
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      /* Jo bika hai ya roka hua hai use hatane nahi
                         dete — server bhi mana karta hai, par yahan
                         rok dena behtar hai taaki admin form bhar
                         kar Save par error na khaye. */
                      if (held > 0) {
                        alert(`${v.label || 'This option'} cannot be removed — ${held} ${held === 1 ? 'piece is' : 'pieces are'} held in a checkout right now.`);
                        return;
                      }
                      if (sold > 0) {
                        alert(`${v.label || 'This option'} has been sold ${sold} ${sold === 1 ? 'time' : 'times'}, so it cannot be removed.\n\nUntick "On sale" instead — old orders will still make sense.`);
                        return;
                      }
                      removeVariant(i);
                    }}
                    style={{
                      background: 'none', border: 'none', fontWeight: 700, fontSize: 12,
                      cursor: locked ? 'not-allowed' : 'pointer',
                      color: locked ? '#d1d5db' : '#dc2626',
                    }}
                    title={locked ? 'Sold or held — switch it off instead' : 'Remove'}
                  >
                    Remove
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(110px,1fr))', gap: 10 }}>
                  <Field label="Size / pack *"><input style={input} placeholder="M  ·  500 g" value={v.label}
                    onChange={(e) => setVariant(i, 'label', e.target.value)} /></Field>
                  <Field label="Price ₹ *"><input type="number" style={input} value={v.price}
                    onChange={(e) => setVariant(i, 'price', Number(e.target.value) || 0)} /></Field>
                  <Field label="MRP ₹"><input type="number" style={input} value={v.mrp}
                    onChange={(e) => setVariant(i, 'mrp', e.target.value)} /></Field>
                  <Field label="Stock"><input type="number" style={input} value={v.stock}
                    onChange={(e) => setVariant(i, 'stock', Number(e.target.value) || 0)} /></Field>
                  <Field label="Weight (g)"><input type="number" style={input} value={v.weightGm}
                    onChange={(e) => setVariant(i, 'weightGm', Number(e.target.value) || 0)} /></Field>
                </div>

                {/* Asli ginti — server se. Admin ko pata chale ki
                    "stock 10" ka matlab 10 bech sakte hain ya nahi. */}
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 10, paddingTop: 10, borderTop: '1px solid #eef0f2', fontSize: 12 }}>
                  <span><strong style={{ color: left > 0 ? '#15803d' : '#b91c1c' }}>{left}</strong>
                    <span style={{ color: '#9ca3af' }}> can be sold now</span></span>
                  {held > 0 && (
                    <span><strong style={{ color: '#b45309' }}>{held}</strong>
                      <span style={{ color: '#9ca3af' }}> held in a checkout</span></span>
                  )}
                  <span><strong style={{ color: '#374151' }}>{sold}</strong>
                    <span style={{ color: '#9ca3af' }}> sold</span></span>
                </div>

                {v.isActive === false && (
                  <div style={{ fontSize: 11.5, color: '#92400e', marginTop: 8 }}>
                    ⚠ Switched off — shoppers will not see this option.
                  </div>
                )}
                {v.isActive !== false && left <= 0 && (
                  <div style={{ fontSize: 11.5, color: '#92400e', marginTop: 8 }}>
                    ⚠ Nothing left — shoppers will see this option as sold out.
                  </div>
                )}
              </div>
              );
            })}
            <button type="button" onClick={addVariant} style={btnLight}>+ Add a size or pack</button>

            <div style={{ fontSize: 11.5, color: '#9ca3af', marginTop: 8, lineHeight: 1.6 }}>
              Each option keeps its own stock. &ldquo;Held in a checkout&rdquo; is
              someone paying right now — that is released automatically after
              20 minutes if the payment never completes. The plain
              <strong> Stock</strong> field above is not used while options exist.
            </div>
          </>
        )}

        <Field label="Low stock alert" hint="Flagged on the dashboard at or below this">
          <input type="number" style={{ ...input, maxWidth: 120 }} value={form.lowStockAt}
            onChange={(e) => set('lowStockAt', Number(e.target.value) || 0)} />
        </Field>
      </Card>

      {/* ── Khane ki jaankari ── */}
      <Card>
        <Section>More details</Section>
        <Field label="Ingredients">
          <input style={input} value={form.ingredients} onChange={(e) => set('ingredients', e.target.value)} />
        </Field>
        <Field label="Where it comes from" hint="For example: Chamoli, Uttarakhand">
          <input style={input} value={form.sourceRegion} onChange={(e) => set('sourceRegion', e.target.value)} />
        </Field>
        <Field label="How to store">
          <input style={input} value={form.storage} onChange={(e) => set('storage', e.target.value)} />
        </Field>
        <Field label="Shelf life">
          <input style={input} value={form.shelfLife} onChange={(e) => set('shelfLife', e.target.value)} />
        </Field>
      </Card>

      {/* ── Kanooni ── */}
      <Card style={{ background: '#fffbeb', border: '1px solid #fcd34d' }}>
        <button type="button" onClick={() => setShowLegal(!showLegal)}
          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', width: '100%' }}>
          <div style={{ fontWeight: 800, fontSize: 14, color: '#92400e' }}>
            {showLegal ? '▾' : '▸'} Legal details (FSSAI, GST) — can be filled in later
          </div>
        </button>

        {!showLegal && (
          <div style={{ fontSize: 12.5, color: '#a16207', marginTop: 8, lineHeight: 1.65 }}>
            Left empty, this section does not appear on the product page at all — nothing
            untrue is shown. Fill it in when the licence arrives and it appears by itself.
          </div>
        )}

        {showLegal && (
          <div style={{ marginTop: 14 }}>
            <Field label="FSSAI License Number"><input style={input} value={form.fssaiNumber}
              onChange={(e) => set('fssaiNumber', e.target.value)} /></Field>
            <Field label="HSN Code (GST)"><input style={input} value={form.gstHsnCode}
              onChange={(e) => set('gstHsnCode', e.target.value)} /></Field>
            <Field label="Marketed by (naam)"><input style={input} value={form.sellerName}
              onChange={(e) => set('sellerName', e.target.value)} /></Field>
            <Field label="Marketed by (pata)"><input style={input} value={form.sellerAddress}
              onChange={(e) => set('sellerAddress', e.target.value)} /></Field>
            <Field label="Packed by (naam)"><input style={input} value={form.packerName}
              onChange={(e) => set('packerName', e.target.value)} /></Field>
            <Field label="Packed by (pata)"><input style={input} value={form.packerAddress}
              onChange={(e) => set('packerAddress', e.target.value)} /></Field>
            <Field label="Country of Origin"><input style={input} value={form.countryOrigin}
              onChange={(e) => set('countryOrigin', e.target.value)} /></Field>
          </div>
        )}
      </Card>

      {/* ── Shipping / return ── */}
      <Card>
        <Section>Shipping and returns</Section>
        <Field label="Shipping note for this product">
          <input style={input} value={form.shippingNote} onChange={(e) => set('shippingNote', e.target.value)} />
        </Field>
        <Check label="This product can be returned" checked={form.isReturnable}
          onChange={(v) => set('isReturnable', v)} />
        {form.isReturnable && (
          <Field label="Return conditions"><input style={input} value={form.returnNote}
            onChange={(e) => set('returnNote', e.target.value)} /></Field>
        )}
      </Card>

      {/* ── Dikhna ── */}
      <Card>
        <Section>On the website</Section>
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginBottom: 14 }}>
          <Check label="Publish (publish)" checked={form.isPublished} onChange={(v) => set('isPublished', v)} />
          <Check label="Featured" checked={form.isFeatured} onChange={(v) => set('isFeatured', v)} />
          <Check label="Best seller" checked={form.isBestSeller} onChange={(v) => set('isBestSeller', v)} />
          <Check label="New arrival" checked={form.isNewArrival} onChange={(v) => set('isNewArrival', v)} />
        </div>
        <Field label="Order" hint="Lower number first">
          <input type="number" style={{ ...input, maxWidth: 120 }} value={form.sortOrder}
            onChange={(e) => set('sortOrder', Number(e.target.value) || 0)} />
        </Field>
      </Card>

      {/* ── Save bar ── */}
      <div style={{
        position: 'sticky', bottom: 0, background: '#fff', padding: 14,
        borderRadius: 14, boxShadow: '0 -4px 16px rgba(0,0,0,.08)',
        display: 'flex', gap: 10, flexWrap: 'wrap',
      }}>
        <button onClick={save} disabled={saving} style={{ ...btnPrimary, flex: 1, minWidth: 150 }}>
          {saving ? 'Saving…' : productId ? '✓ Update' : '✓ Create product'}
        </button>
        <button onClick={() => router.push('/admin/store/products')} style={btnLight}>Cancel</button>
      </div>
    </>
  );
}

const Section = ({ children }) => (
  <div style={{ fontWeight: 800, fontSize: 15, color: '#14532d', marginBottom: 14 }}>{children}</div>
);

const Check = ({ label, checked, onChange }) => (
  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)}
      style={{ width: 17, height: 17, cursor: 'pointer' }} />
    {label}
  </label>
);
