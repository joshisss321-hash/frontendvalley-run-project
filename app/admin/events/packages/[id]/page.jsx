'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { adminAPI } from '@/lib/api';
import ImageUpload from '@/app/components/admin/ImageUpload';
import ReviewsPanel from './ReviewsPanel';
import DesignsPanel from './DesignsPanel';
import SalesPanel from './SalesPanel';

/* Event ka Medal + T-Shirt package yahan se set hota hai.
 *
 * Alag page isliye, event form mein nahi:
 *
 * Event ka edit form sirf apne list kiye hue fields bhejta hai. Agar
 * packages wahan se jaate, to kabhi purane form se save karne par wo
 * chup-chaap mit sakte the. Alag page se sirf `packages` jaata hai
 * aur baaki event ko koi haath nahi lagta.
 *
 * Doosri baat: size ki GINTI event ke saath save nahi ho sakti. Uski
 * apni endpoint hai, kyunki ginti atomic honi chahiye aur `reserved`
 * (abhi chal rahe payments ki rok) ko kabhi overwrite nahi karna.
 */

const PKG_ID = 'medal-tshirt';

const blank = () => ({
  id: PKG_ID,
  kind: 'medal_tshirt',
  compareAtPrice: '',
  label: 'Medal + Premium T-Shirt',
  badge: 'PREMIUM RACE KIT',
  description: '',
  price: '',
  isActive: false,
  sortOrder: 1,
  requiresSize: true,
  product: {
    title: '', description: '', fabric: '', care: '',
    colours: [], sizeChartImage: '', images: [],
  },
});

const DEFAULT_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

