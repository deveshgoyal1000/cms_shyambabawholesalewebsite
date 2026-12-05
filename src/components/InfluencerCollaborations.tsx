'use client'

import React, { useRef, useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Volume2, VolumeX, ArrowUpRight, Play } from 'lucide-react'
import ScrollReveal from '@/components/ScrollReveal'

export interface InfluencerCollabItem {
  creatorName: string
  caption?: string
  reelUrl: string
  videoUrl?: string
}

export const DEFAULT_INFLUENCER_COLLABS: InfluencerCollabItem[] = [
  {
    creatorName: 'Anisha Jain · Jaipur Creator',
    caption: 'Factory Jewellery Showcase',
    reelUrl: 'https://www.instagram.com/reel/C42d9kmtRJ8/?evlk=c2p1dWFydjNpeDB2',
    videoUrl: 'https://xtzxsxhimaac8uxm.public.blob.vercel-storage.com/videos/collab-1.mp4',
  },
  {
    creatorName: 'Shyam Baba Wholesale',
    caption: 'Direct Manufacturing Collection',
    reelUrl: 'https://www.instagram.com/reel/Deb_2Qvzf-V/?lqvp=ZGR4dmlmYnc3d21q',
    videoUrl: 'https://xtzxsxhimaac8uxm.public.blob.vercel-storage.com/videos/collab-2.mp4',
  },
  {
    creatorName: 'Anshika Vijay · Stylist',
    caption: 'Best Imitation Jewellery in Jaipur',
    reelUrl: 'https://www.instagram.com/reel/DC6lU02t--k/?lqvp=OW96NW9yNjFpYno=',
    videoUrl: 'https://xtzxsxhimaac8uxm.public.blob.vercel-storage.com/videos/collab-3.mp4',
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

function InfluencerCard({ item }: { item: InfluencerCollabItem }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isMuted, setIsMuted] = useState(true)
  const [isPlaying, setIsPlaying] = useState(true)

  const hasMp4 = Boolean(item.videoUrl && item.videoUrl.trim() !== '')
  const igCode = extractInstagramCode(item.reelUrl)

  useEffect(() => {
    const vid = videoRef.current
    if (!hasMp4 || !vid) return
    vid.muted = true
    vid.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
  }, [hasMp4, item.videoUrl])

  const toggleMute = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!videoRef.current) return
    const next = !isMuted
    videoRef.current.muted = next
    setIsMuted(next)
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
    <div className="influencer-collab-card flex-shrink-0 w-[68vw] max-w-[270px] sm:w-[275px] md:w-auto snap-center bg-white rounded-[14px] p-3 sm:p-4 shadow-[0_6px_22px_rgba(36,27,28,0.06)] flex flex-col">
      <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[8px] bg-[#F5F5F5]">
        {hasMp4 ? (
          <div onClick={togglePlay} className="w-full h-full cursor-pointer relative">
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
              className="w-full h-full object-cover object-center"
            />
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center border border-white/15 hover:bg-black/70 transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            {!isPlaying && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <div className="w-12 h-12 rounded-full bg-white/95 text-[#241B1C] flex items-center justify-center shadow-lg">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </div>
              </div>
            )}
          </div>
        ) : igCode ? (
          <iframe
            src={`https://www.instagram.com/reel/${igCode}/embed/?cr=1&v=14`}
            title={item.creatorName || 'Instagram Collaboration Reel'}
            className="w-full h-[calc(100%+135px)] -mt-[54px] border-0 bg-[#F5F5F5]"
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

      {/* Clean Creator Footer below video inside card */}
      <a
        href={item.reelUrl || 'https://www.instagram.com/shreeshyambabajewellers/reels/'}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2.5 pt-2 border-t border-[#F3ECE6] flex items-center justify-between gap-2 group"
      >
        <div className="min-w-0 text-left">
          <p
            style={{ fontFamily: 'Georgia, serif' }}
            className="text-[13.5px] sm:text-[14.5px] font-normal text-[#241B1C] truncate group-hover:text-[#956025] transition-colors"
          >
            {item.creatorName || 'Influencer Collaboration'}
          </p>
          {item.caption && (
            <p className="text-[11px] text-[#6B5E5B] truncate">{item.caption}</p>
          )}
        </div>
        <span className="shrink-0 w-7 h-7 rounded-full bg-[#FFF1F1] text-[#956025] flex items-center justify-center group-hover:bg-[#956025] group-hover:text-white transition-colors">
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </a>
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
      className="w-full py-10 md:py-16 bg-[#FFF1F1] overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Kaushalya-style Large Editorial Heading */}
        <ScrollReveal direction="up" distance={16} duration={650}>
          <div className="text-left mb-6 sm:mb-8">
            {eyebrow && eyebrow.trim() !== '' && (
              <p
                style={{
                  fontFamily:
                    'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                }}
                className="text-[11px] sm:text-[12px] font-semibold tracking-[2px] uppercase text-[#956025] leading-tight mb-1.5"
              >
                {eyebrow}
              </p>
            )}
            <h2
              style={{ fontFamily: 'Georgia, serif' }}
              className="text-[26px] sm:text-[36px] md:text-[42px] font-normal leading-[1.15] tracking-[0.03em] text-[#241B1C]"
            >
              {heading || 'INFLUENCER COLLABORATIONS'}
            </h2>
          </div>
        </ScrollReveal>

        {/* Carousel with Floating Circular White Arrows */}
        <div className="relative">
          <button
            type="button"
            onClick={() => scrollToIdx(activeIdx - 1)}
            aria-label="Previous collaboration reel"
            className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white text-[#4C4445] shadow-[0_5px_18px_rgba(0,0,0,0.12)] hover:scale-105 transition-transform absolute left-1 sm:-left-5 top-1/2 -translate-y-1/2 z-10 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            ref={carouselRef}
            className="flex md:grid md:grid-cols-3 gap-3 sm:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory scroll-smooth pb-2 [&::-webkit-scrollbar]:hidden"
            style={{ scrollbarWidth: 'none' }}
          >
            {displayItems.map((item, idx) => (
              <InfluencerCard
                key={`${item.reelUrl || item.creatorName}-${idx}`}
                item={item}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollToIdx(activeIdx + 1)}
            aria-label="Next collaboration reel"
            className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white text-[#4C4445] shadow-[0_5px_18px_rgba(0,0,0,0.12)] hover:scale-105 transition-transform absolute right-1 sm:-right-5 top-1/2 -translate-y-1/2 z-10 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  )
}
