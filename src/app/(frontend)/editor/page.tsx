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
import EditorLoginGate from '@/components/cms/EditorLoginGate'
import MobilePuckStudio from '@/components/cms/MobilePuckStudio'
import { fetchWithRetry, parseApiResponse } from '@/lib/clientUpload'
import { readEditorUrlState, writeEditorUrlState } from '@/lib/editorUrl'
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
      type: 'StoreLocationBlock',
      props: {
        id: 'store-location-block',
        eyebrow: 'SHREE SHYAM BABA JEWELLERS',
        heading: 'Our Store Location',
        subheading: 'Visit Our Jaipur Wholesale Showroom',
        address: 'Shop No. 206, Johari Bazaar, Pink City, Jaipur, Rajasthan 302003',
        mapsUrl: 'https://maps.app.goo.gl/61ARaZmn6tniBYQS6',
        tourHeading: 'Take a Tour of Our Showroom',
        tourCtaText: 'Book Showroom Visit →',
        videoUrl: '',
        posterImage: '',
        mapHeading: 'Johari Bazaar, Jaipur',
        showMapEmbed: true,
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
  const [authStatus, setAuthStatus] = useState<'checking' | 'unauthenticated' | 'authenticated' | 'network_error'>('checking')
  const [isMobileViewport, setIsMobileViewport] = useState(false)
  const [currentView, setCurrentView] = useState<'home' | 'collection' | 'country'>('home')
  const [activeCollectionSlug, setActiveCollectionSlug] = useState<string>('premium-jewellery')
  const [activeCountrySlug, setActiveCountrySlug] = useState<string>('united-states')

  const [data, setData] = useState<Data<ComponentProps>>(defaultHomeData)
  const [loading, setLoading] = useState<boolean>(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveStatus, setSaveStatus] = useState<string>('')
  const [saveLink, setSaveLink] = useState<{ url: string; label: string } | null>(null)

  // Bulk Upload Modal State
  const [isBulkModalOpen, setIsBulkModalOpen] = useState<boolean>(false)
  const [bulkCategorySlug, setBulkCategorySlug] = useState<string>('premium-jewellery')

  // Live Publish State & Unsaved Home Indicator
  const [isPublishing, setIsPublishing] = useState<boolean>(false)
  const [savedHomeSnapshot, setSavedHomeSnapshot] = useState<string | null>(null)
  const serializeHomeContent = (d: Data<ComponentProps> | any) => {
    const normalize = (val: unknown): unknown => {
      if (Array.isArray(val)) return val.map(normalize)
      if (val && typeof val === 'object') {
        return Object.keys(val as Record<string, unknown>)
          .sort()
          .reduce<Record<string, unknown>>((acc, k) => {
            const v = (val as Record<string, unknown>)[k]
            if (v !== undefined) acc[k] = normalize(v)
            return acc
          }, {})
      }
      return val
    }
    return JSON.stringify(normalize(Array.isArray(d?.content) ? d.content : []))
  }
  const hasUnsavedHomeChanges =
    currentView === 'home' &&
    savedHomeSnapshot !== null &&
    serializeHomeContent(data) !== savedHomeSnapshot

  // Dynamic Collection Options (all top-level pages + subcategory mapping)
  const [catalogOptions, setCatalogOptions] = useState<
    { slug: string; name: string; subSlugs: string[]; subCount: number; totalItems: number }[]
  >([
    { slug: 'premium-jewellery', name: 'Premium Jewellery', subSlugs: [], subCount: 12, totalItems: 491 },
    { slug: 'normal-jewellery', name: 'Normal Jewellery', subSlugs: [], subCount: 8, totalItems: 308 },
    { slug: 'necklaces', name: 'Necklaces', subSlugs: [], subCount: 6, totalItems: 201 },
    { slug: 'earrings', name: 'Earrings', subSlugs: [], subCount: 8, totalItems: 337 },
    { slug: 'bangles', name: 'Bangles', subSlugs: [], subCount: 2, totalItems: 49 },
    { slug: 'bracelets', name: 'Bracelets', subSlugs: [], subCount: 3, totalItems: 138 },
    { slug: 'rings', name: 'Finger Rings', subSlugs: [], subCount: 2, totalItems: 134 },
    { slug: 'mangalsutra', name: 'Mangalsutra', subSlugs: [], subCount: 0, totalItems: 30 },
    { slug: 'kundan-pendants', name: 'Kundan Pendants', subSlugs: [], subCount: 0, totalItems: 86 },
    { slug: 'kundan-tika', name: 'Kundan Tika', subSlugs: [], subCount: 0, totalItems: 55 },
    { slug: 'kanchain', name: 'Kanchain (Ear Chains)', subSlugs: [], subCount: 0, totalItems: 11 },
    { slug: 'tika-earrings-combo', name: 'Tika & Earrings Combo', subSlugs: [], subCount: 0, totalItems: 19 },
  ])
  const catalogOptionsRef = useRef(catalogOptions)
  catalogOptionsRef.current = catalogOptions

  // New Top-Level Collection Modal State
  const [isNewCollectionOpen, setIsNewCollectionOpen] = useState(false)
  const [newCollectionName, setNewCollectionName] = useState('')
  const [newCollectionDesc, setNewCollectionDesc] = useState('')
  const [creatingCollection, setCreatingCollection] = useState(false)
  const [newCollectionError, setNewCollectionError] = useState('')

  const fetchCatalogOptions = async () => {
    try {
      const res = await fetchWithRetry('/api/catalog?limit=1')
      const json = await parseApiResponse(res)
      if (res.ok && json.success && Array.isArray(json.categories)) {
        setCatalogOptions(
          json.categories.map((c: any) => ({
            slug: c.slug,
            name: c.name,
            subSlugs: Array.isArray(c.subcategories) ? c.subcategories.map((s: any) => s.slug) : [],
            subCount: Array.isArray(c.subcategories) ? c.subcategories.length : 0,
            totalItems: typeof c.totalItems === 'number' ? c.totalItems : 0,
          }))
        )
      }
    } catch {}
  }

  const pageHistoryRef = useRef<Array<{ view: 'home' | 'collection' | 'country'; slug?: string }>>([
    { view: 'home' },
  ])

  const pushPageHistory = (entry: { view: 'home' | 'collection' | 'country'; slug?: string }) => {
    const top = pageHistoryRef.current[pageHistoryRef.current.length - 1]
    if (top && top.view === entry.view && top.slug === entry.slug) return
    pageHistoryRef.current.push(entry)
  }

  const navigateToHome = (push = true) => {
    if (push) pushPageHistory({ view: 'home' })
    writeEditorUrlState({ view: 'home', tab: 'preview' }, { push })
    setCurrentView('home')
  }

  const navigateToCountry = (slug: string, push = true) => {
    if (push) pushPageHistory({ view: 'country', slug })
    writeEditorUrlState({ view: 'country', country: slug, tab: 'preview' }, { push })
    setActiveCountrySlug(slug)
    setCurrentView('country')
  }

  const navigateToCollection = (slug: string, subSlug?: string, push = true) => {
    if (push) pushPageHistory({ view: 'collection', slug })
    writeEditorUrlState(
      {
        view: 'collection',
        collection: slug,
        sub: subSlug,
        gallery: false,
        tab: 'preview',
      },
      { push }
    )
    setActiveCollectionSlug(slug)
    setCurrentView('collection')
  }

  const handleStepBack = () => {
    if (pageHistoryRef.current.length > 1) {
      pageHistoryRef.current.pop()
      const prev = pageHistoryRef.current[pageHistoryRef.current.length - 1]
      if (prev?.view === 'country' && prev.slug) {
        navigateToCountry(prev.slug, false)
        return
      }
      if (prev?.view === 'collection' && prev.slug) {
        navigateToCollection(prev.slug, undefined, false)
        return
      }
    }
    pageHistoryRef.current = [{ view: 'home' }]
    navigateToHome(false)
  }

  // Restore view/collection/country from URL on mount & sync when user hits Browser Back/Forward
  useEffect(() => {
    const syncFromUrl = () => {
      const state = readEditorUrlState()
      if (state.view === 'country') {
        if (state.country) setActiveCountrySlug(state.country)
        setCurrentView('country')
      } else if (state.view === 'collection') {
        if (state.collection) setActiveCollectionSlug(state.collection)
        setCurrentView('collection')
      } else {
        setCurrentView('home')
      }
    }
    syncFromUrl()
    window.addEventListener('popstate', syncFromUrl)
    return () => window.removeEventListener('popstate', syncFromUrl)
  }, [])

  // Global Listeners for In-Editor Navigation, Country Pages, Bulk Upload & 401 Session Recovery
  useEffect(() => {
    const handleOpenCollection = (e: any) => {
      const rawSlug = (e.detail?.slug || 'premium-jewellery').toLowerCase().trim()
      const opts = catalogOptionsRef.current
      const directMatch = opts.find((c) => c.slug.toLowerCase() === rawSlug)
      if (directMatch) {
        navigateToCollection(directMatch.slug)
        return
      }
      const parentMatch = opts.find((c) =>
        c.subSlugs.some((s) => s.toLowerCase() === rawSlug)
      )
      if (parentMatch) {
        navigateToCollection(parentMatch.slug, rawSlug)
        return
      }
      navigateToCollection(rawSlug)
    }

    const handleCreateCollection = () => {
      setNewCollectionError('')
      setNewCollectionName('')
      setNewCollectionDesc('')
      setIsNewCollectionOpen(true)
    }

    const handleCatalogUpdated = () => {
      fetchCatalogOptions()
    }

    const handleOpenCountry = (e: any) => {
      const slug = e.detail?.slug || 'united-states'
      navigateToCountry(slug)
    }

    const handleOpenBulk = (e: any) => {
      const slug = e.detail?.categorySlug || 'premium-jewellery'
      setBulkCategorySlug(slug)
      setIsBulkModalOpen(true)
    }

    const handleUnauthorized = () => {
      setAuthStatus('unauthenticated')
    }

    window.addEventListener('sb_open_collection_editor', handleOpenCollection)
    window.addEventListener('sb_create_collection_page', handleCreateCollection)
    window.addEventListener('sb_catalog_updated', handleCatalogUpdated)
    window.addEventListener('sb_open_country_editor', handleOpenCountry)
    window.addEventListener('sb_open_bulk_upload', handleOpenBulk)
    window.addEventListener('sb_editor_unauthorized', handleUnauthorized)

    return () => {
      window.removeEventListener('sb_open_collection_editor', handleOpenCollection)
      window.removeEventListener('sb_create_collection_page', handleCreateCollection)
      window.removeEventListener('sb_catalog_updated', handleCatalogUpdated)
      window.removeEventListener('sb_open_country_editor', handleOpenCountry)
      window.removeEventListener('sb_open_bulk_upload', handleOpenBulk)
      window.removeEventListener('sb_editor_unauthorized', handleUnauthorized)
    }
  }, [])

  // Completely disable pinch/focus zoom across CMS on mobile browsers
  useEffect(() => {
    const metaContent =
      'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover'
    let meta = document.querySelector('meta[name="viewport"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.setAttribute('name', 'viewport')
      document.head.appendChild(meta)
    }
    meta.setAttribute('content', metaContent)
  }, [])

  // Verify active CMS login session on mount + track mobile viewport (< 768px)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const updateVp = () => setIsMobileViewport(mq.matches)
    updateVp()
    mq.addEventListener('change', updateVp)

    let active = true
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 12000)

    async function checkSession() {
      try {
        const res = await fetchWithRetry('/api/editor/auth', {
          signal: controller.signal,
        })
        const json = await parseApiResponse(res)
        if (!active) return
        if (!res.ok) {
          setAuthStatus(res.status === 401 ? 'unauthenticated' : 'network_error')
          return
        }
        setAuthStatus(json?.authenticated ? 'authenticated' : 'unauthenticated')
      } catch {
        if (!active) return
        setAuthStatus('network_error')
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

  const loadEditorData = async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const res = await fetchWithRetry('/api/editor')
      const json = await parseApiResponse(res)
      if (!res.ok || !json.success || !json.data || !json.data.content?.length) {
        throw new Error(json?.error || `Failed to load website data (${res.status})`)
      }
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
      const nextHomeData = {
        ...json.data,
        content: patchedContent,
      }
      setData(nextHomeData)
      setSavedHomeSnapshot(serializeHomeContent(nextHomeData))
    } catch (err: any) {
      console.error('Failed to load editor data:', err)
      setLoadError(err?.message || 'Unable to load saved website content.')
    } finally {
      setLoading(false)
    }
  }

  // Load existing saved data from /api/editor once authenticated
  useEffect(() => {
    if (authStatus !== 'authenticated') return
    loadEditorData()
    fetchCatalogOptions()
  }, [authStatus])

  const handleCreateTopLevelCollection = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanName = newCollectionName.trim()
    if (!cleanName) {
      setNewCollectionError('Please enter a collection name.')
      return
    }
    setCreatingCollection(true)
    setNewCollectionError('')
    try {
      const res = await fetchWithRetry('/api/catalog/category', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create-category',
          name: cleanName,
          description: newCollectionDesc.trim(),
        }),
      })
      const json = await parseApiResponse(res)
      if (!res.ok || !json.success || !json.slug) {
        setNewCollectionError(json.error || 'Failed to create collection page')
        return
      }
      await fetchCatalogOptions()
      setIsNewCollectionOpen(false)
      navigateToCollection(json.slug)
    } catch (err: any) {
      setNewCollectionError(err?.message || 'Connection interrupted. Please try again.')
    } finally {
      setCreatingCollection(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetchWithRetry('/api/editor/auth', { method: 'DELETE' })
    } catch {}
    setAuthStatus('unauthenticated')
  }

  // Execute direct live publish
  const handleExecutePublish = async (overrideData?: Data<ComponentProps>) => {
    const dataToPublish = overrideData || data
    setIsPublishing(true)
    setSaveStatus('Publishing changes live...')

    try {
      const res = await fetchWithRetry('/api/editor/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: dataToPublish }),
      })

      const json = await parseApiResponse(res)
      if (res.ok && json.success) {
        setSavedHomeSnapshot(serializeHomeContent(dataToPublish))
        setSaveStatus('Published to Live Website!')
        setSaveLink({
          url: 'https://shyambabawholesalewebsite.vercel.app',
          label: 'Open Live Site ↗',
        })
      } else {
        setSaveStatus('Publish failed: ' + (json.error || `Server error (${res.status})`))
      }
    } catch (err: any) {
      setSaveStatus('Publish failed: ' + (err.message || 'Network error'))
    } finally {
      setIsPublishing(false)
      setTimeout(() => {
        setSaveStatus('')
        setSaveLink(null)
      }, 6000)
    }
  }

  // When Puck triggers publish
  const handlePuckPublish = async (savedData: Data<ComponentProps>) => {
    setData(savedData)
    await handleExecutePublish(savedData)
  }

  // Custom Header Actions for Desktop Puck: Single direct Publish button (no Staging)
  const PuckHeaderActions = () => {
    const { appState } = usePuck()

    return (
      <button
        type="button"
        disabled={isPublishing}
        onClick={() => {
          const currentData = appState.data as Data<ComponentProps>
          setData(currentData)
          handleExecutePublish(currentData)
        }}
        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg disabled:opacity-60 text-white shadow-xs font-semibold text-xs transition-colors cursor-pointer ${
          hasUnsavedHomeChanges
            ? 'bg-amber-600 hover:bg-amber-700 ring-2 ring-amber-300/60'
            : 'bg-emerald-600 hover:bg-emerald-700'
        }`}
      >
        <Rocket className="w-3.5 h-3.5 text-white" />
        <span>
          {isPublishing ? 'Publishing...' : hasUnsavedHomeChanges ? 'Publish*' : 'Publish'}
        </span>
      </button>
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

  if (authStatus === 'network_error') {
    return (
      <div className="fixed inset-0 md:static w-full md:h-[100dvh] bg-[#141416] flex flex-col items-center justify-center text-white text-sm space-y-4 px-6 text-center">
        <div className="w-9 h-9 rounded-lg bg-[#195799] flex items-center justify-center text-white font-bold text-xs shadow-sm">
          SB
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-white">Connection Interrupted</p>
          <p className="text-neutral-400 text-xs max-w-xs">
            Could not verify your CMS session. Please check your internet connection and retry.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-4 py-2 rounded-lg bg-[#195799] hover:bg-[#124378] text-white text-xs font-semibold cursor-pointer"
        >
          Retry Connection
        </button>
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

  if (loadError && currentView === 'home') {
    return (
      <div className="fixed inset-0 md:static w-full md:h-[100dvh] bg-[#141416] flex flex-col items-center justify-center text-white text-sm space-y-4 px-6 text-center">
        <div className="space-y-1">
          <p className="font-semibold text-white">Unable to Load Saved Home Page</p>
          <p className="text-neutral-400 text-xs max-w-xs">
            {loadError} — Retrying protects your live website from accidentally saving blank defaults.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadEditorData()}
          className="px-4 py-2 rounded-lg bg-[#195799] hover:bg-[#124378] text-white text-xs font-semibold cursor-pointer"
        >
          Retry Loading Data
        </button>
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
          touch-action: pan-x pan-y !important;
          -webkit-text-size-adjust: 100% !important;
        }
        @media (max-width: 1024px) {
          input,
          textarea,
          select {
            font-size: 16px !important;
          }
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
                if (val === '__new_collection__') {
                  setNewCollectionError('')
                  setNewCollectionName('')
                  setNewCollectionDesc('')
                  setIsNewCollectionOpen(true)
                  return
                }
                if (val === 'home') {
                  navigateToHome()
                } else if (val.startsWith('country:')) {
                  const nextCountry = val.replace('country:', '')
                  navigateToCountry(nextCountry)
                } else {
                  navigateToCollection(val)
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
                {catalogOptions.map((cat) => (
                  <option key={cat.slug} value={cat.slug} className="bg-neutral-900 text-white">
                    {cat.name} (
                    {cat.subCount > 0 ? `${cat.subCount} Sub · ` : ''}
                    {cat.totalItems} Items)
                  </option>
                ))}
                <option value="__new_collection__" className="bg-neutral-900 text-amber-300 font-semibold">
                  + Create New Collection Page...
                </option>
              </optgroup>
            </select>
          </div>
        </div>

        {/* Center: Desktop Back to Previous Page (or Home) */}
        {currentView !== 'home' && (
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={handleStepBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold transition-all cursor-pointer"
            >
              <span>&larr; Back</span>
            </button>
            <button
              onClick={() => navigateToHome()}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 text-xs font-medium border border-neutral-700 transition-all cursor-pointer"
            >
              <span>Home</span>
            </button>
          </div>
        )}

        {/* Right: Mobile Publish + Live Website + Logout */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {currentView === 'home' && (
            <button
              type="button"
              disabled={isPublishing}
              onClick={() => handleExecutePublish()}
              className={`sm:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg disabled:opacity-60 text-white text-[11px] font-semibold shadow-xs transition-colors cursor-pointer shrink-0 ${
                hasUnsavedHomeChanges
                  ? 'bg-amber-600 hover:bg-amber-700 ring-2 ring-amber-300/60'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>
                {isPublishing ? 'Saving...' : hasUnsavedHomeChanges ? 'Publish*' : 'Publish'}
              </span>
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
        <div className="fixed top-16 right-3 sm:right-6 z-50 max-w-[calc(100vw-24px)] bg-[#195799] text-white font-bold px-4 py-2.5 rounded-xl shadow-2xl text-xs sm:text-sm border border-[#C9A84C] animate-fade-in flex flex-wrap items-center gap-2">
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
              onBackToHome={handleStepBack}
              onCountryChange={(slug) => {
                pushPageHistory({ view: 'country', slug })
                setActiveCountrySlug(slug)
              }}
            />
          </div>
        ) : currentView === 'collection' ? (
          /* VIEW B: Internal Collection & Subcategory Live Page Editor */
          <div className="w-full h-full">
            <CollectionPageEditor
              collectionSlug={activeCollectionSlug}
              onBackToHome={handleStepBack}
              onCollectionDeleted={(deletedSlug) => {
                pageHistoryRef.current = pageHistoryRef.current.filter(
                  (entry) => !(entry.view === 'collection' && entry.slug === deletedSlug)
                )
                fetchCatalogOptions()
                navigateToHome(false)
              }}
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

      {/* Create New Collection Page Modal */}
      {isNewCollectionOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white text-neutral-900 shadow-2xl border border-neutral-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between bg-[#FAF8F5]">
              <div>
                <h2 className="text-sm font-bold text-neutral-900">Create New Collection Page</h2>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Add a new Jewellery Collection page with subcategories or direct gallery
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsNewCollectionOpen(false)}
                className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 px-2 py-1"
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateTopLevelCollection} className="p-5 space-y-4">
              {newCollectionError && (
                <div className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                  {newCollectionError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Collection Name *
                </label>
                <input
                  type="text"
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  placeholder="e.g. Anklets & Payal"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-base sm:text-xs font-medium text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-[#195799]/30 focus:border-[#195799]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Short Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={newCollectionDesc}
                  onChange={(e) => setNewCollectionDesc(e.target.value)}
                  placeholder="Wholesale brass collection..."
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-base sm:text-xs text-neutral-900 resize-none focus:outline-hidden focus:ring-2 focus:ring-[#195799]/30 focus:border-[#195799]"
                />
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsNewCollectionOpen(false)}
                  className="px-4 py-2 rounded-lg border border-neutral-300 text-neutral-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingCollection}
                  className="flex-1 py-2 px-4 rounded-lg bg-[#195799] hover:bg-[#124378] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                >
                  {creatingCollection ? 'Creating...' : 'Create & Open Collection →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
