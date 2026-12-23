'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { claimAudio, onAudioChange, releaseAudio } from '@/lib/audioBus';
import { isTaggedPreview, previewLabel, previewSrc } from '@/lib/preview';
import { LICENSES, priceFor } from '@/lib/utils';
import { useCart } from './CartProvider';
import { useMoney } from './SettingsProvider';
import { useToast } from './Toast';

export type BeatLayout = 'grid' | 'list';

export type BeatLite = {
  id: number;
  slug: string;
  title: string;
  genre: string;
  mood?: string;
  bpm: number;
  musical_key: string;
  cover_url?: string;
  preview_url?: string;
  audio_url?: string;
  price_basic: number;
  price_premium: number;
  price_exclusive: number;
  price_buyout: number;
  tags?: string;
  plays?: number;
  status?: string;
};

function fmtTime(s: number) {
  if (!isFinite(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

export function CoverArt({ beat, className = '' }: { beat: BeatLite; className?: string }) {
  const [broken, setBroken] = useState(false);
  if (broken || !beat.cover_url) {
    // Generated fallback artwork so the grid never looks empty.
    const hue = ((beat.id * 47) % 40) - 10;
    return (
      <div
        className={`relative grid place-items-center overflow-hidden ${className}`}
        style={{
          background: `radial-gradient(120% 120% at 20% 10%, hsl(${348 + hue / 4} 90% 32%), #0b0b0e 70%), linear-gradient(135deg,#1a0a0e,#08080a)`,
        }}
      >
        <div className="grid-bg absolute inset-0 opacity-40" />
        <div className="relative px-3 text-center">
          <div className="display break-words text-[clamp(1.05rem,5vw,2.6rem)] leading-[.9] text-white/90">
            {beat.title.slice(0, 12).toUpperCase()}
          </div>
          <div className="mt-1 text-[10px] font-bold uppercase tracking-[.3em] text-brand-400">
            {beat.genre}
          </div>
        </div>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={beat.cover_url}
      alt={beat.title}
      loading="lazy"
      onError={() => setBroken(true)}
      className={className}
    />
  );
}

export default function BeatCard({
  beat,
  layout = 'grid',
}: {
  beat: BeatLite;
  layout?: BeatLayout;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [menu, setMenu] = useState(false);
  const [menuAlign, setMenuAlign] = useState<'left' | 'right'>('right');
  const cart = useCart();
  const money = useMoney();
  const toast = useToast();

  // Tagged clip when there is one, master otherwise — never "unplayable" for no reason.
  const src = previewSrc(beat);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onEnd = () => {
      setPlaying(false);
      setTime(0);
    };
    const onTime = () => setTime(a.currentTime);
    const onMeta = () => setDuration(a.duration || 0);
    a.addEventListener('ended', onEnd);
    a.addEventListener('timeupdate', onTime);
    a.addEventListener('loadedmetadata', onMeta);
    return () => {
      a.removeEventListener('ended', onEnd);
      a.removeEventListener('timeupdate', onTime);
      a.removeEventListener('loadedmetadata', onMeta);
      releaseAudio(a);
    };
  }, []);

  // Another preview grabbed the speakers, so this one is silent — update the UI.
  useEffect(
    () =>
      onAudioChange((el) => {
        if (el !== audioRef.current) {
          setPlaying(false);
          setTime(0);
        }
      }),
    [],
  );

  function toggle() {
    const a = audioRef.current;
    if (!a || !src) {
      toast('No preview uploaded for this beat yet', 'err');
      return;
    }
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      claimAudio(a);
      a.play().then(
        () => setPlaying(true),
        () => toast('Preview could not be played', 'err'),
      );
    }
  }

  function seek(e: React.ChangeEvent<HTMLInputElement>) {
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = Number(e.target.value);
    setTime(a.currentTime);
  }

  function addToCart(license: keyof typeof LICENSES) {
    const price = priceFor(beat as any, license);
    cart.add({
      beatId: beat.id,
      slug: beat.slug,
      title: beat.title,
      cover: beat.cover_url || '',
      license,
      licenseName: LICENSES[license].name,
      price: Number(price),
    });
    toast(`${beat.title} — ${LICENSES[license].name} added to cart`);
    setMenu(false);
  }

  const from = Math.min(
    beat.price_basic || Infinity,
    beat.price_premium || Infinity,
    beat.price_exclusive || Infinity,
  );

  return (
    <div
      className={`group relative h-full rounded-2xl border border-white/[.07] bg-ink-850 transition-all duration-500 hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-[0_24px_60px_-30px_rgba(255,45,58,.55)] ${
        layout === 'list' ? 'flex items-center overflow-visible' : 'overflow-hidden'
      }`}
    >
      {src && <audio ref={audioRef} src={src} preload="none" />}

      <div
        className={`relative aspect-square overflow-hidden bg-ink-900 ${
          layout === 'list' ? 'w-20 shrink-0 rounded-l-[15px] min-[400px]:w-24 sm:w-32 lg:w-40' : ''
        }`}
      >
        <CoverArt
          beat={beat}
          className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/25 to-transparent" />

        {/* badges */}
        <div className="absolute left-3 top-3 flex gap-1.5">
          <span className="chip border-brand-500/30 bg-brand-950/70 text-brand-300">
            {beat.genre}
          </span>
        </div>
        <div className="absolute right-3 top-3 hidden min-[480px]:block">
          <span className="chip border-white/10 bg-black/60 text-white">
            {beat.bpm} BPM
          </span>
        </div>

        {/* play */}
        <button
          onClick={toggle}
          aria-label={playing ? 'Pause preview' : 'Play preview'}
          className={`absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white transition-all duration-300 ${
            layout === 'list' ? 'h-11 w-11 sm:h-12 sm:w-12' : 'h-12 w-12 min-[420px]:h-14 min-[420px]:w-14 sm:h-16 sm:w-16'
          } ${
            playing
              ? 'scale-100 bg-brand-500 shadow-[0_0_50px_-6px_rgba(255,45,58,.9)]'
              : 'scale-90 bg-black/45 opacity-90 backdrop-blur hover:scale-100 hover:bg-brand-500 group-hover:opacity-100'
          }`}
        >
          {playing ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="5" width="4" height="14" rx="1.2" />
              <rect x="14" y="5" width="4" height="14" rx="1.2" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="ml-0.5">
              <path d="M8 5.2v13.6a1 1 0 0 0 1.53.85l10.2-6.8a1 1 0 0 0 0-1.7L9.53 4.35A1 1 0 0 0 8 5.2Z" />
            </svg>
          )}
          {playing && (
            <span className="pointer-events-none absolute inset-0 animate-pulse-ring rounded-full border-2 border-brand-400/70" />
          )}
        </button>

        {/* scrubber */}
        <div className="absolute inset-x-3 bottom-3">
          <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-semibold tabular-nums text-white/55">
            <span>{fmtTime(time)}</span>
            <span className="truncate">{playing ? fmtTime(duration) : beat.musical_key || ''}</span>
          </div>
          <input
            type="range"
            min={0}
            max={duration || 30}
            step={0.1}
            value={time}
            onChange={seek}
            className="red-range w-full cursor-pointer opacity-100 transition-opacity duration-300 focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100"
            style={{ opacity: playing ? 1 : undefined }}
            aria-label="Seek preview"
          />
          {!isTaggedPreview(beat) && (
            <div className="mt-1 truncate text-center text-[8px] font-bold uppercase tracking-[.16em] text-white/35">
              {src ? previewLabel(beat) : 'no preview uploaded'}
            </div>
          )}
        </div>
      </div>

      <div
        className={`min-w-0 ${
          layout === 'list'
            ? 'flex flex-1 flex-col justify-between self-stretch p-2.5 min-[400px]:p-3 sm:p-4'
            : 'p-3 min-[420px]:p-4'
        }`}
      >
        <Link href={`/beats/${beat.slug}`} className="block">
          <h3 className="truncate text-[13px] font-bold text-white transition group-hover:text-brand-300 min-[420px]:text-[15px]">
            {beat.title}
          </h3>
        </Link>
        <p className="mt-1 flex items-center gap-2 text-[11px] uppercase tracking-[.14em] text-white/35">
          <span>{beat.musical_key || '—'}</span>
          <span className="h-1 w-1 rounded-full bg-white/25" />
          <span className="min-w-0 truncate">{beat.mood || beat.genre}</span>
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[10px] uppercase tracking-[.16em] text-white/35">From</div>
            <div className="display text-[17px] text-white min-[420px]:text-xl">{money(isFinite(from) ? from : 0)}</div>
          </div>

          <div className="relative">
            <button
              onClick={(e) => {
                // Open the licence menu toward the screen centre so it never
                // slides off-edge from cards in the left column (2-up phones).
                const r = e.currentTarget.getBoundingClientRect();
                setMenuAlign(r.left + r.width / 2 > window.innerWidth / 2 ? 'right' : 'left');
                setMenu((v) => !v);
              }}
              className="btn-red !px-4 !py-2.5 text-xs min-[420px]:!px-5"
            >
              Buy
            </button>
            {menu && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setMenu(false)} />
                <div className={`absolute bottom-[calc(100%+10px)] ${menuAlign === 'right' ? 'right-0' : 'left-0'} z-40 w-[268px] max-w-[calc(100vw-2rem)] animate-fade-up overflow-hidden rounded-2xl border border-white/10 bg-ink-800 p-1.5 shadow-2xl`}>
                  <div className="px-2.5 py-2 text-[10px] font-bold uppercase tracking-[.16em] text-white/40">
                    Choose a licence
                  </div>
                  {(Object.keys(LICENSES) as (keyof typeof LICENSES)[]).map((k) => {
                    const p = Number(priceFor(beat as any, k));
                    if (!p) return null;
                    return (
                      <button
                        key={k}
                        onClick={() => addToCart(k)}
                        className="flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-brand-500/15"
                      >
                        <span>
                          <span className="block text-[13px] font-semibold text-white">
                            {LICENSES[k].name}
                          </span>
                          <span className="block text-[10px] text-white/40">
                            {LICENSES[k].blurb.slice(0, 34)}…
                          </span>
                        </span>
                        <span className="shrink-0 text-[13px] font-bold text-brand-300">
                          {money(p)}
                        </span>
                      </button>
                    );
                  })}
                  <Link
                    href={`/beats/${beat.slug}`}
                    onClick={() => setMenu(false)}
                    className="mt-1 block rounded-xl px-2.5 py-2.5 text-[12px] font-semibold text-white/50 transition hover:bg-white/5 hover:text-white"
                  >
                    View full details →
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
