'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCart } from './CartProvider';
import { useSettings } from './SettingsProvider';

/**
 * Responsive navigation, three forms:
 *  - phone  (<768px):        slim top pill (logo + cart) + bottom tab bar
 *  - tablet (768–1023px):    fixed left icon rail
 *  - web    (≥1024px):       floating top pill with inline links
 * Inside the artist dashboard / producer panel the storefront bottom bar is
 * hidden — those panels render their own bottom bar on phones.
 */

const ICONS: Record<string, React.ReactNode> = {
  home: (
    <>
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M9 22V12h6v10" />
    </>
  ),
  music: (
    <>
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </>
  ),
  list: (
    <>
      <path d="m10 8 6 4-6 4V8Z" />
      <path d="M4 6h2M4 12h2M4 18h2" />
    </>
  ),
  mic: (
    <>
      <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
      <path d="M12 19v3" />
    </>
  ),
  video: (
    <>
      <path d="m22 8-6 4 6 4V8Z" />
      <rect x="2" y="6" width="14" height="12" rx="2" />
    </>
  ),
  file: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6" />
      <path d="M9 13h6M9 17h6" />
    </>
  ),
  chat: (
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
  ),
  user: (
    <>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
  dots: (
    <>
      <circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none" />
    </>
  ),
  close: <path d="M18 6 6 18M6 6l12 12" />,
};

function NavIcon({ name, size = 22 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {ICONS[name]}
    </svg>
  );
}

const HOME = { href: '/', label: 'Home', icon: 'home' };

const LINKS = [
  { href: '/beats', label: 'Beats', icon: 'music' },
  { href: '/previews', label: 'Previews', icon: 'list' },
  { href: '/studio', label: 'Studio', icon: 'mic' },
  { href: '/videos', label: 'Videos', icon: 'video' },
  { href: '/licensing', label: 'Licensing', icon: 'file' },
  { href: '/contact', label: 'Contact', icon: 'chat' },
];

/** Always-visible tabs in the phone bottom bar. */
const BOTTOM_TABS = [HOME, ...LINKS.slice(0, 3)];
/** Everything else lives under "More" on phones. */
const SHEET_LINKS = LINKS.slice(3);

