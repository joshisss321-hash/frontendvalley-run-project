'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL;
const getToken = () => typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
const authH = () => ({ Authorization: `Bearer ${getToken()}` });

export default function AdminReviews() {
  const router = useRouter();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding]   = useState(false);
  const [form, setForm]       = useState({ name:'', review:'', rating:5 });
  const [file, setFile]       = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');

  /* Participants ab khud review bhej sakte hain. Unke review
     `pending` aate hain aur approve hone tak website par nahi
     dikhte. */
  const [tab, setTab]       = useState('pending');
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [copied, setCopied] = useState(false);
  const [working, setWorking] = useState('');
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) { router.replace('/admin/login'); return; }
    loadReviews();
  }, []);

  const loadReviews = async (which = tab) => {
    setLoading(true);
    try {
      const q = which === 'all' ? '' : `?status=${which}`;
      const res  = await fetch(`${API}/api/admin/reviews${q}`, { headers: authH() });
      const data = await res.json();
      setReviews(data.reviews || []);
      if (data.counts) setCounts(data.counts);
    } catch {}
    setLoading(false);
  };

  const switchTab = (k) => { setTab(k); setEditing(null); loadReviews(k); };

  /* ── Moderation ── */
  const setStatus = async (id, status) => {
    setWorking(id);
    const res = await fetch(`${API}/api/admin/reviews/${id}/status`, {
      method: 'PATCH',
      headers: { ...authH(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const d = await res.json().catch(() => ({}));
    setWorking('');
    if (!d.success) { alert(d.message || 'Could not update'); return; }
    loadReviews();
  };

  const saveEdit = async () => {
    setWorking(editing._id);
    const res = await fetch(`${API}/api/admin/reviews/${editing._id}`, {
      method: 'PATCH',
      headers: { ...authH(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: editing.name, review: editing.review, rating: editing.rating }),
    });
    const d = await res.json().catch(() => ({}));
    setWorking('');
    if (!d.success) { alert(d.message || 'Could not save'); return; }
    setEditing(null);
    loadReviews();
  };

  /* ── WhatsApp ke liye link ──

     Origin browser se lete hain, hardcode nahi — warna preview
     aur production dono par ek hi (galat) link copy hota.

     ⚠️ Par `window.location.origin` ko seedha render mein NAHI
     padh sakte. Server par wo hota hi nahi, to server
     "/reviews/submit" bhejta aur client poora URL — React
     hydration mismatch par poora page client-render par gira
     deta hai. Isliye pehle render ke BAAD set karte hain. */
  const [shareLink, setShareLink] = useState('/reviews/submit');
  useEffect(() => { setShareLink(`${window.location.origin}/reviews/submit`); }, []);

  const copyLink = async () => {
    try { await navigator.clipboard.writeText(shareLink); }
    catch { return; }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async () => {
    if (!form.name || !form.review || !file) {
      setError('Name, review and photo are required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('name',   form.name);
      fd.append('review', form.review);
      fd.append('rating', form.rating);
      fd.append('image',  file);

      const res  = await fetch(`${API}/api/admin/reviews`, { method:'POST', headers: authH(), body: fd });
      const data = await res.json();
      if (data.success) {
        setForm({ name:'', review:'', rating:5 });
        setFile(null);
        setPreview(null);
        setAdding(false);
        loadReviews();
      } else {
        setError(data.message || 'Failed to save');
      }
    } catch {
      setError('Server error');
    }
    setSaving(false);
  };

  const toggleActive = async (id) => {
    await fetch(`${API}/api/admin/reviews/${id}/toggle`, { method:'PATCH', headers: authH() });
    loadReviews();
  };

  const deleteReview = async (id) => {
    if (!confirm('Delete this review?')) return;
    await fetch(`${API}/api/admin/reviews/${id}`, { method:'DELETE', headers: authH() });
    loadReviews();
  };

  return (
    <div style={{ minHeight:'100vh', background:'#f1f5f9', fontFamily:'system-ui,-apple-system,sans-serif', paddingBottom:40 }}>

      {/* Navbar */}
      <div style={{ background:'#dc2626', padding:'0 20px', height:56, display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:100, boxShadow:'0 2px 8px rgba(220,38,38,.3)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <button onClick={()=>router.push('/admin/dashboard')}
            style={{ background:'rgba(255,255,255,.2)', border:'none', borderRadius:8, padding:'6px 12px', color:'white', cursor:'pointer', fontWeight:700, fontSize:13 }}>
            ← Back
          </button>
          <span style={{ fontWeight:800, fontSize:16, color:'white' }}>⭐ Reviews Manager</span>
        </div>
        <button onClick={()=>setAdding(true)}
          style={{ background:'white', color:'#dc2626', border:'none', borderRadius:10, padding:'8px 16px', fontWeight:700, fontSize:13, cursor:'pointer' }}>
          + Add Review
        </button>
      </div>

      <div style={{ maxWidth:900, margin:'0 auto', padding:20 }}>

        {/* Add Review Modal */}
        {adding && (
          <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.5)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
            <div style={{ background:'white', borderRadius:20, padding:28, width:'100%', maxWidth:480, maxHeight:'90vh', overflowY:'auto' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
                <span style={{ fontSize:18, fontWeight:800 }}>Add New Review</span>
                <button onClick={()=>{setAdding(false);setError('');}} style={{ background:'none', border:'none', fontSize:22, cursor:'pointer', color:'#888' }}>×</button>
              </div>

              {error && <div style={{ background:'#fee2e2', color:'#991b1b', padding:'10px 14px', borderRadius:10, marginBottom:16, fontSize:13 }}>{error}</div>}

              {/* Photo upload */}
              <label style={{ display:'block', marginBottom:16 }}>
                <div style={{ fontSize:12, fontWeight:700, color:'#374151', marginBottom:8, textTransform:'uppercase', letterSpacing:.5 }}>Runner Photo *</div>
                <div style={{ border:'2px dashed #e5e7eb', borderRadius:14, padding:20, textAlign:'center', cursor:'pointer', background:'#f9fafb', transition:'border-color .2s' }}
                  onMouseEnter={e=>e.currentTarget.style.borderColor='#dc2626'}
                  onMouseLeave={e=>e.currentTarget.style.borderColor='#e5e7eb'}>
                  {preview ? (
                    <img src={preview} alt="preview" style={{ height:120, width:120, objectFit:'cover', borderRadius:'50%', margin:'0 auto', display:'block' }}/>
                  ) : (
                    <>
                      <div style={{ fontSize:32, marginBottom:8 }}>📸</div>
                      <div style={{ fontSize:13, color:'#9ca3af' }}>Click to upload runner photo</div>
                    </>
                  )}
                  <input type="file" accept="image/*" onChange={handleFile} style={{ display:'none' }}/>
                </div>
              </label>

              {/* Name */}
              <div style={{ marginBottom:14 }}>
                <label style={{ fontSize:12, fontWeight:700, color:'#374151', display:'block', marginBottom:6, textTransform:'uppercase', letterSpacing:.5 }}>Runner Name *</label>
                <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}
                  placeholder="e.g. Rahul Sharma"
                  style={{ width:'100%', padding:'12px 14px', border:'1.5px solid #e5e7eb', borderRadius:12, fontSize:14, outline:'none', fontFamily:'inherit' }}
                  onFocus={e=>e.target.style.borderColor='#dc2626'}
                  onBlur={e=>e.target.style.borderColor='#e5e7eb'}/>
              </div>

              {/* Review */}
              <div style={{ marginBottom:14 }}>
                <label style={{ fontSize:12, fontWeight:700, color:'#374151', display:'block', marginBottom:6, textTransform:'uppercase', letterSpacing:.5 }}>Review Text *</label>
                <textarea value={form.review} onChange={e=>setForm(f=>({...f,review:e.target.value}))}
                  placeholder="Write their review here..."
                  rows={4}
                  style={{ width:'100%', padding:'12px 14px', border:'1.5px solid #e5e7eb', borderRadius:12, fontSize:14, outline:'none', fontFamily:'inherit', resize:'vertical' }}
                  onFocus={e=>e.target.style.borderColor='#dc2626'}
                  onBlur={e=>e.target.style.borderColor='#e5e7eb'}/>
              </div>

              {/* Rating */}
              <div style={{ marginBottom:24 }}>
                <label style={{ fontSize:12, fontWeight:700, color:'#374151', display:'block', marginBottom:8, textTransform:'uppercase', letterSpacing:.5 }}>Rating</label>
                <div style={{ display:'flex', gap:8 }}>
                  {[1,2,3,4,5].map(n => (
                    <button key={n} onClick={()=>setForm(f=>({...f,rating:n}))}
                      style={{ fontSize:24, background:'none', border:'none', cursor:'pointer', opacity:n<=form.rating?1:.25, transition:'opacity .15s' }}>
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display:'flex', gap:10 }}>
                <button onClick={()=>{setAdding(false);setError('');}}
                  style={{ flex:1, padding:'12px', border:'1.5px solid #e5e7eb', borderRadius:12, background:'transparent', color:'#374151', fontWeight:600, fontSize:14, cursor:'pointer', fontFamily:'inherit' }}>
                  Cancel
                </button>
                <button onClick={handleSubmit} disabled={saving}
                  style={{ flex:2, padding:'12px', border:'none', borderRadius:12, background:saving?'#f87171':'#dc2626', color:'white', fontWeight:700, fontSize:14, cursor:saving?'not-allowed':'pointer', fontFamily:'inherit' }}>
                  {saving ? 'Uploading...' : 'Save Review ✓'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── WhatsApp ke liye link ──
            Admin ise copy karke group mein daal deta hai. Link
            bina login ke khulta hai. */}
        <div style={{ background:'white', borderRadius:16, padding:16, marginBottom:14, boxShadow:'0 2px 8px rgba(0,0,0,.05)' }}>
          <div style={{ fontSize:12, fontWeight:700, color:'#6b7280', textTransform:'uppercase', letterSpacing:.5, marginBottom:8 }}>
            Share with participants
          </div>
          <div style={{ display:'flex', gap:10, flexWrap:'wrap', alignItems:'center' }}>
            <code style={{ flex:1, minWidth:200, background:'#f8f9fa', border:'1px solid #e9ecef', borderRadius:10, padding:'10px 12px', fontSize:13, color:'#374151', overflowX:'auto', whiteSpace:'nowrap' }}>
              {shareLink}
            </code>
            <button onClick={copyLink}
              style={{ background:'#111', color:'white', border:'none', borderRadius:10, padding:'10px 18px', fontWeight:700, fontSize:13, cursor:'pointer', whiteSpace:'nowrap' }}>
              {copied ? '✓ Copied' : 'Copy link'}
            </button>
            <a href={`https://wa.me/?text=${encodeURIComponent('Share your Valley Run experience with us: ' + shareLink)}`}
              target="_blank" rel="noopener noreferrer"
              style={{ background:'#25D366', color:'white', borderRadius:10, padding:'10px 18px', fontWeight:700, fontSize:13, textDecoration:'none', whiteSpace:'nowrap' }}>
              Share on WhatsApp
            </a>
          </div>
          <div style={{ fontSize:12, color:'#9ca3af', marginTop:8, lineHeight:1.6 }}>
            Anyone with this link can send a review. Nothing appears on the
            website until you approve it here.
          </div>
        </div>

        {/* ── Tabs ── */}
        <div style={{ display:'flex', gap:8, marginBottom:14, flexWrap:'wrap' }}>
          {[
            ['pending',  `Pending${counts.pending ? ` (${counts.pending})` : ''}`],
            ['approved', `Approved${counts.approved ? ` (${counts.approved})` : ''}`],
            ['rejected', `Rejected${counts.rejected ? ` (${counts.rejected})` : ''}`],
            ['all',      'All'],
          ].map(([k, label]) => (
            <button key={k} onClick={() => switchTab(k)}
              style={{
                border: '1px solid ' + (tab === k ? '#111' : '#e5e7eb'),
                background: tab === k ? '#111' : 'white',
                color: tab === k ? 'white' : '#374151',
                borderRadius: 100, padding: '8px 16px', fontWeight: 700,
                fontSize: 13, cursor: 'pointer',
              }}>
              {label}
            </button>
          ))}
        </div>

        {/* Reviews list */}
        {loading ? (
          <div style={{ textAlign:'center', padding:60, color:'#9ca3af' }}>Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div style={{ textAlign:'center', padding:60, background:'white', borderRadius:20, marginTop:20 }}>
            <div style={{ fontSize:48, marginBottom:12 }}>⭐</div>
            <div style={{ fontWeight:700, fontSize:18, color:'#1f2937', marginBottom:8 }}>
              {tab === 'pending' ? 'Nothing waiting for you' : 'No reviews here'}
            </div>
            <div style={{ color:'#9ca3af', fontSize:14 }}>
              {tab === 'pending'
                ? 'Participant reviews will show up here for approval.'
                : 'Add one yourself, or share the link above with participants.'}
            </div>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:12, marginTop:8 }}>
            <div style={{ fontSize:13, color:'#6b7280', marginBottom:4 }}>
              {reviews.length} {tab === 'all' ? 'reviews total' : `${tab} review${reviews.length === 1 ? '' : 's'}`}
            </div>
            {reviews.map(r => (
              <div key={r._id} style={{ background:'white', borderRadius:16, padding:18, display:'flex', gap:16, alignItems:'flex-start', boxShadow:'0 2px 8px rgba(0,0,0,.05)', opacity:r.active?1:.55, border:`1px solid ${r.active?'#e5e7eb':'#f3f4f6'}` }}>
                {/* Photo */}
                {/* Public reviews mein photo optional hai */}
                {r.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.imageUrl} alt={r.name}
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    style={{ width:60, height:60, borderRadius:'50%', objectFit:'cover', flexShrink:0, border:'2px solid #f3f4f6' }}/>
                ) : (
                  <div style={{ width:60, height:60, borderRadius:'50%', flexShrink:0, background:'#f3f4f6', display:'grid', placeItems:'center', fontSize:22, color:'#c7cbd1' }}>
                    {(r.name || '?').trim().charAt(0).toUpperCase()}
                  </div>
                )}

                {/* Content */}
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:6, flexWrap:'wrap', gap:8 }}>
                    <div>
                      <div style={{ fontWeight:700, fontSize:15, color:'#1f2937' }}>{r.name}</div>
                      <div style={{ display:'flex', gap:2, marginTop:2 }}>
                        {Array(r.rating||5).fill(0).map((_,i)=><span key={i} style={{color:'#f59e0b',fontSize:13}}>★</span>)}
                      </div>
                    </div>
                    <div style={{ display:'flex', gap:8, flexShrink:0, flexWrap:'wrap' }}>
                      {/* ── Pending par approve / reject ──
                          Sirf tabhi dikhte hain jab faisla baaki ho.
                          Approved review par dobara "Approve" dikhana
                          admin ko uljhata hai. */}
                      {r.status === 'pending' && (
                        <>
                          <button onClick={()=>setStatus(r._id,'approved')} disabled={working===r._id}
                            title={r.consent === false ? 'This participant did not give permission to publish' : ''}
                            style={{ padding:'6px 14px', borderRadius:20, border:'none', fontWeight:700, fontSize:12,
                              cursor: r.consent === false ? 'not-allowed' : 'pointer',
                              opacity: r.consent === false ? .45 : 1,
                              background:'#dcfce7', color:'#166534' }}>
                            ✓ Approve
                          </button>
                          <button onClick={()=>setStatus(r._id,'rejected')} disabled={working===r._id}
                            style={{ padding:'6px 14px', borderRadius:20, border:'none', fontWeight:700, fontSize:12, cursor:'pointer', background:'#fef3c7', color:'#92400e' }}>
                            Reject
                          </button>
                        </>
                      )}
                      {r.status === 'rejected' && (
                        <button onClick={()=>setStatus(r._id,'pending')} disabled={working===r._id}
                          style={{ padding:'6px 14px', borderRadius:20, border:'none', fontWeight:600, fontSize:12, cursor:'pointer', background:'#f3f4f6', color:'#6b7280' }}>
                          Undo reject
                        </button>
                      )}

                      <button onClick={()=>setEditing({ _id:r._id, name:r.name, review:r.review, rating:r.rating||5 })}
                        style={{ padding:'6px 12px', borderRadius:20, border:'1px solid #e5e7eb', fontWeight:600, fontSize:12, cursor:'pointer', background:'white', color:'#374151' }}>
                        Edit
                      </button>

                      {/* Toggle */}
                      <button onClick={()=>toggleActive(r._id)}
                        style={{ padding:'6px 14px', borderRadius:20, border:'none', fontWeight:600, fontSize:12, cursor:'pointer',
                          background:r.active?'#dcfce7':'#f3f4f6',
                          color:r.active?'#166534':'#6b7280' }}>
                        {r.active ? '✓ Live' : '○ Hidden'}
                      </button>
                      {/* Delete */}
                      <button onClick={()=>deleteReview(r._id)}
                        style={{ padding:'6px 12px', borderRadius:20, border:'none', fontWeight:600, fontSize:12, cursor:'pointer', background:'#fee2e2', color:'#991b1b' }}>
                        🗑
                      </button>
                    </div>
                  </div>
                  {editing && editing._id === r._id ? (
                    <div style={{ marginTop:8 }}>
                      <input value={editing.name} maxLength={60}
                        onChange={(e)=>setEditing({...editing, name:e.target.value})}
                        style={{ width:'100%', padding:'8px 10px', borderRadius:8, border:'1.5px solid #e5e7eb', fontSize:14, marginBottom:8, boxSizing:'border-box' }}/>
                      <textarea value={editing.review} rows={3} maxLength={1200}
                        onChange={(e)=>setEditing({...editing, review:e.target.value})}
                        style={{ width:'100%', padding:'8px 10px', borderRadius:8, border:'1.5px solid #e5e7eb', fontSize:13.5, lineHeight:1.6, boxSizing:'border-box', resize:'vertical' }}/>
                      <div style={{ display:'flex', gap:8, alignItems:'center', marginTop:8, flexWrap:'wrap' }}>
                        <select value={editing.rating} onChange={(e)=>setEditing({...editing, rating:Number(e.target.value)})}
                          style={{ padding:'7px 10px', borderRadius:8, border:'1.5px solid #e5e7eb', fontSize:13 }}>
                          {[1,2,3,4,5].map(n=><option key={n} value={n}>{n} ★</option>)}
                        </select>
                        <button onClick={saveEdit} disabled={working===r._id}
                          style={{ background:'#111', color:'white', border:'none', borderRadius:8, padding:'8px 16px', fontWeight:700, fontSize:13, cursor:'pointer' }}>
                          Save
                        </button>
                        <button onClick={()=>setEditing(null)}
                          style={{ background:'white', color:'#374151', border:'1px solid #e5e7eb', borderRadius:8, padding:'8px 14px', fontWeight:600, fontSize:13, cursor:'pointer' }}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p style={{ fontSize:13, color:'#6b7280', lineHeight:1.7, fontStyle:'italic' }}>&quot;{r.review}&quot;</p>
                  )}

                  {/* ── Participant ki tafseel ──
                      ⚠️ Email aur phone yahan bhi nahi — hum wo
                      maangte hi nahi. Jitna kam rakhenge, utna kam
                      kho sakta hai. */}
                  <div style={{ display:'flex', gap:10, flexWrap:'wrap', alignItems:'center', fontSize:11, color:'#9ca3af', marginTop:8 }}>
                    <span>{new Date(r.createdAt).toLocaleString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })}</span>

                    {r.eventTitle && <span style={{ color:'#6b7280' }}>· {r.eventTitle}</span>}

                    {r.source === 'public' && (
                      <span style={{ background:'#eef2ff', color:'#4338ca', padding:'2px 8px', borderRadius:20, fontWeight:700 }}>
                        from participant
                      </span>
                    )}
                    {r.status === 'pending' && (
                      <span style={{ background:'#fef3c7', color:'#92400e', padding:'2px 8px', borderRadius:20, fontWeight:700 }}>
                        pending
                      </span>
                    )}
                    {r.status === 'rejected' && (
                      <span style={{ background:'#fee2e2', color:'#991b1b', padding:'2px 8px', borderRadius:20, fontWeight:700 }}>
                        rejected
                      </span>
                    )}
                    {r.consent === false && (
                      <span style={{ background:'#fee2e2', color:'#991b1b', padding:'2px 8px', borderRadius:20, fontWeight:700 }}>
                        no permission to publish
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}