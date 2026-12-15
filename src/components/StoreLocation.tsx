'use client'

import React, { useRef, useState } from 'react'
import { MapPin, ExternalLink, Volume2, VolumeX } from 'lucide-react'
import ScrollReveal from '@/components/ScrollReveal'

export const DEFAULT_SHOWROOM_VIDEO_URL =
  'https://xtzxsxhimaac8uxm.public.blob.vercel-storage.com/videos/hero-banner.mp4'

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
  subheading = 'Visit Our Wholesale Showroom',
  address = 'Shop No. 206, Johari Bazaar, Pink City, Jaipur, Rajasthan 302003, India',
  mapsUrl = 'https://maps.app.goo.gl/61ARaZmn6tniBYQS6',
  tourHeading = 'Take a Tour of Our Showroom',
  tourCtaText = 'Book a Showroom Visit on WhatsApp →',
  videoUrl = DEFAULT_SHOWROOM_VIDEO_URL,
  posterImage = '',
  mapHeading = 'Find Us in Johari Bazaar',
  showMapEmbed = true,
}: StoreLocationProps = {}) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [isMuted, setIsMuted] = useState(true)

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
      className="py-10 sm:py-14 md:py-18 bg-white border-t border-b border-[#EFE9DF]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" distance={18} duration={800}>
          <div className="bg-[#FAF8F5] border border-[#E5DAC1] rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-10 shadow-[0_4px_22px_rgba(0,0,0,0.04)]">
            {/* Header */}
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
                <p className="mt-3 text-[15px] sm:text-[17px] font-medium text-[#2C2C2C]">
                  {subheading}
                </p>
              )}

              {/* Clickable Royal Blue Address Card */}
              <a
                href={mapsUrl || 'https://maps.app.goo.gl/61ARaZmn6tniBYQS6'}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 sm:mt-5 inline-flex w-full items-center justify-between gap-3 rounded-xl sm:rounded-2xl bg-[#195799] hover:bg-[#103b6a] active:scale-[0.99] text-white px-4 py-3.5 sm:px-6 sm:py-4 shadow-[0_6px_18px_rgba(25,87,153,0.24)] transition-all duration-200 text-left group no-underline"
              >
                <span className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                  <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-white stroke-[2]" />
                  </span>
                  <span className="text-[13.5px] sm:text-[15.5px] font-medium leading-snug text-white">
                    {address}
                  </span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#F4D984] shrink-0 group-hover:translate-x-0.5 transition-transform">
                  <span>Directions</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </span>
              </a>
            </div>

            {/* Showroom Video Tour + Live Map */}
            <div
              className={`mt-7 sm:mt-9 grid gap-5 sm:gap-7 ${
                showMapEmbed ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 max-w-2xl mx-auto'
              }`}
            >
              {/* Left: Showroom Video Tour */}
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-2.5 px-0.5">
                  <h3 className="text-[12px] sm:text-[13px] tracking-[0.16em] uppercase font-semibold text-[#121212]">
                    {tourHeading}
                  </h3>
                  <span className="text-[11px] font-medium text-[#9A7E2E]">
                    Watch Video
                  </span>
                </div>

                <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-[#E5DAC1] bg-[#111] shadow-sm">
                  <video
                    ref={videoRef}
                    src={videoUrl || DEFAULT_SHOWROOM_VIDEO_URL}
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

                <div className="mt-2.5 flex items-center justify-center sm:justify-start">
                  <a
                    href="https://wa.me/919680865791?text=Hello%20Shyambaba%20Wholesale%2C%20I%20want%20to%20visit%20your%20Jaipur%20showroom%20at%20Shop%20No.%20206%20Johari%20Bazaar."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[13px] sm:text-[14px] font-semibold text-[#195799] hover:text-[#103b6a] hover:underline transition-colors"
                  >
                    {tourCtaText}
                  </a>
                </div>
              </div>

              {/* Right: Embedded Google Maps Pin */}
              {showMapEmbed && (
                <div className="flex flex-col">
                  <div className="flex items-center justify-between mb-2.5 px-0.5">
                    <h3 className="text-[12px] sm:text-[13px] tracking-[0.16em] uppercase font-semibold text-[#121212]">
                      {mapHeading}
                    </h3>
                    <span className="text-[11px] font-medium text-[#5C5346]">
                      Pink City, Jaipur
                    </span>
                  </div>

                  <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-[#E5DAC1] bg-[#EFE9DF] shadow-sm">
                    <iframe
                      title="ShyamBaba Wholesale Showroom Location Map"
                      src="https://maps.google.com/maps?q=206+Johari+Bazaar+Jaipur+Rajasthan+302003&t=&z=16&ie=UTF8&iwloc=&output=embed"
                      className="w-full h-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  </div>

                  <div className="mt-2.5 flex items-center justify-center sm:justify-start">
                    <a
                      href={mapsUrl || 'https://maps.app.goo.gl/61ARaZmn6tniBYQS6'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[13px] sm:text-[14px] font-semibold text-[#195799] hover:text-[#103b6a] hover:underline transition-colors"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
