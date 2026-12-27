'use client';

import { useEffect, useState, useCallback } from 'react';
import { adminAPI } from '@/lib/api';
import Shell from '../Shell';

/* ═══════════════════════════════════════════════════════════════
   ADMIN → MARKETING → LOYALTY COUPONS

   ⚠️ Jo coupon redeem ho chuka hai uska hisaab yahan se nahi
   badalta. Wo Registration par likha ja chuka hai aur paisa aa
   chuka hai — use chhedna hisaab bigaad dega. Backend bhi mana
   karta hai; yahan button hi grey rehta hai.
   ═══════════════════════════════════════════════════════════════ */

const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const day = (d) => (d ? new Date(d).toLocaleDateString('en-IN',
  { day: '2-digit', month: 'short', year: '2-digit' }) : '—');

const STATE = {
  active:   { label: 'Active',   bg: '#dcfce7', fg: '#15803d' },
  reserved: { label: 'Reserved', bg: '#fef3c7', fg: '#92400e' },
  used:     { label: 'Used',     bg: '#dbeafe', fg: '#1d4ed8' },
  expired:  { label: 'Expired',  bg: '#fee2e2', fg: '#b91c1c' },
  disabled: { label: 'Disabled', bg: '#f1f5f9', fg: '#64748b' },
  inactive: { label: 'Not live', bg: '#f1f5f9', fg: '#64748b' },
};

export default function LoyaltyAdmin() {
  const [tab, setTab] = useState('overview');

  const [stats, setStats] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [events, setEvents] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [sharedCount, setSharedCount] = useState(0);

  const load = useCallback(async () => {
    setErr('');
    try {
      const [s, c, e] = await Promise.all([
        adminAPI.loyalty.overview(),
        adminAPI.loyalty.campaigns.list(),
        adminAPI.loyalty.events(),
      ]);
      if (s.success) setStats(s);
      if (c.success) setCampaigns(c.campaigns);
      if (e.success) setEvents(e.events);
      if (!s.success) setErr(s.message || 'Could not load');
    } catch (ex) { setErr(ex.message); }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <Shell title="Loyalty Coupons" subtitle="Returning participant rewards">
      {err && <Card><div style={{ color: '#b91c1c' }}>{err}</div></Card>}

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {[['overview', 'Overview'], ['campaigns', 'Campaigns'],
          ['shared', `Shared numbers${sharedCount ? ` (${sharedCount})` : ''}`],
          ['coupons', 'Coupons']].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} style={tab === k ? tabOn : tabOff}>{l}</button>
        ))}
      </div>

      {tab === 'overview' && <Overview stats={stats} campaigns={campaigns}
        busy={busy} setBusy={setBusy} reload={load} />}

      {tab === 'campaigns' && <Campaigns rows={campaigns} events={events} reload={load} />}

      {tab === 'shared' && <SharedPhones onCount={setSharedCount} />}

      {tab === 'coupons' && <Coupons />}
    </Shell>
  );
}

