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

const COMPACT_LABELS: Record<string, string> = {
  'All Premium Jewellery': 'All Premium',
  'All Normal Jewellery': 'All Normal',
  'All Finger Rings': 'All Rings',
  'Premium Jewellery': 'Premium',
  'Normal Jewellery': 'Normal',
  'Kanchain (Ear Chains)': 'Kanchain',
  'Tika & Earrings Combo': 'Tika Combo',
  'Finger Rings': 'Rings',
  'Delicate Ethnic Necklaces': 'Ethnic',
  'Kundan Chokers': 'Chokers',
  'Mother of Pearl (MOP) Sets': 'MOP Sets',
  'Party Wear Necklaces': 'Party Wear',
  'Sabyasachi Inspired Necklaces': 'Sabyasachi',
  'Victorian Heritage Necklaces': 'Victorian Necklaces',
  'Victorian Heritage Earrings': 'Victorian Earrings',
  'American Diamond Earrings': 'AD Earrings',
  'Mother of Pearl Earrings': 'MOP Earrings',
  'Daily Wear Oxidised Earrings': 'Daily Oxidised',
  'Kashmiri Earrings': 'Kashmiri',
  'Kundan Studs & Tops': 'Kundan Studs',
  'Meenakari Earrings': 'Meenakari',
  'Monalisa Oxidised Earrings': 'Monalisa Oxidised',
  'American Diamond Bangles': 'AD Bangles',
  'Kundan Loose Bracelets': 'Kundan Bracelets',
  'Diamond Finger Rings': 'Diamond Rings',
  'Kundan Statement Rings': 'Kundan Rings',
}

function formatPillLabel(label: string): string {
  return COMPACT_LABELS[label] ?? label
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
    <nav aria-label={ariaLabel} className="mb-4 sm:mb-6">
      <div
        className="flex flex-wrap items-center gap-1.5 sm:gap-2.5"
        style={{
          fontFamily:
            'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        }}
      >
        {pills.map((pill) => {
          const shortLabel = formatPillLabel(pill.label)
          return (
            <Link
              key={`${pill.href}-${pill.label}`}
              href={pill.href}
              title={pill.label}
              className={`inline-flex items-center justify-center px-2.5 sm:px-3 py-1 sm:py-1.5 min-h-[32px] sm:min-h-[36px] rounded-[8px] border text-[12px] sm:text-[13.5px] leading-snug whitespace-nowrap transition-colors select-none ${
                pill.isActive
                  ? 'bg-[#195799] border-[#195799] text-white font-medium shadow-2xs'
                  : 'bg-white border-[#CCCCCC] text-[#121212] font-normal hover:border-[#195799] hover:text-[#195799]'
              }`}
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              {shortLabel}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
