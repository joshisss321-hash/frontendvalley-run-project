"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { storeAPI } from "@/lib/storeApi";
import { C } from "./theme";
import { StorePage, StoreClosed, ProductCard } from "./StoreChrome";

export default function StoreHome() {
  const [data, setData] = useState(null);
  const [closed, setClosed] = useState(null);

  useEffect(() => {
    (async () => {
      /* ⚠️ Har row apni alag call karti hai (`flag=`), ek hi list
         chhaan kar nahi.

         Pehle sab kuch `products({ limit: 8 })` se aata tha aur
         rows usi 8 mein se chhanti thin. Matlab agar featured
         product list mein 9ve number par hota, to "Featured" row
         KHALI dikhti — jabki admin ne nishaan laga rakha hota.
         Admin ko lagta ki flag kaam hi nahi kar raha.

         Ab server flag se chhaanta hai, poore catalogue par. */
      const [settings, cats, featured, best, fresh, offers, any, banners] =
        await Promise.all([
          storeAPI.settings(),
          storeAPI.categories(),
          storeAPI.products({ flag: "featured",   limit: 8 }),
          storeAPI.products({ flag: "bestseller", limit: 8 }),
          storeAPI.products({ flag: "new",        limit: 8 }),
          storeAPI.products({ flag: "offer",      limit: 8 }),
          storeAPI.products({ limit: 8 }),
          storeAPI.banners(),
        ]);

      if (settings?.disabled) { setClosed(settings.message); return; }

      setData({
        settings:    settings?.settings || {},
        categories:  cats?.categories || [],
        featured:    featured?.products || [],
        bestSellers: best?.products || [],
        newArrivals: fresh?.products || [],
        offers:      offers?.products || [],
        products:    any?.products || [],
        banners:     banners?.banners || [],
      });
    })();
  }, []);

  if (closed) return <StoreClosed message={closed} />;
  if (!data) return <Loading />;

  const { settings, categories, products, banners,
          featured, bestSellers, newArrivals, offers } = data;
  const strip = banners.filter((b) => b.placement !== "hero");

  return (
    <StorePage settings={settings}>
      {/* ═══ HERO ═══ */}
      <section style={{
        background: C.forestDeep, color: "#fff", position: "relative", overflow: "hidden",
      }}>
        {settings.heroImage && (
          <>
            <img src={settings.heroImage} alt=""
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: .42 }} />
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg, ${C.forestDeep} 12%, rgba(13,59,32,.55) 100%)` }} />
          </>
        )}

        {/* Editorial hero — bahut khuli jagah, serif heading, ek saaf
            CTA. Do-teen button aur chamakte badge yahan nahi: wo
            bazaar jaisa lagta hai, boutique jaisa nahi. */}
        <div className="vs-wrap" style={{ position: "relative", padding: "132px 32px 124px" }}>
          <div style={{ maxWidth: 720 }}>
            <span className="vs-eyebrow" style={{ color: C.goldPale }}>
              Valley Store
            </span>

            <h1 className="vs-display" style={{ color: "#fff", marginTop: 22 }}>
              {settings.heroHeading || "Discover Something Exceptional."}
            </h1>

            {/* Brand ki ek line — hamesha, settings se nahi. Yahi
                dukaan ki pehchaan hai. */}
            <div style={{
              fontFamily: "var(--vs-serif)", fontStyle: "italic",
              fontSize: "clamp(17px, 2vw, 22px)", color: C.goldPale,
              marginTop: 18, letterSpacing: ".2px",
            }}>
              Curated Lifestyle. Rooted in the Himalayas.
            </div>

            <p style={{
              fontSize: 16.5, lineHeight: 1.85, color: "rgba(255,255,255,.76)",
              marginTop: 26, maxWidth: 520,
            }}>
              {settings.heroSubtext ||
                "Thoughtfully curated products inspired by quality, craftsmanship and the spirit of the Himalayas."}
            </p>

            <div style={{ display: "flex", gap: 14, marginTop: 42, flexWrap: "wrap" }}>
              <a href="#categories" className="vs-btn"
                style={{ background: C.goldPale, color: C.forestDeep }}>
                Explore Collections
              </a>
              <Link href="/store/search" className="vs-btn"
                style={{ background: "transparent", color: "#fff",
                         border: "1px solid rgba(255,255,255,.35)" }}>
                View all products
              </Link>
            </div>
          </div>
        </div>

      </section>

      {/* ═══ TRUST STRIP ═══
          Sirf wahi baatein jo sach hain. "Verified Organic" ya "Lab Tested"
          jab tak certificate na ho, kabhi nahi. */}
      <div style={{ background: C.white, borderBottom: `1px solid ${C.line}` }}>
        <div className="vs-wrap" style={{
          display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
          gap: 10, padding: "30px 32px",
        }}>
          {[
            "Sourced in the Himalayas",
            "Honest product details",
            "Secure checkout",
            "Tracked delivery",
          ].map((text) => (
            <div key={text} style={{ textAlign: "center" }}>
              <span style={{
                fontSize: 10.5, fontWeight: 600, letterSpacing: 1.8,
                textTransform: "uppercase", color: C.muted,
              }}>
                {text}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ═══ OFFER BANNER ═══
          Countdown tabhi jab asli endsAt ho — nakli timer kabhi nahi */}
      {strip.length > 0 && (
        <div style={{ background: C.gold, color: "#fff" }}>
          <div className="vs-wrap" style={{ padding: "15px 24px", textAlign: "center" }}>
            <strong style={{ fontSize: 14.5 }}>{strip[0].title}</strong>
            {strip[0].subtitle && (
              <span style={{ fontSize: 14, marginLeft: 9, opacity: .92 }}>{strip[0].subtitle}</span>
            )}
            {strip[0].couponCode && (
              <span style={{
                marginLeft: 11, background: "rgba(255,255,255,.22)", padding: "3px 11px",
                borderRadius: 6, fontWeight: 800, fontSize: 13, letterSpacing: .5,
              }}>
                {strip[0].couponCode}
              </span>
            )}
          </div>
        </div>
      )}

      {/* ═══ CATEGORIES ═══ */}
      {categories.length > 0 && (
        <section className="vs-section" id="categories">
          <div className="vs-wrap">
            <div style={{ maxWidth: 560, marginBottom: 54 }}>
              <span className="vs-eyebrow">The Collections</span>
              {/* ⚠️ Ginti hardcode nahi. Pehle "Four ways" likha tha,
                  aur category teen ho gayin — heading jhooth bolne
                  lagi. Ab wo khud gin leti hai. */}
              <h2 className="vs-h2">
                {["", "One way", "Two ways", "Three ways", "Four ways", "Five ways"][categories.length]
                  || `${categories.length} ways`} into the valley.
              </h2>
              <p className="vs-lead">
                Each collection is small on purpose. We would rather carry a few
                things worth keeping than a catalogue of everything.
              </p>
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(252px,1fr))",
              gap: 22,
            }}>
              {categories.map((cat) => (
                <Link key={cat._id} href={`/store/category/${cat.slug}`} className="vs-cat">
                  {cat.image ? (
                    <img src={cat.image} alt={cat.imageAlt || cat.name} loading="lazy" />
                  ) : (
                    /* ⚠️ Photo nahi hai — koi stock photo nahi daali
                       jaa rahi. Saaf, shaant placeholder: category ka
                       pehla akshar. Jhooth bolne se behtar hai khali
                       dikhna. */
                    <div style={{
                      width: "100%", height: "100%",
                      background: `linear-gradient(160deg, ${C.sand} 0%, ${C.cream} 100%)`,
                      display: "grid", placeItems: "center",
                    }}>
                      <span style={{
                        fontFamily: "var(--vs-serif)", fontSize: 72,
                        color: C.goldPale, lineHeight: 1,
                      }}>
                        {cat.name.charAt(0)}
                      </span>
                    </div>
                  )}

                  <div style={{
                    position: "absolute", inset: 0,
                    background: "linear-gradient(to top, rgba(13,59,32,.92) 4%, rgba(13,59,32,.34) 44%, transparent 72%)",
                    display: "flex", flexDirection: "column", justifyContent: "flex-end",
                    padding: 24,
                  }}>
                    <div style={{
                      fontFamily: "var(--vs-serif)", fontWeight: 500,
                      fontSize: 25, lineHeight: 1.16, color: "#fff",
                      letterSpacing: "-.3px",
                    }}>
                      {cat.name}
                    </div>

                    {cat.description && (
                      <div style={{
                        fontSize: 12.5, color: "rgba(255,255,255,.72)",
                        marginTop: 8, lineHeight: 1.6,
                      }}>
                        {cat.description}
                      </div>
                    )}

                    <div style={{
                      marginTop: 16, fontSize: 10.5, fontWeight: 600,
                      letterSpacing: 1.6, textTransform: "uppercase",
                      color: C.goldPale, display: "flex",
                      alignItems: "center", gap: 8,
                    }}>
                      Explore
                      <span aria-hidden="true" style={{ fontSize: 13 }}>→</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Row title="Featured" heading="Chosen with care." items={featured} href="/store/search?flag=featured" />
      <Row title="Best Sellers" heading="What people keep coming back for." items={bestSellers} href="/store/search?flag=bestseller" alt />
      <Row title="New Arrivals" heading="Just arrived." items={newArrivals} href="/store/search?flag=new" />

      {/* Special Offers — "offer" ka koi flag nahi hota. Ye wahi
          products hain jinka MRP asli daam se zyada hai, yaani
          chhoot sach much hai. Jhootha "SALE" kabhi nahi. */}
      <Row title="Special Offers" heading="Worth a second look." items={offers} href="/store/search?flag=offer" alt />

      {/* Koi khaas nishaan laga hi nahi — to jo hai wahi dikha do,
          warna poora page khali lagta hai */}
      {featured.length === 0 && bestSellers.length === 0 &&
       newArrivals.length === 0 && offers.length === 0 && (
        <Row title="The Collection" heading="Everything we carry." items={products} href="/store/search" />
      )}

      {/* ═══ STORY ═══ */}
      {(settings.storyBody || settings.storyHeading) && (
        <section className="vs-section" style={{ background: C.forestDeep, color: "#fff" }}>
          <div className="vs-wrap" style={{
            display: "grid", gridTemplateColumns: settings.storyImage ? "1fr 1fr" : "1fr",
            gap: 46, alignItems: "center",
          }} >
            <div>
              <span className="vs-eyebrow" style={{ color: C.goldPale }}>Our Story</span>
              <h2 className="vs-h2" style={{ color: "#fff" }}>
                {settings.storyHeading || "Curated Lifestyle. Rooted in the Himalayas."}
              </h2>
              {settings.storyBody && (
                <p style={{ fontSize: 15.5, lineHeight: 1.85, color: "rgba(255,255,255,.8)", marginTop: 18, whiteSpace: "pre-line" }}>
                  {settings.storyBody}
                </p>
              )}
            </div>
            {settings.storyImage && (
              <img src={settings.storyImage} alt="" loading="lazy"
                style={{ width: "100%", borderRadius: 18, display: "block" }} />
            )}
          </div>
        </section>
      )}

      {/* ═══ FAQ ═══ */}
      {settings.faqs?.length > 0 && (
        <section className="vs-section">
          <div className="vs-wrap" style={{ maxWidth: 780 }}>
            <span className="vs-eyebrow">Questions</span>
            <h2 className="vs-h2">Good to know</h2>
            <div style={{ marginTop: 30 }}>
              {settings.faqs.map((f, i) => <Faq key={i} q={f.q} a={f.a} />)}
            </div>
          </div>
        </section>
      )}
    </StorePage>
  );
}

/* ── Ek product row ── */
function Row({ title, heading, items, href = "/store/search", alt }) {
  if (!items?.length) return null;
  return (
    <section className="vs-section" style={alt ? { background: C.white } : undefined}>
      <div className="vs-wrap">
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "flex-end",
          gap: 20, flexWrap: "wrap",
          borderBottom: `1px solid ${C.line}`, paddingBottom: 20,
        }}>
          <div>
            <span className="vs-eyebrow">{title}</span>
            <h2 className="vs-h2" style={{ marginTop: 10 }}>{heading}</h2>
          </div>
          <Link
            href={href}
            style={{
              fontSize: 10.5, fontWeight: 600, letterSpacing: 1.6,
              textTransform: "uppercase", color: C.forest,
              textDecoration: "none", whiteSpace: "nowrap",
              borderBottom: `1px solid ${C.goldPale}`, paddingBottom: 3,
            }}
          >
            View all
          </Link>
        </div>
        <div className="vs-grid" style={{ marginTop: 40 }}>
          {items.slice(0, 8).map((p) => <ProductCard key={p._id} p={p} />)}
        </div>
      </div>
    </section>
  );
}

function Faq({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: `1px solid ${C.line}` }}>
      <button onClick={() => setOpen(!open)} style={{
        width: "100%", background: "none", border: "none", padding: "19px 0",
        display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16,
        cursor: "pointer", fontFamily: "inherit", textAlign: "left",
      }}>
        <span style={{ fontSize: 15.5, fontWeight: 700, color: C.ink }}>{q}</span>
        <span style={{ fontSize: 20, color: C.gold, flexShrink: 0 }}>{open ? "−" : "+"}</span>
      </button>
      {open && (
        <p style={{ fontSize: 14.5, lineHeight: 1.8, color: C.body, margin: "0 0 20px", paddingRight: 30 }}>{a}</p>
      )}
    </div>
  );
}

function Loading() {
  return (
    <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#8b8378", fontFamily: "Inter, sans-serif" }}>
      Loading the valley…
    </div>
  );
}
