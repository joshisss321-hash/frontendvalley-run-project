"use client";

import { useEffect, useState } from "react";
import { adminAPI } from "@/lib/api";

export default function AdminRegistrations() {
  const [events, setEvents]     = useState([]);
  const [regs, setRegs]         = useState([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [eventSlug, setEventSlug] = useState("");
  const [category, setCategory] = useState("");
  const [search, setSearch]     = useState("");

  /* ── Edit panel ──
     `editing` = jis registration ka panel khula hai uski id.
     `draft`   = us panel ke abhi ke values (save tak sirf yahan). */
  const [editing, setEditing] = useState(null);
  const [draft, setDraft]     = useState(null);
  const [saving, setSaving]   = useState(false);
  const [editErr, setEditErr] = useState("");
  const [couriers, setCouriers] = useState([]);

  useEffect(() => {
    adminAPI.getEvents().then((r) => setEvents(r.events || []));
    /* Courier list backend se — admin panel apni copy rakhta to
       ek din dono alag ho jaate aur galat tracking URL banta */
    adminAPI.getCouriers().then((r) => setCouriers(r.couriers || [])).catch(() => {});
    load({});
  }, []);

  const load = async (params) => {
    setLoading(true);
    try {
      const res = await adminAPI.getRegistrations(params);
      setRegs(res.registrations || []);
      setTotal(res.total || 0);
    } catch {}
    setLoading(false);
  };

  const applyFilter = (overrides = {}) => {
    const params = { eventSlug, category, search, ...overrides };
    Object.keys(params).forEach((k) => !params[k] && delete params[k]);
    load(params);
  };

  const updateMedal = async (id, medalStatus) => {
    await adminAPI.updateMedalStatus(id, { medalStatus });
    applyFilter();
  };

  /* Dropdown ki list ek hi jagah — do copies rakhte to ek din
     dono alag ho jaateen (yahi backend par ho chuka hai). */
  const MEDAL_STATUSES = ["pending", "verified", "dispatched", "delivered"];

  /* ── Edit kholo ──
     Draft mein ab ke values bhar do, taaki admin ko khali form
     na mile aur wo galti se kuch mita na de. */
  const openEdit = (r) => {
    setEditErr("");
    setEditing(r._id);
    setDraft({
      name:      r.user?.name     || "",
      email:     r.user?.email    || "",
      phone:     r.user?.phone    || "",
      address1:  r.user?.address1 || "",
      address2:  r.user?.address2 || "",
      landmark:  r.user?.landmark || "",
      city:      r.user?.city     || "",
      state:     r.user?.state    || "",
      pincode:   r.user?.pincode  || "",
      category:   r.category   || "",
      bibNumber:  r.bibNumber  || "",
      tshirtSize: r.tshirtSize || "",
      courier:     r.courier     || "",
      trackingId:  r.trackingId  || "",
      /* ⚠️ Agar DB mein koi anjaan value padi hai (purane bina-
         validation route se aisa ho chuka hai), to select use
         dikha nahi paata aur "Pending" par gir jaata — par draft
         mein purani value hi rehti, aur save par "Unknown medal
         status" aa jaata. Admin ko samajh hi nahi aata kya galat
         hai. Isliye yahin saaf kar lo. */
      medalStatus: MEDAL_STATUSES.includes(r.medalStatus) ? r.medalStatus : "pending",
      _hadSize: r.tshirtSize || "",
    });
  };

  const setD = (k, v) => { setEditErr(""); setDraft((d) => ({ ...d, [k]: v })); };

  const saveEdit = async (id) => {
    setSaving(true); setEditErr("");

    const res = await adminAPI.editRegistration(id, {
      participant: {
        name: draft.name, email: draft.email, phone: draft.phone,
        address1: draft.address1, address2: draft.address2, landmark: draft.landmark,
        city: draft.city, state: draft.state, pincode: draft.pincode,
      },
      entry: {
        category: draft.category,
        bibNumber: draft.bibNumber,
        /* Size tabhi bhejo jab sach mein badli ho — warna har
           save par stock ka hisaab bekaar chhidta hai */
        ...(draft.tshirtSize !== draft._hadSize ? { tshirtSize: draft.tshirtSize } : {}),
      },
      tracking: {
        courier: draft.courier,
        trackingId: draft.trackingId,
        medalStatus: draft.medalStatus,
      },
    });

    setSaving(false);

    if (!res.success) { setEditErr(res.message || "Could not save"); return; }

    setEditing(null);
    setDraft(null);
    applyFilter();
  };

  // Export to Excel using SheetJS
  const exportExcel = async () => {
    if (!eventSlug) { alert("Select an event first to export"); return; }

    try {
      const res = await adminAPI.exportRegistrations(eventSlug);
      if (!res.rows?.length) { alert("No registrations found"); return; }

      // Dynamic import xlsx
      const XLSX = await import("xlsx");

      const headers = [
        "Sr", "Name", "Email", "Phone", "Category",
        /* Package aur size — packing wale din yahi do column
           sabse zyada dekhe jaate hain */
        "Package", "T-Shirt Design", "T-Shirt Size",
        "Address 1", "Address 2", "Landmark", "City", "State", "Pincode",
        "Amount", "Payment ID", "Order ID", "Medal Status", "Tracking ID", "Date"
      ];

      const data = res.rows.map((r) => [
        r.sr, r.name, r.email, r.phone, r.category,
        r.packageLabel || "Medal Only", r.tshirtDesign || "", r.tshirtSize || "",
        r.address1, r.address2, r.landmark, r.city, r.state, r.pincode,
        r.amount, r.paymentId, r.orderId, r.medalStatus, r.trackingId, r.date
      ]);

      const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);
      ws["!cols"] = [6,22,28,14,12,24,20,18,14,14,10,10,22,22,14,16,14].map((w) => ({ wch: w }));

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Registrations");
      XLSX.writeFile(wb, `${res.event || eventSlug}_registrations.xlsx`);
    } catch (err) {
      console.error(err);
      alert("Export failed");
    }
  };

  const exportCSV = () => {
    const headers = ["Sr","Name","Email","Phone","Category","Package","T-Shirt Design","T-Shirt Size","City","State","Pincode","Amount","PaymentID","Medal Status","Date"];
    const rows = regs.map((r, i) => [
      i+1, r.user?.name||"", r.user?.email||"", r.user?.phone||"",
      r.category||"",
      r.packageLabel||"Medal Only", r.tshirtDesign||"", r.tshirtSize||"",
      r.user?.city||"", r.user?.state||"", r.user?.pincode||"",
      r.amount||"", r.paymentId||"", r.medalStatus||"pending",
      r.createdAt?.slice(0,10)||""
    ]);
    const csv = [headers,...rows].map((r)=>r.map((c)=>`"${c||""}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8,\uFEFF" + encodeURIComponent(csv);
    a.download = `registrations-${eventSlug||"all"}.csv`;
    a.click();
  };

  const medalColors = {
    pending:    "bg-yellow-100 text-yellow-700",
    verified:   "bg-blue-100 text-blue-700",
    dispatched: "bg-purple-100 text-purple-700",
    delivered:  "bg-green-100 text-green-700",
  };

  return (
    <div>
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-gray-800">Registrations</h1>
          <p className="text-gray-500 text-sm mt-1">{total} total registrations</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={exportCSV}
            className="border border-gray-300 text-gray-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-gray-50">
            CSV
          </button>
          <button onClick={exportExcel}
            className="bg-green-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-green-700">
            ⬇ Excel (.xlsx)
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-4 flex flex-wrap gap-3">
        <select value={eventSlug} onChange={(e) => { setEventSlug(e.target.value); applyFilter({ eventSlug: e.target.value }); }}
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 min-w-44">
          <option value="">All Events</option>
          {events.map((ev) => (
            <option key={ev._id} value={ev.slug}>{ev.title} ({ev.registrationCount || 0})</option>
          ))}
        </select>

        <select value={category} onChange={(e) => { setCategory(e.target.value); applyFilter({ category: e.target.value }); }}
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
          <option value="">All Categories</option>
          {["5km","10km","21km"].map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <input value={search} onChange={(e) => { setSearch(e.target.value); applyFilter({ search: e.target.value }); }}
          placeholder="Search name, email, phone..."
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 flex-1 min-w-40"/>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="text-center py-16 text-gray-400">Loading...</div>
        ) : regs.length === 0 ? (
          <div className="text-center py-16 text-gray-400">No registrations found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {["#","Name","Phone","Category","Package","City/State","Amount","Medal Status","Tracking","Registered","Action"].map((h) => (
                    <th key={h} className="p-3 text-left text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {regs.flatMap((r, i) => [
                  <tr key={r._id} className="hover:bg-gray-50">
                    <td className="p-3 text-gray-400 text-xs">{i+1}</td>
                    <td className="p-3">
                      <div className="font-semibold text-gray-800">{r.user?.name||"—"}</div>
                      <div className="text-gray-400 text-xs">{r.user?.email}</div>
                    </td>
                    <td className="p-3 text-gray-600 text-xs">{r.user?.phone||"—"}</td>
                    <td className="p-3">
                      <span className="bg-blue-50 text-blue-700 text-xs font-bold px-2 py-1 rounded-lg border border-blue-100">
                        {r.category}
                      </span>
                    </td>
                    {/* Package — khali matlab Medal Only, jaisa har
                        purani registration hai */}
                    <td className="p-3 whitespace-nowrap">
                      {r.tshirtSize ? (
                        <span className="bg-amber-50 text-amber-800 text-xs font-bold px-2 py-1 rounded-lg border border-amber-200"
                              title={r.tshirtDesign || r.packageLabel || ''}>
                          👕 {r.tshirtDesign ? `${r.tshirtDesign} · ` : ''}{r.tshirtSize}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">Medal Only</span>
                      )}
                    </td>
                    <td className="p-3 text-gray-500 text-xs">
                      {[r.user?.city, r.user?.state].filter(Boolean).join(", ")||"—"}
                    </td>
                    <td className="p-3 font-bold text-gray-700">
                      {r.amount ? `₹${r.amount}` : "—"}
                    </td>
                    <td className="p-3">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${medalColors[r.medalStatus] || "bg-gray-100 text-gray-500"}`}>
                        {r.medalStatus || "pending"}
                      </span>
                    </td>
                    {/* ── Tracking ──
                        Pehle ye sirf CSV export mein jaata tha, yaani
                        dekhne ke liye file kholni padti thi. Ab yahin. */}
                    <td className="p-3 whitespace-nowrap">
                      {r.trackingId ? (
                        <div>
                          <div className="text-xs font-semibold text-gray-700">
                            {courierLabel(r.courier, couriers)}
                          </div>
                          {r.trackingUrl ? (
                            <a href={r.trackingUrl} target="_blank" rel="noopener noreferrer"
                              className="text-xs text-blue-600 hover:underline font-mono">
                              {r.trackingId}
                            </a>
                          ) : (
                            <span className="text-xs text-gray-500 font-mono">{r.trackingId}</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-300 text-xs">—</span>
                      )}
                    </td>
                    <td className="p-3 text-gray-400 text-xs whitespace-nowrap">
                      {r.createdAt?.slice(0,10)}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <select value={r.medalStatus||"pending"} onChange={(e) => updateMedal(r._id, e.target.value)}
                          className="border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-red-500">
                          <option value="pending">Pending</option>
                          <option value="verified">Verified</option>
                          <option value="dispatched">Dispatched</option>
                          <option value="delivered">Delivered</option>
                        </select>
                        <button
                          onClick={() => (editing === r._id ? setEditing(null) : openEdit(r))}
                          className="shrink-0 border border-gray-200 rounded-lg px-3 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                        >
                          {editing === r._id ? "Close" : "Edit"}
                        </button>
                      </div>
                    </td>
                  </tr>,

                  /* ── Edit panel — usi row ke neeche ──

                     Modal jaan-boojh kar nahi: admin ko aksar upar
                     wali row se milaan karna hota hai (same naam,
                     alag event). Modal wo chhupa deta. */
                  editing === r._id && draft && (
                    <tr key={r._id + "-edit"} className="bg-gray-50/70">
                      <td colSpan={11} className="p-4">
                        <div className="grid gap-5 lg:grid-cols-3">

                          {/* ── Participant ── */}
                          <div className="bg-white rounded-xl border border-gray-200 p-4">
                            <div className="text-[11px] font-bold tracking-wider uppercase text-gray-400 mb-3">
                              Participant
                            </div>
                            <Field label="Full name"   value={draft.name}     onChange={(v)=>setD("name",v)} />
                            <Field label="Email"       value={draft.email}    onChange={(v)=>setD("email",v)} type="email" />
                            <Field label="Phone"       value={draft.phone}    onChange={(v)=>setD("phone",v)} />
                            <div className="text-[11px] text-amber-700 bg-amber-50 rounded-lg px-2.5 py-2 mt-2 leading-relaxed">
                              Email and phone are this runner&apos;s login. Changing them
                              updates every event they have registered for.
                            </div>
                          </div>

                          {/* ── Address ── */}
                          <div className="bg-white rounded-xl border border-gray-200 p-4">
                            <div className="text-[11px] font-bold tracking-wider uppercase text-gray-400 mb-3">
                              Delivery address
                            </div>
                            <Field label="House / Flat" value={draft.address1} onChange={(v)=>setD("address1",v)} />
                            <Field label="Street / Area" value={draft.address2} onChange={(v)=>setD("address2",v)} />
                            <Field label="Landmark"     value={draft.landmark} onChange={(v)=>setD("landmark",v)} />
                            <div className="grid grid-cols-2 gap-2">
                              <Field label="City"    value={draft.city}    onChange={(v)=>setD("city",v)} />
                              <Field label="State"   value={draft.state}   onChange={(v)=>setD("state",v)} />
                            </div>
                            <Field label="Pincode" value={draft.pincode} onChange={(v)=>setD("pincode",v)} />
                          </div>

                          {/* ── Entry + Tracking ── */}
                          <div className="bg-white rounded-xl border border-gray-200 p-4">
                            <div className="text-[11px] font-bold tracking-wider uppercase text-gray-400 mb-3">
                              Entry &amp; tracking
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <Field label="Category" value={draft.category}  onChange={(v)=>setD("category",v)} />
                              <Field label="BIB"      value={draft.bibNumber} onChange={(v)=>setD("bibNumber",v)} />
                            </div>

                            {r.packageId && (
                              <>
                                <Field label="T-shirt size" value={draft.tshirtSize}
                                  onChange={(v)=>setD("tshirtSize", v.toUpperCase())} />
                                {draft.tshirtSize !== draft._hadSize && (
                                  <div className="text-[11px] text-amber-700 bg-amber-50 rounded-lg px-2.5 py-2 mb-2 leading-relaxed">
                                    Stock will move: {draft._hadSize || "—"} goes back, {draft.tshirtSize || "—"} is taken.
                                    Saving fails if that size is out of stock.
                                  </div>
                                )}
                              </>
                            )}

                            <label className="block text-[11px] font-semibold text-gray-500 mb-1">Courier</label>
                            <select value={draft.courier} onChange={(e)=>setD("courier", e.target.value)}
                              className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm mb-2.5 bg-white">
                              <option value="">— none —</option>
                              {couriers.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
                            </select>

                            <Field label="Tracking ID" value={draft.trackingId}
                              onChange={(v)=>setD("trackingId", v)} mono />

                            <label className="block text-[11px] font-semibold text-gray-500 mb-1">Medal status</label>
                            <select value={draft.medalStatus} onChange={(e)=>setD("medalStatus", e.target.value)}
                              className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm bg-white">
                              {MEDAL_STATUSES.map((v) => (
                                <option key={v} value={v}>{v[0].toUpperCase() + v.slice(1)}</option>
                              ))}
                            </select>

                            <div className="text-[11px] text-gray-400 mt-2 leading-relaxed">
                              Tracking link builds itself from the courier and ID.
                            </div>
                          </div>
                        </div>

                        {editErr && (
                          <div className="mt-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
                            {editErr}
                          </div>
                        )}

                        <div className="flex gap-2 mt-4">
                          <button onClick={() => saveEdit(r._id)} disabled={saving}
                            className="bg-gray-900 disabled:bg-gray-300 text-white text-sm font-bold px-5 py-2 rounded-lg hover:bg-black">
                            {saving ? "Saving…" : "Save changes"}
                          </button>
                          <button onClick={() => { setEditing(null); setDraft(null); setEditErr(""); }}
                            className="border border-gray-200 text-gray-600 text-sm font-semibold px-4 py-2 rounded-lg hover:bg-gray-50">
                            Cancel
                          </button>
                        </div>
                      </td>
                    </tr>
                  ),
                ])}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Edit panel ke chhote hisse ─────────────────────────────── */

function Field({ label, value, onChange, type = "text", mono = false }) {
  return (
    <div className="mb-2.5">
      <label className="block text-[11px] font-semibold text-gray-500 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm
                    focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900
                    ${mono ? "font-mono" : ""}`}
      />
    </div>
  );
}

/* Courier ki key ko padhne layak naam mein badlo.

   ⚠️ List backend se aati hai. Yahan apni copy rakhte to ek din
   dono alag ho jaateen — aur customer ko galat tracking link
   chala jaata. List na aaye (network fail) to key hi dikha do,
   khali se behtar hai. */
function courierLabel(key, couriers) {
  if (!key) return "Courier";
  const hit = (couriers || []).find((c) => c.key === key);
  return hit ? hit.name : key;
}
