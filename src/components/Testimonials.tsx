'use client'

import React, { useState } from 'react'
import { Star, ExternalLink } from 'lucide-react'
import ScrollReveal from '@/components/ScrollReveal'

export interface ReviewItem {
  id?: string | number
  author: string
  text: string
  date?: string
}

export interface TestimonialsProps {
  heading?: string
  googleReviewsUrl?: string
  reviews?: ReviewItem[]
}

export const DEFAULT_GMB_REVIEWS: ReviewItem[] = [
  {
    id: 1,
    author: 'shashwat jaiswal',
    date: '2 months ago',
    text: 'They are having great collection of jewellery and the best thing is they are the manufacturer and exporter of these jewellery love their collections🫶',
  },
  {
    id: 2,
    author: 'Saira chudesara',
    date: '2 months ago',
    text: 'Was referred to this shop by someone but this is the must visit place for jewelry awesome collection friendly staff n very satisfying experience',
  },
  {
    id: 3,
    author: 'Avy Baccha',
    date: 'a year ago',
    text: 'The shop has exclusive collection genuine metal ,very humble. Rahul is very patient in showing the collection. I will recommend to buy from here.',
  },
  {
    id: 4,
    author: 'Manisha Singh',
    date: 'a year ago',
    text: 'Nice experience,even nice collection....mostly wholesaler can purchase from here',
  },
  {
    id: 5,
    author: 'Deepanjali Jain',
    date: '2 years ago',
    text: 'Very friendly staff, they have beautiful collections and they also customise. What else a happy customer needs! Love all the stuff',
  },
  {
    id: 6,
    author: 'Ayushi Jain',
    date: 'a year ago',
    text: 'Nice collection & nice behaviour of all staff . Best experience in johri bazar.',
  },
  {
    id: 7,
    author: 'Chanchal Sharma',
    date: 'a year ago',
    text: 'Excellent jwellery design and nice behaviour of staff @Ajay sharma ji and Komal ji🙏',
  },
  {
    id: 8,
    author: 'Priyanka Gupta',
    date: 'a year ago',
    text: 'Amazing experience ... Jewellery collections are fabulous... Customer services are very good... I am very satisfied with their services. 😍😍☺️☺️',
  },
  {
    id: 9,
    author: 'Sanjay Bangarulingam',
    date: '2 months ago',
    text: 'Very nice collection. Extremely helpful and respectful',
  },
  {
    id: 10,
    author: 'Anju sharma',
    date: 'a year ago',
    text: 'Very good collection, great sales people too. had a lovely experience',
  },
  {
    id: 11,
    author: 'Vilina',
    date: 'a year ago',
    text: 'Amazing store with great staff! Loved the pieces here and got everything for myself and my mom',
  },
  {
    id: 12,
    author: 'Satish Kumar singh',
    date: '2 months ago',
    text: 'Very nice collection. Must visit',
  },
]

function GoogleGIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-label="Google Review">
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
  )
}

export default function Testimonials({
  heading,
  googleReviewsUrl = 'https://share.google/1Vmkcw7nevbdjOI4I',
  reviews,
}: TestimonialsProps = {}) {
  const [isTouchPaused, setIsTouchPaused] = useState(false)
  const displayReviews = reviews && reviews.length > 0 ? reviews : DEFAULT_GMB_REVIEWS

  const renderGroup = (suffix: string, ariaHidden: boolean) => (
    <div className="flex shrink-0 items-stretch" aria-hidden={ariaHidden}>
      {displayReviews.map((r, rIdx) => (
        <div
          key={`${r.id ?? rIdx}-${suffix}`}
          className="mr-4 sm:mr-5 w-[74vw] max-w-[290px] sm:w-[315px] md:w-[335px] min-h-[250px] sm:min-h-[270px] shrink-0 bg-white rounded-2xl p-5 sm:p-6 border border-[#E5DAC1] shadow-[0_3px_14px_rgba(0,0,0,0.05)] flex flex-col justify-between select-none"
        >
          <div className="flex-1 flex flex-col">
            {/* Top Row: Google "G" Logo + Google Badge */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <GoogleGIcon className="w-5 h-5 flex-shrink-0" />
                <span className="text-[11px] font-medium text-neutral-500">
                  Google Review
                </span>
              </div>

              <svg
                className="w-4 h-4 text-[#C9A84C]/45"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
              </svg>
            </div>

            {/* 5 Gold Stars */}
            <div className="flex items-center gap-1 mb-3 text-[#C9A84C]">
              {[...Array(5)].map((_, starIdx) => (
                <Star key={starIdx} className="w-4 h-4 fill-current stroke-none" />
              ))}
            </div>

            {/* Verbatim Google Business Review Quote */}
            <p className="text-[13px] sm:text-[14px] md:text-[14.5px] text-[#2C2C2C] font-normal leading-[1.65]">
              &ldquo;{r.text}&rdquo;
            </p>
          </div>

          {/* Reviewer Details matching Google My Business */}
          <div className="pt-3.5 mt-4 border-t border-[#F0EAE0] flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#195799] text-white text-[13px] font-semibold flex items-center justify-center shrink-0 uppercase">
              {r.author.charAt(0)}
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-[13.5px] sm:text-[14.5px] text-[#195799] block leading-tight truncate capitalize">
                {r.author}
              </span>
            </div>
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
          animation: sbReviewsMarquee 78s linear infinite;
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
          <div className="text-center mb-7 sm:mb-10">
            <h2
              style={{ fontFamily: 'Georgia, serif' }}
              className="text-[28px] sm:text-[36px] md:text-[44px] font-normal text-[#121212] tracking-[0.5px] leading-tight mb-2.5"
            >
              {heading || 'What Our Retailers Say'}
            </h2>

            {/* Google My Business Verified Rating Pill */}
            <div className="flex justify-center mt-2">
              <a
                href={googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 sm:gap-2.5 px-4 py-2 rounded-full bg-white hover:bg-[#F5EFE6] border border-[#E5DAC1] shadow-xs transition-colors no-underline group"
              >
                <GoogleGIcon className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0" />
                <span className="text-[13px] sm:text-[14px] font-bold text-[#121212]">
                  4.9
                </span>
                <span className="flex items-center gap-0.5 text-[#C9A84C]">
                  {[...Array(5)].map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-current stroke-none" />
                  ))}
                </span>
                <span className="text-[12px] sm:text-[13px] text-[#4A4338] font-medium">
                  190 Google Reviews
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-[#195799] group-hover:translate-x-0.5 transition-transform" />
              </a>
            </div>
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
