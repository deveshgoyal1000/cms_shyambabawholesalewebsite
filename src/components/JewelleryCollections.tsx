'use client'

import React from 'react'
import Link from 'next/link'

export interface CollectionCircleItem {
  title: string
  link: string
  image: string
  image2?: string
  image3?: string
  image4?: string
  collageImages?: string[]
}

export const DEFAULT_JEWELLERY_COLLECTIONS: CollectionCircleItem[] = [
  {
    title: 'Necklaces',
    link: '/collections/necklaces',
    image: '/images/catalog/necklaces/delicate-ethnic-necklace/delicate-ethnic-necklace-001.jpg',
    image2: '/images/catalog/necklaces/kundan-choker/kundan-choker-001.jpg',
    image3: '/images/catalog/necklaces/mop-sets/mop-sets-001.jpg',
    image4: '/images/catalog/necklaces/party-wear-necklace/party-wear-necklace-001.jpg',
  },
  {
    title: 'Earrings',
    link: '/collections/earrings',
    image: '/images/catalog/earrings/american-diamond-earrings/american-diamond-earrings-001.jpg',
    image2: '/images/catalog/earrings/daily-wear-oxydised-earrings/daily-wear-oxydised-earrings-001.jpg',
    image3: '/images/catalog/earrings/kashmiri-earrings/kashmiri-earrings-001.jpg',
    image4: '/images/catalog/earrings/kundan-studs/kundan-studs-001.jpg',
  },
  {
    title: 'Finger Rings',
    link: '/collections/rings',
    image: '/images/catalog/rings/diamond-rings/diamond-rings-001.jpg',
    image2: '/images/catalog/rings/kundan-rings/kundan-rings-001.jpg',
    image3: '/images/catalog/rings/diamond-rings/diamond-rings-002.jpg',
    image4: '/images/catalog/rings/kundan-rings/kundan-rings-002.jpg',
  },
  {
    title: 'Bracelets',
    link: '/collections/bracelets',
    image: '/images/catalog/bracelets/diamond-bracelets/diamond-bracelets-001.jpg',
    image2: '/images/catalog/bracelets/kundan-loose-bracelets/kundan-loose-bracelets-001.jpg',
    image3: '/images/catalog/bracelets/western-bracelets/western-bracelets-001.jpg',
    image4: '/images/catalog/bracelets/diamond-bracelets/diamond-bracelets-002.jpg',
  },
  {
    title: 'Bangles',
    link: '/collections/bangles',
    image: '/images/catalog/bangles/american-diamond-bangles/american-diamond-bangles-001.jpg',
    image2: '/images/catalog/bangles/antique-bangles/antique-bangles-001.jpg',
    image3: '/images/catalog/bangles/american-diamond-bangles/american-diamond-bangles-002.jpg',
    image4: '/images/catalog/bangles/antique-bangles/antique-bangles-002.jpg',
  },
  {
    title: 'Kundan Chokers',
    link: '/collections/kundan-choker',
    image: '/images/catalog/necklaces/kundan-choker/kundan-choker-001.jpg',
    image2: '/images/catalog/necklaces/kundan-choker/kundan-choker-002.jpg',
    image3: '/images/catalog/necklaces/kundan-choker/kundan-choker-003.jpg',
    image4: '/images/catalog/necklaces/kundan-choker/kundan-choker-004.jpg',
  },
  {
    title: 'Kundan Pendants',
    link: '/collections/kundan-pendants',
    image: '/images/catalog/kundan-pendants/kundan-pendants-001.jpg',
    image2: '/images/catalog/kundan-pendants/kundan-pendants-002.jpg',
    image3: '/images/catalog/kundan-pendants/kundan-pendants-003.jpg',
    image4: '/images/catalog/kundan-pendants/kundan-pendants-005.jpg',
  },
  {
    title: 'Kundan Tika',
    link: '/collections/kundan-tika',
    image: '/images/catalog/kundan-tika/kundan-tika-001.jpg',
    image2: '/images/catalog/kundan-tika/kundan-tika-002.jpg',
    image3: '/images/catalog/kundan-tika/kundan-tika-003.jpg',
    image4: '/images/catalog/kundan-tika/kundan-tika-004.jpg',
  },
  {
    title: 'Mangalsutra',
    link: '/collections/mangalsutra',
    image: '/images/catalog/mangalsutra/mangalsutra-001.jpg',
    image2: '/images/catalog/mangalsutra/mangalsutra-002.jpg',
    image3: '/images/catalog/mangalsutra/mangalsutra-003.jpg',
    image4: '/images/catalog/mangalsutra/mangalsutra-004.jpg',
  },
  {
    title: 'Rajwadi',
    link: '/collections/rajwadi',
    image: '/images/catalog/earrings/meenakari-earrings/meenakari-earrings-001.jpg',
    image2: '/images/catalog/earrings/meenakari-earrings/meenakari-earrings-002.jpg',
    image3: '/images/catalog/earrings/meenakari-earrings/meenakari-earrings-003.jpg',
    image4: '/images/catalog/earrings/meenakari-earrings/meenakari-earrings-004.jpg',
  },
  {
    title: 'Victorian Sets',
    link: '/collections/victoria-necklace',
    image: '/images/catalog/necklaces/victoria-necklace/victoria-necklace-001.jpg',
    image2: '/images/catalog/necklaces/victoria-necklace/victoria-necklace-002.jpg',
    image3: '/images/catalog/necklaces/victoria-necklace/victoria-necklace-003.jpg',
    image4: '/images/catalog/necklaces/victoria-necklace/victoria-necklace-004.jpg',
  },
  {
    title: 'Studs',
    link: '/collections/kundan-studs',
    image: '/images/catalog/earrings/kundan-studs/kundan-studs-001.jpg',
    image2: '/images/catalog/earrings/kundan-studs/kundan-studs-002.jpg',
    image3: '/images/catalog/earrings/kundan-studs/kundan-studs-003.jpg',
    image4: '/images/catalog/earrings/kundan-studs/kundan-studs-004.jpg',
  },
  {
    title: 'Ear Chains',
    link: '/collections/kanchain',
    image: '/images/catalog/kanchain/kanchain-001.jpg',
    image2: '/images/catalog/kanchain/kanchain-002.jpg',
    image3: '/images/catalog/kanchain/kanchain-003.jpg',
    image4: '/images/catalog/kanchain/kanchain-004.jpg',
  },
  {
    title: 'Party Necklaces',
    link: '/collections/party-wear-necklace',
    image: '/images/catalog/necklaces/party-wear-necklace/party-wear-necklace-001.jpg',
    image2: '/images/catalog/necklaces/party-wear-necklace/party-wear-necklace-002.jpg',
    image3: '/images/catalog/necklaces/party-wear-necklace/party-wear-necklace-003.jpg',
    image4: '/images/catalog/necklaces/party-wear-necklace/party-wear-necklace-004.jpg',
  },
  {
    title: 'Tika Combo',
    link: '/collections/tika-earrings-combo',
    image: '/images/catalog/tika-earrings-combo/tika-earrings-combo-001.jpg',
    image2: '/images/catalog/tika-earrings-combo/tika-earrings-combo-002.jpg',
    image3: '/images/catalog/tika-earrings-combo/tika-earrings-combo-003.jpg',
    image4: '/images/catalog/tika-earrings-combo/tika-earrings-combo-004.jpg',
  },
  {
    title: 'Meenakari',
    link: '/collections/meenakari-earrings',
    image: '/images/catalog/earrings/meenakari-earrings/meenakari-earrings-001.jpg',
    image2: '/images/catalog/earrings/meenakari-earrings/meenakari-earrings-002.jpg',
    image3: '/images/catalog/earrings/meenakari-earrings/meenakari-earrings-003.jpg',
    image4: '/images/catalog/earrings/meenakari-earrings/meenakari-earrings-004.jpg',
  },
]