/* ─────────────────────────── OVERVIEW ─────────────────────────── */
function Overview({ stats, campaigns, busy, setBusy, reload }) {
  const [msg, setMsg] = useState('');
  const live = campaigns.find((c) => c.active);

  if (!stats) return <Card><div style={{ color: '#868e96' }}>Loading…</div></Card>;

  const generate = async () => {
    if (!live) { setMsg('Switch a campaign on first.'); return; }
    setBusy(true); setMsg('');
    const r = await adminAPI.loyalty.generate({ campaignId: live._id, limit: 200 });
    setBusy(false);
    setMsg(r.success
      ? `Looked at ${r.looked} · created ${r.created} · already had ${r.existing}${r.remaining ? ` · ${r.remaining} still to go — press again` : ' · all done'}`
      : (r.message || 'Could not generate'));
    reload();
  };

  const notify = async () => {
    if (!live) { setMsg('Switch a campaign on first.'); return; }
    if (!confirm(
      'Send the reward email to runners who have a coupon but have not been emailed yet?\n\n' +
      'Anyone already emailed is skipped automatically.'
    )) return;
    setBusy(true); setMsg('');
    const r = await adminAPI.loyalty.notify({ campaignId: live._id, limit: 50 });
    setBusy(false);
    setMsg(r.success
      ? `Sent ${r.sent} · already had it ${r.alreadySent} · no email on file ${r.noEmail}${r.failed ? ` · failed ${r.failed}` : ''}`
      : (r.message || 'Could not send'));
  };

  return (
    <>
      {!live && (
        <div style={warn}>
          <strong>No campaign is switched on.</strong>
          <div style={{ fontSize: 13, marginTop: 4 }}>
            Coupons can still be generated, but nobody can use one until a campaign
            is live and has at least one event.
          </div>
        </div>
      )}

      <div style={grid}>
        <Stat label="Eligible participants" value={stats.eligibleParticipants?.toLocaleString('en-IN')} big />
        <Stat label="Coupons generated" value={stats.couponsGenerated?.toLocaleString('en-IN')} />
        <Stat label="Used" value={stats.used} accent="#1d4ed8" />
        <Stat label="Discount given" value={money(stats.totalDiscountGiven)} accent="#15803d" />
      </div>

      <Card title="Coupon status">
        <div style={grid}>
          <Stat label="Active" value={stats.active} />
          <Stat label="Reserved" value={stats.reserved} accent={stats.reserved ? '#92400e' : undefined} />
          <Stat label="Expired" value={stats.expired} />
          <Stat label="Disabled" value={stats.disabled} />
        </div>
        <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 10, lineHeight: 1.6 }}>
          &ldquo;Reserved&rdquo; is someone paying right now — it frees up on its own
          after 20 minutes if the payment never completes.
        </div>
      </Card>

      <Card title="Paid registrations from loyalty coupons">
        <div style={grid}>
          <Stat label="Registrations" value={stats.paidRegistrations} />
          <Stat label="Collected" value={money(stats.revenueAfterDiscount)} />
          <Stat label="Discount given" value={money(stats.totalDiscountGiven)} accent="#15803d" />
        </div>
      </Card>

      {/* ── Campaign kaise chal raha hai ──
          ⚠️ Yahan kabhi kisi ka coupon code nahi dikhta — sirf ginti. */}
      {stats.funnel && (
        <Card title={`Campaign performance${stats.campaignName ? ` — ${stats.campaignName}` : ''}`}>
          <div style={grid}>
            <Stat label="Banner seen"     value={stats.funnel.bannerViews?.toLocaleString('en-IN')} />
            <Stat label="CTA clicked"     value={stats.funnel.ctaClicks?.toLocaleString('en-IN')}
                  accent={stats.funnel.ctaRate ? '#1d4ed8' : undefined} />
            <Stat label="Rewards opened"  value={stats.funnel.pageViews?.toLocaleString('en-IN')} />
            <Stat label="Coupon copied"   value={stats.funnel.copyClicks?.toLocaleString('en-IN')} />
          </div>

          <div style={{ ...grid, marginTop: 12 }}>
            <Stat label="Applied OK"      value={stats.funnel.validateOk?.toLocaleString('en-IN')} accent="#15803d" />
            <Stat label="Apply failed"    value={stats.funnel.validateFail?.toLocaleString('en-IN')}
                  accent={stats.funnel.validateFail ? '#b91c1c' : undefined} />
            <Stat label="Registered"      value={stats.funnel.registrations?.toLocaleString('en-IN')} accent="#15803d" />
          </div>

          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginTop: 14,
                        fontSize: 12.5, color: '#6b7280' }}>
            <span>Banner → CTA <strong>{stats.funnel.ctaRate}%</strong></span>
            <span>Opened → copied <strong>{stats.funnel.copyRate}%</strong></span>
            <span>Copied → applied <strong>{stats.funnel.applyRate}%</strong></span>
            <span>Applied → registered <strong>{stats.funnel.finishRate}%</strong></span>
          </div>

          <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 10, lineHeight: 1.6 }}>
            &ldquo;Registered&rdquo; comes from the registrations themselves, not from a
            counter — so it is always the real number.
          </div>
        </Card>
      )}

      {/* ⚠️ Admin ko ye dikhna hi chahiye.

          Generate dabane par 123 numbers chhoot jaate hain. Agar
          yahan na likha ho to admin samjhega sab ho gaya, aur wo
          123 log kabhi reward paayenge hi nahi — kisi ko pata bhi
          nahi chalega. */}
      {stats.ambiguous > 0 && (
        <div style={warn}>
          <strong>{stats.ambiguous} mobile numbers need your decision.</strong>
          <div style={{ fontSize: 13, marginTop: 4, lineHeight: 1.6 }}>
            More than one account uses each of these numbers. Nobody is picked
            automatically — open <strong>Shared numbers</strong> and choose who
            gets the coupon, or skip the number.
          </div>
        </div>
      )}

      <Card title="Actions">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button onClick={generate} disabled={busy} style={btnPrimary}>
            {busy ? 'Working…' : 'Generate coupons (200 at a time)'}
          </button>
          <button onClick={notify} disabled={busy} style={btnLight}>
            Send reward emails (50 at a time)
          </button>
        </div>
        {msg && <div style={{ marginTop: 12, fontSize: 13.5, color: '#374151' }}>{msg}</div>}
        <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 12, lineHeight: 1.65 }}>
          Both run in small batches so the request does not time out. Pressing them
          again is safe — nobody gets a second coupon or a second email.
        </div>
      </Card>
    </>
  );
}

