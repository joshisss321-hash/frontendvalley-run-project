"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { storeAPI, rupees } from "@/lib/storeApi";

/* Homepage par Valley Store ki jhalak.

   ValleyRun pehle event ki site hai — wo nahi badalna. Isliye ye
   section neeche aata hai, events ke baad, aur khud ko chhota
   rakhta hai: har category se chaar cheezein aur seedha dukaan ka
   raasta.

   ⚠️ Store band ho, ya ek bhi published product na ho, to ye
   section POORA gayab ho jaata hai. Homepage par khaali dabba ya
   "coming soon" likhne se bura kuch nahi — log samajh lete hain
   ki site adhoori hai.

   Sab kuch database se: kaun si category, kaun se product, kaun
   featured hai. Yahan ek bhi naam ya daam hardcode nahi hai. */

const PER = 4;

export default function ValleyStoreSection() {
  const [cats, setCats] = useState([]);
  const [dead, setDead] = useState(() => new Set());

  useEffect(() => {
    storeAPI.showcase?.(PER)
      .then((r) => { if (r?.success) setCats(r.categories || []); })
      .catch(() => {});
  }, []);

  if (cats.length === 0) return null;

  return (
    <section className="vss">
      <style>{css}</style>

      <div className="vss-in">
        {/* ── Heading ── */}
        <div className="vss-head">
          <span className="vss-kicker">The Valley Store</span>
          <h2 className="vss-h2">Discover something exceptional.</h2>
          <p className="vss-sub">
            Premium collectibles, apparel and products inspired by the spirit of
            the Himalayas.
          </p>
        </div>

        {/* ── Har category ── */}
        {cats.map((c) => (
          <div key={c.slug} className="vss-group">
            <div className="vss-grouphead">
              <div>
                <h3 className="vss-h3">{c.name}</h3>
                {c.description && <p className="vss-cdesc">{c.description}</p>}
              </div>
              <Link href={`/store/category/${c.slug}`} className="vss-viewall">
                View all{c.total > PER ? ` (${c.total})` : ""} →
              </Link>
            </div>

            <div className="vss-grid">
              {c.products.map((p) => {
                const broken = dead.has(p.slug);
                return (
                  <Link key={p.slug} href={`/store/product/${p.slug}`} className="vss-card">
                    <div className="vss-imgwrap">
                      {p.featuredImage && !broken ? (
                        <img
                          src={p.featuredImage}
                          alt={p.name}
                          loading="lazy"
                          onError={() => setDead((s) => new Set(s).add(p.slug))}
                        />
                      ) : (
                        <div className="vss-noimg">🏔️</div>
                      )}

                      {/* Nishaan admin ke lagaye hue — yahan koi andaza nahi.
                          Ek waqt par ek hi, warna card bhar jaata hai. */}
                      {!p.inStock ? (
                        <span className="vss-tag vss-tag-out">Sold out</span>
                      ) : p.isNewArrival ? (
                        <span className="vss-tag vss-tag-new">New</span>
                      ) : p.isBestSeller ? (
                        <span className="vss-tag vss-tag-best">Bestseller</span>
                      ) : null}
                    </div>

                    <div className="vss-body">
                      <div className="vss-name">{p.name}</div>
                      <div className="vss-price">
                        <strong>
                          {p.hasRange ? `From ${rupees(p.priceFrom)}` : rupees(p.priceFrom)}
                        </strong>
                        {/* MRP tabhi jab wo sach mein zyada ho — jhootha
                            kata hua daam nahi */}
                        {p.mrp > p.priceFrom && (
                          <>
                            <span className="vss-mrp">{rupees(p.mrp)}</span>
                            <span className="vss-off">{p.discountPercent}% off</span>
                          </>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        {/* ── Banner ── */}
        <div className="vss-banner">
          <div>
            <div className="vss-bkicker">Discover the Valley Collection</div>
            <div className="vss-btitle">Shop premium products in one destination.</div>
          </div>
          <Link href="/store" className="vss-bcta">Explore Valley Store →</Link>
        </div>
      </div>
    </section>
  );
}

const css = `
.vss { padding: 72px 60px; background: #faf9f7; }
.vss-in { max-width: 1200px; margin: 0 auto; }

.vss-head { margin-bottom: 38px; }
.vss-kicker { font-size: 11px; font-weight: 700; letter-spacing: 2px;
              text-transform: uppercase; color: #a16207; }
.vss-h2 { font-size: 34px; font-weight: 900; letter-spacing: -1.2px;
          color: #14532d; margin: 9px 0 0; line-height: 1.12; }
.vss-sub { font-size: 15px; color: #6b7280; margin: 11px 0 0;
           line-height: 1.7; max-width: 560px; }

.vss-group { margin-bottom: 44px; }
.vss-grouphead { display: flex; align-items: flex-end; justify-content: space-between;
                 gap: 16px; margin-bottom: 16px; flex-wrap: wrap; }
.vss-h3 { font-size: 19px; font-weight: 800; color: #14532d; margin: 0;
          letter-spacing: -.3px; }
.vss-cdesc { font-size: 13px; color: #9ca3af; margin: 4px 0 0; }
.vss-viewall { font-size: 13px; font-weight: 700; color: #14532d;
               text-decoration: none; white-space: nowrap; }
.vss-viewall:hover { text-decoration: underline; }

.vss-grid { display: grid; gap: 16px;
            grid-template-columns: repeat(4, minmax(0, 1fr)); }

.vss-card { display: block; background: #fff; border-radius: 14px;
            overflow: hidden; text-decoration: none; color: inherit;
            border: 1px solid #efedea; transition: transform .22s, box-shadow .22s; }
.vss-card:hover { transform: translateY(-3px); box-shadow: 0 12px 28px rgba(0,0,0,.08); }

.vss-imgwrap { position: relative; aspect-ratio: 1 / 1; background: #f3f4f6; }
.vss-imgwrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
.vss-noimg { width: 100%; height: 100%; display: grid; place-items: center; font-size: 34px; }

.vss-tag { position: absolute; top: 10px; left: 10px; font-size: 10px;
           font-weight: 800; letter-spacing: .7px; text-transform: uppercase;
           padding: 4px 9px; border-radius: 100px; color: #fff; }
.vss-tag-new  { background: #14532d; }
.vss-tag-best { background: #a16207; }
.vss-tag-out  { background: #6b7280; }

.vss-body { padding: 13px 14px 15px; }
.vss-name { font-size: 14px; font-weight: 700; color: #1f2937;
            line-height: 1.4; margin-bottom: 7px;
            display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
            overflow: hidden; }
.vss-price { display: flex; align-items: baseline; gap: 7px; flex-wrap: wrap;
             font-size: 15px; color: #14532d; }
.vss-mrp { font-size: 12.5px; color: #9ca3af; text-decoration: line-through; }
.vss-off { font-size: 11px; font-weight: 800; color: #15803d; }

.vss-banner { display: flex; align-items: center; justify-content: space-between;
              gap: 20px; flex-wrap: wrap; background: #14532d; color: #fff;
              border-radius: 18px; padding: 28px 32px; margin-top: 8px; }
.vss-bkicker { font-size: 11px; font-weight: 700; letter-spacing: 2px;
               text-transform: uppercase; color: #d4b254; }
.vss-btitle { font-size: 22px; font-weight: 800; margin-top: 7px;
              letter-spacing: -.5px; line-height: 1.25; }
.vss-bcta { background: #fff; color: #14532d; padding: 13px 26px;
            border-radius: 100px; font-weight: 800; font-size: 14px;
            text-decoration: none; white-space: nowrap; transition: transform .2s; }
.vss-bcta:hover { transform: translateY(-2px); }

@media (max-width: 1000px) {
  .vss-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 640px) {
  .vss { padding: 52px 18px; }
  .vss-h2 { font-size: 26px; }
  .vss-grid { gap: 12px; }
  .vss-banner { padding: 22px; }
  .vss-btitle { font-size: 18px; }
  .vss-bcta { width: 100%; text-align: center; }
}
`;
