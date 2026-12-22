'use client';

import { useState } from 'react';
import { adminAPI } from '@/lib/api';
import ImageUpload from '@/app/components/admin/ImageUpload';

/* Aur T-shirt design.
 *
 * ── Pehla design yahan kyun nahi hai ──
 *
 * Pehla design upar wale "T-shirt details" aur "Photos" sections
 * mein hi rehta hai, jahan wo pehle se tha. Use yahan khinch kar
 * laane ka matlab hota uske saare stock rows ki designId badalna —
 * yaani live stock par migration. Us khatre ki koi zaroorat nahi
 * thi, isliye ye panel sirf AAGE ke designs sambhalta hai.
 *
 * ── Har design ka apna stock ──
 *
 * 20 black M aur 15 gold M alag kapde hain. Isliye har design ki
 * apni size list hai, aur wo upar wale package Save se alag,
 * apne button se save hoti hai — taaki ek design ka stock bharte
 * waqt doosre ko galti se na chhue.
 */

const SIZES = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

/* Naam se id. Admin ko id dikhti nahi, par wo order aur stock se
   hamesha ke liye jud jaati hai — isliye saaf aur sthir honi
   chahiye. */
const slug = (name) =>
  String(name || '').toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

const blankDesign = () => ({
  id: '', name: '', description: '', images: [],
  isActive: false, sortOrder: 1,
  _sizes: SIZES.map((label, i) => ({ label, isActive: true, stock: 0, sortOrder: i })),
  _isNew: true,
});

