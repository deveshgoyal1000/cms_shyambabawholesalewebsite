'use client'

import React from 'react'
import {
  Factory,
  BadgePercent,
  Globe,
  Video,
  Sparkles,
  ShieldCheck,
  FileText,
  CreditCard,
  ShoppingBag,
} from 'lucide-react'

export type MarqueeIconKey =
  | 'factory'
  | 'price'
  | 'globe'
  | 'video'
  | 'designs'
  | 'quality'
  | 'mov'
  | 'gst'
  | 'payment'

export interface MarqueeFeatureItem {
  icon?: MarqueeIconKey
  title: string
  subtitle: string
}

export const DEFAULT_MARQUEE_ITEMS: MarqueeFeatureItem[] = [
  {
    icon: 'mov',
    title: 'Min. Order: ₹10,000',
    subtitle: 'India ₹10K · Intl ₹20,000',
  },
  {
    icon: 'gst',
    title: '3% GST Billing',
    subtitle: 'Tax Invoice on All Orders',
  },
  {
    icon: 'quality',
    title: 'Unboxing Video Must',
    subtitle: 'For Damage Replacement',
  },
  {
    icon: 'payment',
    title: 'Prepaid Orders Only',
    subtitle: 'No COD · UPI & Bank Transfer',
  },
  {
    icon: 'globe',
    title: 'Worldwide Delivery',
    subtitle: '5–12 Days Express Dispatch',
  },
  {
    icon: 'video',
    title: 'Strictly Wholesale B2B',
    subtitle: 'No Photo Resellers · Video Call',
  },
]

function renderFeatureIcon(key?: MarqueeIconKey) {
  const cls = 'w-4 h-4 sm:w-4.5 sm:h-4.5 text-white stroke-[2.2]'
  switch (key) {
    case 'mov':
      return <ShoppingBag className={cls} />
    case 'gst':
      return <FileText className={cls} />
    case 'payment':
      return <CreditCard className={cls} />
    case 'price':
      return <BadgePercent className={cls} />
    case 'globe':
      return <Globe className={cls} />
    case 'video':
      return <Video className={cls} />
    case 'designs':
      return <Sparkles className={cls} />
    case 'quality':
      return <ShieldCheck className={cls} />
    case 'factory':
    default:
      return <Factory className={cls} />
  }
}

export interface HeroMarqueeBarProps {
  items?: MarqueeFeatureItem[]
}

export default function HeroMarqueeBar({
  items = DEFAULT_MARQUEE_ITEMS,
}: HeroMarqueeBarProps = {}) {
  const displayItems = items && items.length > 0 ? items : DEFAULT_MARQUEE_ITEMS

  const renderGroup = (suffix: string, ariaHidden: boolean) => (
    <div
      className="flex shrink-0 items-center"
      aria-hidden={ariaHidden}
    >
      {displayItems.map((item, idx) => (
        <div
          key={`${item.title}-${suffix}-${idx}`}
          className="mr-3 sm:mr-4 bg-white border border-[#E5DAC1] rounded-xl px-3 sm:px-3.5 py-2 sm:py-2.5 flex items-center gap-2.5 sm:gap-3 shrink-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#195799] flex items-center justify-center shrink-0">
            {renderFeatureIcon(item.icon)}
          </div>
          <div className="text-left leading-tight">
            <p className="text-[12.5px] sm:text-[13.5px] font-bold text-[#121212] whitespace-nowrap">
              {item.title}
            </p>
            <p className="text-[10.5px] sm:text-[11.5px] text-[#5C5346] whitespace-nowrap mt-0.5">
              {item.subtitle}
            </p>
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <section
      aria-label="Wholesale Highlights"
      className="w-full bg-[#FAF8F5] border-y border-[#E5DAC1] py-2.5 sm:py-3.5 overflow-hidden select-none"
      style={{ contain: 'layout style paint' }}
    >
      <style>{`
        @keyframes sbHeroMarquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .sb-hero-marquee-track {
          display: flex;
          width: max-content;
          animation: sbHeroMarquee 22s linear infinite;
          will-change: transform;
          backface-visibility: hidden;
          transform: translate3d(0, 0, 0);
        }
        @media (hover: hover) {
          .sb-hero-marquee-track:hover {
            animation-play-state: paused;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .sb-hero-marquee-track {
            animation: none;
          }
        }
      `}</style>

      <div className="sb-hero-marquee-track">
        {renderGroup('a', false)}
        {renderGroup('b', true)}
      </div>
    </section>
  )
}
