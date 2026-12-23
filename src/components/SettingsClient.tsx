'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/Toast';
import type { StorageInfo } from '@/lib/storage';

const FIELDS: { section: string; key: string; label: string; placeholder?: string; help?: string; type?: string }[] = [
  { section: 'Studio', key: 'studio_name', label: 'Studio / brand name', placeholder: 'KEE PRINCE BEATZ' },
  { section: 'Studio', key: 'producer_name', label: 'Producer name', placeholder: 'Nathaniel Sasuosei' },
  { section: 'Studio', key: 'tagline', label: 'Tagline', placeholder: 'Premium beats for serious artists' },
  { section: 'Studio', key: 'support_email', label: 'Public support email', placeholder: 'konjorprince24@gmail.com' },

  { section: 'Homepage', key: 'hero_headline', label: 'Hero headline (line 1)', placeholder: 'SOUND THAT' },
  { section: 'Homepage', key: 'hero_headline_accent', label: 'Hero headline (line 2)', placeholder: 'MOVES CROWDS' },
  { section: 'Homepage', key: 'hero_sub', label: 'Hero paragraph', placeholder: 'Buy exclusive Afrobeat…', type: 'textarea' },

  { section: 'Currency', key: 'currency', label: 'Currency code', placeholder: 'GHS' },
  { section: 'Currency', key: 'currency_symbol', label: 'Currency symbol', placeholder: 'GH₵' },

  { section: 'payments', key: 'paystack_public_key', label: 'Paystack public key', placeholder: 'pk_live_…', help: 'Leave blank to stay in demo checkout mode.' },
  { section: 'payments', key: 'paystack_secret_key', label: 'Paystack secret key', placeholder: 'sk_live_…', help: 'Stored in the database. You can also set PAYSTACK_SECRET_KEY in .env.' },
  { section: 'payments', key: 'momo_number', label: 'Your Mobile Money number', placeholder: '055 000 0000' },
  { section: 'payments', key: 'bank_name', label: 'Bank name', placeholder: 'GCB Bank' },
  { section: 'payments', key: 'bank_account_name', label: 'Account name', placeholder: 'Nathaniel Sasuosei' },
  { section: 'payments', key: 'bank_account_number', label: 'Account number', placeholder: '0000000000' },

  { section: 'email', key: 'email_from', label: 'From address', placeholder: 'KEE PRINCE BEATZ <orders@beatvault.gh>' },

  { section: 'studio', key: 'studio_bookable', label: 'Online booking', placeholder: '1', help: '1 = artists can book and pay a deposit. 0 = booking form is closed.' },
  { section: 'studio', key: 'studio_deposit_percent', label: 'Deposit to lock a slot (%)', placeholder: '50', help: 'Artists pay this share now and the balance at the studio. 50 = half.' },
  { section: 'studio', key: 'studio_open_hour', label: 'First session hour (24h)', placeholder: '10' },
  { section: 'studio', key: 'studio_close_hour', label: 'Last session hour (24h)', placeholder: '18' },
  { section: 'studio', key: 'studio_open_days', label: 'Open days', placeholder: '1-6', help: 'Monday = 1, Sunday = 0. Use 0-6 for every day.' },
  { section: 'studio', key: 'studio_address', label: 'Studio address', placeholder: 'Osu, Accra' },
  { section: 'studio', key: 'studio_phone', label: 'Studio phone', placeholder: '+233 55 000 0000' },
  { section: 'studio', key: 'studio_policy', label: 'Booking policy', placeholder: 'Arrive 10 minutes early…', type: 'textarea' },

  { section: 'whatsapp', key: 'whatsapp_number', label: 'Producer WhatsApp number', placeholder: '055 000 0000', help: 'Booking and beat order messages are sent straight to this WhatsApp number.' },
  { section: 'whatsapp', key: 'whatsapp_country_code', label: 'Country dialing code', placeholder: '233', help: 'Used to convert local numbers like 055… into 23355… for WhatsApp.' },
  { section: 'whatsapp', key: 'whatsapp_enabled', label: 'Enable WhatsApp notifications', placeholder: '1', help: '1 = active on bookings, orders and contact forms. 0 = off.' },
  { section: 'whatsapp', key: 'whatsapp_auto_open', label: 'Auto-open WhatsApp on booking / order', placeholder: '1', help: '1 = automatically opens the pre-filled WhatsApp message to you when a customer books or completes an order.' },
  { section: 'whatsapp', key: 'whatsapp_callmebot_key', label: 'CallMeBot API key (optional)', placeholder: '123456', help: 'Free instant server-to-WhatsApp push to your phone without customer interaction.' },
  { section: 'whatsapp', key: 'whatsapp_webhook_url', label: 'WhatsApp webhook / gateway URL (optional)', placeholder: 'https://…', help: 'POSTs JSON { to, message, kind, reference, whatsapp_url } whenever a booking or order lands.' },
  { section: 'whatsapp', key: 'whatsapp_cloud_token', label: 'Meta WhatsApp Cloud API token (optional)', placeholder: 'EAAG…' },
  { section: 'whatsapp', key: 'whatsapp_phone_number_id', label: 'Meta Phone Number ID (optional)', placeholder: '1029384756…' },
];