export default function DesignsPanel({ eventId, packageId, pkg, onSaved }) {
  /* Pehla design (khali id) chhod kar — wo upar sambhala jaata hai */
  const existing = (pkg?.designs || []).filter((d) => d.id);

  const [draft, setDraft] = useState(null);     // jo abhi bana/badla ja raha hai
  const [busy, setBusy]   = useState(false);
  const [err, setErr]     = useState('');
  const [notes, setNotes] = useState([]);

  const startNew  = () => { setErr(''); setNotes([]); setDraft(blankDesign()); };
  const startEdit = (d) => {
    setErr(''); setNotes([]);
    setDraft({
      ...d,
      _sizes: (d.sizes || []).length
        ? d.sizes.map((s, i) => ({ ...s, sortOrder: i }))
        : SIZES.map((label, i) => ({ label, isActive: true, stock: 0, sortOrder: i })),
      _isNew: false,
    });
  };

  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));

  const addImage = (url, view) =>
    set('images', [
      ...(draft.images || []).filter((i) => (view !== 'gallery' ? i.view !== view : true)),
      { url, alt: view === 'front' ? 'Front' : view === 'back' ? 'Back' : '', view },
    ]);

  const dropImage = (url) =>
    set('images', (draft.images || []).filter((i) => i.url !== url));

  const imgOf = (view) => (draft.images || []).find((i) => i.view === view)?.url || null;

  const save = async () => {
    setErr(''); setNotes([]);

    const name = String(draft.name || '').trim();
    if (!name) { setErr('Give this design a name.'); return; }

    const id = draft.id || slug(name);
    if (!id) { setErr('That name cannot be turned into an id. Please use letters or numbers.'); return; }

    /* Do design ki ek id nahi ho sakti — warna stock aapas mein
       mil jaata aur kis design ka kitna bacha, pata hi na chalta */
    if (draft._isNew && existing.some((d) => d.id === id)) {
      setErr('A design with that name already exists. Please pick a different name.');
      return;
    }

    const anyImage = (draft.images || []).some((i) => i.url);
    const anyStock = (draft._sizes || []).some((s) => s.isActive !== false && Number(s.stock) > 0);
    if (draft.isActive) {
      if (!anyImage) { setErr('Add at least one photo before turning this design on.'); return; }
      if (!anyStock) { setErr('Add stock for at least one size before turning this design on.'); return; }
    }

    setBusy(true);

    /* Pehle config, phir stock — isi kram se. Ulta karte to naye
       design ka stock save karne ki koshish hoti jab wo design
       maujood hi nahi, aur "Design not found" aata. (Package ke
       saath yahi galti pehle ho chuki hai.) */
    const others = existing.filter((d) => d.id !== id)
      .map(({ sizes, ...rest }) => rest);     // sizes config ka hissa nahi

    const cfgRes = await adminAPI.packages.saveConfig(eventId, [{
      ...stripRuntime(pkg),
      designs: [...others, {
        id, name,
        description: draft.description || '',
        images: (draft.images || []).filter((i) => i.url),
        isActive: !!draft.isActive,
        sortOrder: Number(draft.sortOrder) || (others.length + 1),
      }],
    }]);

    if (!cfgRes.success) { setErr(cfgRes.message || 'Could not save the design'); setBusy(false); return; }

    const szRes = await adminAPI.packages.saveSizes(eventId, packageId,
      (draft._sizes || []).map((s, i) => ({
        label: s.label, isActive: s.isActive !== false,
        stock: Number(s.stock) || 0, sortOrder: i,
      })), id);

    setBusy(false);

    if (!szRes.success) {
      setErr('Saved the design, but its sizes did not save: ' +
             (szRes.message || 'unknown error') + '. Please try again.');
      await onSaved?.();
      return;
    }
    if ((szRes.problems || []).length) setNotes(szRes.problems);

    setDraft(null);
    await onSaved?.();
  };

  const remove = async (d) => {
    if (!confirm(`Remove "${d.name}"? Its stock rows stay, so nothing already sold is affected.`)) return;
    setBusy(true);
    const others = existing.filter((x) => x.id !== d.id)
      .map(({ sizes, ...rest }) => rest);
    const r = await adminAPI.packages.saveConfig(eventId, [{ ...stripRuntime(pkg), designs: others }]);
    setBusy(false);
    if (!r.success) { setErr(r.message || 'Could not remove'); return; }
    await onSaved?.();
  };

  return (
    <section className="bg-white rounded-2xl border border-gray-200 p-5 mb-5">
      <h2 className="font-bold text-gray-900 mb-1">More T-shirt designs</h2>
      <p className="text-xs text-gray-500 mb-4 leading-relaxed">
        The T-shirt above is design one. Add another here and runners will be
        able to choose between them on the kit page. Each design keeps its own
        photos and its own size-wise stock.
      </p>

      {err && (
        <div className="mb-4 rounded-xl border-2 border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {err}
        </div>
      )}
      {notes.length > 0 && (
        <div className="mb-4 rounded-xl border-2 border-amber-300 bg-amber-50 p-3">
          <p className="font-bold text-amber-900 text-sm mb-1">Saved, with a note:</p>
          <ul className="text-sm text-amber-800 list-disc pl-5 space-y-0.5">
            {notes.map((nt, i) => <li key={i}>{nt}</li>)}
          </ul>
        </div>
      )}

      {/* ── Jo designs pehle se hain ── */}
      {existing.length > 0 && (
        <div className="space-y-2 mb-4">
          {existing.map((d) => {
            const sold = (d.sizes || []).reduce((s, x) => s + (x.soldCount || 0), 0);
            const left = (d.sizes || []).reduce((s, x) => s + (x.available || 0), 0);
            return (
              <div key={d.id} className="flex items-center gap-3 rounded-xl border border-gray-200 p-3">
                <span className="w-14 h-14 rounded-lg overflow-hidden bg-gray-50 shrink-0 grid place-items-center">
                  {d.images?.[0]?.url
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={d.images[0].url} alt="" className="w-full h-full object-cover" />
                    : <span className="text-xl">👕</span>}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-gray-900 truncate">{d.name}</p>
                  <p className="text-xs text-gray-500">
                    {left} in stock · {sold} sold ·{' '}
                    <span className={d.isActive ? 'text-green-700 font-bold' : 'text-gray-400'}>
                      {d.isActive ? 'Shown to runners' : 'Hidden'}
                    </span>
                  </p>
                </div>
                <button type="button" onClick={() => startEdit(d)} disabled={busy}
                  className="px-3 py-1.5 rounded-lg border-2 border-gray-200 hover:border-gray-400 text-sm font-bold text-gray-700">
                  Edit
                </button>
                <button type="button" onClick={() => remove(d)} disabled={busy}
                  className="px-3 py-1.5 rounded-lg text-sm font-bold text-gray-400 hover:text-red-600">
                  Remove
                </button>
              </div>
            );
          })}
        </div>
      )}

      {!draft && (
        <button type="button" onClick={startNew}
          className="px-5 py-2.5 rounded-full border-2 border-gray-900 text-gray-900
                     font-bold text-sm hover:bg-gray-900 hover:text-white transition">
          + Add new T-shirt design
        </button>
      )}

      {/* ── Naya / badalne wala design ── */}
      {draft && (
        <div className="rounded-2xl border-2 border-gray-300 p-4 mt-2">
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Design name</label>
              <input
                value={draft.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder="Discipline Black/Gold"
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-gray-400"
              />
              {draft._isNew && draft.name && (
                <p className="text-xs text-gray-400 mt-1">
                  Saved as <code className="font-mono">{slug(draft.name)}</code> — this cannot be changed later.
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Description <span className="font-normal text-gray-400">(optional)</span>
              </label>
              <textarea rows={2} value={draft.description}
                onChange={(e) => set('description', e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-gray-400" />
            </div>
          </div>

          {/* Photos */}
          <p className="text-sm font-semibold text-gray-700 mt-4 mb-2">Photos</p>
          <div className="grid sm:grid-cols-2 gap-4">
            <ImageUpload label="Upload front" currentImage={imgOf('front')}
              onUpload={(url) => addImage(url, 'front')} />
            <ImageUpload label="Upload back" currentImage={imgOf('back')}
              onUpload={(url) => addImage(url, 'back')} />
          </div>
          <div className="mt-3">
            <ImageUpload label="Add another photo" onUpload={(url) => addImage(url, 'gallery')} />
          </div>

          {(draft.images || []).length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {draft.images.map((im) => (
                <div key={im.url} className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={im.url} alt="" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => dropImage(im.url)} aria-label="Remove"
                    className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 text-white text-xs leading-none">
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Sizes */}
          <p className="text-sm font-semibold text-gray-700 mt-5 mb-1">
            Sizes &amp; stock <span className="font-normal text-gray-400">(for this design only)</span>
          </p>
          <p className="text-xs text-gray-400 mb-2">
            A size needs <strong>both</strong> — on sale, and stock above 0.
          </p>
          <div className="space-y-2">
            {(draft._sizes || []).map((s, i) => {
              /* Tick lagi par stock 0 — wahi uljhan jo pehle design
                 par hoti hai. Size chalu dikhti hai par site par
                 aati nahi. */
              const onButEmpty = s.isActive !== false && !(Number(s.stock) > 0);
              return (
              <div key={s.label} className="grid grid-cols-2 sm:grid-cols-[1fr_90px_70px_70px_90px] gap-2 items-center">
                <span className="font-bold text-gray-900">
                  {s.label}
                  {onButEmpty && (
                    <span className="block sm:inline sm:ml-2 text-[11px] font-bold text-amber-700">
                      ⚠ 0 stock
                    </span>
                  )}
                </span>
                <input type="number" min={0} value={s.stock}
                  onChange={(e) => setDraft((d) => ({
                    ...d, _sizes: d._sizes.map((x, j) => (j === i ? { ...x, stock: e.target.value } : x)),
                  }))}
                  className="border-2 border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-gray-400" />
                <span className={`text-sm ${s.reserved > 0 ? 'text-amber-600 font-bold' : 'text-gray-400'}`}>
                  {s.reserved || 0} held
                </span>
                <span className="text-sm text-gray-500">{s.soldCount || 0} sold</span>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={s.isActive !== false}
                    onChange={(e) => setDraft((d) => ({
                      ...d, _sizes: d._sizes.map((x, j) => (j === i ? { ...x, isActive: e.target.checked } : x)),
                    }))}
                    className="w-4 h-4" />
                  <span className="text-gray-500">On sale</span>
                </label>
              </div>
              );
            })}
          </div>

          <label className="flex items-start gap-3 mt-5 cursor-pointer">
            <input type="checkbox" checked={!!draft.isActive}
              onChange={(e) => set('isActive', e.target.checked)} className="w-5 h-5 mt-0.5" />
            <span>
              <span className="font-bold text-gray-900">Show this design to runners</span>
              <span className="block text-sm text-gray-500 mt-0.5">
                Needs at least one photo and stock on at least one size.
              </span>
            </span>
          </label>

          <div className="flex gap-3 mt-5">
            <button type="button" onClick={save} disabled={busy}
              className="flex-1 bg-gray-900 hover:bg-black disabled:bg-gray-300 text-white font-bold py-3 rounded-xl">
              {busy ? 'Saving…' : 'Save design'}
            </button>
            <button type="button" onClick={() => { setDraft(null); setErr(''); }} disabled={busy}
              className="px-6 border-2 border-gray-200 hover:border-gray-400 rounded-xl font-bold text-gray-600">
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

/* Server se aaye package par kuch field sirf dikhane ke liye hote
   hain (sold, designs[].sizes). Unhe wapas bhejna bekaar hai aur
   schema mein hain bhi nahi — isliye chhaant dete hain. */
function stripRuntime(pkg) {
  const { sold, designs, sizes, ...rest } = pkg || {};
  return rest;
}
