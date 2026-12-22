import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import FloatingActionButtons from '@/components/FloatingActionButtons'
import CatalogImageGallery from '@/components/CatalogImageGallery'
import CollectionNavPills, { NavPillItem } from '@/components/CollectionNavPills'
import { getAllCategories } from '@/lib/catalog'
import {
  findDynamicCategoryOrSubcategory,
  getCatalogData,
} from '@/lib/catalogServer'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function generateStaticParams() {
  const categories = getAllCategories()
  const params: { slug: string }[] = []

  categories.forEach((cat) => {
    params.push({ slug: cat.slug })
    cat.aliases.forEach((alias) => {
      params.push({ slug: alias })
    })
    if (cat.subcategories) {
      cat.subcategories.forEach((sub) => {
        params.push({ slug: sub.slug })
      })
    }
  })

  // Common aliases
  params.push({ slug: 'all' })

  return params
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  // View for /collections/all
  if (slug === 'all') {
    const allCategories = await getCatalogData()
    const mainCategoryPills: NavPillItem[] = [
      { label: 'All', href: '/collections/all', isActive: true },
      ...allCategories.map((c) => ({
        label: c.name,
        href: `/collections/${c.slug}`,
        isActive: false,
      })),
    ]

    return (
      <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#121212]">
        <Header />

        {/* Title Banner with Theme Blue Background */}
        <div className="w-full bg-[#195799] border-b-2 border-[#C9A84C] py-3.5 sm:py-5 px-4 text-center shadow-sm relative">
          <div className="max-w-7xl mx-auto flex items-center justify-center relative">
            <h1
              style={{ fontFamily: 'Georgia, serif' }}
              className="fade-in-stagger text-[20px] sm:text-[26px] md:text-[30px] font-bold text-white tracking-wide"
            >
              All Categories
            </h1>
          </div>
        </div>

        <main className="flex-1 py-5 sm:py-8">
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
            {/* Category Quick Navigation Pills */}
            <CollectionNavPills pills={mainCategoryPills} ariaLabel="All categories" />

            {/* Grid of Main Categories */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 sm:gap-5">
              {allCategories.map((cat, idx) => (
                <Link
                  key={cat.slug}
                  href={`/collections/${cat.slug}`}
                  className="fade-in-stagger group block rounded-2xl overflow-hidden bg-white border-2 border-[#D4C7B4] hover:border-[#C4B7A4] shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)] transition-all duration-300 card-hover-lift"
                  style={{
                    animationDelay: `${idx * 45}ms`,
                    WebkitTapHighlightColor: 'transparent',
                  }}
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#F7F4EE]">
                    {cat.coverImage && (
                      <img
                        src={cat.coverImage}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    )}
                  </div>
                  <div className="p-3.5 sm:p-4 text-center bg-white border-t-2 border-[#D4C7B4]">
                    <h2
                      style={{ fontFamily: 'Georgia, serif' }}
                      className="text-[15px] sm:text-[17px] font-bold text-[#121212] transition-colors leading-tight"
                    >
                      {cat.name}
                    </h2>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </main>

        <Footer />
        <FloatingActionButtons />
      </div>
    )
  }

  const result = await findDynamicCategoryOrSubcategory(slug)

  if (!result) {
    notFound()
  }

  const { type, category, subcategory } = result
  const displayName = type === 'subcategory' ? subcategory?.name : category.name
  const allCategories = await getCatalogData()

  const navPills: NavPillItem[] =
    category.subcategories && category.subcategories.length > 0
      ? [
          { label: 'All', href: '/collections/all', isActive: false },
          {
            label: `All ${category.name}`,
            href: `/collections/${category.slug}`,
            isActive: type === 'category-with-subs',
          },
          ...category.subcategories.map((sub) => ({
            label: sub.name,
            href: `/collections/${category.slug}/${sub.slug}`,
            isActive: type === 'subcategory' && subcategory?.slug === sub.slug,
          })),
        ]
      : [
          { label: 'All', href: '/collections/all', isActive: false },
          ...allCategories.map((c) => ({
            label: c.name,
            href: `/collections/${c.slug}`,
            isActive: c.slug === category.slug,
          })),
        ]

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#121212]">
      <Header />

      {/* Title Banner with Theme Blue Background */}
      <div className="w-full bg-[#195799] border-b-2 border-[#C9A84C] py-3.5 sm:py-5 px-4 text-center shadow-sm relative">
        <div className="max-w-7xl mx-auto flex items-center justify-center relative">
          <h1
            style={{ fontFamily: 'Georgia, serif' }}
            className="fade-in-stagger text-[20px] sm:text-[26px] md:text-[30px] font-bold text-white tracking-wide"
          >
            {displayName}
          </h1>
        </div>
      </div>

      <main className="flex-1 py-5 sm:py-8">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          {/* Category / Subcategory Quick Navigation Pills */}
          <CollectionNavPills pills={navPills} ariaLabel={`${category.name} subcategories`} />
          {/* VIEW 1: Main Category with Subcategories -> Subcategories Grid (+ optional direct gallery below) */}
          {type === 'category-with-subs' && category.subcategories && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 sm:gap-5">
                {category.subcategories.map((sub, idx) => (
                  <Link
                    key={sub.slug}
                    href={`/collections/${category.slug}/${sub.slug}`}
                    className="fade-in-stagger group block rounded-2xl overflow-hidden bg-white border-2 border-[#D4C7B4] hover:border-[#C4B7A4] shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)] transition-all duration-300 card-hover-lift"
                    style={{
                      animationDelay: `${idx * 45}ms`,
                      WebkitTapHighlightColor: 'transparent',
                    }}
                  >
                    {/* Image Container 4:5 aspect ratio */}
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#F7F4EE]">
                      {sub.coverImage && (
                        <img
                          src={sub.coverImage}
                          alt={sub.name}
                          loading={idx < 4 ? 'eager' : 'lazy'}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                    </div>

                    {/* Clean Subcategory Name Box */}
                    <div className="p-3.5 sm:p-4 text-center bg-white border-t-2 border-[#D4C7B4]">
                      <h2
                        style={{ fontFamily: 'Georgia, serif' }}
                        className="text-[14px] sm:text-[16px] font-bold text-[#121212] transition-colors leading-tight line-clamp-2"
                      >
                        {sub.name}
                      </h2>
                    </div>
                  </Link>
                ))}
              </div>

              {category.images && category.images.length > 0 && (
                <div className="pt-4 border-t border-[#E6E0D6]">
                  <CatalogImageGallery
                    images={category.images}
                    categoryName={category.name}
                  />
                </div>
              )}
            </div>
          )}

          {/* VIEW 2: Direct Category (No Subcategories) -> 2-in-one-row Images Grid */}
          {type === 'category-direct' && (
            category.images && category.images.length > 0 ? (
              <CatalogImageGallery
                images={category.images}
                categoryName={category.name}
              />
            ) : (
              <div className="py-16 text-center bg-white rounded-2xl border border-[#E6E0D6] p-6">
                <p
                  style={{ fontFamily: 'Georgia, serif' }}
                  className="text-lg font-bold text-[#121212]"
                >
                  {category.name}
                </p>
                <p className="text-xs sm:text-sm text-[#555] mt-1">
                  New wholesale designs coming soon. Message us on WhatsApp for live catalogue.
                </p>
              </div>
            )
          )}

          {/* VIEW 3: Direct Subcategory Page -> 2-in-one-row Images Grid */}
          {type === 'subcategory' && subcategory && (
            <CatalogImageGallery
              images={subcategory.images}
              categoryName={subcategory.name}
              parentCategoryName={category.name}
            />
          )}
        </div>
      </main>

      <Footer />
      <FloatingActionButtons />
    </div>
  )
}