/* ─────────────────────────── CAMPAIGNS ────────────────────────── */
const BLANK = {
  name: '', eventSlugs: [], normalPercent: 10, tshirtPercent: 16,
  maxDiscount: 0, startsAt: '', expiresAt: '', note: '',
};

function Campaigns({ rows, events, reload }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const edit = (c) => setForm({
    _id: c._id, name: c.name, eventSlugs: c.eventSlugs || [],
    normalPercent: c.normalPercent, tshirtPercent: c.tshirtPercent,
    maxDiscount: c.maxDiscount || 0,
    startsAt: c.startsAt ? String(c.startsAt).slice(0, 10) : '',
    expiresAt: c.expiresAt ? String(c.expiresAt).slice(0, 10) : '',
    note: c.note || '',
  });

  const save = async () => {
    setSaving(true);
    const r = form._id
      ? await adminAPI.loyalty.campaigns.update(form._id, form)
      : await adminAPI.loyalty.campaigns.create(form);
    setSaving(false);
    if (!r.success) { alert(r.message || 'Could not save'); return; }
    setForm(null); reload();
  };

  const toggle = async (c) => {
    const r = await adminAPI.loyalty.campaigns.toggle(c._id, !c.active);
    if (!r.success) alert(r.message || 'Could not change');
    reload();
  };

  return (
    <>
      {!form && (
        <button onClick={() => setForm({ ...BLANK })} style={{ ...btnPrimary, marginBottom: 14 }}>
          + New campaign
        </button>
      )}

      {form && (
        <Card title={form._id ? `Editing ${form.name}` : 'New campaign'}>
          <Field label="Name">
            <input style={input} value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Republic Day Returning Participant Offer" />
          </Field>

          <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
            <Field label="Normal registration %" hint="Package without a T-shirt">
              <input type="number" min={0} max={100} style={input} value={form.normalPercent}
                onChange={(e) => setForm({ ...form, normalPercent: e.target.value })} />
            </Field>
            <Field label="T-shirt package %" hint="Package that includes a T-shirt">
              <input type="number" min={0} max={100} style={input} value={form.tshirtPercent}
                onChange={(e) => setForm({ ...form, tshirtPercent: e.target.value })} />
            </Field>
            <Field label="Maximum discount ₹" hint="0 = no cap">
              <input type="number" min={0} style={input} value={form.maxDiscount}
                onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} />
            </Field>
            <Field label="Starts" hint="Blank = right away">
              <input type="date" style={input} value={form.startsAt}
                onChange={(e) => setForm({ ...form, startsAt: e.target.value })} />
            </Field>
            <Field label="Ends" hint="Blank = no end date">
              <input type="date" style={input} value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
            </Field>
          </div>

          <Field label="Which events" hint="The coupon works only on the events you tick">
            <div style={{ display: 'grid', gap: 6, maxHeight: 220, overflowY: 'auto', padding: 2 }}>
              {events.map((e) => (
                <label key={e.slug} style={check}>
                  <input
                    type="checkbox"
                    checked={form.eventSlugs.includes(e.slug)}
                    onChange={(ev) => setForm({
                      ...form,
                      eventSlugs: ev.target.checked
                        ? [...form.eventSlugs, e.slug]
                        : form.eventSlugs.filter((s) => s !== e.slug),
                    })}
                  />
                  <span>
                    {e.title}
                    <span style={{ color: '#9ca3af' }}>
                      {' '}· ₹{e.price}{e.isRegistrationOpen ? '' : ' · closed'}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </Field>

          {form.eventSlugs.length === 0 && (
            <div style={{ ...warn, marginTop: 10 }}>
              No event ticked — this campaign cannot be switched on.
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
            <button onClick={save} disabled={saving} style={btnPrimary}>
              {saving ? 'Saving…' : form._id ? 'Save changes' : 'Create campaign'}
            </button>
            <button onClick={() => setForm(null)} style={btnLight}>Cancel</button>
          </div>
        </Card>
      )}

      {rows.map((c) => (
        <Card key={c._id} style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ fontWeight: 800, fontSize: 15 }}>{c.name}</div>
              <div style={{ fontSize: 12.5, color: '#6b7280', marginTop: 3 }}>
                {c.normalPercent}% normal · {c.tshirtPercent}% T-shirt
                {c.maxDiscount > 0 && ` · max ${money(c.maxDiscount)}`}
                {c.expiresAt && ` · ends ${day(c.expiresAt)}`}
              </div>
              <div style={{ fontSize: 12.5, color: '#9ca3af', marginTop: 3 }}>
                {c.eventSlugs?.length ? c.eventSlugs.join(', ') : 'no events'}
                {' · '}{c.couponCount} coupon{c.couponCount === 1 ? '' : 's'}
              </div>
            </div>

            <span style={{
              ...tag,
              background: c.active ? '#dcfce7' : '#f1f5f9',
              color: c.active ? '#15803d' : '#64748b',
            }}>
              {c.active ? 'Live' : 'Off'}
            </span>

            <button onClick={() => edit(c)} style={btnLight}>Edit</button>
            <button onClick={() => toggle(c)} style={btnLight}>
              {c.active ? 'Switch off' : 'Switch on'}
            </button>
          </div>

          {(c.history || []).length > 0 && (
            <details style={{ marginTop: 10 }}>
              <summary style={{ fontSize: 12, color: '#9ca3af', cursor: 'pointer' }}>
                Change history ({c.history.length})
              </summary>
              <div style={{ marginTop: 6 }}>
                {c.history.slice().reverse().slice(0, 12).map((h, i) => (
                  <div key={i} style={{ fontSize: 12, color: '#6b7280', padding: '2px 0' }}>
                    {h.what} · {day(h.at)} · {h.by}
                  </div>
                ))}
              </div>
            </details>
          )}
        </Card>
      ))}
    </>
  );
}

/* ─────────────────────────── COUPONS ──────────────────────────── */
function Coupons() {
  const [rows, setRows] = useState([]);
  const [info, setInfo] = useState({ total: 0, pages: 1, page: 1 });
  const [busy, setBusy] = useState(true);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');

  const load = async (page = 1) => {
    setBusy(true);
    const r = await adminAPI.loyalty.coupons({
      page, limit: 25, ...(q ? { q } : {}), ...(status ? { status } : {}),
    });
    setBusy(false);
    if (!r.success) return;
    setRows(r.coupons);
    setInfo({ total: r.total, pages: r.pages, page: r.page });
  };

  useEffect(() => { load(1); /* eslint-disable-next-line */ }, [status]);

  const exportCsv = async () => {
    const r = await adminAPI.loyalty.csv({ ...(q ? { q } : {}), ...(status ? { status } : {}) });
    if (!r.success) { alert(r.message || 'Could not build the CSV.'); return; }
    const url = URL.createObjectURL(new Blob([r.text], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url; a.download = `loyalty-coupons-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Card title="Find">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: 1, minWidth: 180 }}>
            <Field label="Search" hint="Name, email or coupon code">
              <input style={input} value={q} onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && load(1)} />
            </Field>
          </div>
          <div style={{ minWidth: 140 }}>
            <Field label="Status">
              <select style={input} value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">Any</option>
                {Object.keys(STATE).map((k) => <option key={k} value={k}>{STATE[k].label}</option>)}
              </select>
            </Field>
          </div>
          <button onClick={() => load(1)} style={btnPrimary}>Apply</button>
          <button onClick={exportCsv} style={btnLight}>Export CSV</button>
        </div>
      </Card>

      <div style={{ fontSize: 13, color: '#6b7280', margin: '0 0 10px 2px' }}>
        {info.total} coupon{info.total === 1 ? '' : 's'}
      </div>

      {busy && <Card><div style={{ color: '#868e96' }}>Loading…</div></Card>}

      {!busy && rows.length === 0 && (
        <Card><div style={{ color: '#9ca3af' }}>Nothing matches that.</div></Card>
      )}

      {!busy && rows.map((c) => {
        const st = STATE[c.status] || STATE.inactive;
        const redeemed = c.status === 'used';
        return (
          <Card key={c._id} style={{ marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ fontWeight: 800 }}>
                  {c.name || '(no name)'}
                  <code style={{ marginLeft: 10, fontSize: 12.5, color: '#14532d', letterSpacing: 1 }}>
                    {c.code}
                  </code>
                </div>
                <div style={{ fontSize: 12.5, color: '#6b7280', marginTop: 2 }}>
                  {c.email}{c.phone ? ` · ${c.phone}` : ''}
                </div>
              </div>

              <span style={{ ...tag, background: st.bg, color: st.fg }}>{st.label}</span>

              <div style={{ fontSize: 12.5, color: '#6b7280', minWidth: 90, textAlign: 'right' }}>
                {c.normalPercent}% / {c.tshirtPercent ?? '—'}%
              </div>

              <button
                onClick={async () => {
                  const r = await adminAPI.loyalty.toggleCoupon(c._id, c.status === 'disabled');
                  if (!r.success) alert(r.message);
                  load(info.page);
                }}
                disabled={redeemed}
                title={redeemed ? 'Redeemed — its history cannot be changed' : ''}
                style={redeemed ? { ...btnLight, opacity: .4, cursor: 'not-allowed' } : btnLight}
              >
                {c.status === 'disabled' ? 'Enable' : 'Disable'}
              </button>
            </div>

            {redeemed && (
              <div style={{
                marginTop: 10, paddingTop: 10, borderTop: '1px solid #f1f3f5',
                fontSize: 12.5, color: '#4b5563', display: 'flex', gap: 18, flexWrap: 'wrap',
              }}>
                <span>{day(c.redeemedAt)}</span>
                <span>{c.appliedEvent}</span>
                {c.package && <span>{c.package}</span>}
                <span>{money(c.originalAmount)} − {money(c.discountAmount)} ({c.appliedPercent}%) = <strong>{money(c.finalPaid)}</strong></span>
                {c.registrationId && <span>BIB {c.registrationId}</span>}
                {c.paymentId && <code style={{ fontSize: 11 }}>{c.paymentId}</code>}
              </div>
            )}
          </Card>
        );
      })}

      {info.pages > 1 && (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', padding: 10 }}>
          <button disabled={info.page <= 1} onClick={() => load(info.page - 1)} style={btnLight}>← Prev</button>
          <span style={{ alignSelf: 'center', fontSize: 13, color: '#6b7280' }}>{info.page} / {info.pages}</span>
          <button disabled={info.page >= info.pages} onClick={() => load(info.page + 1)} style={btnLight}>Next →</button>
        </div>
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SHARED NUMBERS — admin ka faisla

   ⚠️ Yahan koi account apne aap nahi chunta, aur na hi chun sakta
   hai. Ek number par do account hain: zyadatar ek hi insaan ke
   (ek hi naam, bas dobara sign-up kar liya), par kabhi parivaar
   bhi hota hai. Galat chuna to asli runner ko reward milta hi
   nahi — aur use pata bhi nahi chalta.

   Naam milte hain ya nahi, bas itna ishara dete hain. Faisla
   admin ka.
   ═══════════════════════════════════════════════════════════════ */
function SharedPhones({ onCount }) {
  const [rows, setRows] = useState([]);
  const [campaignId, setCampaignId] = useState(null);
  const [busy, setBusy] = useState(true);
  const [working, setWorking] = useState('');
  const [msg, setMsg] = useState('');
  const [onlyOpen, setOnlyOpen] = useState(true);

  const load = useCallback(async () => {
    setBusy(true);
    const r = await adminAPI.loyalty.ambiguous();
    setBusy(false);
    if (!r.success) { setMsg(r.message || 'Could not load'); return; }
    setRows(r.groups);
    setCampaignId(r.campaignId);
    onCount?.(r.groups.filter((g) => !g.decided && !g.skipped).length);
  }, [onCount]);

  useEffect(() => { load(); }, [load]);

  const choose = async (phone, userId, name) => {
    if (!confirm(`Give this number's reward coupon to ${name}?\n\nOnly this account will be able to use it.`)) return;
    setWorking(phone); setMsg('');
    const r = await adminAPI.loyalty.choose({ campaignId, phone, userId });
    setWorking('');
    setMsg(r.success ? `Coupon ${r.created ? 'created' : 'already existed'} for ${name}.` : (r.message || 'Failed'));
    load();
  };

  const skip = async (phone, undo) => {
    setWorking(phone);
    await adminAPI.loyalty.skipPhone({ campaignId, phone, undo });
    setWorking('');
    load();
  };

  const open = rows.filter((g) => !g.decided && !g.skipped);
  const shown = onlyOpen ? open : rows;

  if (busy) return <Card><div style={{ color: '#868e96' }}>Loading…</div></Card>;

  return (
    <>
      <Card>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: 220, fontSize: 13.5, color: '#374151', lineHeight: 1.6 }}>
            <strong>{open.length}</strong> number{open.length === 1 ? '' : 's'} still need a decision
            {rows.length !== open.length && <> · {rows.length - open.length} done</>}
          </div>
          <label style={{ ...check, fontSize: 13 }}>
            <input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} />
            <span>Hide the ones I have handled</span>
          </label>
        </div>
        {msg && <div style={{ marginTop: 10, fontSize: 13.5, color: '#374151' }}>{msg}</div>}
      </Card>

      {shown.length === 0 && (
        <Card><div style={{ color: '#9ca3af' }}>
          Nothing left here. Every shared number has been decided or skipped.
        </div></Card>
      )}

      {shown.map((g) => (
        <Card key={g.phone} style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
            <code style={{ fontSize: 14, fontWeight: 800, letterSpacing: 1, color: '#111' }}>
              {g.phone.slice(0, 2)}&bull;&bull;&bull;&bull;{g.phoneTail}
            </code>
            <span style={{ fontSize: 12.5, color: '#6b7280' }}>
              {g.accounts.length} accounts
            </span>

            {g.namesMatch
              ? <span style={{ ...tag, background: '#dbeafe', color: '#1d4ed8' }}>names match</span>
              : <span style={{ ...tag, background: '#fef3c7', color: '#92400e' }}>different names</span>}

            {g.decided && <span style={{ ...tag, background: '#dcfce7', color: '#15803d' }}>decided</span>}
            {g.skipped && <span style={{ ...tag, background: '#f1f5f9', color: '#64748b' }}>skipped</span>}

            <div style={{ marginLeft: 'auto' }}>
              {!g.decided && (
                <button onClick={() => skip(g.phone, g.skipped)} disabled={working === g.phone} style={btnLight}>
                  {g.skipped ? 'Un-skip' : 'Skip this number'}
                </button>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            {g.accounts.map((a) => {
              const chosen = g.chosenOwner === a.userId;
              return (
                <div key={a.userId} style={{
                  display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
                  padding: '10px 12px', borderRadius: 10,
                  border: '1px solid ' + (chosen ? '#86efac' : '#e9ecef'),
                  background: chosen ? '#f0fdf4' : '#fff',
                }}>
                  <div style={{ flex: 1, minWidth: 190 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{a.name || '(no name)'}</div>
                    <div style={{ fontSize: 12.5, color: '#6b7280', marginTop: 2 }}>{a.email}</div>
                    <div style={{ fontSize: 11.5, color: '#9ca3af', marginTop: 2 }}>{a.userId}</div>
                  </div>

                  <div style={{ fontSize: 12.5, color: '#4b5563', textAlign: 'right', minWidth: 120 }}>
                    <div><strong>{a.registrations}</strong> registration{a.registrations === 1 ? '' : 's'}</div>
                    <div style={{ color: '#9ca3af' }}>since {day(a.firstAt)}</div>
                  </div>

                  {chosen ? (
                    <span style={{ ...tag, background: '#dcfce7', color: '#15803d' }}>has the coupon</span>
                  ) : g.decided ? (
                    <span style={{ fontSize: 12, color: '#9ca3af' }}>not chosen</span>
                  ) : (
                    <button
                      onClick={() => choose(g.phone, a.userId, a.name || a.email)}
                      disabled={working === g.phone}
                      style={btnPrimary}
                    >
                      Give the coupon to this one
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      ))}
    </>
  );
}

/* ─────────────────────────── bits ─────────────────────────────── */
const Card = ({ title, children, style }) => (
  <div style={{ background: '#fff', borderRadius: 14, padding: 16, marginBottom: 14,
                boxShadow: '0 2px 8px rgba(0,0,0,.06)', ...style }}>
    {title && (
      <h2 style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 800, letterSpacing: .6,
                   textTransform: 'uppercase', color: '#6b7280' }}>{title}</h2>
    )}
    {children}
  </div>
);

const Field = ({ label, hint, children }) => (
  <div style={{ marginBottom: 12 }}>
    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 5 }}>
      {label}
    </label>
    {children}
    {hint && <div style={{ fontSize: 11.5, color: '#9ca3af', marginTop: 4 }}>{hint}</div>}
  </div>
);

const Stat = ({ label, value, accent, big }) => (
  <div style={{ background: '#fff', border: '1px solid #e9ecef', borderRadius: 10, padding: '14px 16px' }}>
    <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: .6, color: '#9ca3af', textTransform: 'uppercase' }}>
      {label}
    </div>
    <div style={{ fontSize: big ? 26 : 22, fontWeight: 900, marginTop: 4, color: accent || '#111' }}>
      {value ?? 0}
    </div>
  </div>
);

const grid = { display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' };
const input = { width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb',
                outline: 'none', fontSize: 14, fontFamily: 'inherit', boxSizing: 'border-box' };
const btnPrimary = { background: '#111', color: '#fff', border: 'none', padding: '10px 18px',
                     borderRadius: 8, fontWeight: 700, fontSize: 13.5, cursor: 'pointer' };
const btnLight = { background: '#fff', color: '#374151', border: '1px solid #e5e7eb',
                   padding: '9px 16px', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: 'pointer' };
const tabOn = { ...btnPrimary, borderRadius: 100 };
const tabOff = { ...btnLight, borderRadius: 100 };
const tag = { fontSize: 11, fontWeight: 800, padding: '4px 10px', borderRadius: 100,
              textTransform: 'uppercase', letterSpacing: .4 };
const check = { display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, color: '#374151', cursor: 'pointer' };
const warn = { background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 10,
               padding: '12px 14px', marginBottom: 14, color: '#92400e', lineHeight: 1.6 };
