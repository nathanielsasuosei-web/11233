'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useToast } from './Toast';

/**
 * Artist dashboard navigation, three forms (same pattern as the storefront
 * and producer panel):
 *  - phone  (<768px):        bottom tab bar (+ "More" sheet)
 *  - tablet (768–1023px):    left sidebar
 *  - web    (≥1024px):       top bar under the storefront header
 */

const LINKS = [
  { href: '/dashboard', label: 'Overview', icon: '◎' },
  { href: '/dashboard/library', label: 'My beats', icon: '🎧' },
  { href: '/dashboard/studio', label: 'Studio bookings', icon: '🎙️' },
  { href: '/dashboard/messages', label: 'Messages', icon: '✉️' },
  { href: '/dashboard/account', label: 'Account', icon: '⚙' },
];

/** Tabs always visible in the phone bottom bar ("Studio" shortens the label). */
const BOTTOM_LINKS = [
  { ...LINKS[0], short: 'Overview' },
  { ...LINKS[1], short: 'My beats' },
  { ...LINKS[2], short: 'Studio' },
  { ...LINKS[3], short: 'Messages' },
];

export default function DashboardNav({ name }: { name: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [more, setMore] = useState(false);

  useEffect(() => setMore(false), [pathname]);

  async function logout() {
    setBusy(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    toast('Logged out');
    router.push('/');
    router.refresh();
  }

  const isActive = (href: string) =>
    href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(href);

  const userBlock = (
    <div className="flex min-w-0 items-center gap-3">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-[13px] font-black text-white">
        {name.slice(0, 2).toUpperCase()}
      </div>
      <div className="hidden min-w-0 min-[1280px]:block">
        <div className="truncate text-[13px] font-bold text-white">{name}</div>
        <div className="text-[10px] uppercase tracking-[.14em] text-white/35">Artist</div>
      </div>
    </div>
  );

  return (
    <>
      {/* ================= web: top bar ================= */}
      <div className="card z-30 hidden items-center gap-3 px-4 py-3 lg:sticky lg:top-24 lg:flex">
        {userBlock}
        <nav
          aria-label="Account navigation"
          className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-0.5"
        >
          {LINKS.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] font-semibold transition xl:px-4 ${
                  active
                    ? 'bg-brand-500/15 text-brand-200 shadow-[inset_0_0_0_1px_rgba(255,45,58,.3)]'
                    : 'text-white/55 hover:bg-white/[.05] hover:text-white'
                }`}
              >
                <span className="text-[13px]">{l.icon}</span>
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link href="/beats" className="btn-red hidden !px-4 !py-2 text-xs min-[1280px]:inline-flex">
            Browse more beats
          </Link>
          <button
            onClick={logout}
            disabled={busy}
            className="btn-dark !px-4 !py-2 text-xs"
          >
            Log out
          </button>
        </div>
      </div>

      {/* ================= tablet: left sidebar ================= */}
      <aside className="hidden w-56 shrink-0 md:block lg:hidden">
        <div className="sticky top-6">
          <div className="card overflow-hidden">
            <div className="border-b border-white/[.07] p-5">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-700 text-sm font-black text-white">
                {name.slice(0, 2).toUpperCase()}
              </div>
              <div className="mt-3 truncate text-[14px] font-bold text-white">{name}</div>
              <div className="text-[11px] uppercase tracking-[.14em] text-white/35">Artist</div>
            </div>

            <nav aria-label="Account tablet navigation" className="p-2">
              {LINKS.map((l) => {
                const active = isActive(l.href);
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition ${
                      active
                        ? 'bg-brand-500/15 text-brand-200'
                        : 'text-white/50 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="w-4 text-center text-[13px]">{l.icon}</span>
                    {l.label}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-white/[.07] p-2">
              <button
                onClick={logout}
                disabled={busy}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold text-white/40 transition hover:bg-brand-500/10 hover:text-brand-300"
              >
                <span className="w-4 text-center">→</span>
                Log out
              </button>
            </div>
          </div>

          <Link href="/beats" className="btn-red mt-4 w-full text-xs">
            Browse more beats
          </Link>
        </div>
      </aside>

      {/* ================= phone: bottom tab bar ================= */}
      {more && (
        <button
          aria-label="Close menu"
          onClick={() => setMore(false)}
          className="fixed inset-0 z-[45] bg-black/60 backdrop-blur-sm md:hidden"
        />
      )}
      <div
        role="dialog"
        aria-label="More account options"
        aria-hidden={!more}
        className={`fixed inset-x-3 bottom-[calc(74px+env(safe-area-inset-bottom))] z-50 mx-auto max-w-lg transition-all duration-300 md:hidden ${
          more
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        <div className="rounded-3xl border border-white/10 bg-ink-850 p-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,.9)]">
          <div className="grid grid-cols-3 gap-2">
            <Link
              href="/dashboard/account"
              onClick={() => setMore(false)}
              aria-current={isActive('/dashboard/account') ? 'page' : undefined}
              tabIndex={more ? 0 : -1}
              className={`flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl px-1 py-3 text-[11px] font-bold transition ${
                isActive('/dashboard/account')
                  ? 'bg-brand-500/15 text-brand-200'
                  : 'bg-white/[.03] text-white/70 hover:bg-white/[.06] hover:text-white'
              }`}
            >
              <span className="text-[19px] leading-none">⚙</span>
              Account
            </Link>
            <Link
              href="/beats"
              onClick={() => setMore(false)}
              tabIndex={more ? 0 : -1}
              className="flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-white/[.03] px-1 py-3 text-[11px] font-bold text-white/70 transition hover:bg-white/[.06] hover:text-white"
            >
              <span className="text-[19px] leading-none">🎵</span>
              Browse beats
            </Link>
            <button
              onClick={logout}
              disabled={busy}
              tabIndex={more ? 0 : -1}
              className="flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-white/[.03] px-1 py-3 text-[11px] font-bold text-white/70 transition hover:bg-white/[.06] hover:text-white"
            >
              <span className="text-[19px] leading-none">→</span>
              Log out
            </button>
          </div>
        </div>
      </div>

      <nav
        aria-label="Account mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-white/[.08] bg-black/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {BOTTOM_LINKS.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-[58px] flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-bold transition ${
                  active ? 'text-brand-300' : 'text-white/50 hover:text-white'
                }`}
              >
                {active && (
                  <span className="absolute inset-x-9 top-0 h-[3px] rounded-b-full bg-brand-500 shadow-[0_0_12px_rgba(255,45,58,.7)]" />
                )}
                <span className="text-[19px] leading-none">{l.icon}</span>
                {l.short}
              </Link>
            );
          })}
          <button
            onClick={() => setMore((v) => !v)}
            aria-expanded={more}
            aria-haspopup="dialog"
            aria-label={more ? 'Close more menu' : 'Open more menu'}
            className={`relative flex min-h-[58px] flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-bold transition ${
              more ? 'text-brand-300' : 'text-white/50 hover:text-white'
            }`}
          >
            <span className="text-[19px] leading-none">{more ? '✕' : '···'}</span>
            More
          </button>
        </div>
      </nav>
    </>
  );
}
