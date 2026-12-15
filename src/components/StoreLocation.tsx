'use client'

import React, { useRef, useState } from 'react'
import { MapPin, Navigation, Video, Volume2, VolumeX } from 'lucide-react'
import ScrollReveal from '@/components/ScrollReveal'

export interface StoreLocationProps {
  eyebrow?: string
  heading?: string
  subheading?: string
  address?: string
  mapsUrl?: string
  tourHeading?: string
  tourCtaText?: string
  videoUrl?: string
  posterImage?: string
  mapHeading?: string
  showMapEmbed?: boolean
}

export default function StoreLocation({
  eyebrow = 'SHREE SHYAM BABA JEWELLERS',
  heading = 'Our Store Location',
  subheading = 'Visit Our Jaipur Wholesale Showroom',
  address = 'Shop No. 206, Johari Bazaar, Pink City, Jaipur, Rajasthan 302003',
  mapsUrl = 'https://maps.app.goo.gl/61ARaZmn6tniBYQS6',
  tourHeading = 'Take a Tour of Our Showroom',
  tourCtaText = 'Book Showroom Visit →',
  videoUrl = '',
  posterImage = '',
  mapHeading = 'Johari Bazaar, Jaipur',
  showMapEmbed = true,
}: StoreLocationProps = {}) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [isMuted, setIsMuted] = useState(true)
  const hasVideo = Boolean(videoUrl && videoUrl.trim() !== '')

  const toggleSound = () => {
    const vid = videoRef.current
    if (!vid) return
    const nextMuted = !isMuted
    if (!nextMuted) {
      vid.currentTime = 0
      vid.muted = false
      vid.play().catch(() => {})
    } else {
      vid.muted = true
    }
    setIsMuted(nextMuted)
  }

  return (
    <section
      id="store-location"
      className="scroll-mt-24 py-10 sm:py-14 md:py-16 bg-white border-t border-b border-[#EFE9DF]"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" distance={18} duration={750}>
          {/* Centered Minimal Header */}
          <div className="text-center max-w-2xl mx-auto">
            {eyebrow && eyebrow.trim() !== '' && (
              <p className="text-[11px] sm:text-[12px] tracking-[0.22em] uppercase font-semibold text-[#9A7E2E]">
                {eyebrow}
              </p>
            )}

            <h2
              style={{ fontFamily: 'Georgia, serif' }}
              className="mt-1.5 text-[28px] sm:text-[36px] md:text-[42px] font-normal text-[#121212] tracking-[0.5px] leading-tight"
            >
              {heading || 'Our Store Location'}
            </h2>

            <div className="w-[60px] sm:w-[80px] h-[2px] bg-[#C9A84C] mx-auto mt-2.5 sm:mt-3" />

            {subheading && (
              <p className="mt-3 text-[14px] sm:text-[16px] font-normal text-[#4A4338]">
                {subheading}
              </p>
            )}

            {/* Clean Compact Royal Blue Address Bar */}
            <a
              href={mapsUrl || 'https://maps.app.goo.gl/61ARaZmn6tniBYQS6'}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex w-full items-center justify-between gap-3 rounded-xl sm:rounded-2xl bg-[#195799] hover:bg-[#103b6a] active:scale-[0.99] text-white px-4 py-3 sm:px-5 sm:py-3.5 shadow-[0_4px_14px_rgba(25,87,153,0.2)] transition-all duration-200 text-left group no-underline"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-white stroke-[2]" />
                </span>
                <span className="text-[13px] sm:text-[14.5px] font-medium leading-snug text-white">
                  {address}
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-[12px] sm:text-[13px] font-semibold text-[#F4D984] shrink-0 group-hover:translate-x-0.5 transition-transform">
                <span className="hidden xs:inline">Directions</span>
                <Navigation className="w-3.5 h-3.5" />
              </span>
            </a>
          </div>

          {/* Interactive Map (and optional CMS Showroom Video side-by-side when uploaded) */}
          <div
            className={`mt-6 sm:mt-8 grid gap-5 sm:gap-7 ${
              hasVideo && showMapEmbed
                ? 'grid-cols-1 lg:grid-cols-2'
                : 'grid-cols-1 max-w-2xl mx-auto'
            }`}
          >
            {hasVideo && (
              <div className="flex flex-col">
                <p className="text-[11.5px] sm:text-[12.5px] tracking-[0.16em] uppercase font-semibold text-[#121212] mb-2 text-center lg:text-left">
                  {tourHeading}
                </p>

                <div className="relative aspect-[9/16] max-h-[420px] w-full max-w-[260px] mx-auto rounded-2xl overflow-hidden border border-[#E5DAC1] bg-[#111] shadow-sm">
                  <video
                    ref={videoRef}
                    src={videoUrl}
                    poster={posterImage || undefined}
                    autoPlay
                    muted={isMuted}
                    loop
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={toggleSound}
                    aria-label={isMuted ? 'Unmute showroom video' : 'Mute showroom video'}
                    className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-xs text-white text-[12px] font-medium border border-white/20 transition-all cursor-pointer select-none"
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        <span>Sound</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-[#F4D984]" />
                        <span>Sound On</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {showMapEmbed && (
              <div className="flex flex-col">
                {hasVideo && (
                  <p className="text-[11.5px] sm:text-[12.5px] tracking-[0.16em] uppercase font-semibold text-[#121212] mb-2 text-center lg:text-left">
                    {mapHeading}
                  </p>
                )}

                <div className="relative aspect-[16/10] sm:aspect-video w-full rounded-2xl overflow-hidden isolate border border-[#E5DAC1] bg-[#FAF8F5] shadow-sm">
                  <iframe
                    title="ShyamBaba Wholesale Showroom Location Map"
                    src="https://maps.google.com/maps?q=206+Johari+Bazaar+Jaipur+Rajasthan+302003&t=&z=16&ie=UTF8&iwloc=&output=embed"
                    className="w-full h-full border-0 block"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              </div>
            )}
          </div>

          {/* Clean Action Row Below Map */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <a
              href={mapsUrl || 'https://maps.app.goo.gl/61ARaZmn6tniBYQS6'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FAF8F5] hover:bg-[#EFE9DF] border border-[#D4C7B4] text-[#121212] text-[13px] sm:text-[14px] font-medium transition-colors no-underline"
            >
              <Navigation className="w-4 h-4 text-[#195799]" />
              <span>Get Directions</span>
            </a>

            <a
              href="https://wa.me/919680865791?text=Hello%20Shyambaba%20Wholesale%2C%20I%20want%20to%20visit%20your%20Jaipur%20showroom%20at%20Shop%20No.%20206%20Johari%20Bazaar."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#195799] hover:bg-[#103b6a] text-white text-[13px] sm:text-[14px] font-medium transition-colors no-underline"
            >
              <Video className="w-4 h-4" />
              <span>{tourCtaText}</span>
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
