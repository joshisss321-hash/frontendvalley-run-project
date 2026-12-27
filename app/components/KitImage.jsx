'use client';

import { useState, useEffect } from 'react';

/* ═══════════════════════════════════════════════════════════════
   T-SHIRT / KIT KI TASVEER

   ⚠️ Ye component isliye bana ki asli dikkat "url hai ya nahi"
   nahi thi — url THA, par load nahi ho raha tha.

   ValleyRun ka ImageKit account badla hai. Us se pehle upload ki
   gayi har tasveer `ik.imagekit.io/liyxowidr/...` par hai, aur wo
   account ab HAR request par 429 lautata hai. URL database mein
   theek dikhta hai, par browser use la nahi paata — aur customer
   ko tooti hui tasveer ka icon dikhta hai.

   `src` khali hone par to pehle bhi fallback lag jaata tha. Load
   FAIL hone par kuch nahi tha. Isliye yahan dono sambhale gaye
   hain: ek saaf placeholder, tooti hui tasveer ka icon kabhi
   nahi.

   Asli hal data ka hai — admin ko wo tasveerein naye account par
   dobara upload karni hongi. Tab tak page bhadda nahi dikhega.
   ═══════════════════════════════════════════════════════════════ */

export default function KitImage({
  src,
  alt = '',
  className = '',
  fallbackClassName = '',
  icon = '👕',
  label = '',
  ...rest
}) {
  const [failed, setFailed] = useState(false);

  /* Naya src aaye to dobara koshish karo — warna ek baar fail
     hone ke baad sahi tasveer bhi kabhi nahi dikhti */
  useEffect(() => { setFailed(false); }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`grid place-items-center bg-gray-50 text-gray-300 select-none ${className} ${fallbackClassName}`}
        role="img"
        aria-label={alt || label || 'Image not available'}
        {...rest}
      >
        <div className="text-center leading-tight">
          <div style={{ fontSize: '1.6em' }} aria-hidden="true">{icon}</div>
          {label && (
            <div className="text-[10px] font-semibold tracking-wide uppercase mt-1 text-gray-400">
              {label}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
      {...rest}
    />
  );
}