function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <span
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 ${className}`}
    >
      <span className="absolute inset-0 grid place-items-center">
        <span className="eq-bar h-3 w-[2px] bg-white/90" style={{ animationDelay: '0ms' }} />
        <span
          className="eq-bar mx-[2px] h-4 w-[2px] bg-white"
          style={{ animationDelay: '140ms' }}
        />
        <span className="eq-bar h-2.5 w-[2px] bg-white/90" style={{ animationDelay: '280ms' }} />
      </span>
    </span>
  );
}

export default function Navbar({
  isArtist,
  isAdmin,
}: {
  isArtist: boolean;
  isAdmin: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [more, setMore] = useState(false);
  const pathname = usePathname();
  const cart = useCart();
  const { settings } = useSettings();

  const studioName = settings.studio_name || 'KEE PRINCE BEATZ';
  // Panels render their own phone bottom bar + tablet sidebar.
  const inPanel =
    pathname.startsWith('/admin') || pathname.startsWith('/dashboard');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMore(false), [pathname]);

  const isActive = (href: string) =>
    href === '/'
      ? pathname === '/'
      : pathname === href || pathname.startsWith(href + '/');

  const accountHref = isAdmin ? '/admin' : isArtist ? '/dashboard' : '/login';
  const accountLabel = isAdmin ? 'Studio' : isArtist ? 'Library' : 'Log in';

  const cartButton = (
    <button
      onClick={() => cart.setOpen(true)}
      className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-white transition hover:border-brand-500/50 hover:bg-brand-500/10"
      aria-label="Open cart"
    >
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
        <path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
      </svg>
      {cart.count > 0 && (
        <span className="absolute -right-1 -top-1 grid h-[19px] min-w-[19px] place-items-center rounded-full bg-brand-500 px-1 text-[10px] font-black text-white">
          {cart.count}
        </span>
      )}
    </button>
  );

  return (
    <>
      {/* ================= phone + web: top pill ================= */}
      <header
        className={`fixed inset-x-0 top-0 z-50 px-3 transition-all duration-500 sm:px-5 md:hidden lg:block lg:px-8 ${
          scrolled
            ? 'pt-[max(8px,env(safe-area-inset-top))]'
            : 'pt-[max(12px,env(safe-area-inset-top))]'
        }`}
      >
        <div
          className={`mx-auto max-w-7xl overflow-hidden rounded-[24px] border transition-all duration-500 ${
            scrolled
              ? 'border-white/[.14] bg-black/75 shadow-[0_18px_55px_-20px_rgba(0,0,0,.9)] backdrop-blur-2xl'
              : 'border-white/[.10] bg-black/[.45] shadow-[0_12px_40px_-26px_rgba(255,255,255,.32)] backdrop-blur-xl'
          }`}
        >
          <div
            className={`flex items-center justify-between gap-4 px-4 transition-all duration-500 sm:px-6 lg:px-8 ${
              scrolled ? 'h-[60px]' : 'h-[68px]'
            }`}
          >
            <Link href="/" className="group flex min-w-0 shrink items-center gap-2.5">
              <span className="transition-transform duration-500 group-hover:rotate-[-6deg]">
                <LogoMark />
              </span>
              <span className="display max-w-[42vw] truncate text-[15px] tracking-tight sm:max-w-none sm:text-[17px]">
                {studioName}
              </span>
            </Link>

            {/* web: inline links. Phones/tablets use bottom bar / left rail. */}
            <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
              {LINKS.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={`relative rounded-full px-3 py-2 text-[13px] font-semibold transition-all duration-300 xl:px-4 ${
                      active
                        ? 'bg-white/[.08] text-white'
                        : 'text-white/55 hover:bg-white/[.05] hover:text-white'
                    }`}
                  >
                    {link.label}
                    {active && (
                      <span className="absolute inset-x-4 -bottom-0.5 h-[2px] rounded-full bg-brand-500 shadow-[0_0_12px_rgba(255,45,58,.65)]" />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              {cartButton}

              {isAdmin && (
                <Link href="/admin" className="btn-dark hidden !px-4 !py-2 text-xs sm:inline-flex">
                  Studio
                </Link>
              )}

              {isArtist ? (
                <Link href="/dashboard" className="btn-red hidden !px-5 !py-2.5 text-xs sm:inline-flex">
                  My Library
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="hidden rounded-full px-4 py-2.5 text-[13px] font-semibold text-white/70 transition hover:text-white sm:block"
                  >
                    Log in
                  </Link>
                  <Link href="/register" className="btn-red hidden !px-5 !py-2.5 text-xs sm:inline-flex">
                    Create account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
      <div className="h-[84px] md:hidden lg:block" aria-hidden="true" />

      {/* ================= tablet: left rail ================= */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-[88px] flex-col border-r border-white/[.08] bg-ink-900/[.92] backdrop-blur-xl md:flex lg:hidden">
        <nav
          aria-label="Tablet navigation"
          className="touch-scroll flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto px-2 pb-2 pt-[max(1rem,env(safe-area-inset-top))]"
        >
          <Link
            href="/"
            aria-label={`${studioName} — home`}
            aria-current={isActive('/') ? 'page' : undefined}
            className="mb-3 transition-transform duration-500 hover:rotate-[-6deg]"
          >
            <LogoMark className="h-11 w-11" />
          </Link>
          {[HOME, ...LINKS].map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full min-h-[56px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-[10px] font-bold transition ${
                  active
                    ? 'bg-brand-500/15 text-brand-200 shadow-[inset_0_0_0_1px_rgba(255,45,58,.35)]'
                    : 'text-white/55 hover:bg-white/[.05] hover:text-white'
                }`}
              >
                <NavIcon name={link.icon} />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-col items-center gap-2 px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2">
          {cartButton}
          <Link
            href={accountHref}
            aria-current={isActive(accountHref) ? 'page' : undefined}
            className={`flex w-full min-h-[56px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-[10px] font-bold transition ${
              isActive(accountHref)
                ? 'bg-brand-500/15 text-brand-200 shadow-[inset_0_0_0_1px_rgba(255,45,58,.35)]'
                : 'text-white/55 hover:bg-white/[.05] hover:text-white'
            }`}
          >
            <NavIcon name="user" />
            {accountLabel}
          </Link>
        </div>
      </aside>

      {/* ================= phone: bottom tab bar ================= */}
      {!inPanel && (
        <>
          {more && (
            <button
              aria-label="Close menu"
              onClick={() => setMore(false)}
              className="fixed inset-0 z-[45] bg-black/60 backdrop-blur-sm md:hidden"
            />
          )}
          <div
            role="dialog"
            aria-label="More navigation"
            aria-hidden={!more}
            className={`fixed inset-x-3 bottom-[calc(74px+env(safe-area-inset-bottom))] z-50 mx-auto max-w-lg transition-all duration-300 md:hidden ${
              more
                ? 'pointer-events-auto translate-y-0 opacity-100'
                : 'pointer-events-none translate-y-3 opacity-0'
            }`}
          >
            <div className="rounded-3xl border border-white/10 bg-ink-850 p-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,.9)]">
              <div className="grid grid-cols-4 gap-2">
                {SHEET_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMore(false)}
                    aria-current={isActive(link.href) ? 'page' : undefined}
                    tabIndex={more ? 0 : -1}
                    className={`flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl px-1 py-3 text-[11px] font-bold transition ${
                      isActive(link.href)
                        ? 'bg-brand-500/15 text-brand-200'
                        : 'bg-white/[.03] text-white/70 hover:bg-white/[.06] hover:text-white'
                    }`}
                  >
                    <NavIcon name={link.icon} size={20} />
                    {link.label}
                  </Link>
                ))}
                <Link
                  href={accountHref}
                  onClick={() => setMore(false)}
                  tabIndex={more ? 0 : -1}
                  className="flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-white/[.03] px-1 py-3 text-[11px] font-bold text-white/70 transition hover:bg-white/[.06] hover:text-white"
                >
                  <NavIcon name="user" size={20} />
                  {accountLabel}
                </Link>
              </div>
              {!isArtist && !isAdmin && (
                <Link
                  href="/register"
                  onClick={() => setMore(false)}
                  tabIndex={more ? 0 : -1}
                  className="btn-red mt-3 w-full text-sm"
                >
                  Create account
                </Link>
              )}
            </div>
          </div>

          <nav
            aria-label="Mobile bottom navigation"
            className="fixed inset-x-0 bottom-0 z-50 border-t border-white/[.08] bg-black/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
          >
            <div className="mx-auto grid max-w-lg grid-cols-5">
              {BOTTOM_TABS.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex min-h-[58px] flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-bold transition ${
                      active ? 'text-brand-300' : 'text-white/50 hover:text-white'
                    }`}
                  >
                    {active && (
                      <span className="absolute inset-x-9 top-0 h-[3px] rounded-b-full bg-brand-500 shadow-[0_0_12px_rgba(255,45,58,.7)]" />
                    )}
                    <NavIcon name={link.icon} />
                    {link.label}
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
                <NavIcon name={more ? 'close' : 'dots'} />
                More
              </button>
            </div>
          </nav>
        </>
      )}
    </>
  );
}
