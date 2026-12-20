'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Puck, type Data, usePuck } from '@measured/puck'
import '@measured/puck/puck.css'
import { puckConfig, type ComponentProps } from '@/puck.config'
import { DEFAULT_CATEGORIES } from '@/components/ShopByCategories'
import { DEFAULT_JEWELLERY_COLLECTIONS } from '@/components/JewelleryCollections'
import { DEFAULT_GALLERY_ITEMS } from '@/components/GallerySection'
import { DEFAULT_COUNTRIES } from '@/components/InternationalWholesale'
import { DEFAULT_COMPARISON_ROWS } from '@/components/ManufacturerComparison'
import { DEFAULT_INFLUENCER_COLLABS } from '@/components/InfluencerCollaborations'
import { DEFAULT_HERO_VIDEO_URL } from '@/components/HeroBanner'
import { DEFAULT_MARQUEE_ITEMS } from '@/components/HeroMarqueeBar'
import CollectionPageEditor from '@/components/cms/CollectionPageEditor'
import CountryPageEditor from '@/components/cms/CountryPageEditor'
import BulkUploadModal from '@/components/cms/BulkUploadModal'
import PublishOptionsModal from '@/components/cms/PublishOptionsModal'
import EditorLoginGate from '@/components/cms/EditorLoginGate'
import MobilePuckStudio from '@/components/cms/MobilePuckStudio'
import {
  Palette,
  Package,
  FolderTree,
  Image as ImageIcon,
  ExternalLink,
  ShieldCheck,
  Globe,
  Sparkles,
  ChevronDown,
  Layers,
  Upload,
  Rocket,
  Check,
  LogOut,
} from 'lucide-react'

const defaultHomeData: Data<ComponentProps> = {
  content: [
    {
      type: 'AnnouncementBarBlock',
      props: {
        id: 'announcement-block',
        highlight: "We Don't Source",
        subtext: 'We Are Manufacture',
        phoneNumber: '+91 96808 65791',
      },
    },
    {
      type: 'HeaderBlock',
      props: {
        id: 'header-block',
        brandName: 'ShyamBabaWholesale',
        tagline: '',
      },
    },
    {
      type: 'HeroBannerBlock',
      props: {
        id: 'hero-block',
        preheading: "India's Trusted",
        headlineLine1: 'Brass Jewellery Manufacturer',
        headlineLine2: '& Exporters',
        subtitle: 'Supplying 10,000+ Retailers, Boutiques & Resellers Across 50+ Countries.',
        point1: 'Premium Brass Earrings',
        point2: 'Video Call Available',
        point3: 'Worldwide Shipping',
        point4: '500+ Unique Designs',
        button1Text: 'Shop Wholesale',
        button2Text: 'View Catalog',
        bgImageMobile: '',
        bgImageDesktop: '/images/hero/hero-desktop-krishaz.png',
        videoUrl: DEFAULT_HERO_VIDEO_URL,
      },
    },
    {
      type: 'HeroMarqueeBarBlock',
      props: {
        id: 'hero-marquee-block',
        items: DEFAULT_MARQUEE_ITEMS,
      },
    },
    {
      type: 'ShopByCategoriesBlock',
      props: {
        id: 'categories-block',
        heading: 'Shop By Categories',
        subheading: 'Explore our premium brass jewellery collections',
        buttonText: 'MANUFACTURER & WHOLESALER',
        buttonLink: '',
        cardButtonText: 'View Catalogue',
        categories: DEFAULT_CATEGORIES,
      },
    },
    {
      type: 'JewelleryCollectionsBlock',
      props: {
        id: 'jewellery-collections-block',
        heading: 'Jewellery Collections',
        collections: DEFAULT_JEWELLERY_COLLECTIONS,
      },
    },
    {
      type: 'GallerySectionBlock',
      props: {
        id: 'gallery-block',
        heading: 'Trending Wholesale',
        subheading: 'Factory Finished Reels & Craftsmanship',
        cardFormat: 'reels',
        sortBy: 'recent',
        ctaText: 'Follow @shreeshyambabajewellers →',
        instagramUrl: 'https://www.instagram.com/shreeshyambabajewellers/',
        items: DEFAULT_GALLERY_ITEMS,
      },
    },
    {
      type: 'InternationalWholesaleBlock',
      props: {
        id: 'international-block',
        heading: 'SHIPPING WORLD WIDE',
        subheading: 'Delivering Premium Jewellery to Your Country',
        buttonText: 'We Ship to 50+ Countries Worldwide →',
        buttonLink: 'https://wa.me/919680865791?text=Hi%20Shyambaba%20Wholesale,%20I%20am%20an%20international%20buyer%20and%20want%20to%20order%20wholesale%20jewellery%20with%20doorstep%20export%20to%20my%20country.',
        countries: DEFAULT_COUNTRIES,
      },
    },
    {
      type: 'ManufacturerComparisonBlock',
      props: {
        id: 'comparison-block',
        heading: 'Direct vs Traders',
        subheading: 'Why 10,000+ Retailers Choose Direct Manufacturing',
        featureColHeading: 'FEATURES',
        usColHeading: 'SHYAMBABAWHOLESALE',
        othersColHeading: 'OTHER SUPPLIERS',
        rows: DEFAULT_COMPARISON_ROWS,
      },
    },
    {
      type: 'InfluencerCollaborationsBlock',
      props: {
        id: 'influencer-collab-block',
        eyebrow: '',
        heading: 'INFLUENCER COLLABORATIONS',
        items: DEFAULT_INFLUENCER_COLLABS,
      },
    },
    {
      type: 'TestimonialsBlock',
      props: {
        id: 'testimonials-block',
        heading: 'Trusted by 10,000+ Retailers & Boutiques Worldwide',
      },
    },
    {
      type: 'FAQSectionBlock',
      props: {
        id: 'faq-block',
        heading: 'Frequently Asked Wholesale Questions',
      },
    },
    {
      type: 'WholesaleLeadCTABlock',
      props: {
        id: 'lead-cta-block',
        title: 'Boost your sales with Shyambaba’s premium brass earrings',
        description:
          'Join thousands of retailers worldwide who trust SHYAMBABA for premium quality & designer brass jewellery.',
        button1Text: 'Shop Wholesale',
        button2Text: 'Contact Us',
      },
    },
    {
      type: 'FooterBlock',
      props: {
        id: 'footer-block',
        companyName: 'ShyamBaba Wholesale Jewellery',
        tagline: 'Jaipur Factory Direct Brass Jewellery Manufacturer & Exporter',
      },
    },
  ],
  root: {
    props: {
      title: 'Shyambaba Wholesale Home',
    },
  },
}

function PuckFieldsWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="puck-fields-scroll"
      style={{
        height: 'calc(100dvh - 200px)',
        maxHeight: 'calc(100dvh - 200px)',
        overflowY: 'auto',
        overflowX: 'hidden',
        overscrollBehavior: 'contain',
        paddingBottom: '140px',
      }}
    >
      {children}
    </div>
  )
}

export default function EditorPage() {
  const [authStatus, setAuthStatus] = useState<'checking' | 'unauthenticated' | 'authenticated'>('checking')
  const [isMobileViewport, setIsMobileViewport] = useState(false)
  const [currentView, setCurrentView] = useState<'home' | 'collection' | 'country'>('home')
  const [activeCollectionSlug, setActiveCollectionSlug] = useState<string>('premium-jewellery')
  const [activeCountrySlug, setActiveCountrySlug] = useState<string>('united-states')

  const [data, setData] = useState<Data<ComponentProps>>(defaultHomeData)
  const [loading, setLoading] = useState<boolean>(true)
  const [saveStatus, setSaveStatus] = useState<string>('')
  const [saveLink, setSaveLink] = useState<{ url: string; label: string } | null>(null)

  // Bulk Upload Modal State
  const [isBulkModalOpen, setIsBulkModalOpen] = useState<boolean>(false)
  const [bulkCategorySlug, setBulkCategorySlug] = useState<string>('premium-jewellery')

  // Publish Options Modal State
  const [isPublishModalOpen, setIsPublishModalOpen] = useState<boolean>(false)
  const [publishingTarget, setPublishingTarget] = useState<'staging' | 'main' | null>(null)
  const [showPublishDropdown, setShowPublishDropdown] = useState<boolean>(false)

  // Global Listeners for In-Editor Navigation, Country Pages & Bulk Upload
  useEffect(() => {
    const handleOpenCollection = (e: any) => {
      const slug = e.detail?.slug || 'premium-jewellery'
      setActiveCollectionSlug(slug)
      setCurrentView('collection')
    }

    const handleOpenCountry = (e: any) => {
      const slug = e.detail?.slug || 'united-states'
      setActiveCountrySlug(slug)
      setCurrentView('country')
    }

    const handleOpenBulk = (e: any) => {
      const slug = e.detail?.categorySlug || 'premium-jewellery'
      setBulkCategorySlug(slug)
      setIsBulkModalOpen(true)
    }

    window.addEventListener('sb_open_collection_editor', handleOpenCollection)
    window.addEventListener('sb_open_country_editor', handleOpenCountry)
    window.addEventListener('sb_open_bulk_upload', handleOpenBulk)

    return () => {
      window.removeEventListener('sb_open_collection_editor', handleOpenCollection)
      window.removeEventListener('sb_open_country_editor', handleOpenCountry)
      window.removeEventListener('sb_open_bulk_upload', handleOpenBulk)
    }
  }, [])

  // Verify active CMS login session on mount + track mobile viewport (< 768px)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const updateVp = () => setIsMobileViewport(mq.matches)
    updateVp()
    mq.addEventListener('change', updateVp)

    let active = true
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000)

    async function checkSession() {
      try {
        const res = await fetch('/api/editor/auth', {
          cache: 'no-store',
          signal: controller.signal,
        })
        const json = await res.json()
        if (!active) return
        setAuthStatus(json?.authenticated ? 'authenticated' : 'unauthenticated')
      } catch {
        if (!active) return
        setAuthStatus('unauthenticated')
      } finally {
        clearTimeout(timeoutId)
      }
    }
    checkSession()
    return () => {
      active = false
      clearTimeout(timeoutId)
      controller.abort()
      mq.removeEventListener('change', updateVp)
    }
  }, [])

  // Load existing saved data from /api/editor once authenticated
  useEffect(() => {
    if (authStatus !== 'authenticated') return
    async function loadData() {
      try {
        const res = await fetch('/api/editor')
        const json = await res.json()
        if (json.success && json.data && json.data.content?.length > 0) {
          const patchedContent = json.data.content.map((block: any) => {
            const defaultBlock = defaultHomeData.content.find((b: any) => b.type === block.type)
            const defaultProps = defaultBlock?.props || (puckConfig.components as any)[block.type]?.defaultProps || {}
            
            const mergedProps = { ...defaultProps, ...block.props }
            
            // Fill any missing or blank string values with default/current values
            Object.keys(defaultProps).forEach((key) => {
              if (mergedProps[key] === undefined || mergedProps[key] === null || mergedProps[key] === '') {
                mergedProps[key] = defaultProps[key]
              }
            })

            // Guarantee arrays are properly populated with real items
            if (block.type === 'HeroMarqueeBarBlock') {
              if (!mergedProps.items || mergedProps.items.length === 0) {
                mergedProps.items = DEFAULT_MARQUEE_ITEMS
              }
            }
            if (block.type === 'ShopByCategoriesBlock') {
              if (!mergedProps.categories || mergedProps.categories.length === 0) {
                mergedProps.categories = DEFAULT_CATEGORIES
              }
            }
            if (block.type === 'JewelleryCollectionsBlock') {
              if (!mergedProps.collections || mergedProps.collections.length === 0) {
                mergedProps.collections = DEFAULT_JEWELLERY_COLLECTIONS
              }
            }
            if (block.type === 'GallerySectionBlock') {
              if (!mergedProps.items || mergedProps.items.length === 0) {
                mergedProps.items = DEFAULT_GALLERY_ITEMS
              }
            }
            if (block.type === 'InternationalWholesaleBlock') {
              if (!mergedProps.countries || mergedProps.countries.length === 0) {
                mergedProps.countries = DEFAULT_COUNTRIES
              }
            }
            if (block.type === 'ManufacturerComparisonBlock') {
              if (!mergedProps.rows || mergedProps.rows.length === 0) {
                mergedProps.rows = DEFAULT_COMPARISON_ROWS
              }
            }
            if (block.type === 'InfluencerCollaborationsBlock') {
              if (!mergedProps.items || mergedProps.items.length === 0) {
                mergedProps.items = DEFAULT_INFLUENCER_COLLABS
              }
            }

            return {
              ...block,
              props: mergedProps,
            }
          })
          setData({
            ...json.data,
            content: patchedContent,
          })
        }
      } catch (err) {
        console.error('Failed to load editor data:', err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [authStatus])

  const handleLogout = async () => {
    try {
      await fetch('/api/editor/auth', { method: 'DELETE' })
    } catch {}
    setAuthStatus('unauthenticated')
  }

  // Execute publish to staging or main site
  const handleExecutePublish = async (target: 'staging' | 'main', overrideData?: Data<ComponentProps>) => {
    const dataToPublish = overrideData || data
    setPublishingTarget(target)
    setSaveStatus(
      target === 'main'
        ? 'Deploying to Main Live Website (shyambabawholesale)...'
        : 'Saving to Staging Site (localhost:3000)...'
    )
    setShowPublishDropdown(false)

    try {
      const res = await fetch('/api/editor/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target, data: dataToPublish }),
      })

      const json = await res.json()
      if (json.success) {
        if (target === 'main') {
          setSaveStatus('✓ Published to Main Live Website! Changes are now deploying live.')
          setSaveLink({
            url: 'https://shyambabawholesalewebsite.vercel.app',
            label: 'Open Main Live Site ↗',
          })
        } else {
          setSaveStatus('✓ Published to Staging Site! You can preview changes safely.')
          setSaveLink({
            url: 'http://localhost:3000',
            label: 'Open Staging Site ↗',
          })
        }
      } else {
        setSaveStatus('Error publishing: ' + (json.error || 'Failed'))
      }
    } catch (err: any) {
      setSaveStatus('Error publishing: ' + err.message)
    } finally {
      setPublishingTarget(null)
      setTimeout(() => {
        setSaveStatus('')
        setSaveLink(null)
      }, 7000)
    }
  }

  // When Puck triggers publish
  const handlePuckPublish = async (savedData: Data<ComponentProps>) => {
    setData(savedData)
    setIsPublishModalOpen(true)
  }

  // Custom Header Actions for Puck to keep only one Publish button with both options
  const PuckHeaderActions = () => {
    const { appState } = usePuck()
    const [dropdownOpen, setDropdownOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
      const handleClickOutside = (e: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
          setDropdownOpen(false)
        }
      }
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setDropdownOpen(false)
        }
      }
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
        document.removeEventListener('keydown', handleKeyDown)
      }
    }, [])

    return (
      <div className="relative inline-flex items-center" ref={dropdownRef}>
        <div className="inline-flex items-center rounded-lg bg-[#0052cc] hover:bg-[#0047b3] text-white shadow-xs font-semibold text-xs overflow-hidden">
          <button
            type="button"
            onClick={() => {
              const currentData = appState.data as Data<ComponentProps>
              setData(currentData)
              setIsPublishModalOpen(true)
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-white" />
            <span className="font-semibold text-xs">Publish</span>
          </button>
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="px-2 py-1.5 text-white/90 hover:text-white hover:bg-white/10 border-l border-white/20 transition-colors cursor-pointer"
            title="Publish Options"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {dropdownOpen && (
          <div className="absolute right-0 top-10 w-64 bg-white border border-neutral-200 rounded-xl shadow-2xl p-1.5 z-50 animate-scale-up space-y-1 text-left">
            <button
              type="button"
              onClick={() => {
                setDropdownOpen(false)
                const currentData = appState.data as Data<ComponentProps>
                setData(currentData)
                handleExecutePublish('staging', currentData)
              }}
              className="w-full p-2.5 rounded-lg hover:bg-neutral-100 text-left transition-colors flex items-start gap-2.5 group cursor-pointer"
            >
              <div className="w-6 h-6 rounded-md bg-blue-50 text-blue-700 font-bold flex items-center justify-center shrink-0 mt-0.5 text-xs">
                1
              </div>
              <div>
                <p className="text-xs font-bold text-neutral-900 group-hover:text-blue-700">
                  Publish to Staging Site
                </p>
                <p className="text-[10px] text-neutral-500">
                  Instant preview on localhost:3000
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setDropdownOpen(false)
                const currentData = appState.data as Data<ComponentProps>
                setData(currentData)
                handleExecutePublish('main', currentData)
              }}
              className="w-full p-2.5 rounded-lg hover:bg-neutral-100 text-left transition-colors flex items-start gap-2.5 group cursor-pointer border-t border-neutral-100"
            >
              <div className="w-6 h-6 rounded-md bg-emerald-50 text-emerald-700 font-bold flex items-center justify-center shrink-0 mt-0.5 text-xs">
                2
              </div>
              <div>
                <p className="text-xs font-bold text-neutral-900 group-hover:text-emerald-700">
                  Publish to Main Live Site
                </p>
                <p className="text-[10px] text-neutral-500">
                  Deploys live worldwide on Vercel
                </p>
              </div>
            </button>
          </div>
        )}
      </div>
    )
  }

  if (authStatus === 'checking') {
    return (
      <div className="fixed inset-0 md:static w-full md:h-[100dvh] bg-[#141416] flex flex-col items-center justify-center text-white text-sm space-y-3">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-8 h-8 rounded-lg bg-[#195799] flex items-center justify-center text-white font-bold text-xs shadow-sm">
            SB
          </div>
          <span className="font-semibold tracking-wide text-sm text-white">ShyamBaba CMS</span>
        </div>
        <div className="w-7 h-7 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-neutral-400 text-xs">Loading ShyamBaba CMS...</p>
      </div>
    )
  }

  if (authStatus === 'unauthenticated') {
    return (
      <EditorLoginGate
        onSuccess={() => {
          setLoading(true)
          setAuthStatus('authenticated')
        }}
      />
    )
  }

  if (loading) {
    return (
      <div className="fixed inset-0 md:static w-full md:h-[100dvh] bg-[#141416] flex flex-col items-center justify-center text-white text-sm space-y-3">
        <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-neutral-400">Loading ShyamBaba Store Studio &amp; CMS...</p>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 md:static w-full max-w-[100vw] md:h-[100dvh] flex flex-col bg-[#141416] overflow-hidden select-none">
      <style dangerouslySetInnerHTML={{ __html: `
        html,
        body {
          max-width: 100vw !important;
          overflow-x: hidden !important;
          overscroll-behavior-y: none;
        }
        nav[aria-label="Mobile Bottom Menu"] {
          display: none !important;
        }
        nextjs-portal,
        [data-nextjs-toast],
        [data-nextjs-dev-tools-button],
        div[data-nextjs-dev-tools-button] {
          display: none !important;
          pointer-events: none !important;
        }
      `}} />
      {/* Top Unified Hub Navigation Bar */}
      <header className="h-14 w-full max-w-full bg-[#111215] border-b border-neutral-800 px-2.5 sm:px-6 flex items-center justify-between gap-2 shrink-0 z-30 shadow-md overflow-hidden">
        {/* Left: Brand + Page Dropdown */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded-lg bg-[#195799] flex items-center justify-center text-white font-bold text-xs shadow-xs">
              SB
            </div>
            <span className="hidden sm:inline font-bold text-white text-xs sm:text-sm tracking-wide">
              ShyamBaba
            </span>
          </div>

          {/* Real Page Selector Dropdown */}
          <div className="flex items-center bg-neutral-900 border border-neutral-700/80 rounded-xl px-2 sm:px-2.5 py-1 text-xs min-w-0 max-w-[155px] sm:max-w-xs">
            <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider mr-2 hidden md:inline shrink-0">
              Page:
            </span>
            <select
              value={
                currentView === 'home'
                  ? 'home'
                  : currentView === 'country'
                  ? `country:${activeCountrySlug}`
                  : activeCollectionSlug
              }
              onChange={(e) => {
                const val = e.target.value
                if (val === 'home') {
                  setCurrentView('home')
                } else if (val.startsWith('country:')) {
                  setActiveCountrySlug(val.replace('country:', ''))
                  setCurrentView('country')
                } else {
                  setActiveCollectionSlug(val)
                  setCurrentView('collection')
                }
              }}
              className="bg-transparent text-white font-semibold text-xs focus:outline-hidden cursor-pointer w-full truncate"
            >
              <option value="home" className="bg-neutral-900 text-white">
                Home Page
              </option>
              <optgroup label="International Country Pages" className="bg-neutral-900 text-blue-300">
                <option value="country:united-states" className="bg-neutral-900 text-white">
                  United States (USA)
                </option>
                <option value="country:united-kingdom" className="bg-neutral-900 text-white">
                  United Kingdom (UK)
                </option>
                <option value="country:canada" className="bg-neutral-900 text-white">
                  Canada
                </option>
                <option value="country:dubai" className="bg-neutral-900 text-white">
                  UAE (Dubai)
                </option>
                <option value="country:australia" className="bg-neutral-900 text-white">
                  Australia
                </option>
              </optgroup>
              <optgroup label="Collections & Subcategories" className="bg-neutral-900 text-neutral-300">
                <option value="premium-jewellery" className="bg-neutral-900 text-white">
                  Premium Jewellery (12 Subcategories)
                </option>
                <option value="normal-jewellery" className="bg-neutral-900 text-white">
                  Normal Jewellery (8 Subcategories)
                </option>
                <option value="bangles" className="bg-neutral-900 text-white">
                  Bangles (2 Subcategories)
                </option>
                <option value="bracelets" className="bg-neutral-900 text-white">
                  Bracelets (3 Subcategories)
                </option>
                <option value="earrings" className="bg-neutral-900 text-white">
                  Earrings (8 Subcategories)
                </option>
                <option value="necklaces" className="bg-neutral-900 text-white">
                  Necklaces (6 Subcategories)
                </option>
                <option value="rings" className="bg-neutral-900 text-white">
                  Finger Rings (2 Subcategories)
                </option>
              </optgroup>
            </select>
          </div>
        </div>

        {/* Center: Desktop Return to Home Editor (Mobile uses sub-header Back button cleanly) */}
        {currentView !== 'home' && (
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={() => setCurrentView('home')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold transition-all cursor-pointer"
            >
              <span>&larr; Back to Home Page Editor</span>
            </button>
          </div>
        )}

        {/* Right: Mobile Publish + Live Website + Logout */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {currentView === 'home' && (
            <button
              type="button"
              onClick={() => setIsPublishModalOpen(true)}
              className="sm:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold shadow-xs transition-colors cursor-pointer shrink-0"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>Publish</span>
            </button>
          )}

          <a
            href={
              currentView === 'country'
                ? `https://shyambabawholesalewebsite.vercel.app/international/${activeCountrySlug}`
                : currentView === 'collection'
                ? `https://shyambabawholesalewebsite.vercel.app/collections/${activeCollectionSlug}`
                : 'https://shyambabawholesalewebsite.vercel.app/'
            }
            target="_blank"
            rel="noopener noreferrer"
            title="Preview Live Website in new tab"
            className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium border border-white/10 transition-colors shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Live Website</span>
            <ExternalLink className="w-3 h-3 text-neutral-400 hidden sm:inline" />
          </a>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign out of CMS Editor"
            className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-200 text-xs font-medium border border-red-400/25 transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Save / Status Toast */}
      {saveStatus && (
        <div className="fixed top-16 right-6 z-50 bg-[#195799] text-white font-bold px-5 py-2.5 rounded-xl shadow-2xl text-sm border border-[#C9A84C] animate-fade-in flex items-center gap-2.5">
          <span>{saveStatus}</span>
          {saveLink && (
            <a
              href={saveLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-xs bg-white/20 px-2 py-1 rounded-md hover:bg-white/30 ml-2 font-bold"
            >
              {saveLink.label}
            </a>
          )}
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-h-0 overflow-hidden relative">
        {/* VIEW A: Country Page Live Editor */}
        {currentView === 'country' ? (
          <div className="w-full h-full">
            <CountryPageEditor
              countrySlug={activeCountrySlug}
              onBackToHome={() => setCurrentView('home')}
            />
          </div>
        ) : currentView === 'collection' ? (
          /* VIEW B: Internal Collection & Subcategory Live Page Editor */
          <div className="w-full h-full">
            <CollectionPageEditor
              collectionSlug={activeCollectionSlug}
              onBackToHome={() => setCurrentView('home')}
            />
          </div>
        ) : (
          /* VIEW C: Home Page Visual Editor (Puck) */
          <div className="w-full h-full min-h-0 overflow-hidden relative">
            <style dangerouslySetInnerHTML={{ __html: `
              html,
              body {
                max-width: 100vw !important;
                overflow-x: hidden !important;
              }
              body > nav[aria-label="Mobile Bottom Menu"] {
                display: none !important;
              }
              div.Puck,
              div.Puck > div,
              div[class*="_Puck_"],
              div[class*="_PuckLayout_"] {
                height: 100% !important;
                max-height: 100% !important;
                min-height: 0 !important;
                overflow: hidden !important;
              }
              div[class*="_PuckLayout-inner"] {
                height: 100% !important;
                max-height: 100% !important;
                min-height: 0 !important;
                grid-template-rows: min-content minmax(0, 1fr) !important;
                overflow: hidden !important;
              }
              div[class*="_PuckCanvas_"] {
                height: 100% !important;
                min-height: 0 !important;
              }
              div[class*="_Sidebar_"] {
                height: calc(100dvh - 120px) !important;
                max-height: calc(100dvh - 120px) !important;
                min-height: 0 !important;
                overflow-y: auto !important;
                overflow-x: hidden !important;
                overscroll-behavior: contain !important;
              }
              @media (max-width: 767px) {
                div[class*="_PuckLayout-inner"] {
                  grid-template-columns: 0 minmax(0, 1fr) 0 !important;
                }
                div[class*="_PuckCanvas-inner"],
                div[class*="_ViewportControls"] {
                  min-width: 0 !important;
                  width: 100% !important;
                }
                div[class*="_PuckCanvas-root"] {
                  min-width: 0 !important;
                  max-width: 100% !important;
                }
                div[class*="_Sidebar--left"],
                div[class*="_Sidebar--right"] {
                  position: fixed !important;
                  top: 120px !important;
                  bottom: 0 !important;
                  height: calc(100dvh - 120px) !important;
                  max-height: calc(100dvh - 120px) !important;
                  width: min(88vw, 320px) !important;
                  z-index: 35 !important;
                  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28) !important;
                }
                div[class*="_Sidebar--left"] {
                  left: 0 !important;
                }
                div[class*="_Sidebar--right"] {
                  right: 0 !important;
                }
              }
              div[class*="_Sidebar--left"] {
                overflow-y: auto !important;
                scrollbar-gutter: stable;
                padding-bottom: 140px !important;
              }
              div[class*="_Sidebar--left"] [class*="_SidebarSection-content_"] {
                padding-bottom: 120px !important;
              }
              div[class*="_Sidebar--left"] [class*="_Drawer_"] {
                padding-bottom: 80px !important;
              }
              div[class*="_Sidebar--right"] {
                overflow-y: auto !important;
                scrollbar-gutter: stable;
              }
              div[class*="_Sidebar_"]::-webkit-scrollbar,
              .puck-fields-scroll::-webkit-scrollbar {
                width: 9px !important;
              }
              div[class*="_Sidebar_"]::-webkit-scrollbar-track,
              .puck-fields-scroll::-webkit-scrollbar-track {
                background: #f5f0e8 !important;
              }
              div[class*="_Sidebar_"]::-webkit-scrollbar-thumb,
              .puck-fields-scroll::-webkit-scrollbar-thumb {
                background: #c9a84c !important;
                border-radius: 9999px !important;
              }
              div[class*="_Sidebar_"]::-webkit-scrollbar-thumb:hover,
              .puck-fields-scroll::-webkit-scrollbar-thumb:hover {
                background: #9a7e2e !important;
              }
              nextjs-portal,
              [data-nextjs-toast],
              [data-nextjs-dev-tools-button],
              div[data-nextjs-dev-tools-button] {
                display: none !important;
                pointer-events: none !important;
              }
            `}} />
            {isMobileViewport ? (
              <Puck
                config={puckConfig}
                data={data}
                onChange={(nextData) => setData(nextData as Data<ComponentProps>)}
                onPublish={handlePuckPublish}
                iframe={{ enabled: false }}
                permissions={{ drag: false }}
                ui={{
                  viewports: {
                    current: {
                      width: 360,
                      height: 'auto',
                    },
                    options: [],
                    controlsVisible: false,
                  },
                }}
              >
                <MobilePuckStudio />
              </Puck>
            ) : (
              <Puck
                config={puckConfig}
                data={data}
                onChange={(nextData) => setData(nextData as Data<ComponentProps>)}
                onPublish={handlePuckPublish}
                ui={{
                  viewports: {
                    current: {
                      width: 360,
                      height: 'auto',
                    },
                    options: [],
                    controlsVisible: true,
                  },
                }}
                overrides={{
                  headerActions: PuckHeaderActions,
                  fields: PuckFieldsWrapper,
                }}
              />
            )}
          </div>
        )}
      </main>

      {/* Global Bulk Upload Modal */}
      <BulkUploadModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        initialCategorySlug={bulkCategorySlug}
      />

      {/* Publish Options Modal (Staging vs Main Live Site) */}
      <PublishOptionsModal
        isOpen={isPublishModalOpen}
        onClose={() => setIsPublishModalOpen(false)}
        onPublish={handleExecutePublish}
        publishingTarget={publishingTarget}
      />
    </div>
  )
}
