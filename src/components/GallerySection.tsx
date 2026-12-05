'use client'

import React, { useRef, useState } from 'react'
import { Play, Pause, Volume2, VolumeX, ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react'
import ScrollReveal from '@/components/ScrollReveal'

export interface GalleryReelItem {
  title: string
  image: string
  reelUrl?: string
  videoUrl?: string
}

export const DEFAULT_GALLERY_ITEMS: GalleryReelItem[] = [
  {
    title: 'Bridal Kundan Choker Sets',
    image: '/images/categories/cat-premium-jewellery.jpg',
    reelUrl: 'https://www.instagram.com/shreeshyambabajewellers/reels/',
    videoUrl: '',
  },
  {
    title: 'Jaipur Rajwadi Craftsmanship',
    image: '/images/categories/cat-rajwadi.jpg',
    reelUrl: 'https://www.instagram.com/shreeshyambabajewellers/reels/',
    videoUrl: '',
  },
  {
    title: 'Signature Kundan Chandbalis',
    image: '/images/categories/cat-kundan.jpg',
    reelUrl: 'https://www.instagram.com/shreeshyambabajewellers/reels/',
    videoUrl: '',
  },
]

export interface GallerySectionProps {
  heading?: string
  subheading?: string
  ctaText?: string
  instagramUrl?: string
  items?: GalleryReelItem[]
}

function InstagramMark({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

function ReelVideoCard({ item, idx }: { item: GalleryReelItem; idx: number }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(true)

  const hasVideo = Boolean(item.videoUrl && item.videoUrl.trim() !== '')
  const targetUrl =
    (item.reelUrl && item.reelUrl.trim() !== ''
      ? item.reelUrl
      : 'https://www.instagram.com/shreeshyambabajewellers/reels/')

  const togglePlay = (e: React.MouseEvent) => {
    if (!hasVideo || !videoRef.current) return
    e.preventDefault()
    e.stopPropagation()
    if (videoRef.current.paused) {
      videoRef.current.play()
      setIsPlaying(true)
    } else {
      videoRef.current.pause()
      setIsPlaying(false)
    }
  }

  const toggleMute = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!videoRef.current) return
    const next = !isMuted
    videoRef.current.muted = next
    setIsMuted(next)
  }

  const cardInner = (
    <div className="relative aspect-[9/15] rounded-2xl overflow-hidden bg-[#141416] border border-[#E5DAC1] shadow-[0_6px_22px_rgba(0,0,0,0.08)] group-hover:shadow-[0_12px_30px_rgba(0,0,0,0.14)] group-hover:border-[#C9A84C] transition-all duration-300 select-none">
      {hasVideo ? (
        <video
          ref={videoRef}
          src={item.videoUrl}
          poster={item.image || '/images/categories/cat-premium-jewellery.jpg'}
          playsInline
          loop
          muted={isMuted}
          onEnded={() => setIsPlaying(false)}
          className="w-full h-full object-cover"
        />
      ) : (
        <img
          src={item.image || '/images/categories/cat-premium-jewellery.jpg'}
          alt={item.title || `Reel ${idx + 1}`}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      )}

      {/* Refined bottom gradient scrim for typography contrast */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/20 pointer-events-none" />

      {/* Top Subtle Instagram Reels Badge */}
      <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md text-white text-[11px] font-medium tracking-wide border border-white/15">
        <InstagramMark className="w-3 h-3 text-white" />
        <span>Reel</span>
      </div>

      {/* Top-right Mute/Unmute toggle when video playback is active */}
      {hasVideo && (
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute video' : 'Mute video'}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/45 backdrop-blur-md text-white flex items-center justify-center border border-white/15 hover:bg-black/65 transition-colors cursor-pointer"
        >
          {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>
      )}

      {/* Center Play / Pause Button */}
      {(!hasVideo || !isPlaying) && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-white/95 backdrop-blur-sm text-[#195799] flex items-center justify-center shadow-[0_6px_20px_rgba(0,0,0,0.28)] group-hover:scale-110 transition-transform duration-300">
            {hasVideo && isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </div>
        </div>
      )}

      {/* Bottom Title & Action Hint */}
      <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white pointer-events-none">
        <p
          style={{ fontFamily: 'Georgia, serif' }}
          className="text-[14px] sm:text-[15.5px] font-medium leading-snug tracking-wide drop-shadow-sm line-clamp-2"
        >
          {item.title || 'Collection Showcase'}
        </p>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/85 mt-1">
          <span>{hasVideo ? (isPlaying ? 'Tap to pause' : 'Play video') : 'Watch on Instagram'}</span>
          {!hasVideo && <ArrowUpRight className="w-3 h-3" />}
        </span>
      </div>
    </div>
  )

  return (
    <div className="gallery-card-item flex-shrink-0 w-[64vw] max-w-[240px] sm:w-auto snap-center group">
      {hasVideo ? (
        <div onClick={togglePlay} className="cursor-pointer block">
          {cardInner}
        </div>
      ) : (
        <a
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block"
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          {cardInner}
        </a>
      )}
    </div>
  )
}

export default function GallerySection({
  heading = 'Trending Wholesale',
  subheading = 'Factory Finished',
  ctaText = 'Follow @shreeshyambabajewellers →',
  instagramUrl = 'https://www.instagram.com/shreeshyambabajewellers/',
  items = DEFAULT_GALLERY_ITEMS,
}: GallerySectionProps = {}) {
  const carouselRef = useRef<HTMLDivElement>(null)
  const [activeIdx, setActiveIdx] = useState(0)

  const displayItems = items && items.length > 0 ? items : DEFAULT_GALLERY_ITEMS

  const scrollToIdx = (idx: number) => {
    if (!carouselRef.current) return
    const container = carouselRef.current
    const cards = container.querySelectorAll('.gallery-card-item')
    if (cards[idx]) {
      ;(cards[idx] as HTMLElement).scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      })
      setActiveIdx(idx)
    }
  }

  const handleScroll = () => {
    if (!carouselRef.current) return
    const container = carouselRef.current
    const cards = container.querySelectorAll('.gallery-card-item')
    if (!cards.length) return
    const firstWidth = (cards[0] as HTMLElement).offsetWidth || container.offsetWidth * 0.64
    const newIdx = Math.round(container.scrollLeft / (firstWidth + 14))
    setActiveIdx(Math.min(Math.max(newIdx, 0), displayItems.length - 1))
  }

  return (
    <section id="reels" className="py-10 md:py-14 bg-[#FAF8F5]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Subtitle */}
        <ScrollReveal direction="up" distance={20} duration={800}>
          <div className="text-center mb-6 sm:mb-8">
            <h2
              style={{ fontFamily: 'Georgia, serif' }}
              className="text-[28px] sm:text-[34px] md:text-[42px] font-normal text-[#121212] tracking-[0.5px] leading-tight"
            >
              {heading || 'Trending Wholesale'}
            </h2>

            <div className="w-[60px] sm:w-[80px] h-[2px] bg-[#C9A84C] mx-auto my-2.5 sm:my-3.5" />

            <p
              style={{
                fontFamily:
                  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              }}
              className="text-[13.5px] sm:text-[15px] text-[#3F3F46] font-normal text-center"
            >
              {subheading || 'Factory Finished Reels & Craftsmanship'}
            </p>
          </div>
        </ScrollReveal>

        {/* Horizontal Reels Strip on Mobile, Balanced 3-Col Showcase on Desktop */}
        <div
          ref={carouselRef}
          onScroll={handleScroll}
          className="flex sm:grid sm:grid-cols-3 gap-3.5 sm:gap-6 overflow-x-auto overflow-y-hidden pb-2 sm:pb-0 scrollbar-none snap-x snap-mandatory"
          style={{
            overscrollBehaviorX: 'contain',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {displayItems.map((item, idx) => (
            <ReelVideoCard key={`${item.title || 'reel'}-${idx}`} item={item} idx={idx} />
          ))}
        </div>

        {/* Mobile Dot & Arrow Navigation */}
        <div className="flex sm:hidden items-center justify-center gap-3.5 mt-4">
          <button
            type="button"
            onClick={() => scrollToIdx(Math.max(0, activeIdx - 1))}
            disabled={activeIdx === 0}
            className="w-8 h-8 rounded-full bg-white border border-[#C9A84C]/50 text-[#195799] disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center shadow-xs active:scale-95 transition-all"
            aria-label="Previous reel"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-[#E5DAC1] shadow-xs">
            {displayItems.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => scrollToIdx(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeIdx === i
                    ? 'w-6 bg-[#195799]'
                    : 'w-2 bg-[#D4AF37]/40 hover:bg-[#D4AF37]'
                }`}
                aria-label={`Go to reel ${i + 1}`}
                style={{ WebkitTapHighlightColor: 'transparent' }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollToIdx(Math.min(displayItems.length - 1, activeIdx + 1))}
            disabled={activeIdx === displayItems.length - 1}
            className="w-8 h-8 rounded-full bg-white border border-[#C9A84C]/50 text-[#195799] disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center shadow-xs active:scale-95 transition-all"
            aria-label="Next reel"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Instagram Profile CTA Button */}
        <div className="mt-6 sm:mt-8 text-center">
          <a
            href={instagramUrl || 'https://www.instagram.com/shreeshyambabajewellers/'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-[#FAF5E8] text-[#195799] border border-[#C9A84C]/60 font-semibold text-[13.5px] sm:text-[14.5px] shadow-xs transition-colors"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <InstagramMark className="w-4 h-4 text-[#195799]" />
            <span>{ctaText || 'Follow @shreeshyambabajewellers →'}</span>
          </a>
        </div>
      </div>
    </section>
  )
}
