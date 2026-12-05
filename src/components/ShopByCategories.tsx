'use client'

import React from 'react'
import Link from 'next/link'
import ScrollReveal from '@/components/ScrollReveal'

export interface CategoryItem {
  title: string
  slug: string
  image: string
}

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  {
    title: 'PREMIUM NECKLACE',
    slug: 'premium-jewellery',
    image: '/images/categories/cat-premium-jewellery.jpg',
  },
  {
    title: 'NORMAL AFFORDABLE NECKLACE',
    slug: 'normal-jewellery',
    image: '/images/categories/cat-normal-jewellery.jpg',
  },
]

export interface ShopByCategoriesProps {
  heading?: string
  subheading?: string
  categories?: CategoryItem[]
  buttonText?: string
  buttonLink?: string
  cardButtonText?: string
}

export default function ShopByCategories({
  heading = 'Explore Catalog',
  subheading = 'Explore our premium brass jewellery collections',
  categories = DEFAULT_CATEGORIES,
  buttonText = 'MANUFACTURER & WHOLESALER',
  buttonLink = '',
  cardButtonText = 'View Catalogue',
}: ShopByCategoriesProps) {
  const displayCategories =
    categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES

  const isEditor =
    typeof window !== 'undefined' &&
    (window.location.pathname.startsWith('/editor') ||
      window.location.search.includes('editor=true') ||
      (typeof window.parent !== 'undefined' && window.parent !== window))

  const dispatchEditorEvent = (name: string, detail: any) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(name, { detail }))
      try {
        if (window.parent && window.parent !== window) {
          window.parent.dispatchEvent(new CustomEvent(name, { detail }))
        }
      } catch (e) {}
    }
  }

  const handleCategoryClick = (e: React.MouseEvent, slug: string) => {
    if (isEditor) {
      e.preventDefault()
      dispatchEditorEvent('sb_open_collection_editor', { slug })
      return
    }
    try {
      if (typeof window !== 'undefined') {
        const path = window.location.pathname
        sessionStorage.setItem(`sb_scroll_${path}`, window.scrollY.toString())
        sessionStorage.setItem('sb_last_anchor', 'categories')
      }
    } catch (e) {}
  }

  return (
    <section id="categories" className="py-10 md:py-16 bg-[#FAF8F5]">
      <div className="max-w-5xl lg:max-w-6xl mx-auto px-2 sm:px-6">
        {/* Section Heading & Subtitle matching Krishaz Wholesale exactly */}
        <ScrollReveal direction="up" distance={20} duration={850} threshold={0.15}>
          <div className="text-center mb-6 sm:mb-9">
            <h2
              style={{ fontFamily: 'Georgia, serif' }}
              className="text-[#121212] text-[28px] sm:text-[34px] md:text-[42px] font-normal tracking-[0.5px] leading-tight"
            >
              {heading || 'Explore Catalog'}
            </h2>

            <p
              style={{
                fontFamily:
                  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              }}
              className="text-[#2C2C2C] text-[14px] sm:text-[16px] font-normal text-center leading-relaxed mt-2.5 sm:mt-3"
            >
              {subheading || 'Explore our premium brass jewellery collections'}
            </p>
          </div>
        </ScrollReveal>

        {/* Categories Grid: Larger 2-column showcase when 2 categories, responsive grid otherwise */}
        <div
          className={
            displayCategories.length === 2
              ? 'grid grid-cols-2 max-w-5xl mx-auto gap-2 sm:gap-6'
              : 'grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-5'
          }
        >
          {displayCategories.map((cat, idx) => {
            const href = cat.slug?.startsWith('http') || cat.slug?.startsWith('/')
              ? cat.slug
              : `/collections/${cat.slug || ''}`

            return (
              <ScrollReveal
                key={cat.slug || idx}
                direction="none"
                distance={0}
                duration={600}
                delay={idx * 60}
                threshold={0.12}
                rootMargin="0px 0px -40px 0px"
              >
                <div className="relative h-full">
                  <Link
                    href={href}
                    onClick={(e) => handleCategoryClick(e, cat.slug)}
                    className="group flex flex-col h-full rounded-2xl overflow-hidden bg-white border-2 border-[#D4C7B4] hover:border-[#C9A84C] shadow-[0_4px_18px_rgba(0,0,0,0.07)] hover:shadow-[0_10px_28px_rgba(0,0,0,0.12)] active:scale-[0.98] transition-all duration-300 card-hover-lift select-none"
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                  >
                    <div className="relative aspect-[3/4] w-full shrink-0 overflow-hidden bg-[#F7F4EE]">
                      <img
                        src={cat.image || '/images/categories/cat-premium-jewellery.jpg'}
                        alt={cat.title || 'Category'}
                        className="w-full h-full object-cover object-top card-img-zoom"
                        loading={idx < 2 ? 'eager' : 'lazy'}
                      />
                    </div>

                    <div className="flex-1 px-2.5 py-2.5 sm:px-5 sm:py-4 bg-white border-t-2 border-[#D4C7B4] flex flex-col justify-between items-center gap-1.5">
                      <h3
                        style={{ fontFamily: 'Georgia, serif' }}
                        className="text-[#121212] font-bold text-[13px] sm:text-[17px] md:text-[19px] leading-snug tracking-wide text-center my-auto whitespace-pre-line"
                      >
                        {(() => {
                          const raw = (cat.title || 'Category').trim()
                          if (/^normal\s*-?\s*affordable\s+necklace$/i.test(raw)) {
                            return 'NORMAL\nAFFORDABLE\nNECKLACE'
                          }
                          if (/^premium\s+necklace$/i.test(raw)) {
                            return 'PREMIUM\nNECKLACE'
                          }
                          return raw
                        })()}
                      </h3>
                      <div className="w-full pt-1.5 border-t border-[#EAE3D8] flex items-center justify-center shrink-0">
                        <span className="text-[18px] sm:text-[20px] font-bold text-[#C9A84C] group-hover:text-[#9A7E2E] group-hover:translate-x-1 transition-all duration-200 leading-none">
                          &rarr;
                        </span>
                      </div>
                    </div>
                  </Link>
                </div>
              </ScrollReveal>
            )
          })}
        </div>

        {/* Bottom Banner Pill (Non-clickable by default when no link is set) */}
        <ScrollReveal direction="up" distance={18} delay={100} duration={800} threshold={0.15}>
          <div className="mt-8 sm:mt-12 text-center w-full">
            {buttonLink && buttonLink.trim() !== '' ? (
              <Link
                href={buttonLink}
                className="btn-tactile w-full sm:w-auto inline-flex items-center justify-center py-4 sm:py-4.5 px-8 sm:px-14 rounded-full bg-[#195799] hover:bg-[#124378] text-white font-bold text-[15px] sm:text-[16px] tracking-wider uppercase shadow-lg hover:shadow-xl active:scale-[0.98] transition-all text-center"
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                {buttonText || 'MANUFACTURER & WHOLESALER'}
              </Link>
            ) : (
              <div className="w-full sm:w-auto inline-flex items-center justify-center py-4 sm:py-4.5 px-8 sm:px-14 rounded-full bg-[#195799] text-white font-bold text-[15px] sm:text-[16px] tracking-wider uppercase shadow-lg text-center select-none">
                {buttonText || 'MANUFACTURER & WHOLESALER'}
              </div>
            )}
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
