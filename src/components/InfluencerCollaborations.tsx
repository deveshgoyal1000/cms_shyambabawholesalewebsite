'use client'

import React, { useRef, useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Volume2, VolumeX, Play } from 'lucide-react'
import ScrollReveal from '@/components/ScrollReveal'

export interface InfluencerCollabItem {
  creatorName: string
  caption?: string
  reelUrl: string
  videoUrl?: string
}

export const DEFAULT_INFLUENCER_COLLABS: InfluencerCollabItem[] = [
  {
    creatorName: 'Shyam Baba Wholesale',
    caption: 'Direct Manufacturing Collection',
    reelUrl: 'https://www.instagram.com/reel/Deb_2Qvzf-V/?lqvp=ZGR4dmlmYnc3d21q',
    videoUrl: '',
  },
  {
    creatorName: 'Anisha Jain · Jaipur Creator',
    caption: 'Factory Jewellery Showcase',
    reelUrl: 'https://www.instagram.com/reel/C42d9kmtRJ8/?evlk=c2p1dWFydjNpeDB2',
    videoUrl: '',
  },
  {
    creatorName: 'Anshika Vijay · Stylist',
    caption: 'Best Imitation Jewellery in Jaipur',
    reelUrl: 'https://www.instagram.com/reel/DC6lU02t--k/?lqvp=OW96NW9yNjFpYno=',
    videoUrl: '',
  },
]

export interface InfluencerCollaborationsProps {
  eyebrow?: string
  heading?: string
  items?: InfluencerCollabItem[]
}

function extractInstagramCode(url: string): string | null {
  const m = (url || '').match(/instagram\.com\/(?:reel|p|tv)\/([A-Za-z0-9_-]+)/i)
  return m?.[1] ?? null
}

function InfluencerCard({
  item,
  isMuted,
  onToggleMute,
}: {
  item: InfluencerCollabItem
  isMuted: boolean
  onToggleMute: () => void
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(true)
  const [videoFailed, setVideoFailed] = useState(false)

  useEffect(() => {
    setVideoFailed(false)
  }, [item.videoUrl])

  const trimmedVideoUrl = (item.videoUrl || '').trim()
  const isBlockedBlobVideo = trimmedVideoUrl.includes('xtzxsxhimaac8uxm.public.blob.vercel-storage.com')
  const hasMp4 = Boolean(trimmedVideoUrl !== '' && !isBlockedBlobVideo && !videoFailed)
  const igCode = extractInstagramCode(item.reelUrl)

  useEffect(() => {
    const vid = videoRef.current
    if (!hasMp4 || !vid) return
    vid.muted = isMuted
    if (vid.paused) {
      vid.play().then(() => setIsPlaying(true)).catch(() => {
        vid.muted = true
        vid.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
      })
    }
  }, [hasMp4, item.videoUrl, isMuted])

  const toggleMute = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const vid = videoRef.current
    const willUnmute = isMuted
    if (vid) {
      if (willUnmute) {
        vid.currentTime = 0
      }
      vid.muted = !willUnmute
      if (willUnmute || vid.paused) {
        vid.play().then(() => setIsPlaying(true)).catch(() => {})
      }
    }
    onToggleMute()
  }

  const togglePlay = () => {
    if (!videoRef.current) return
    if (videoRef.current.paused) {
      videoRef.current.play()
      setIsPlaying(true)
    } else {
      videoRef.current.pause()
      setIsPlaying(false)
    }
  }

  return (
    <div className="influencer-collab-card flex-shrink-0 w-[56vw] max-w-[245px] md:w-auto md:max-w-none snap-center bg-white rounded-[14px] p-2.5 sm:p-3.5 shadow-[0_6px_24px_rgba(36,27,28,0.07)]">
      <div
        className="relative aspect-[9/16] w-full overflow-hidden rounded-[8px] bg-[#F5F5F5] isolate"
        style={{ clipPath: 'inset(0 round 8px)' }}
      >
        {hasMp4 ? (
          <a
            href={item.reelUrl || 'https://www.instagram.com/shreeshyambabajewellers/reels/'}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-full block relative group"
            aria-label={item.creatorName || 'Watch Influencer Reel'}
          >
            <video
              ref={videoRef}
              src={item.videoUrl}
              autoPlay
              muted={isMuted}
              loop
              playsInline
              preload="auto"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onError={() => setVideoFailed(true)}
              className="w-full h-full object-cover object-center"
            />
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md text-white text-[11px] font-semibold border border-white/20 shadow-md hover:bg-black/75 transition-colors cursor-pointer"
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
              <div
                onClick={(e) => {
                  e.preventDefault()
                  togglePlay()
                }}
                className="absolute inset-0 flex items-center justify-center bg-black/20"
              >
                <div className="w-12 h-12 rounded-full bg-white/95 text-[#241B1C] flex items-center justify-center shadow-lg">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </div>
              </div>
            )}
          </a>
        ) : igCode ? (
          <iframe
            src={`https://www.instagram.com/reel/${igCode}/embed/?cr=1&v=14`}
            title={item.creatorName || 'Instagram Collaboration Reel'}
            className="w-full h-full block border-0 bg-[#F5F5F5]"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
            scrolling="no"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-neutral-500 p-4 text-center">
            Add an Instagram Reel URL or MP4 video
          </div>
        )}
      </div>
    </div>
  )
}