export default function EventPackagesPage() {
  const { id } = useParams();
  const router  = useRouter();

  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [err, setErr]           = useState('');
  const [notes, setNotes]       = useState([]);

  const [featureOn, setFeatureOn]   = useState(false);
  const [medalPrice, setMedalPrice] = useState(0);
  const [pkg, setPkg]   = useState(blank());
  /* Server se aaya package jyon ka tyon — DesignsPanel ko wahi
     chahiye, kyunki `pkg` form ki state hai aur usme designs ki
     runtime jaankari (stock, sold) nahi hoti. */
  const [serverPkg, setServerPkg] = useState(null);
  const [sizes, setSizes] = useState([]);
  const [sold, setSold]   = useState(0);

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  const load = async () => {
    setLoading(true);
    const r = await adminAPI.packages.get(id);
    if (!r.success) {
      /* "Route not found" ka matlab yahan ek hi hota hai: frontend
         deploy ho gaya par backend abhi purana chal raha hai. Wo
         message dikhana bekaar hai — banda samjhega kuch toot gaya.
         Saaf likh dete hain ki kya karna hai. */
      const notDeployed = /route not found/i.test(r.message || '');
      setErr(
        notDeployed
          ? 'The server does not have this feature yet. Deploy the backend on Render, then open this page again.'
          : (r.message || 'Could not load')
      );
      setLoading(false);
      return;
    }

    setFeatureOn(!!r.featureEnabled);
    setMedalPrice(Number(r.medalOnlyPrice) || 0);

    const found = (r.packages || []).find((p) => p.id === PKG_ID);
    setServerPkg(found || null);
    if (found) {
      setPkg({
        ...blank(), ...found,
        compareAtPrice: found.compareAtPrice || '',
        product: { ...blank().product, ...(found.product || {}) },
      });
      setSizes((found.sizes || []).map((s) => ({ ...s })));
      setSold(found.sold || 0);
    } else {
      setPkg(blank());
      setSizes(DEFAULT_SIZES.map((label, i) => ({
        label, isActive: true, stock: 0, reserved: 0, soldCount: 0, sortOrder: i,
      })));
    }
    setLoading(false);
  };

  const setP  = (k, v) => setPkg((p) => ({ ...p, [k]: v }));
  const setPr = (k, v) => setPkg((p) => ({ ...p, product: { ...p.product, [k]: v } }));

  /* ── Photo ──
     Front aur Back alag se, kyunki runner ko dono dekhne hote hain.
     Baaki koi bhi photo gallery mein jaati hai. */
  const addImage = (url, view) =>
    setPr('images', [
      ...(pkg.product.images || []).filter((i) => view !== 'gallery' ? i.view !== view : true),
      { url, alt: view === 'front' ? 'Front' : view === 'back' ? 'Back' : '', view },
    ]);

  const dropImage = (url) =>
    setPr('images', (pkg.product.images || []).filter((i) => i.url !== url));

  const imgOf = (view) => (pkg.product.images || []).find((i) => i.view === view)?.url || null;

  const save = async () => {
    setErr(''); setNotes([]);

    const price = Number(pkg.price) || 0;
    const anyImage = (pkg.product.images || []).some((i) => i.url);
    const anyStock = sizes.some((s) => s.isActive !== false && Number(s.stock) > 0);

    /* Live karne se pehle teen cheezein zaroori hain. Ye rok isliye
       hai ki aadha-adhoora package dikhe aur checkout par mana ho —
       isse bura kuch nahi. (Server bhi yahi jaanchta hai; ye sirf
       pehle bata deta hai.) */
    if (pkg.isActive) {
      if (price < 1)   { setErr('Set a price before turning this on.'); return; }
      if (!anyImage)   { setErr('Add at least one photo before turning this on. Runners should see what they are buying.'); return; }
      if (!anyStock)   { setErr('Add stock for at least one size before turning this on.'); return; }
    }

    setSaving(true);

    /* ── Pehle CONFIG, phir sizes ──────────────────────────
       Pehle ulta tha — sizes pehle — is soch se ki sizes fail ho
       to package live na ho. Wo soch galat nikli: pehli baar
       package hota hi nahi, to sizes wala route use dhoondh nahi
       paata aur "Package not found" de deta tha. Save kuch bhi
       nahi hota tha.

       Ab config pehle. Isse koi khatra nahi hai: bina size rows
       ke package public par `buyable` nahi hota aur checkout bhi
       saaf mana kar deta hai. Yaani sizes fail ho bhi jaayein to
       bikega nahi. */
    /* ⚠️ `designs`, `sizes` aur `sold` yahan se NAHI jaate.

       Pehle `{...pkg}` poora bhej dete the. Us pkg mein backend ka
       banaya hua synthetic "design 1" hota hai jiski id KHALI hai
       (wo `product` se banta hai, DB mein alag se hota hi nahi).
       Use wapas bhejte hi schema mana kar deta tha:

         Validation failed: packages.0.designs.0.id: Path 'id' is required.

       Ye page designs ka maalik hai hi nahi — unhe DesignsPanel
       apne Save se sambhalta hai, aur wahan `stripRuntime` yahi
       kaam pehle se karta hai. `sizes` aur `sold` bhi runtime ke
       hain, config ke nahi.

       Chhodne ka matlab mitana nahi: jo field update mein nahi
       jaata, Mongoose use waise hi rehne deta hai. */
    const { designs, sizes: _pkgSizes, sold, ...pkgConfig } = pkg;

    const cfg = await adminAPI.packages.saveConfig(id, [{
      ...pkgConfig,
      price,
      compareAtPrice: Number(pkg.compareAtPrice) || 0,
      sortOrder: 1,
      requiresSize: true,
      product: {
        ...pkg.product,
        colours: (pkg.product.colours || []).filter(Boolean),
      },
    }]);

    if (!cfg.success) { setErr(cfg.message || 'Could not save'); setSaving(false); return; }

    const sz = await adminAPI.packages.saveSizes(id, PKG_ID, sizes.map((s, i) => ({
      label: s.label, isActive: s.isActive !== false,
      stock: Number(s.stock) || 0, sortOrder: i,
    })));

    setSaving(false);

    if (!sz.success) {
      /* Config bach gayi, sizes nahi — isliye saaf batao ki aadha
         kaam hua hai, warna banda sochega sab save ho gaya */
      setErr('Saved the package, but the sizes did not save: ' +
             (sz.message || 'unknown error') + '. Please try again.');
      await load();
      return;
    }
    if ((sz.problems || []).length) setNotes(sz.problems);

    await load();
  };

  if (loading) {
    return <div className="p-10 text-gray-500">Loading…</div>;
  }

  const kitPrice = Number(pkg.price) || 0;
  const extra    = kitPrice > 0 && medalPrice > 0 ? kitPrice - medalPrice : 0;

  return (
    <div className="max-w-3xl mx-auto p-6 sm:p-10">
      <button
        onClick={() => router.push('/admin/events')}
        className="text-sm text-gray-500 hover:text-gray-800 mb-4"
      >
        ← Back to events
      </button>

      <h1 className="text-2xl font-extrabold text-gray-900">Medal + T-Shirt package</h1>
      <p className="text-sm text-gray-500 mt-1 mb-6">
        An optional second package on the registration page. Medal Only
        always stays available.
      </p>

      {/* ── Master switch ki haalat ── */}
      {!featureOn && (
        <div className="mb-6 rounded-xl border-2 border-amber-300 bg-amber-50 p-4">
          <p className="font-bold text-amber-900 text-sm">
            The package feature is switched off on the server
          </p>
          <p className="text-sm text-amber-800 mt-1 leading-relaxed">
            You can fill everything in and save it here — nothing will show
            to runners until <code className="font-mono text-xs bg-amber-100 px-1 rounded">
            EVENT_TSHIRT_PACKAGE_ENABLED</code> is set to <strong>true</strong> on
            Render. That is deliberate: set the price, photos and stock first,
            then switch it on.
          </p>
        </div>
      )}

      {err && (
        <div className="mb-5 rounded-xl border-2 border-red-300 bg-red-50 p-4 text-sm text-red-800">
          {err}
        </div>
      )}

      {notes.length > 0 && (
        <div className="mb-5 rounded-xl border-2 border-amber-300 bg-amber-50 p-4">
          <p className="font-bold text-amber-900 text-sm mb-1">Saved, with a note:</p>
          <ul className="text-sm text-amber-800 list-disc pl-5 space-y-0.5">
            {notes.map((nt, i) => <li key={i}>{nt}</li>)}
          </ul>
        </div>
      )}

      {/* ══ Price ══ */}
      <section className="bg-white rounded-2xl border border-gray-200 p-5 mb-5">
        <h2 className="font-bold text-gray-900 mb-3">Price</h2>

        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Full package price (₹)
        </label>
        <input
          type="number"
          value={pkg.price}
          onChange={(e) => setP('price', e.target.value)}
          placeholder="949"
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:border-gray-400 outline-none"
        />
        <p className="text-xs text-gray-500 mt-2 leading-relaxed">
          This is the whole amount a runner pays — not an add-on. Medal Only is
          currently <strong>₹{medalPrice}</strong>
          {extra > 0 && <>, so this is <strong>₹{extra} more</strong></>}
          {extra < 0 && <> — which is <strong>cheaper than Medal Only</strong>. Check that.</>}
          .
        </p>
        <p className="text-xs text-gray-400 mt-1 leading-relaxed">
          Coupons and referral codes apply to the medal part (₹{medalPrice}) only,
          not to the T-shirt.
        </p>

        {/* ── Kaata hua daam ──
            Khali rehna hi default hai. Mann se number daal kar
            "SAVE ₹300" dikhana misleading pricing hai — isliye
            yahan saaf likha hai ki kab bharna hai. */}
        <div className="mt-5 pt-4 border-t border-gray-100">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Reference price to show crossed out{' '}
            <span className="font-normal text-gray-400">(optional)</span>
          </label>
          <input
            type="number"
            value={pkg.compareAtPrice}
            onChange={(e) => setP('compareAtPrice', e.target.value)}
            placeholder="Leave blank"
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-gray-400"
          />
          {Number(pkg.compareAtPrice) > 0 && Number(pkg.compareAtPrice) <= (Number(pkg.price) || 0) ? (
            <p className="text-xs text-red-600 mt-2 font-semibold">
              This must be higher than ₹{Number(pkg.price) || 0} to make sense. It will not be shown.
            </p>
          ) : Number(pkg.compareAtPrice) > 0 ? (
            <p className="text-xs text-gray-600 mt-2">
              Runners will see <s>₹{Number(pkg.compareAtPrice)}</s> ₹{Number(pkg.price) || 0} and
              {' '}<strong>SAVE ₹{Number(pkg.compareAtPrice) - (Number(pkg.price) || 0)}</strong>.
            </p>
          ) : null}
          <p className="text-xs text-gray-400 mt-2 leading-relaxed">
            Only fill this in if the kit was genuinely sold at that price before,
            or it is your supplier&apos;s real MRP. A made-up crossed-out price is
            misleading pricing — and runners notice. Left blank, nothing is
            crossed out and the card simply says the T-shirt costs
            ₹{Math.max(0, (Number(pkg.price) || 0) - medalPrice)} more than Medal Only.
          </p>
        </div>
      </section>

      {/* ══ What runners see ══ */}
      <section className="bg-white rounded-2xl border border-gray-200 p-5 mb-5">
        <h2 className="font-bold text-gray-900 mb-3">What runners see</h2>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Package name</label>
            <input
              value={pkg.label}
              onChange={(e) => setP('label', e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Badge <span className="font-normal text-gray-400">(small tag on the card)</span>
            </label>
            <input
              value={pkg.badge}
              onChange={(e) => setP('badge', e.target.value)}
              placeholder="PREMIUM RACE KIT"
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              One-line description
            </label>
            <input
              value={pkg.description}
              onChange={(e) => setP('description', e.target.value)}
              placeholder="Your finisher medal plus a premium event T-shirt."
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-gray-400"
            />
          </div>
        </div>
      </section>

      {/* ══ T-shirt details ══ */}
      <section className="bg-white rounded-2xl border border-gray-200 p-5 mb-5">
        <h2 className="font-bold text-gray-900 mb-1">T-shirt details</h2>
        <p className="text-xs text-gray-500 mb-4 leading-relaxed">
          Anything you leave blank is simply not shown. Only fill in what you
          can confirm with your supplier — a wrong fabric or GSM claim comes
          back as returns.
        </p>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">T-shirt name</label>
            <input
              value={pkg.product.title}
              onChange={(e) => setPr('title', e.target.value)}
              placeholder="Valley Run Event Tee"
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={pkg.product.description}
              onChange={(e) => setPr('description', e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-gray-400"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Fabric <span className="font-normal text-gray-400">(optional)</span>
              </label>
              <input
                value={pkg.product.fabric}
                onChange={(e) => setPr('fabric', e.target.value)}
                placeholder="Leave blank if unsure"
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-gray-400"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Care <span className="font-normal text-gray-400">(optional)</span>
              </label>
              <input
                value={pkg.product.care}
                onChange={(e) => setPr('care', e.target.value)}
                placeholder="Machine wash cold"
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-gray-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Colours <span className="font-normal text-gray-400">(comma separated, optional)</span>
            </label>
            <input
              value={(pkg.product.colours || []).join(', ')}
              onChange={(e) => setPr('colours', e.target.value.split(',').map((c) => c.trim()))}
              placeholder="Black, White"
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-gray-400"
            />
          </div>
        </div>
      </section>

      {/* ══ Photos ══ */}
      <section className="bg-white rounded-2xl border border-gray-200 p-5 mb-5">
        <h2 className="font-bold text-gray-900 mb-1">Photos</h2>
        <p className="text-xs text-gray-500 mb-4">
          At least one photo is required before this package can go live.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">Front</p>
            <ImageUpload
              label="Upload front"
              currentImage={imgOf('front')}
              onUpload={(url) => addImage(url, 'front')}
            />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">Back</p>
            <ImageUpload
              label="Upload back"
              currentImage={imgOf('back')}
              onUpload={(url) => addImage(url, 'back')}
            />
          </div>
        </div>

        <div className="mt-4">
          <p className="text-sm font-semibold text-gray-700 mb-2">
            More photos <span className="font-normal text-gray-400">(optional)</span>
          </p>
          <ImageUpload label="Add a photo" onUpload={(url) => addImage(url, 'gallery')} />

          {(pkg.product.images || []).length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {pkg.product.images.map((im) => (
                <div key={im.url} className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={im.url} alt={im.alt || ''} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => dropImage(im.url)}
                    aria-label="Remove"
                    className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 text-white text-xs leading-none"
                  >
                    ×
                  </button>
                  {im.view !== 'gallery' && (
                    <span className="absolute bottom-0 inset-x-0 bg-black/70 text-white text-[9px] text-center py-0.5">
                      {im.view}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4">
          <p className="text-sm font-semibold text-gray-700 mb-2">
            Size chart <span className="font-normal text-gray-400">(optional)</span>
          </p>
          <ImageUpload
            label="Upload size chart"
            currentImage={pkg.product.sizeChartImage || null}
            onUpload={(url) => setPr('sizeChartImage', url)}
          />
        </div>
      </section>

      {/* ══ Sizes & stock ══ */}
      <section className="bg-white rounded-2xl border border-gray-200 p-5 mb-5">
        <h2 className="font-bold text-gray-900 mb-1">Sizes &amp; stock</h2>
        <p className="text-xs text-gray-500 mb-4 leading-relaxed">
          A size shows to runners only when it is <strong>on sale</strong> and
          has <strong>stock above 0</strong> — ticking the box on its own is not
          enough. Stock drops only after a payment actually succeeds.
          &ldquo;Held&rdquo; is runners who are paying right now — those are
          released automatically after 20 minutes if the payment never
          completes.
        </p>

        <div className="space-y-2">
          <div className="hidden sm:grid grid-cols-[1fr_90px_70px_70px_80px] gap-2 text-xs font-bold text-gray-400 px-1">
            <span>Size</span><span>Stock</span><span>Held</span><span>Sold</span><span>On sale</span>
          </div>

          {sizes.map((s, i) => {
            /* Tick lagi hai par stock 0 — ye sabse aam uljhan hai.
               Admin ko lagta hai size chalu kar di, aur site par wo
               phir bhi nahi dikhti. Pehle UI iske baare mein kuch
               bolti hi nahi thi. */
            const onButEmpty = s.isActive !== false && !(Number(s.stock) > 0);
            return (
            <div key={s.label} className="grid grid-cols-2 sm:grid-cols-[1fr_90px_70px_70px_80px] gap-2 items-center">
              <span className="font-bold text-gray-900">
                {s.label}
                {onButEmpty && (
                  <span className="block sm:inline sm:ml-2 text-[11px] font-bold text-amber-700">
                    ⚠ 0 stock — runners will not see this size
                  </span>
                )}
              </span>
              <input
                type="number"
                min={0}
                value={s.stock}
                onChange={(e) => setSizes((all) =>
                  all.map((x, j) => (j === i ? { ...x, stock: e.target.value } : x)))}
                className="border-2 border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-gray-400"
              />
              <span className={`text-sm ${s.reserved > 0 ? 'text-amber-600 font-bold' : 'text-gray-400'}`}>
                {s.reserved || 0}
              </span>
              <span className="text-sm text-gray-500">{s.soldCount || 0}</span>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={s.isActive !== false}
                  onChange={(e) => setSizes((all) =>
                    all.map((x, j) => (j === i ? { ...x, isActive: e.target.checked } : x)))}
                  className="w-4 h-4"
                />
                <span className="sm:hidden text-gray-500">On sale</span>
              </label>
            </div>
            );
          })}
        </div>
      </section>

      {/* ══ Live ══ */}
      <section className="bg-white rounded-2xl border border-gray-200 p-5 mb-6">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={!!pkg.isActive}
            onChange={(e) => setP('isActive', e.target.checked)}
            className="w-5 h-5 mt-0.5"
          />
          <span>
            <span className="font-bold text-gray-900">Show this package to runners</span>
            <span className="block text-sm text-gray-500 mt-0.5 leading-relaxed">
              Needs a price, at least one photo and stock on at least one size.
              {!featureOn && ' It will still stay hidden until the server switch is on.'}
            </span>
          </span>
        </label>

        {sold > 0 && (
          <p className="text-sm text-gray-600 mt-3 border-t pt-3">
            <strong>{sold}</strong> runner{sold === 1 ? '' : 's'} already bought this
            package. Turning it off stops new sales; it does not affect them.
          </p>
        )}
      </section>

      {/* Kitni bikin — dispatch wale din ki ginti. Designs se UPAR,
          kyunki sabse zyada yahi dekha jaata hai. */}
      <SalesPanel eventId={id} packageId={PKG_ID} />

      {/* Aur designs — pehla design upar wale sections mein hai */}
      <DesignsPanel
        eventId={id}
        packageId={PKG_ID}
        pkg={serverPkg}
        onSaved={load}
      />

      {/* Reviews — package save hone ke baad hi matlab rakhta hai */}
      <ReviewsPanel eventId={id} packageId={PKG_ID} />

      <div className="flex gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="flex-1 bg-gray-900 hover:bg-black disabled:bg-gray-300 text-white
                     font-bold py-3.5 rounded-xl transition"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
        <button
          onClick={load}
          disabled={saving}
          className="px-6 border-2 border-gray-200 hover:border-gray-400 rounded-xl font-bold text-gray-600"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
