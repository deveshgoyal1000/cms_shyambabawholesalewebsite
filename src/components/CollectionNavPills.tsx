import React from 'react'
import Link from 'next/link'

export interface NavPillItem {
  label: string
  href: string
  isActive?: boolean
}

interface CollectionNavPillsProps {
  pills: NavPillItem[]
  ariaLabel?: string
}

/**
 * Clean wrapped pill bar for effortless switching between categories and subcategories
 * on /collections/all, /collections/[slug], and /collections/[slug]/[subslug].
 */
export default function CollectionNavPills({
  pills,
  ariaLabel = 'Collection categories navigation',
}: CollectionNavPillsProps) {
  if (!pills || pills.length === 0) return null

  return (
    <nav aria-label={ariaLabel} className="mb-5 sm:mb-6">
      <div
        className="flex flex-wrap items-start gap-x-[10px] gap-y-[8px]"
        style={{
          fontFamily:
            'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        }}
      >
        {pills.map((pill) => (
          <Link
            key={`${pill.href}-${pill.label}`}
            href={pill.href}
            className={`inline-flex items-center justify-center px-3 py-1.5 min-h-[36px] rounded-[8px] border text-[13.5px] sm:text-[14px] leading-snug whitespace-nowrap transition-colors select-none ${
              pill.isActive
                ? 'bg-[#195799] border-[#195799] text-white font-medium shadow-2xs'
                : 'bg-white border-[#CCCCCC] text-[#121212] font-normal hover:border-[#195799] hover:text-[#195799]'
            }`}
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            {pill.label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