export interface JewelleryCollectionsProps {
  heading?: string
  collections?: CollectionCircleItem[]
}

/** Resolves 4 collage image URLs for a category card, cycling available fallbacks safely. */
function getFourImages(item: CollectionCircleItem): string[] {
  const candidates = [
    item.image,
    item.image2,
    item.image3,
    item.image4,
    ...(item.collageImages || []),
  ].filter((src): src is string => Boolean(src && src.trim()))

  const unique: string[] = []
  for (const src of candidates) {
    if (!unique.includes(src)) unique.push(src)
  }

  const fallback = '/images/categories/cat-premium-jewellery.jpg'
  if (unique.length === 0) return [fallback, fallback, fallback, fallback]
  const four: string[] = []
  for (let i = 0; i < 4; i++) {
    four.push(unique[i % unique.length])
  }
  return four
}

export default function JewelleryCollections({
  heading = 'Jewellery Collections',
  collections = DEFAULT_JEWELLERY_COLLECTIONS,
}: JewelleryCollectionsProps) {
  const displayItems =
    collections && collections.length > 0 ? collections : DEFAULT_JEWELLERY_COLLECTIONS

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
      className="bg-white pt-8 pb-10 md:pt-12 md:pb-14 border-t border-b border-[#EFE9DF]"
    >
      <div className="max-w-[1264px] mx-auto px-3 sm:px-5">
        <div className="text-center mb-5 sm:mb-8">
          <h2
            style={{ fontFamily: 'Georgia, serif' }}
            className="text-[28px] sm:text-[34px] md:text-[42px] font-normal text-[#121212] tracking-[0.5px] leading-tight text-center"
          >
            {heading || 'Jewellery Collections'}
          </h2>
          <div className="w-[60px] sm:w-[80px] h-[2px] bg-[#C9A84C] mx-auto mt-2.5 sm:mt-3.5" />
        </div>

        {/* 2-Column Mobile / 4-Column Desktop 2x2 Photo Collage Category Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
          {displayItems.map((item, idx) => {
            const href = item.link || '/collections/all'
            const photos = getFourImages(item)
            return (
              <Link
                key={`${item.link || item.title}-${idx}`}
                href={href}
                onClick={(e) => handleItemClick(e, href)}
                className="group flex flex-col rounded-2xl overflow-hidden bg-white border border-[#E5DAC1] hover:border-[#C9A84C] shadow-[0_2px_10px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)] active:scale-[0.985] transition-all duration-200 no-underline select-none"
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                {/* 2x2 Photo Collage */}
                <div className="grid grid-cols-2 grid-rows-2 aspect-square w-full gap-[1.5px] bg-[#EFE9DF] overflow-hidden shrink-0">
                  {photos.map((photoSrc, pIdx) => (
                    <div
                      key={`${item.title}-q-${pIdx}`}
                      className="relative w-full h-full overflow-hidden bg-[#F7F4EE]"
                    >
                      <img
                        src={photoSrc}
                        alt={`${item.title || 'Collection'} design ${pIdx + 1}`}
                        className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300 block"
                        loading={idx < 4 ? 'eager' : 'lazy'}
                      />
                    </div>
                  ))}
                </div>

                {/* Bottom Category Title Strip */}
                <div className="px-3 py-2.5 sm:px-4 sm:py-3 bg-[#F6F0E6] group-hover:bg-[#EFE6D8] border-t border-[#E5DAC1] flex items-center justify-between gap-1.5 transition-colors flex-1">
                  <span
                    style={{ fontFamily: 'Georgia, serif' }}
                    className="inline-flex items-center gap-1.5 text-[13.5px] sm:text-[15.5px] md:text-[16px] font-medium text-[#121212] group-hover:text-[#195799] leading-snug tracking-[0.2px] transition-colors truncate"
                  >
                    <span className="truncate">{item.title || 'Collection'}</span>
                    <span
                      aria-hidden="true"
                      className="text-[#195799] text-[14px] sm:text-[16px] font-sans shrink-0 group-hover:translate-x-0.5 transition-transform"
                    >
                      &rarr;
                    </span>
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
