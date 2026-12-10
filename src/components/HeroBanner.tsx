'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Check, Volume2, VolumeX, Play } from 'lucide-react'

export const DEFAULT_HERO_VIDEO_URL =
  'https://xtzxsxhimaac8uxm.public.blob.vercel-storage.com/videos/hero-banner.mp4'

export interface HeroBannerProps {
  preheading?: string
  headlineLine1?: string
  headlineLine2?: string
  subtitle?: string
  point1?: string
  point2?: string
  point3?: string
  point4?: string
  point5?: string
  point6?: string
  point7?: string
  point8?: string
  noteText?: string
  pointsTitle?: string
  button1Text?: string
  button2Text?: string
  bgImageMobile?: string
  bgImageDesktop?: string
  videoUrl?: string
}

const DEFAULT_HERO_POINTS = [
  'REAL Manufacturer & Wholesaler',
  '150+ Karigars Crafting Jewellery for Us.',
  'All Kind off “Designs Under One Roof”.',
  'Premium-Quality Materials & Stones',
  '100% Price Guarantee.',
  'Regular Updates For New Designs .',
  'Replacement & Repair Guarantee on All Products.',
  'Fast Shipping Service.',
]

export default function HeroBanner({
  preheading = '',
  headlineLine1 = 'JAIPUR BIGGEST ARTIFICIAL JEWELLERY',
  headlineLine2 = 'MANUFACTURER & WHOLESALER',
  subtitle = 'Supplying to Boutique Owners, Shopkeepers, Exhibition Customers, Customer with Website, B2B',
  point1,
  point2,
  point3,
  point4,
  point5,
  point6,
  point7,
  point8,
  noteText = '🚫 Note : EXCEPT (PHOTO BASED RESELLERS) are not allowed.',
  button1Text = 'Shop Wholesale',
  button2Text = 'View Catalog',
  bgImageMobile = '/images/hero/hero-mobile-graphic-banner.webp',
  bgImageDesktop = '/images/hero/hero-desktop-krishaz.png',
  videoUrl = DEFAULT_HERO_VIDEO_URL,
}: HeroBannerProps = {}) {
  const mobileVideoRef = useRef<HTMLVideoElement>(null)
  const desktopVideoRef = useRef<HTMLVideoElement>(null)

  const [isMuted, setIsMuted] = useState(true)
  const [isPlaying, setIsPlaying] = useState(true)

  const activeVideoUrl =
    videoUrl !== undefined ? videoUrl.trim() : DEFAULT_HERO_VIDEO_URL
  const hasVideo = Boolean(activeVideoUrl)

  const rawPoints = [
    point1,
    point2,
    point3,
    point4,
    point5,
    point6,
    point7,
    point8,
  ].filter(Boolean) as string[]
  const activePoints = point5 ? rawPoints : DEFAULT_HERO_POINTS

  const activeSubtitle =
    subtitle && !subtitle.includes('10,000+')
      ? subtitle
      : 'Supplying to Boutique Owners, Shopkeepers, Exhibition Customers, Customer with Website, B2B'

  const activeNote = (noteText || '🚫 Note : EXCEPT (PHOTO BASED RESELLERS) are not allowed.')
    .replace('RESELLERS )', 'RESELLERS)')
    .replace('Note :  ', 'Note : ')

  // Ensure muted autoplay starts cleanly on whichever viewport video is visible
  useEffect(() => {
    if (!hasVideo) return

    const syncVideos = () => {
      const isDesktop =
        typeof window !== 'undefined' &&
        window.matchMedia('(min-width: 640px)').matches
      const activeVid = isDesktop ? desktopVideoRef.current : mobileVideoRef.current
      const hiddenVid = isDesktop ? mobileVideoRef.current : desktopVideoRef.current

      if (hiddenVid) {
        hiddenVid.muted = true
        hiddenVid.pause()
      }
      if (activeVid) {
        activeVid.muted = isMuted
        activeVid
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {
            activeVid.muted = true
            setIsMuted(true)
            activeVid.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
          })
      }
    }

    syncVideos()
    window.addEventListener('resize', syncVideos)
    return () => window.removeEventListener('resize', syncVideos)
  }, [hasVideo, activeVideoUrl, isMuted])

  const toggleMute = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const nextMuted = !isMuted
    setIsMuted(nextMuted)
    const isDesktop = window.matchMedia('(min-width: 640px)').matches
    const activeVid = isDesktop ? desktopVideoRef.current : mobileVideoRef.current
    if (activeVid) {
      activeVid.muted = nextMuted
      if (activeVid.paused) {
        activeVid.play().then(() => setIsPlaying(true)).catch(() => {})
      }
    }
  }

  const togglePlay = () => {
    const isDesktop = window.matchMedia('(min-width: 640px)').matches
    const activeVid = isDesktop ? desktopVideoRef.current : mobileVideoRef.current
    if (!activeVid) return
    if (activeVid.paused) {
      activeVid.play().then(() => setIsPlaying(true)).catch(() => {})
    } else {
      activeVid.pause()
      setIsPlaying(false)
    }
  }

  return (
    <>
      {/* 1. MOBILE HERO */}
      {hasVideo ? (
        <section className="relative w-full block sm:hidden bg-[#0A0808] select-none overflow-hidden">
          <div className="relative w-full max-w-[500px] mx-auto aspect-[9/16] bg-black">
            <video
              ref={mobileVideoRef}
              src={activeVideoUrl}
              poster={bgImageMobile || undefined}
              autoPlay
              muted={isMuted}
              loop
              playsInline
              preload="auto"
              onClick={togglePlay}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="w-full h-full object-cover block cursor-pointer"
            />

            {/* Top-right Sound On/Off button */}
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute hero video' : 'Mute hero video'}
              className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-md text-white text-[11px] font-semibold border border-white/20 shadow-md active:scale-95 transition-transform cursor-pointer"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>Sound</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#C9A84C]" />
                  <span>Sound On</span>
                </>
              )}
            </button>

            {!isPlaying && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label="Play hero video"
                className="absolute inset-0 z-10 flex items-center justify-center bg-black/25"
              >
                <span className="w-14 h-14 rounded-full bg-white/95 text-[#121212] flex items-center justify-center shadow-xl">
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </span>
              </button>
            )}

            {/* Compact bottom gradient + action pills so center video stays clear */}
            <div className="absolute bottom-0 inset-x-0 z-20 bg-gradient-to-t from-black/85 via-black/45 to-transparent pt-12 pb-3.5 px-3.5 pointer-events-none">
              <div className="grid grid-cols-2 gap-2.5 pointer-events-auto">
                <a
                  href="#categories"
                  className="inline-flex items-center justify-center py-2.5 px-3 rounded-full bg-[#195799] hover:bg-[#124378] text-white font-bold text-[13px] tracking-wide shadow-lg active:scale-98 transition-all text-center"
                >
                  {button1Text || 'Shop Wholesale'}
                </a>
                <Link
                  href="/collections/all"
                  className="inline-flex items-center justify-center py-2.5 px-3 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold text-[13px] tracking-wide border border-white/85 backdrop-blur-xs active:scale-98 transition-all text-center"
                >
                  {button2Text || 'View Catalog'}
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="relative w-full block sm:hidden bg-[#0A0808] select-none overflow-hidden">
          <div className="relative w-full max-w-[500px] mx-auto">
            <img
              src={bgImageMobile || '/images/hero/hero-mobile-graphic-banner.webp'}
              alt="Jaipur's Biggest Artificial Jewellery Manufacturer & Wholesaler"
              className="w-full h-auto block select-none"
              loading="eager"
              fetchPriority="high"
            />
            <Link
              href="/collections/all"
              aria-label="View Catalog"
              className="absolute left-[12%] top-[78.1%] w-[76%] h-[9.8%] rounded-full cursor-pointer z-10 active:opacity-80"
            />
            <a
              href="#faq"
              aria-label="Terms & Conditions"
              className="absolute left-[26%] top-[89.5%] w-[48%] h-[5%] rounded-full cursor-pointer z-10 active:opacity-80"
            />
          </div>
        </section>
      )}

      {/* 2. DESKTOP HERO */}
      <section className="relative min-h-[680px] hidden sm:flex items-center text-white overflow-hidden select-none bg-[#0A0808]">
        {/* Blurred Atmospheric Backdrop */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{
            backgroundImage: `url('${bgImageDesktop || '/images/hero/hero-desktop-krishaz.png'}')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/80 to-black/75 pointer-events-none" />
        <div
          className="absolute top-1/3 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(201, 168, 76, 0.16) 0%, rgba(25, 87, 153, 0.08) 50%, transparent 75%)',
            filter: 'blur(45px)',
          }}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-6 lg:px-8 py-12 w-full">
          <div className={hasVideo ? 'grid grid-cols-12 gap-8 lg:gap-12 items-center' : 'max-w-xl mx-auto text-center'}>
            {/* Left Copy Column */}
            <div className={hasVideo ? 'col-span-7 text-left' : 'flex flex-col items-center'}>
              {preheading && preheading !== "India's Trusted" && (
                <span
                  style={{ fontFamily: 'Georgia, serif' }}
                  className="text-[22px] text-[#F3EFE6] tracking-wide mb-2 block drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]"
                >
                  {preheading}
                </span>
              )}

              <h1
                style={{ fontFamily: 'Georgia, serif' }}
                className="font-bold tracking-tight text-white leading-[1.2] mb-4 drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]"
              >
                <span className="block text-[32px] md:text-[38px] lg:text-[42px]">
                  {headlineLine1 || 'JAIPUR BIGGEST ARTIFICIAL JEWELLERY'}
                </span>
                <span className="block text-[26px] md:text-[32px] lg:text-[34px] text-[#FAF8F5] mt-1">
                  {headlineLine2 || 'MANUFACTURER & WHOLESALER'}
                </span>
              </h1>

              <p className="text-[14.5px] tracking-wide text-[#FAF8F5]/90 max-w-lg mb-3 font-normal leading-relaxed drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                {activeSubtitle}
              </p>

              {activeNote && (
                <p className="text-[11.5px] text-red-200/95 font-medium tracking-tight mb-5 drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)]">
                  {activeNote}
                </p>
              )}

              {/* Check points */}
              <div
                className={
                  hasVideo
                    ? 'grid grid-cols-2 gap-x-5 gap-y-2.5 mb-7'
                    : 'space-y-2.5 mb-6 w-full max-w-[340px] text-left mx-auto'
                }
              >
                {activePoints.map((pt) => (
                  <div key={pt} className="flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-full border-[1.5px] border-[#22c55e] flex items-center justify-center text-[#22c55e] flex-shrink-0 bg-black/50 shadow-[0_0_8px_rgba(34,197,94,0.3)] mt-0.5">
                      <Check className="w-3.5 h-3.5 text-[#22c55e] stroke-[3]" />
                    </div>
                    <span className="text-[14px] md:text-[15px] font-semibold text-white tracking-wide drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] leading-snug">
                      {pt}
                    </span>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className={hasVideo ? 'flex flex-wrap gap-3.5' : 'w-full max-w-[340px] space-y-2.5'}>
                <a
                  href="#categories"
                  className="inline-flex items-center justify-center py-3.5 px-8 rounded-full bg-[#195799] hover:bg-[#124378] text-white font-bold text-[15.5px] tracking-wide shadow-md transition-all text-center"
                >
                  {button1Text || 'Shop Wholesale'}
                </a>
                <Link
                  href="/collections/all"
                  className="inline-flex items-center justify-center py-3.5 px-8 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-[15.5px] tracking-wide border-2 border-white/90 transition-all text-center"
                >
                  {button2Text || 'View Catalog'}
                </Link>
              </div>
            </div>

            {/* Right Framed 9:16 Auto-Playing Hero Video */}
            {hasVideo && (
              <div className="col-span-5 flex justify-center">
                <div className="relative w-[270px] md:w-[300px] lg:w-[330px] aspect-[9/16] rounded-2xl overflow-hidden border-2 border-[#C9A84C]/70 shadow-[0_20px_60px_rgba(0,0,0,0.75)] bg-black">
                  <video
                    ref={desktopVideoRef}
                    src={activeVideoUrl}
                    poster={bgImageMobile || undefined}
                    autoPlay
                    muted={isMuted}
                    loop
                    playsInline
                    preload="auto"
                    onClick={togglePlay}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    className="w-full h-full object-cover block cursor-pointer"
                  />

                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Unmute hero video' : 'Mute hero video'}
                    className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-md text-white text-[11px] font-semibold border border-white/20 shadow-md hover:bg-black/75 transition-colors cursor-pointer"
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        <span>Sound</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-[#C9A84C]" />
                        <span>Sound On</span>
                      </>
                    )}
                  </button>

                  {!isPlaying && (
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label="Play hero video"
                      className="absolute inset-0 z-10 flex items-center justify-center bg-black/25"
                    >
                      <span className="w-14 h-14 rounded-full bg-white/95 text-[#121212] flex items-center justify-center shadow-xl">
                        <Play className="w-6 h-6 fill-current ml-0.5" />
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