const SECTIONS = [
  { id: 'Studio', title: 'Studio identity', sub: 'Name, tagline and public contact details.' },
  { id: 'whatsapp', title: 'WhatsApp & website order alerts', sub: 'Receive studio booking and beat order messages on the website inbox and straight on your WhatsApp.' },
  { id: 'Homepage', title: 'Homepage copy', sub: 'The animated hero pulls its headline and paragraph from here.' },
  { id: 'Currency', title: 'Currency', sub: 'How prices are displayed and charged.' },
  { id: 'payments', title: 'Payments & payouts', sub: 'Connect Paystack to take real Mobile Money and bank payments.' },
  { id: 'email', title: 'Email', sub: 'Sender identity for delivery emails.' },
  { id: 'studio', title: 'Studio bookings', sub: 'Deposit share, opening hours and the policy shown on every booking.' },
];

export default function SettingsClient({
  settings,
  smtp,
  storage,
  paystack,
  whatsapp = 'wa.me',
}: {
  settings: Record<string, string>;
  smtp: boolean;
  storage: StorageInfo;
  paystack: string;
  whatsapp?: string;
}) {
  const [form, setForm] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    FIELDS.forEach((f) => (initial[f.key] = settings[f.key] ?? ''));
    return initial;
  });
  const [busy, setBusy] = useState(false);
  const [testingWa, setTestingWa] = useState(false);
  const toast = useToast();
  const router = useRouter();

  async function testWhatsApp() {
    const waWin = window.open('about:blank', '_blank');
    setTestingWa(true);
    try {
      await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const res = await fetch('/api/admin/whatsapp/test', { method: 'POST' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not send test');
      if (json.whatsapp_url) {
        if (waWin) waWin.location.href = json.whatsapp_url;
        else window.open(json.whatsapp_url, '_blank', 'noopener,noreferrer');
      } else {
        waWin?.close();
      }
      toast('Test alert sent to your Website Inbox & opened on WhatsApp');
      router.refresh();
    } catch (err: any) {
      waWin?.close();
      toast(err.message || 'Test failed', 'err');
    } finally {
      setTestingWa(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not save');
      toast('Settings saved');
      router.refresh();
    } catch (err: any) {
      toast(err.message || 'Could not save', 'err');
    } finally {
      setBusy(false);
    }
  }

  const statusPill = (ok: boolean, on: string, off: string) => (
    <span
      className={`chip ${
        ok ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
      }`}
    >
      {ok ? on : off}
    </span>
  );

  return (
    <form onSubmit={save} className="space-y-6">
      {SECTIONS.map((sec) => (
        <section key={sec.id} id={sec.id.toLowerCase()} className="card p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="display text-lg text-white">{sec.title.toUpperCase()}</h2>
              <p className="mt-1 text-[12px] text-white/40">{sec.sub}</p>
            </div>
            {sec.id === 'payments' && statusPill(paystack === 'live', 'Live payments', 'Demo mode')}
            {sec.id === 'email' && statusPill(smtp, 'SMTP connected', 'Outbox mode')}
            {sec.id === 'whatsapp' &&
              statusPill(
                form.whatsapp_enabled !== '0',
                whatsapp === 'wa.me' ? 'Direct WhatsApp + Website Inbox' : `Auto API (${whatsapp})`,
                'Disabled',
              )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.filter((f) => f.section === sec.id).map((f) => (
              <div key={f.key} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
                <label className="label">{f.label}</label>
                {f.type === 'textarea' ? (
                  <textarea
                    rows={3}
                    value={form[f.key] ?? ''}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    className="input resize-y"
                    placeholder={f.placeholder}
                  />
                ) : (
                  <input
                    value={form[f.key] ?? ''}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    className="input"
                    placeholder={f.placeholder}
                  />
                )}
                {f.help && <p className="mt-1.5 text-[11px] text-white/30">{f.help}</p>}
              </div>
            ))}
          </div>

          {sec.id === 'whatsapp' && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/[.06] p-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[.16em] text-emerald-300">
                  How it works
                </div>
                <p className="mt-1 max-w-xl text-[12px] leading-relaxed text-white/55">
                  Every studio booking and beat order is automatically delivered to your{' '}
                  <b className="text-white/80">Website Messages Inbox (/admin/messages)</b> and
                  prepared for your <b className="text-white/80">WhatsApp ({form.whatsapp_number || '055 000 0000'})</b>.
                </p>
              </div>
              <button
                type="button"
                onClick={testWhatsApp}
                disabled={testingWa}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-xs font-extrabold uppercase tracking-[.1em] text-black transition hover:bg-emerald-400 disabled:opacity-50"
              >
                <span>💬</span>
                {testingWa ? 'Sending test…' : 'Test Website + WhatsApp alert'}
              </button>
            </div>
          )}

          {sec.id === 'payments' && (
            <div className="mt-5 rounded-2xl border border-white/[.07] bg-white/[.02] p-4">
              <div className="text-[10px] font-bold uppercase tracking-[.16em] text-white/35">
                Webhook URL (paste into your Paystack dashboard)
              </div>
              <code className="mt-1.5 block break-all text-[12px] text-brand-300">
                {typeof window !== 'undefined' ? window.location.origin : ''}/api/paystack/webhook
              </code>
            </div>
          )}

          {sec.id === 'email' && (
            <div className="mt-5 rounded-2xl border border-white/[.07] bg-white/[.02] p-4">
              <div className="text-[10px] font-bold uppercase tracking-[.16em] text-white/35">
                SMTP credentials (set in .env, not stored in the browser)
              </div>
              <ul className="mt-2 space-y-1 text-[12px] text-white/45">
                <li>
                  <code className="text-white/70">SMTP_HOST</code> ·{' '}
                  <code className="text-white/70">SMTP_PORT</code> ·{' '}
                  <code className="text-white/70">SMTP_USER</code> ·{' '}
                  <code className="text-white/70">SMTP_PASS</code>
                </li>
                <li>
                  Current status:{' '}
                  <b className={smtp ? 'text-emerald-300' : 'text-amber-300'}>
                    {smtp ? 'connected — emails are delivered' : 'not connected — emails stored in the outbox'}
                  </b>
                </li>
              </ul>
            </div>
          )}

          {sec.id === 'Studio' && (
            <div className="mt-5 rounded-2xl border border-white/[.07] bg-white/[.02] p-4">
              <div className="text-[10px] font-bold uppercase tracking-[.16em] text-white/35">
                File storage
              </div>
              {storage.mode === 's3' ? (
                <p className="mt-1.5 text-[12px] text-white/45">
                  Using <b className="text-emerald-300">S3-compatible object storage</b> — bucket{' '}
                  <code className="text-white/70">{storage.bucket}</code>
                  {storage.endpoint ? (
                    <>
                      {' '}
                      at <code className="text-white/70">{storage.endpoint}</code>
                    </>
                  ) : (
                    ''
                  )}
                  .{' '}
                  {storage.access === 'public-url'
                    ? 'Objects are read from their public URL.'
                    : 'Bucket is private — every read is a short-lived presigned link served by /api/media/…, so previews, covers and paid downloads all work without exposing the bucket.'}{' '}
                  Links are signed for {Math.round(storage.signedTtl / 60)} min (
                  <code className="text-white/70">S3_SIGNED_TTL</code>).
                </p>
              ) : (
                <p className="mt-1.5 text-[12px] text-white/45">
                  Currently using <b className="text-white/70">local disk</b> (public/uploads, or the
                  temp dir on serverless). To store uploads in real object storage, set{' '}
                  <code className="text-white/70">S3_BUCKET</code>,{' '}
                  <code className="text-white/70">S3_ACCESS_KEY_ID</code>,{' '}
                  <code className="text-white/70">S3_SECRET_ACCESS_KEY</code>
                  {` and `}
                  <code className="text-white/70">S3_ENDPOINT</code> in .env — works with AWS S3,
                  Cloudflare R2, MinIO, Backblaze B2… For a Neon Storage bucket declared in{' '}
                  <code className="text-white/70">neon.ts</code>, <code className="text-white/70">neon deploy</code>{' '}
                  injects <code className="text-white/70">AWS_ACCESS_KEY_ID</code>,{' '}
                  <code className="text-white/70">AWS_SECRET_ACCESS_KEY</code>,{' '}
                  <code className="text-white/70">AWS_ENDPOINT_URL_S3</code> and{' '}
                  <code className="text-white/70">AWS_REGION</code> automatically — just also set{' '}
                  <code className="text-white/70">S3_BUCKET=assets</code>. Private buckets are fine:
                  reads are presigned.
                </p>
              )}
            </div>
          )}
        </section>
      ))}

      <div className="flex justify-end">
        <button type="submit" disabled={busy} className="btn-red !px-8 !py-3.5 text-sm">
          {busy ? 'Saving…' : 'Save settings'}
        </button>
      </div>
    </form>
  );
}
