'use client'

import React, { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Menu,
  X,
  Search,
  ChevronRight,
  MessageCircle,
  Video,
  HelpCircle,
  MapPin,
  Info,
  Loader2,
} from 'lucide-react'

function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
    </svg>
  )
}

export interface HeaderProps {
  brandName?: string
  tagline?: string
}

export default function Header({
  brandName = 'ShyamBabaWholesale',
  tagline = '',
}: HeaderProps) {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchResults, setSearchResults] = useState<{
    categories: Array<{ label: string; href: string; count?: number; image?: string }>
    products: Array<{
      id?: string
      code: string
      src: string
      categoryName: string
      subcategoryName?: string | null
      href: string
    }>
  }>({ categories: [], products: [] })
  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchContainerRef = useRef<HTMLDivElement>(null)
  const searchToggleRef = useRef<HTMLButtonElement>(null)
  const [isEditorHost, setIsEditorHost] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      const inTopWindow = window.self === window.top
      const isCms =
        window.location.pathname.startsWith('/editor') ||
        (inTopWindow &&
          (window.location.hostname.startsWith('cms.') ||
            Boolean(document.querySelector('.Puck, [class*="_Puck_"]'))))
      setIsEditorHost(isCms)
    } catch {
      setIsEditorHost(false)
    }
  }, [])

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60)
    }
  }, [searchOpen])

  useEffect(() => {
    if (!searchOpen) return
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node
      if (searchToggleRef.current && searchToggleRef.current.contains(target)) {
        return
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(target)) {
        setSearchOpen(false)
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [searchOpen])

  useEffect(() => {
    const q = searchQuery.trim()
    if (!q) {
      setSearchResults({ categories: [], products: [] })
      setSearchLoading(false)
      return
    }

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setSearchLoading(true)
      try {
        const res = await fetch(`/api/catalog?search=${encodeURIComponent(q)}&limit=8`, {
          signal: controller.signal,
        })
        const json = await res.json()
        if (!json.success) return

        const qLower = q.toLowerCase()
        const matchedCats: Array<{
          label: string
          href: string
          count?: number
          image?: string
          rank: number
        }> = []
        const seenHrefs = new Set<string>()

        const getRank = (name: string, slug: string, isTopLevel: boolean) => {
          const n = (name || '').toLowerCase()
          const s = (slug || '').toLowerCase()
          if (n === qLower || s === qLower) return isTopLevel ? 0 : 1
          if (n.startsWith(qLower) || s.startsWith(qLower)) return isTopLevel ? 2 : 3
          return isTopLevel ? 4 : 5
        }

        for (const cat of json.categories || []) {
          if (cat.name?.toLowerCase().includes(qLower) || cat.slug?.toLowerCase().includes(qLower)) {
            const href = `/collections/${cat.slug}`
            if (!seenHrefs.has(href)) {
              seenHrefs.add(href)
              matchedCats.push({
                label: cat.name,
                href,
                count: cat.totalItems,
                image: cat.coverImage,
                rank: getRank(cat.name, cat.slug, true),
              })
            }
          }
          for (const sub of cat.subcategories || []) {
            if (sub.name?.toLowerCase().includes(qLower) || sub.slug?.toLowerCase().includes(qLower)) {
              const href = `/collections/${cat.slug}/${sub.slug}`
              if (!seenHrefs.has(href)) {
                seenHrefs.add(href)
                matchedCats.push({
                  label: sub.name,
                  href,
                  count: sub.itemCount,
                  image: sub.coverImage,
                  rank: getRank(sub.name, sub.slug, false),
                })
              }
            }
          }
        }

        matchedCats.sort((a, b) => a.rank - b.rank)

        const matchedProds = (json.products || []).slice(0, 6).map((p: any) => ({
          id: p.id,
          code: p.code,
          src: p.src,
          categoryName: p.categoryName,
          subcategoryName: p.subcategoryName,
          href: p.subcategorySlug
            ? `/collections/${p.categorySlug}/${p.subcategorySlug}`
            : `/collections/${p.categorySlug}`,
        }))

        setSearchResults({
          categories: matchedCats.slice(0, 6).map(({ rank: _rank, ...rest }) => rest),
          products: matchedProds,
        })
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          setSearchResults({ categories: [], products: [] })
        }
      } finally {
        setSearchLoading(false)
      }
    }, 180)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [searchQuery])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchResults.categories.length > 0) {
      setSearchOpen(false)
      router.push(searchResults.categories[0].href)
      return
    }
    if (searchResults.products.length > 0) {
      setSearchOpen(false)
      router.push(searchResults.products[0].href)
      return
    }
    if (searchQuery.trim()) {
      setSearchOpen(false)
      router.push('/collections/all')
    }
  }

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [mobileMenuOpen])

  const menuItems = [
    {
      name: 'Instagram',
      shortName: 'Instagram',
      href: 'https://www.instagram.com/shreeshyambabajewellers/',
      isExternal: true,
      icon: InstagramIcon,
    },
    {
      name: 'Google Maps',
      shortName: 'Google Maps',
      href: 'https://maps.app.goo.gl/61ARaZmn6tniBYQS6',
      isExternal: true,
      icon: MapPin,
    },
    {
      name: 'Join WhatsApp Group',
      shortName: 'Join WhatsApp\nGroup',
      href: 'https://chat.whatsapp.com/H1jvdlP82xuLcoAl6TlRm3',
      isExternal: true,
      icon: MessageCircle,
    },
    {
      name: 'FAQ',
      shortName: 'FAQ',
      href: '/#faq',
      isExternal: false,
      icon: HelpCircle,
    },
    {
      name: 'Book a Video Call',
      shortName: 'Video Call',
      href: 'https://wa.me/919680865791?text=Hi%20Shyambaba%20Wholesale,%20I%20want%20to%20book%20a%20live%20video%20call%20for%20wholesale%20selection',
      isExternal: true,
      icon: Video,
    },
    {
      name: 'About Us',
      shortName: 'About Us',
      href: '/#about',
      isExternal: false,
      icon: Info,
    },
  ]

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,box-shadow,border-color] duration-300 ease-out ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md shadow-[0_4px_16px_rgba(0,0,0,0.06)] border-b border-[#EAE3D8]'
          : 'bg-white border-b border-[#EAE3D8]/80'
      }`}
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
      }}
    >
      {/* Top Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between pt-2 pb-2 sm:pt-2.5 sm:pb-2.5 min-h-[68px] sm:min-h-[78px]">
          {/* Left: Mobile Hamburger Menu Button */}
          <div className="flex items-center w-9 sm:w-12 lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 -ml-1 text-[#121212] hover:text-[#195799] active:scale-95 transition-transform duration-150 focus-visible:outline-none rounded-lg"
              style={{ WebkitTapHighlightColor: 'transparent' }}
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5 sm:w-6 sm:h-6 stroke-[1.8]" />
            </button>
          </div>

          {/* Desktop Left Spacer to balance layout */}
          <div className="hidden lg:flex items-center w-24" />

          {/* Center: Brand Name & Tagline moved cleanly toward top */}
          <div className="flex-1 flex justify-center text-center px-1">
            <Link
              href="/"
              className="flex flex-col items-center justify-start select-none group"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              {(() => {
                if (!brandName || brandName === 'ShyamBabaWholesale') {
                  return (
                    <>
                      <span
                        style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                        className="text-[25px] xs:text-[29px] sm:text-[34px] md:text-[38px] font-normal tracking-tight text-[#111111] leading-none group-hover:text-[#195799] transition-colors duration-200 block"
                      >
                        ShyamBaba
                      </span>
                      <span
                        style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                        className="text-[11px] xs:text-[13px] sm:text-[15px] md:text-[16px] font-normal tracking-[0.28em] uppercase text-[#333333] leading-none group-hover:text-[#195799] transition-colors duration-200 block mt-1"
                      >
                        Wholesale
                      </span>
                    </>
                  )
                }

                // Split if user used spaces
                const parts = brandName.split(' ')
                if (parts.length > 1) {
                  return (
                    <>
                      <span
                        style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                        className="text-[25px] xs:text-[29px] sm:text-[34px] md:text-[38px] font-normal tracking-tight text-[#111111] leading-none group-hover:text-[#195799] transition-colors duration-200 block"
                      >
                        {parts[0]}
                      </span>
                      <span
                        style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                        className="text-[11px] xs:text-[13px] sm:text-[15px] md:text-[16px] font-normal tracking-[0.28em] uppercase text-[#333333] leading-none group-hover:text-[#195799] transition-colors duration-200 block mt-1"
                      >
                        {parts.slice(1).join(' ')}
                      </span>
                    </>
                  )
                }

                // If user entered a single word like 'ShyamBabaWholesal'
                return (
                  <span
                    style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                    className="text-[22px] xs:text-[26px] sm:text-[32px] md:text-[36px] font-normal tracking-tight text-[#111111] leading-none group-hover:text-[#195799] transition-colors duration-200 block"
                  >
                    {brandName}
                  </span>
                )
              })()}

              {tagline && tagline.trim() !== '' && (
                <span
                  style={{
                    fontFamily: 'Georgia, "Times New Roman", serif',
                  }}
                  className="text-[12.5px] sm:text-[14px] md:text-[15px] font-normal tracking-[0.04em] text-[#111111] leading-[1.35] mt-1.5 block text-center whitespace-pre-line"
                >
                  {tagline.replace(/\s*·\s*/g, '\n')}
                </span>
              )}
            </Link>
          </div>

          {/* Right: Search button */}
          <div className="flex items-center justify-end w-9 sm:w-12 lg:w-24">
            <button
              ref={searchToggleRef}
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 -mr-1 text-[#121212] hover:text-[#195799] active:scale-95 transition-transform duration-150 focus-visible:outline-none rounded-lg"
              style={{ WebkitTapHighlightColor: 'transparent' }}
              aria-label="Search"
            >
              <Search className="w-5 h-5 sm:w-6 sm:h-6 stroke-[1.8]" />
            </button>
          </div>
        </div>

        {/* Collapsible Live Search Bar & Dropdown */}
        {searchOpen && (
          <div
            ref={searchContainerRef}
            className="pb-3 pt-1 border-t border-neutral-100 relative"
          >
            <form onSubmit={handleSearchSubmit} className="relative max-w-md mx-auto">
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search jewellery (e.g. Earrings, Kundan, SB-...)"
                className="w-full pl-10 pr-10 py-2 text-xs sm:text-sm bg-neutral-50 border border-neutral-300 rounded-full focus:outline-none focus:bg-white focus:border-[#195799] focus:ring-1 focus:ring-[#195799]"
              />
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              {searchLoading ? (
                <Loader2 className="w-4 h-4 text-[#195799] animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
              ) : searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('')
                    searchInputRef.current?.focus()
                  }}
                  aria-label="Clear search"
                  className="p-1 text-neutral-400 hover:text-neutral-700 absolute right-2.5 top-1/2 -translate-y-1/2"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}

              {/* Instant Results / Popular Categories Dropdown */}
              <div className="absolute left-0 right-0 top-full mt-2 z-50 bg-white border border-[#E5DAC1] rounded-2xl shadow-xl overflow-hidden max-h-[65vh] overflow-y-auto">
                {!searchQuery.trim() ? (
                  <div className="p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-2">
                      Popular Collections
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { label: 'Necklaces', href: '/collections/necklaces' },
                        { label: 'Earrings', href: '/collections/earrings' },
                        { label: 'Kundan', href: '/collections/kundan' },
                        { label: 'Bangles', href: '/collections/bangles' },
                        { label: 'Finger Rings', href: '/collections/rings' },
                        { label: 'Mangalsutra', href: '/collections/mangalsutra' },
                      ].map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setSearchOpen(false)}
                          className="px-3 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#195799] hover:text-white border border-[#E5DAC1] text-xs font-medium text-[#121212] transition-colors no-underline"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : searchLoading &&
                  searchResults.categories.length === 0 &&
                  searchResults.products.length === 0 ? (
                  <div className="p-4 text-center text-xs text-neutral-500">
                    Searching catalog...
                  </div>
                ) : searchResults.categories.length === 0 &&
                  searchResults.products.length === 0 ? (
                  <div className="p-4 text-center space-y-2">
                    <p className="text-xs text-neutral-600">
                      No results found for &ldquo;{searchQuery.trim()}&rdquo;
                    </p>
                    <Link
                      href="/collections/all"
                      onClick={() => setSearchOpen(false)}
                      className="inline-block text-xs font-semibold text-[#195799] hover:underline"
                    >
                      Browse Full Catalog &rarr;
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-[#F2ECE1]">
                    {searchResults.categories.length > 0 && (
                      <div className="p-2.5">
                        <p className="px-2 pb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-neutral-500">
                          Collections
                        </p>
                        {searchResults.categories.map((cat) => (
                          <Link
                            key={cat.href}
                            href={cat.href}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center justify-between gap-3 px-2 py-2 rounded-xl hover:bg-[#FAF8F5] transition-colors no-underline"
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              {cat.image && (
                                <img
                                  src={cat.image}
                                  alt={cat.label}
                                  className="w-8 h-8 rounded-lg object-cover border border-[#EAE3D8] shrink-0"
                                />
                              )}
                              <span className="text-xs sm:text-sm font-medium text-[#121212] truncate">
                                {cat.label}
                              </span>
                            </span>
                            <span className="text-[11px] text-[#195799] font-medium shrink-0">
                              {typeof cat.count === 'number' ? `${cat.count} items →` : 'View →'}
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}

                    {searchResults.products.length > 0 && (
                      <div className="p-2.5">
                        <p className="px-2 pb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-neutral-500">
                          Matching Designs
                        </p>
                        {searchResults.products.map((prod, idx) => (
                          <Link
                            key={prod.id || `${prod.code}-${idx}`}
                            href={prod.href}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center justify-between gap-3 px-2 py-2 rounded-xl hover:bg-[#FAF8F5] transition-colors no-underline"
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={prod.src}
                                alt={prod.code}
                                className="w-9 h-9 rounded-lg object-cover border border-[#EAE3D8] shrink-0"
                              />
                              <span className="min-w-0">
                                <span className="block text-xs font-bold text-[#195799] font-mono truncate">
                                  {prod.code}
                                </span>
                                <span className="block text-[11px] text-neutral-500 truncate">
                                  {prod.subcategoryName
                                    ? `${prod.categoryName} · ${prod.subcategoryName}`
                                    : prod.categoryName}
                                </span>
                              </span>
                            </span>
                            <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Desktop Navigation Row: Black Buttons with White Font */}
      <nav className="hidden lg:block border-t border-neutral-200/70 bg-[#FAF8F5] py-2.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ul className="flex items-center justify-center gap-3">
            {menuItems.map((item) => (
              <li key={item.name}>
                {item.isExternal ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black hover:bg-neutral-800 active:scale-95 text-white font-medium text-[13px] tracking-wide transition-all shadow-sm"
                  >
                    <span>{item.name}</span>
                  </a>
                ) : (
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black hover:bg-neutral-800 active:scale-95 text-white font-medium text-[13px] tracking-wide transition-all shadow-sm"
                  >
                    <span>{item.name}</span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Mobile Drawer Menu - Teleported to document.body */}
      {mounted &&
        createPortal(
          <div
            className={`fixed inset-0 z-[9999] lg:hidden transition-all duration-300 ${
              mobileMenuOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
            }`}
            aria-hidden={!mobileMenuOpen}
          >
            {/* Dark Backdrop Overlay */}
            <div
              className={`fixed inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity duration-300 ease-out ${
                mobileMenuOpen ? 'opacity-100' : 'opacity-0'
              }`}
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Slide-out Drawer Panel */}
            <div
              className={`fixed top-0 bottom-0 left-0 w-[88%] max-w-[340px] sm:max-w-[360px] h-full h-[100dvh] bg-[#FAF8F5] shadow-2xl flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] z-10 border-r border-[#EAE3D8] ${
                mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
              }`}
              style={{
                paddingTop: 'env(safe-area-inset-top, 0px)',
                paddingBottom: 'env(safe-area-inset-bottom, 0px)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top Bar of Drawer: Close 'X' on left, Brand in center stacked */}
              <div className="flex items-center justify-between px-4 sm:px-5 h-[76px] sm:h-20 border-b border-[#ECE6DC] bg-white flex-shrink-0">
                {/* Left: Close X button */}
                <div className="flex items-center w-10">
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-9 h-9 rounded-full bg-neutral-100 hover:bg-neutral-200 active:scale-95 text-neutral-800 flex items-center justify-center transition-all focus-visible:outline-none"
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5 stroke-[2]" />
                  </button>
                </div>

                {/* Center: Brand Name Stacked */}
                <div className="flex-1 flex justify-center text-center px-1">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex flex-col items-center justify-center select-none py-1 group"
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                  >
                    <span
                      style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                      className="text-[20px] sm:text-[22px] font-normal tracking-tight text-[#111111] leading-none group-hover:text-[#195799] transition-colors"
                    >
                      ShyamBaba
                    </span>
                    <span
                      style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                      className="text-[10px] sm:text-[11px] font-semibold tracking-[0.28em] uppercase text-[#111111] leading-none mt-1"
                    >
                      WHOLESALE
                    </span>
                  </Link>
                </div>

                {/* Right: Balanced Empty Spacer */}
                <div className="w-10" aria-hidden="true" />
              </div>

              {/* Drawer Body: Clean Black Buttons with White Text & Icons */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5 py-5 flex flex-col justify-between">
                <div>
                  <ul className="space-y-2.5">
                    {menuItems.map((item) => {
                      const IconComponent = item.icon
                      const content = (
                        <>
                          <span className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-lg bg-white/10 border border-white/10 group-hover:border-white/30 flex items-center justify-center text-white flex-shrink-0 transition-colors">
                              <IconComponent className="w-4 h-4 stroke-[2]" />
                            </span>
                            <span className="text-[13.5px] sm:text-[14px] font-medium text-white tracking-wide group-hover:text-white transition-colors">
                              {item.name}
                            </span>
                          </span>
                          <ChevronRight className="w-4 h-4 text-white/60 group-hover:text-white group-hover:translate-x-1 flex-shrink-0 transition-transform" />
                        </>
                      )

                      return (
                        <li key={item.name}>
                          {item.isExternal ? (
                            <a
                              href={item.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setMobileMenuOpen(false)}
                              className="group w-full py-3 px-3.5 rounded-xl bg-[#161616] hover:bg-[#222222] active:scale-[0.98] border border-[#2B2B2B] hover:border-white/30 text-white shadow-[0_2px_8px_rgba(0,0,0,0.12)] transition-all duration-200 flex items-center justify-between text-left"
                            >
                              {content}
                            </a>
                          ) : (
                            <Link
                              href={item.href}
                              onClick={() => setMobileMenuOpen(false)}
                              className="group w-full py-3 px-3.5 rounded-xl bg-[#161616] hover:bg-[#222222] active:scale-[0.98] border border-[#2B2B2B] hover:border-white/30 text-white shadow-[0_2px_8px_rgba(0,0,0,0.12)] transition-all duration-200 flex items-center justify-between text-left"
                            >
                              {content}
                            </Link>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>

                {/* Direct WhatsApp Quick Chat Bar */}
                <div className="pt-5 mt-6 border-t border-[#EAE3D8]">
                  <a
                    href="https://wa.me/919680865791?text=Hello%20Shyambaba%20Wholesale%2C%20I%20have%20an%20inquiry%20regarding%20wholesale%20jewellery."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-4 bg-[#25D366] hover:bg-[#20ba59] active:scale-[0.985] text-white rounded-xl flex items-center justify-center gap-2 font-semibold text-[13.5px] shadow-[0_4px_14px_rgba(37,211,102,0.22)] transition-all"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>WhatsApp Direct Chat</span>
                  </a>

                  <div className="mt-4 text-center">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#111111] font-bold block">
                      Jaipur Biggest Jewellery Wholesaler
                    </span>
                    <span className="text-[11px] text-neutral-500 block mt-0.5">
                      +91 96808 65791 &bull; Worldwide Shipping
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Mobile-Only Fixed Bottom Bar featuring Left Menu Items (hidden on CMS editor host) */}
      {mounted &&
        !isEditorHost &&
        createPortal(
          <nav
            aria-label="Mobile Bottom Menu"
            className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-[#195799] border-t border-[#2d6eb3] shadow-[0_-4px_18px_rgba(16,59,106,0.28)]"
            style={{
              paddingBottom: 'env(safe-area-inset-bottom, 0px)',
            }}
          >
            <div className="grid grid-cols-5 items-stretch max-w-lg mx-auto">
              {menuItems
                .filter((item) => item.name !== 'About Us')
                .map((item) => {
                const IconComponent = item.icon
                const inner = (
                  <>
                    <IconComponent className="w-[18px] h-[18px] stroke-[1.9] shrink-0" />
                    <span className="text-[9px] sm:text-[10px] font-medium leading-[1.15] tracking-[0.01em] text-center whitespace-pre-line">
                      {item.shortName}
                    </span>
                  </>
                )
                const baseCls =
                  'flex flex-col items-center justify-start gap-1 pt-2 pb-1.5 px-0.5 text-white hover:text-[#F4D984] active:text-[#F4D984] active:bg-[#103b6a]/60 active:scale-95 transition-all select-none no-underline'

                return item.isExternal ? (
                  <a
                    key={`bottom-${item.name}`}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={baseCls}
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                  >
                    {inner}
                  </a>
                ) : (
                  <Link
                    key={`bottom-${item.name}`}
                    href={item.href}
                    className={baseCls}
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                  >
                    {inner}
                  </Link>
                )
              })}
            </div>
          </nav>,
          document.body
        )}
    </header>
  )
}
