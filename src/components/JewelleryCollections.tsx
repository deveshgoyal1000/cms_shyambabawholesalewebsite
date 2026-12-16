'use client'

import React from 'react'
import Link from 'next/link'

export interface CollectionCircleItem {
  title: string
  link: string
  image: string
}

export const DEFAULT_JEWELLERY_COLLECTIONS: CollectionCircleItem[] = [
  // Row 1
  {
    title: 'Necklaces',
    link: '/collections/necklaces',
    image: '/images/categories/cat-premium-jewellery.jpg',
  },
  {
    title: 'Earrings',
    link: '/collections/earrings',
    image: '/images/categories/cat-premium-earrings.jpg',
  },
  {
    title: 'Bangles',
    link: '/collections/bangles',
    image: '/images/catalog/bangles/american-diamond-bangles/american-diamond-bangles-001.jpg',
  },
  {
    title: 'Kundan Chokers',
    link: '/collections/kundan-choker',
    image: '/images/catalog/necklaces/kundan-choker/kundan-choker-001.jpg',
  },
  {
    title: 'Tikkas',
    link: '/collections/kundan-tika',
    image: '/images/catalog/kundan-tika/kundan-tika-001.jpg',
  },
  {
    title: 'Ear Chains',
    link: '/collections/kanchain',
    image: '/images/categories/cat-ear-chain.jpg',
  },
  // Row 2
  {
    title: 'Kundan Pendants',
    link: '/collections/kundan-pendants',
    image: '/images/catalog/kundan-pendants/kundan-pendants-001.jpg',
  },
  {
    title: 'Mangalsutra',
    link: '/collections/mangalsutra',
    image: '/images/catalog/mangalsutra/mangalsutra-001.jpg',
  },
  {
    title: 'Kundan',
    link: '/collections/kundan',
    image: '/images/categories/cat-kundan.jpg',
  },
  {
    title: 'Rajwadi',
    link: '/collections/rajwadi',
    image: '/images/categories/cat-rajwadi.jpg',
  },
  {
    title: 'Victorian Sets',
    link: '/collections/victoria-necklace',
    image: '/images/catalog/necklaces/victoria-necklace/victoria-necklace-001.jpg',
  },
  {
    title: 'Studs',
    link: '/collections/kundan-studs',
    image: '/images/categories/cat-studs.jpg',
  },
  // Row 3
  {
    title: 'Bracelets',
    link: '/collections/bracelets',
    image: '/images/catalog/bracelets/diamond-bracelets/diamond-bracelets-001.jpg',
  },
  {
    title: 'Party Necklaces',
    link: '/collections/party-wear-necklace',
    image: '/images/catalog/necklaces/party-wear-necklace/party-wear-necklace-001.jpg',
  },
  {
    title: 'Finger Rings',
    link: '/collections/rings',
    image: '/images/catalog/rings/kundan-rings/kundan-rings-001.jpg',
  },
  {
    title: 'Tika Combo',
    link: '/collections/tika-earrings-combo',
    image: '/images/catalog/tika-earrings-combo/tika-earrings-combo-001.jpg',
  },
  {
    title: 'Meenakari',
    link: '/collections/meenakari-earrings',
    image: '/images/catalog/earrings/meenakari-earrings/meenakari-earrings-001.jpg',
  },
  {
    title: 'Antique Bangles',
    link: '/collections/antique-bangles',
    image: '/images/catalog/bangles/antique-bangles/antique-bangles-001.jpg',
  },
]

export interface JewelleryCollectionsProps {
  heading?: string
  collections?: CollectionCircleItem[]
}

/** Splits collection items into up to 3 balanced horizontal rows matching the reference layout. */
function splitIntoRows(items: CollectionCircleItem[]): CollectionCircleItem[][] {
  if (items.length === 0) return []
  const rowCount = items.length >= 9 ? 3 : items.length >= 5 ? 2 : 1
  const perRow = Math.ceil(items.length / rowCount)
  const rows: CollectionCircleItem[][] = []
  for (let i = 0; i < items.length; i += perRow) {
    rows.push(items.slice(i, i + perRow))
  }
  return rows
}

export default function JewelleryCollections({
  heading = 'Jewellery Collections',
  collections = DEFAULT_JEWELLERY_COLLECTIONS,
}: JewelleryCollectionsProps) {
  const displayItems =
    collections && collections.length > 0 ? collections : DEFAULT_JEWELLERY_COLLECTIONS
  const rows = splitIntoRows(displayItems)

  const isEditor =
    typeof window !== 'undefined' &&
    (window.location.pathname.startsWith('/editor') ||
      window.location.search.includes('editor=true') ||
      (typeof window.parent !== 'undefined' && window.parent !== window))

  const handleItemClick = (e: React.MouseEvent, link: string) => {
    if (isEditor && link.startsWith('/collections/')) {
      e.preventDefault()
      const slug = link.replace(/^\/collections\//, '').split('/')[0]
      if (slug && slug !== 'all') {
        const detail = { slug }
        window.dispatchEvent(new CustomEvent('sb_open_collection_editor', { detail }))
        try {
          if (window.parent && window.parent !== window) {
            window.parent.dispatchEvent(new CustomEvent('sb_open_collection_editor', { detail }))
          }
        } catch {}
      }
    }
  }

  return (
    <section
      id="jewellery-collections"
      className="bg-white pt-8 pb-9 md:pt-12 md:pb-12 border-t border-b border-[#EFE9DF]"
    >
      <div className="max-w-[1264px] mx-auto px-4 md:px-5">
        <div className="text-center mb-5 sm:mb-7">
          <h2
            style={{ fontFamily: 'Georgia, serif' }}
            className="text-[28px] sm:text-[34px] md:text-[42px] font-normal text-[#121212] tracking-[0.5px] leading-tight text-center"
          >
            {heading || 'Jewellery Collections'}
          </h2>
          <div className="w-[60px] sm:w-[80px] h-[2px] bg-[#C9A84C] mx-auto mt-2.5 sm:mt-3.5" />
        </div>

        <div className="space-y-3 md:space-y-4">
          {rows.map((rowItems, rowIdx) => (
            <div key={`row-${rowIdx}`} className="jc-row">
              {rowItems.map((item, idx) => {
                const href = item.link || '/collections/all'
                return (
                  <Link
                    key={`${item.link || item.title}-${rowIdx}-${idx}`}
                    href={href}
                    onClick={(e) => handleItemClick(e, href)}
                    className="jc-item group flex flex-col items-center text-center no-underline select-none"
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                  >
                    <div className="w-full aspect-square rounded-full overflow-hidden bg-[#F7F4EE] border border-[#E5DAC1] group-hover:border-[#C9A84C] shadow-xs transition-colors shrink-0">
                      <img
                        src={item.image || '/images/categories/cat-premium-jewellery.jpg'}
                        alt={item.title || 'Collection'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 block"
                        loading={rowIdx === 0 && idx < 4 ? 'eager' : 'lazy'}
                      />
                    </div>
                    <p
                      style={{ fontFamily: 'Georgia, serif' }}
                      className="mt-2 text-[13px] sm:text-[14.5px] md:text-[15.5px] font-medium text-[#121212] group-hover:text-[#195799] leading-[1.35] tracking-[0.2px] text-center w-full transition-colors line-clamp-2"
                    >
                      {item.title || 'Collection'}
                    </p>
                  </Link>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
