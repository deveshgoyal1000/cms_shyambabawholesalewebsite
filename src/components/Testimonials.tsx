'use client'

import React, { useState } from 'react'
import { Star } from 'lucide-react'
import ScrollReveal from '@/components/ScrollReveal'

export interface TestimonialsProps {
  heading?: string
}

const REVIEWS = [
  {
    id: 1,
    author: 'NoaDha Vlogs',
    location: 'Retailer, USA',
    tag: 'Air Cargo Delivery',
    text: "Farjih from USA, they have high quality jewelry, also most unique products. Also they're trustworthy you can buy from cross the world and they ship front of you door. No damage, no scam at all. Love it and will buy again.",
  },
  {
    id: 2,
    author: 'Baishali Bhowal',
    location: 'Boutique Owner, Delhi',
    tag: 'Regular Buyer',
    text: "I've received the earrings, and I must say the craftsmanship and quality are excellent. Thank you for delivering such beautiful pieces. I look forward to continuing our business together.",
  },
  {
    id: 3,
    author: 'Puja Virdi',
    location: 'Fashion Store, Gurugram',
    tag: 'Wholesale Buyer',
    text: 'I bought some jhumkas from Shyambaba and the courier reached on time without any fuss. The pieces are very beautiful with good quality. Must buy from them. Thank you team! 🙂',
  },
  {
    id: 4,
    author: 'Arya S.',
    location: 'Online Reseller, Bangalore',
    tag: 'Repeat Partner',
    text: 'Thank you so much, a big shout out to the Shyambaba team and all the artisans behind the jewellery! Fast shipping, excellent finishing, and prompt WhatsApp response. ❤️👍',
  },
  {
    id: 5,
    author: 'Ash Mehr',
    location: 'Exhibitions, Noida',
    tag: 'Verified Client',
    text: 'Jewellery is beautiful. Every piece is unique. Customer care is really very good. Had a very good experience shopping with Shyambaba Wholesale on video call.',
  },
  {
    id: 6,
    author: 'Noushin Rafiq',
    location: 'Boutique, Hyderabad',
    tag: 'Store Owner',
    text: 'Highly recommend them. Their service is really good, with great communication and on-time delivery. The items are amazing, every piece is super pretty, and the quality is amazing. Very affordable factory rates.',
  },
]

export default function Testimonials({ heading }: TestimonialsProps = {}) {
  const [isTouchPaused, setIsTouchPaused] = useState(false)

  const renderGroup = (suffix: string, ariaHidden: boolean) => (
    <div className="flex shrink-0 items-stretch" aria-hidden={ariaHidden}>
      {REVIEWS.map((r) => (
        <div
          key={`${r.id}-${suffix}`}
          className="mr-4 sm:mr-5 w-[72vw] max-w-[285px] sm:w-[320px] md:w-[340px] min-h-[370px] sm:min-h-[400px] shrink-0 bg-white rounded-2xl p-5 sm:p-6 border border-[#E5DAC1] shadow-[0_3px_14px_rgba(0,0,0,0.05)] flex flex-col justify-between select-none"
        >
          <div className="flex-1 flex flex-col">
            {/* Top Row: Google "G" Logo + Quotation Motif */}
            <div className="flex items-center justify-between mb-3.5">
              <svg
                className="w-5 h-5 flex-shrink-0"
                viewBox="0 0 24 24"
                aria-label="Google Review"
              >
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.27 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.27 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>

              <svg
                className="w-5 h-5 text-[#C9A84C]/40"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
              </svg>
            </div>

            {/* 5 Gold Stars */}
            <div className="flex items-center gap-1 mb-4 text-[#C9A84C]">
              {[...Array(5)].map((_, starIdx) => (
                <Star key={starIdx} className="w-4 h-4 fill-current stroke-none" />
              ))}
            </div>

            {/* Review Quote Body */}
            <p className="text-[13px] sm:text-[14px] md:text-[14.5px] text-[#2C2C2C] font-normal leading-[1.7] italic">
              &ldquo;{r.text}&rdquo;
            </p>
          </div>

          {/* Reviewer Details */}
          <div className="pt-4 mt-4 border-t border-[#F0EAE0]">
            <span className="font-bold text-[14.5px] sm:text-[15.5px] text-[#195799] block leading-tight">
              {r.author}
            </span>
            <span className="text-[12px] sm:text-[13px] text-neutral-500 font-normal block mt-1">
              {r.location}
            </span>
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <section
      className="py-12 md:py-20 bg-[#FAF8F5] overflow-hidden"
      style={{ contain: 'layout style paint' }}
    >
      <style>{`
        @keyframes sbReviewsMarquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .sb-reviews-marquee-track {
          display: flex;
          width: max-content;
          animation: sbReviewsMarquee 48s linear infinite;
          will-change: transform;
          backface-visibility: hidden;
          transform: translate3d(0, 0, 0);
        }
        @media (hover: hover) {
          .sb-reviews-marquee-track:hover {
            animation-play-state: paused;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .sb-reviews-marquee-track {
            animation: none;
          }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" distance={20} duration={800}>
          <div className="text-center mb-8 sm:mb-12">
            <h2
              style={{ fontFamily: 'Georgia, serif' }}
              className="text-[28px] sm:text-[36px] md:text-[44px] font-normal text-[#121212] tracking-[0.5px] leading-tight mb-2 sm:mb-2.5"
            >
              {heading || 'What Our Retailers Say'}
            </h2>

            <p
              style={{
                fontFamily:
                  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              }}
              className="text-[14px] sm:text-[15.5px] text-[#333333] font-normal text-center"
            >
              Trusted by 10,000+ Retailers Across India &amp; Worldwide
            </p>
          </div>
        </ScrollReveal>
      </div>

      {/* Continuous Slow-Motion Right-to-Left Marquee */}
      <div
        className="relative w-full overflow-hidden py-2"
        onTouchStart={() => setIsTouchPaused(true)}
        onTouchEnd={() => setIsTouchPaused(false)}
        onTouchCancel={() => setIsTouchPaused(false)}
      >
        <div className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-12 md:w-20 bg-gradient-to-r from-[#FAF8F5] to-transparent z-10" />
        <div className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-12 md:w-20 bg-gradient-to-l from-[#FAF8F5] to-transparent z-10" />

        <div
          className="sb-reviews-marquee-track pl-4 sm:pl-6"
          style={isTouchPaused ? { animationPlayState: 'paused' } : undefined}
        >
          {renderGroup('a', false)}
          {renderGroup('b', true)}
        </div>
      </div>
    </section>
  )
}