export default function InfluencerCollaborations({
  eyebrow = '',
  heading = 'INFLUENCER COLLABORATIONS',
  items = DEFAULT_INFLUENCER_COLLABS,
}: InfluencerCollaborationsProps = {}) {
  const carouselRef = useRef<HTMLDivElement>(null)
  const [activeIdx, setActiveIdx] = useState(0)
  const [unmutedIdx, setUnmutedIdx] = useState<number | null>(null)

  const displayItems = items && items.length > 0 ? items : DEFAULT_INFLUENCER_COLLABS

  const scrollToIdx = (idx: number) => {
    const container = carouselRef.current
    if (!container) return
    const cards = container.querySelectorAll<HTMLElement>('.influencer-collab-card')
    if (!cards.length) return
    const wrapped = (idx + cards.length) % cards.length
    cards[wrapped].scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    })
    setActiveIdx(wrapped)
  }

  return (
    <section
      id="influencer-collaborations"
      className="w-full py-9 md:py-16 bg-[#FFF1F1] overflow-hidden"
    >
      {/* Heading inside padded container */}
      <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" distance={16} duration={650}>
          <div className="text-left mb-5 sm:mb-7">
            <h2
              style={{
                fontFamily:
                  '"Plus Jakarta Sans", "Assistant", -apple-system, BlinkMacSystemFont, sans-serif',
              }}
              className="text-[14px] sm:text-[18px] md:text-[20px] font-semibold tracking-[0.14em] uppercase leading-snug text-[#956025]"
            >
              {heading || eyebrow || 'INFLUENCER COLLABORATIONS'}
            </h2>
          </div>
        </ScrollReveal>
      </div>

      {/* Carousel with left blush space on mobile matching Kaushalya reference */}
      <div className="max-w-6xl mx-auto md:px-6 lg:px-8 relative">
        <button
          type="button"
          onClick={() => scrollToIdx(activeIdx - 1)}
          aria-label="Previous collaboration reel"
          className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white text-[#4C4445] shadow-[0_5px_18px_rgba(0,0,0,0.12)] hover:scale-105 transition-transform absolute left-3 md:-left-4 top-1/2 -translate-y-1/2 z-10 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div
          ref={carouselRef}
          className="flex md:grid md:grid-cols-3 gap-4 sm:gap-5 pl-[17vw] pr-[17vw] md:px-0 overflow-x-auto md:overflow-visible snap-x snap-mandatory scroll-smooth pb-2 [&::-webkit-scrollbar]:hidden"
          style={{ scrollbarWidth: 'none' }}
        >
          {displayItems.map((item, idx) => (
            <InfluencerCard
              key={`${item.reelUrl || item.creatorName}-${idx}`}
              item={item}
              isMuted={unmutedIdx !== idx}
              onToggleMute={() => setUnmutedIdx((prev) => (prev === idx ? null : idx))}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollToIdx(activeIdx + 1)}
          aria-label="Next collaboration reel"
          className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white text-[#4C4445] shadow-[0_5px_18px_rgba(0,0,0,0.12)] hover:scale-105 transition-transform absolute right-3 md:-right-4 top-1/2 -translate-y-1/2 z-10 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  )
}
