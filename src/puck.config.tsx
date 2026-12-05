import type { Config } from '@measured/puck'
import React from 'react'
import Link from 'next/link'
import {
  Sparkles,
  Phone,
  Check,
  Building2,
  Users2,
  Award,
  ChevronRight,
  Play,
  ArrowRight,
} from 'lucide-react'
import ImageUploadField from '@/components/puck/ImageUploadField'
import InstagramConnectField from '@/components/puck/InstagramConnectField'
import AnnouncementBar from '@/components/AnnouncementBar'
import Header from '@/components/Header'
import ShopByCategories, { CategoryItem, DEFAULT_CATEGORIES } from '@/components/ShopByCategories'
import JewelleryCollections, {
  CollectionCircleItem,
  DEFAULT_JEWELLERY_COLLECTIONS,
} from '@/components/JewelleryCollections'
import GallerySection, {
  GalleryReelItem,
  GalleryCardFormat,
  GallerySortBy,
  DEFAULT_GALLERY_ITEMS,
} from '@/components/GallerySection'
import InternationalWholesale, { CountryItem, DEFAULT_COUNTRIES } from '@/components/InternationalWholesale'
import ManufacturerComparison, { ComparisonRow, DEFAULT_COMPARISON_ROWS } from '@/components/ManufacturerComparison'
import VideoShoppingCTA from '@/components/VideoShoppingCTA'
import InfluencerCollaborations, {
  InfluencerCollabItem,
  DEFAULT_INFLUENCER_COLLABS,
} from '@/components/InfluencerCollaborations'
import Testimonials from '@/components/Testimonials'
import FAQSection from '@/components/FAQSection'
import WholesaleLeadCTA from '@/components/WholesaleLeadCTA'
import Footer from '@/components/Footer'

export type ComponentProps = {
  AnnouncementBarBlock: {
    highlight: string
    subtext: string
    phoneNumber: string
  }
  HeaderBlock: {
    brandName: string
    tagline?: string
  }
  HeroBannerBlock: {
    preheading?: string
    headlineLine1: string
    headlineLine2: string
    subtitle: string
    noteText?: string
    pointsTitle?: string
    point1: string
    point2: string
    point3: string
    point4: string
    point5?: string
    point6?: string
    point7?: string
    point8?: string
    button1Text: string
    button2Text: string
    bgImageMobile: string
    bgImageDesktop: string
  }
  ShopByCategoriesBlock: {
    enterPages?: any
    heading: string
    subheading: string
    buttonText?: string
    buttonLink?: string
    cardButtonText?: string
    categories: CategoryItem[]
  }
  JewelleryCollectionsBlock: {
    heading: string
    collections?: CollectionCircleItem[]
  }
  GallerySectionBlock: {
    connectInstagram?: any
    heading: string
    subheading: string
    cardFormat?: GalleryCardFormat
    sortBy?: GallerySortBy
    ctaText?: string
    instagramUrl?: string
    items?: GalleryReelItem[]
  }
  InternationalWholesaleBlock: {
    enterCountryPages?: any
    heading: string
    subheading?: string
    buttonText?: string
    buttonLink?: string
    countries?: CountryItem[]
  }
  ManufacturerComparisonBlock: {
    heading: string
    subheading?: string
    featureColHeading?: string
    usColHeading?: string
    othersColHeading?: string
    rows?: ComparisonRow[]
  }
  FactoryStoryBlock: {
    headlineLine1: string
    headlineLine2: string
    description: string
    badge1: string
    badge2: string
    badge3: string
    buttonText: string
    buttonLink?: string
  }
  VideoShoppingCTABlock: {
    heading: string
    subheading: string
    buttonText?: string
    buttonLink?: string
  }
  InfluencerCollaborationsBlock: {
    eyebrow?: string
    heading: string
    items?: InfluencerCollabItem[]
  }
  TestimonialsBlock: {
    heading: string
  }
  FAQSectionBlock: {
    heading: string
  }
  WholesaleLeadCTABlock: {
    title: string
    description: string
    button1Text: string
    button2Text: string
  }
  FooterBlock: {
    companyName: string
    tagline: string
  }
}

export const puckConfig: Config<ComponentProps> = {
  components: {
    // 1. Top Announcement Bar
    AnnouncementBarBlock: {
      label: '1. Top Announcement Bar',
      fields: {
        highlight: { type: 'text', label: 'Highlight Text' },
        subtext: { type: 'text', label: 'Subtext' },
        phoneNumber: { type: 'text', label: 'Phone / WhatsApp' },
      },
      defaultProps: {
        highlight: 'Low MOV ₹3,000 / $50',
        subtext: 'Direct Jaipur Manufacturer Wholesale Pricing',
        phoneNumber: '+91 96808 65791',
      },
      render: ({ highlight, subtext, phoneNumber }) => (
        <AnnouncementBar highlight={highlight} subtext={subtext} phoneNumber={phoneNumber} />
      ),
    },

    // 2. Header & Navigation Bar
    HeaderBlock: {
      label: '2. Header (Logo & Nav)',
      fields: {
        brandName: { type: 'text', label: 'Brand Name' },
        tagline: { type: 'textarea', label: 'Tagline Below Logo' },
      },
      defaultProps: {
        brandName: 'ShyamBabaWholesale',
        tagline: "We Don't Source\nWe Are Manufacture",
      },
      render: ({ brandName, tagline }) => <Header brandName={brandName} tagline={tagline} />,
    },

    // 3. Exact Krishaz Style Full-Bleed Hero
    HeroBannerBlock: {
      label: '3. Hero Banner (Krishaz Style)',
      fields: {
        bgImageMobile: {
          type: 'custom',
          label: '1. Mobile Graphic Banner / Background Image',
          render: ({ value, onChange }) => (
            <ImageUploadField label="Mobile Graphic Banner Image (Primary)" value={value} onChange={onChange} />
          ),
        },
        bgImageDesktop: {
          type: 'custom',
          label: '2. Desktop Hero Background Image',
          render: ({ value, onChange }) => (
            <ImageUploadField label="Desktop Hero Background Image" value={value} onChange={onChange} />
          ),
        },
        preheading: { type: 'text', label: 'Pre-heading' },
        headlineLine1: { type: 'text', label: 'Headline Line 1' },
        headlineLine2: { type: 'text', label: 'Headline Line 2' },
        subtitle: { type: 'textarea', label: 'Subtitle Text' },
        point1: { type: 'text', label: 'Point 1' },
        point2: { type: 'text', label: 'Point 2' },
        point3: { type: 'text', label: 'Point 3' },
        point4: { type: 'text', label: 'Point 4' },
        button1Text: { type: 'text', label: 'Primary Button Label' },
        button2Text: { type: 'text', label: 'Secondary Button Label' },
      },
      defaultProps: {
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
        bgImageMobile: '/images/hero/hero-mobile-artisan.webp',
        bgImageDesktop: '/images/hero/hero-desktop-krishaz.png',
      },
      render: ({
        preheading,
        headlineLine1,
        headlineLine2,
        subtitle,
        point1,
        point2,
        point3,
        point4,
        point5,
        point6,
        point7,
        point8,
        noteText,
        pointsTitle,
        button1Text,
        button2Text,
        bgImageMobile,
        bgImageDesktop,
      }) => {
        const DEFAULT_POINTS = [
          'REAL Manufacturer & Wholesaler',
          '150+ Karigars Crafting Jewellery for Us.',
          'All Kind off “Designs Under One Roof”.',
          'Premium-Quality Materials & Stones',
          '100% Price Guarantee.',
          'Regular Updates For New Designs .',
          'Replacement & Repair Guarantee on All Products.',
          'Fast Shipping Service.',
        ];

        const rawPoints = [point1, point2, point3, point4, point5, point6, point7, point8].filter(Boolean) as string[];
        const activePoints = point5 ? rawPoints : DEFAULT_POINTS;
        const activeSubtitle =
          subtitle && !subtitle.includes('10,000+')
            ? subtitle
            : 'Supplying to Boutique Owners, Shopkeepers, Exhibition Customers, Customer with Website, B2B';
        const activeNote = (noteText || '🚫 Note : EXCEPT (PHOTO BASED RESELLERS) are not allowed.')
          .replace('RESELLERS )', 'RESELLERS)')
          .replace('Note :  ', 'Note : ');

        return (
          <>
            {/* Mobile Hero: Graphic Banner with interactive hotspot links */}
            <section className="relative w-full block sm:hidden bg-[#0A0808] select-none overflow-hidden">
              <div className="relative w-full max-w-[500px] mx-auto">
                <img
                  src={bgImageMobile || "/images/hero/hero-mobile-graphic-banner.webp"}
                  alt="Jaipur's Biggest Artificial Jewellery Manufacturer & Wholesaler"
                  className="w-full h-auto block select-none"
                  loading="eager"
                  fetchPriority="high"
                />
                {/* Hotspot Link: View Catalog */}
                <Link
                  href="/collections/all"
                  aria-label="View Catalog"
                  className="absolute left-[12%] top-[78.1%] w-[76%] h-[9.8%] rounded-full cursor-pointer z-10 active:opacity-80"
                />
                {/* Hotspot Link: Terms & Conditions */}
                <a
                  href="#faq"
                  aria-label="Terms & Conditions"
                  className="absolute left-[26%] top-[89.5%] w-[48%] h-[5%] rounded-full cursor-pointer z-10 active:opacity-80"
                />
              </div>
            </section>

            {/* Desktop Hero: Widescreen Luxury Layout */}
            <section className="relative min-h-[760px] hidden sm:flex flex-col justify-center text-center text-white overflow-hidden select-none">
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url('${bgImageDesktop}')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-black/85 pointer-events-none" />

              {/* Ambient Gold Glow */}
              <div
                className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle, rgba(201, 168, 76, 0.18) 0%, rgba(25, 87, 153, 0.08) 50%, transparent 75%)',
                  filter: 'blur(45px)',
                }}
              />

              <div className="relative z-10 max-w-xl mx-auto px-6 pt-16 pb-12 flex flex-col items-center flex-1 justify-center">
                {preheading && preheading !== "India's Trusted" && (
                  <span
                    style={{ fontFamily: 'Georgia, serif' }}
                    className="text-[24px] text-[#F3EFE6] tracking-wide mb-2 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]"
                  >
                    {preheading}
                  </span>
                )}

                <h1
                  style={{ fontFamily: 'Georgia, serif' }}
                  className="font-bold tracking-tight text-white leading-[1.25] mb-5 mx-auto drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)] px-2 text-center"
                >
                  <span className="block text-[38px] sm:text-[42px]">
                    {headlineLine1 || 'JAIPUR BIGGEST ARTIFICIAL JEWELLERY'}
                  </span>
                  <span className="block text-[32px] sm:text-[36px] text-[#FAF8F5] mt-1">
                    {headlineLine2 || 'MANUFACTURER & WHOLESALER'}
                  </span>
                </h1>

                <p
                  style={{ maxWidth: '340px' }}
                  className="text-[14.5px] tracking-wide text-[#FAF8F5]/90 mx-auto mb-4 font-normal leading-relaxed drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)] text-center"
                >
                  {activeSubtitle}
                </p>

                {activeNote && (
                  <p
                    style={{ fontSize: '11px' }}
                    className="text-red-200/95 font-medium tracking-tight mb-5 mx-auto text-center whitespace-nowrap drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)] px-1"
                  >
                    {activeNote}
                  </p>
                )}

                {/* Check points */}
                <div className="space-y-2.5 mb-6 w-full max-w-[340px] text-left mx-auto">
                  {activePoints.map((pt) => (
                    <div key={pt} className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-full border-[1.5px] border-[#22c55e] flex items-center justify-center text-[#22c55e] flex-shrink-0 bg-black/50 shadow-[0_0_8px_rgba(34,197,94,0.3)]">
                        <Check className="w-4 h-4 text-[#22c55e] stroke-[3]" />
                      </div>
                      <span className="text-[16px] font-semibold text-white tracking-wide drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] leading-tight flex-1">
                        {pt}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Buttons */}
                <div className="w-full max-w-[340px] space-y-2.5">
                  <a
                    href="#categories"
                    className="w-full inline-flex items-center justify-center py-3.5 px-6 rounded-full bg-[#195799] hover:bg-[#124378] text-white font-bold text-[16px] tracking-wide shadow-md transition-all text-center"
                  >
                    {button1Text}
                  </a>
                  <Link
                    href="/collections/all"
                    className="w-full inline-flex items-center justify-center py-3.5 px-6 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-[16px] tracking-wide border-2 border-white/90 transition-all text-center"
                  >
                    {button2Text}
                  </Link>
                </div>
              </div>
            </section>
          </>
        );
      },
    },

    // 3. Shop by Categories
    ShopByCategoriesBlock: {
      label: '3. Shop by Categories (Detailed Grid)',
      fields: {
        enterPages: {
          type: 'custom',
          render: () => (
            <div className="space-y-2 p-3.5 rounded-xl bg-white border border-neutral-200 my-2 shadow-xs">
              <p className="text-[11px] font-bold text-neutral-800 uppercase tracking-wider">
                Enter Pages
              </p>
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent('sb_open_collection_editor', { detail: { slug: 'premium-jewellery' } })
                  )
                }
                className="w-full py-2 px-3 rounded-lg bg-neutral-50 hover:bg-neutral-100 text-[#195799] font-medium text-xs flex items-center justify-between border border-neutral-200 transition-colors cursor-pointer"
              >
                <span>Premium Jewellery Page</span>
                <span>&rarr;</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent('sb_open_collection_editor', { detail: { slug: 'normal-jewellery' } })
                  )
                }
                className="w-full py-2 px-3 rounded-lg bg-neutral-50 hover:bg-neutral-100 text-[#195799] font-medium text-xs flex items-center justify-between border border-neutral-200 transition-colors cursor-pointer"
              >
                <span>Normal Jewellery Page</span>
                <span>&rarr;</span>
              </button>
            </div>
          ),
        },
        heading: { type: 'text', label: 'Section Heading' },
        subheading: { type: 'text', label: 'Subheading' },
        buttonText: { type: 'text', label: 'Bottom Pill Label (e.g. MANUFACTURER & WHOLESALER)' },
        buttonLink: { type: 'text', label: 'Bottom Pill Link (Leave empty for no link)' },
        cardButtonText: { type: 'text', label: 'Category Card Link Text (e.g. View Catalogue)' },
        categories: {
          type: 'array',
          label: 'Categories (Edit Names, Images & Links)',
          getItemSummary: (item: any, idx?: number) =>
            item?.title || `Category ${(idx ?? 0) + 1}`,
          defaultItemProps: {
            title: 'New Category',
            slug: 'new-category',
            image: '/images/categories/cat-premium-earrings.jpg',
          },
          arrayFields: {
            title: { type: 'text', label: 'Category Name (e.g. Kundan, Studs)' },
            slug: { type: 'text', label: 'Collection URL or Slug (e.g. kundan-earrings)' },
            image: {
              type: 'custom',
              render: ({ value, onChange }) => (
                <ImageUploadField label="Category Image" value={value} onChange={onChange} />
              ),
            },
          },
        },
      },
      defaultProps: {
        heading: 'Shop By Categories',
        subheading: 'Explore our premium brass jewellery collections',
        buttonText: 'MANUFACTURER & WHOLESALER',
        buttonLink: '',
        cardButtonText: 'View Catalogue',
        categories: DEFAULT_CATEGORIES,
      },
      render: ({ heading, subheading, buttonText, buttonLink, cardButtonText, categories }) => (
        <ShopByCategories
          heading={heading}
          subheading={subheading}
          buttonText={buttonText}
          buttonLink={buttonLink}
          cardButtonText={cardButtonText}
          categories={categories}
        />
      ),
    },

    // 3b. Jewellery Collections (Circle Grid)
    JewelleryCollectionsBlock: {
      label: '3b. Jewellery Collections (Circle Grid)',
      fields: {
        heading: { type: 'text', label: 'Section Heading' },
        collections: {
          type: 'array',
          label: 'Collections (Circles, Names & Links)',
          getItemSummary: (item: any, idx?: number) =>
            item?.title || `Collection ${(idx ?? 0) + 1}`,
          defaultItemProps: {
            title: 'New Collection',
            link: '/collections/all',
            image: '/images/categories/cat-premium-jewellery.jpg',
          },
          arrayFields: {
            title: { type: 'text', label: 'Collection Label (e.g. Necklaces)' },
            link: { type: 'text', label: 'Collection URL (e.g. /collections/necklaces)' },
            image: {
              type: 'custom',
              render: ({ value, onChange }) => (
                <ImageUploadField label="Circle Image" value={value} onChange={onChange} />
              ),
            },
          },
        },
      },
      defaultProps: {
        heading: 'Jewellery Collections',
        collections: DEFAULT_JEWELLERY_COLLECTIONS,
      },
      render: ({ heading, collections }) => (
        <JewelleryCollections heading={heading} collections={collections} />
      ),
    },

    // 4. Trending Gallery / Instagram Reels Section
    GallerySectionBlock: {
      label: '4. Instagram Reels & Video Showcase',
      fields: {
        connectInstagram: {
          type: 'custom',
          render: () => <InstagramConnectField />,
        },
        heading: { type: 'text', label: 'Section Heading' },
        subheading: { type: 'text', label: 'Subheading' },
        cardFormat: {
          type: 'select',
          label: 'Card Aspect Ratio (Reels / Posts / Square)',
          options: [
            { label: 'Reels (9:15 Vertical)', value: 'reels' },
            { label: 'Instagram Posts (4:5 Portrait)', value: 'posts' },
            { label: 'Square Feed (1:1)', value: 'square' },
          ],
        },
        sortBy: {
          type: 'select',
          label: 'Sort Instagram Posts By',
          options: [
            { label: 'Most Recent (Newest First)', value: 'recent' },
            { label: 'Highest Views', value: 'most_viewed' },
            { label: 'Most Liked', value: 'most_liked' },
            { label: 'Most Commented', value: 'most_commented' },
            { label: 'Reels First', value: 'reels_first' },
            { label: 'Manual Order', value: 'custom' },
          ],
        },
        ctaText: { type: 'text', label: 'Bottom Instagram Button Label' },
        instagramUrl: { type: 'text', label: 'Instagram Profile URL' },
        items: {
          type: 'array',
          label: 'Instagram Reels & Posts Cards',
          getItemSummary: (item: any, idx?: number) => {
            const tag = item?.postType ? `[${String(item.postType).toUpperCase()}] ` : ''
            return `${tag}${item?.title || `Item ${(idx ?? 0) + 1}`}`
          },
          defaultItemProps: {
            title: 'New Reel Showcase',
            postType: 'reel',
            image: '',
            reelUrl: 'https://www.instagram.com/shreeshyambabajewellers/reels/',
            videoUrl: '/videos/reel-1.mp4',
          },
          arrayFields: {
            postType: {
              type: 'select',
              label: 'Instagram Content Type',
              options: [
                { label: 'Instagram Reel', value: 'reel' },
                { label: 'Instagram Post (Photo)', value: 'post' },
                { label: 'Instagram Carousel', value: 'carousel' },
                { label: 'Instagram Video', value: 'video' },
              ],
            },
            title: { type: 'text', label: 'Card Title' },
            image: {
              type: 'custom',
              render: ({ value, onChange }) => (
                <ImageUploadField label="Cover / Poster Image" value={value} onChange={onChange} />
              ),
            },
            reelUrl: { type: 'text', label: 'Instagram Reel / Post URL' },
            videoUrl: { type: 'text', label: 'Direct MP4 Video URL (optional, plays inline)' },
          },
        },
      },
      defaultProps: {
        heading: 'Trending Wholesale',
        subheading: 'Factory Finished Reels & Craftsmanship',
        cardFormat: 'reels',
        sortBy: 'recent',
        ctaText: 'Follow @shreeshyambabajewellers →',
        instagramUrl: 'https://www.instagram.com/shreeshyambabajewellers/',
        items: DEFAULT_GALLERY_ITEMS,
      },
      render: ({ heading, subheading, cardFormat, sortBy, ctaText, instagramUrl, items }) => (
        <GallerySection
          heading={heading}
          subheading={subheading}
          cardFormat={cardFormat}
          sortBy={sortBy}
          ctaText={ctaText}
          instagramUrl={instagramUrl}
          items={items}
        />
      ),
    },

    // 5. International Wholesale
    InternationalWholesaleBlock: {
      label: '5. International Wholesale (50+ Countries)',
      fields: {
        enterCountryPages: {
          type: 'custom',
          render: () => (
            <div className="space-y-2 p-3.5 rounded-xl bg-white border border-neutral-200 my-2 shadow-xs">
              <p className="text-[11px] font-bold text-neutral-800 uppercase tracking-wider">
                Enter Country Pages
              </p>
              {[
                { slug: 'united-states', name: 'United States (USA)' },
                { slug: 'united-kingdom', name: 'United Kingdom (UK)' },
                { slug: 'canada', name: 'Canada' },
                { slug: 'dubai', name: 'UAE (Dubai)' },
                { slug: 'australia', name: 'Australia' },
              ].map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent('sb_open_country_editor', { detail: { slug: c.slug } })
                    )
                  }
                  className="w-full py-1.5 px-3 rounded-lg bg-neutral-50 hover:bg-neutral-100 text-[#195799] font-medium text-xs flex items-center justify-between border border-neutral-200 transition-colors cursor-pointer"
                >
                  <span>{c.name}</span>
                  <span>&rarr;</span>
                </button>
              ))}
            </div>
          ),
        },
        heading: { type: 'text', label: 'Section Heading' },
        subheading: { type: 'text', label: 'Subheading' },
        buttonText: { type: 'text', label: 'Bottom Button Label' },
        buttonLink: { type: 'text', label: 'Bottom Button Link / WhatsApp URL' },
        countries: {
          type: 'array',
          label: 'Country Cards (Names & Flags)',
          getItemSummary: (item: any, idx?: number) => item?.country || `Country ${(idx ?? 0) + 1}`,
          defaultItemProps: {
            country: 'Country Name',
            slug: 'country-slug',
            flag: 'https://flagcdn.com/w80/us.png',
          },
          arrayFields: {
            country: { type: 'text', label: 'Country Display Name' },
            slug: { type: 'text', label: 'Country Page Slug (e.g. united-states)' },
            flag: { type: 'text', label: 'Flag Image URL (e.g. https://flagcdn.com/w80/us.png)' },
          },
        },
      },
      defaultProps: {
        heading: 'Worldwide Express Cargo Delivery',
        subheading: 'Delivering Premium Jewellery to Your Country',
        buttonText: 'We Ship to 50+ Countries Worldwide →',
        buttonLink: 'https://wa.me/919680865791?text=Hi%20Shyambaba%20Wholesale,%20I%20am%20an%20international%20buyer%20and%20want%20to%20order%20wholesale%20jewellery%20with%20doorstep%20export%20to%20my%20country.',
        countries: DEFAULT_COUNTRIES,
      },
      render: ({
        heading,
        subheading,
        buttonText,
        buttonLink,
        countries,
      }) => (
        <InternationalWholesale
          heading={heading}
          subheading={subheading}
          buttonText={buttonText}
          buttonLink={buttonLink}
          countries={countries}
        />
      ),
    },

    // 6. Manufacturer vs Trader Comparison
    ManufacturerComparisonBlock: {
      label: '6. Manufacturer vs Trader Comparison',
      fields: {
        heading: { type: 'text', label: 'Section Heading' },
        subheading: { type: 'text', label: 'Subheading' },
        featureColHeading: { type: 'text', label: 'Column 1 Header (Features)' },
        usColHeading: { type: 'text', label: 'Column 2 Header (ShyamBaba)' },
        othersColHeading: { type: 'text', label: 'Column 3 Header (Other Suppliers)' },
        rows: {
          type: 'array',
          label: 'Comparison Rows',
          getItemSummary: (item: any, idx?: number) => item?.feature || `Row ${(idx ?? 0) + 1}`,
          defaultItemProps: {
            feature: 'New Feature',
            subfeature: '',
            shyambaba: true,
            others: false,
          },
          arrayFields: {
            feature: { type: 'text', label: 'Feature Name' },
            subfeature: { type: 'text', label: 'Sub-feature Note (Optional)' },
            shyambaba: {
              type: 'radio',
              label: 'ShyamBaba Has It?',
              options: [
                { label: 'Yes (Green Checkmark)', value: true },
                { label: 'No (Red Cross)', value: false },
              ],
            },
            others: {
              type: 'radio',
              label: 'Other Suppliers Have It?',
              options: [
                { label: 'Yes (Green Checkmark)', value: true },
                { label: 'No (Red Cross)', value: false },
              ],
            },
          },
        },
      },
      defaultProps: {
        heading: 'Direct vs Traders',
        subheading: 'Why 10,000+ Retailers Choose Direct Manufacturing',
        featureColHeading: 'FEATURES',
        usColHeading: 'SHYAMBABAWHOLESALE',
        othersColHeading: 'OTHER SUPPLIERS',
        rows: DEFAULT_COMPARISON_ROWS,
      },
      render: ({ heading, subheading, featureColHeading, usColHeading, othersColHeading, rows }) => (
        <ManufacturerComparison
          heading={heading}
          subheading={subheading}
          featureColHeading={featureColHeading}
          usColHeading={usColHeading}
          othersColHeading={othersColHeading}
          rows={rows}
        />
      ),
    },

    // 7. Factory Story
    FactoryStoryBlock: {
      label: '7. Factory Story (Jaipur Manufacturing Unit)',
      fields: {
        headlineLine1: { type: 'text', label: 'Headline Line 1' },
        headlineLine2: { type: 'text', label: 'Headline Line 2' },
        description: { type: 'textarea', label: 'Description' },
        badge1: { type: 'text', label: 'Badge 1 Title' },
        badge2: { type: 'text', label: 'Badge 2 Title' },
        badge3: { type: 'text', label: 'Badge 3 Title' },
        buttonText: { type: 'text', label: 'Button Label' },
        buttonLink: { type: 'text', label: 'Button Link / URL' },
      },
      defaultProps: {
        headlineLine1: '',
        headlineLine2: '',
        description:
          'From our manufacturing unit in Jaipur, every piece is designed, crafted and quality-checked by our skilled artisans.',
        badge1: 'In-house Manufacturing',
        badge2: 'Skilled Artisans',
        badge3: '100% Quality Inspection',
        buttonText: 'Visit Our Manufacturing Unit',
        buttonLink: 'https://wa.me/919680865791?text=Hello%20Shyambaba%20Wholesale%2C%20I%20want%20to%20visit%20your%20Jaipur%20manufacturing%20unit.',
      },
      render: ({
        headlineLine1,
        headlineLine2,
        description,
        badge1,
        badge2,
        badge3,
        buttonText,
        buttonLink,
      }) => (
        <section id="about" className="py-10 md:py-16 bg-[#FAF8F5]">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
            {(headlineLine1?.trim() || headlineLine2?.trim()) ? (
              <>
                <h2
                  style={{ fontFamily: 'Georgia, serif' }}
                  className="text-[28px] sm:text-[36px] md:text-[42px] font-normal text-[#121212] leading-[1.22] mb-2.5 tracking-[0.5px]"
                >
                  {headlineLine1?.trim() ? <span className="block">{headlineLine1}</span> : null}
                  {headlineLine2?.trim() ? <span className="block font-medium">{headlineLine2}</span> : null}
                </h2>
                <div className="w-[60px] sm:w-[80px] h-[2.5px] bg-[#C9A84C] mx-auto my-3 sm:my-4" />
              </>
            ) : null}

            <p className="text-[14.5px] sm:text-[16px] text-[#1a1a1a] max-w-lg mx-auto mb-7 font-normal leading-relaxed">
              {description}
            </p>

            <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-7 sm:mb-9 max-w-lg mx-auto">
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-[#C9A84C] flex items-center justify-center text-[#195799] bg-white shadow-md">
                  <Building2 className="w-6.5 h-6.5 sm:w-7 sm:h-7 stroke-[1.8]" />
                </div>
                <span className="text-[12.5px] sm:text-[14px] font-bold text-[#121212] leading-snug">
                  {badge1}
                </span>
              </div>
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-[#C9A84C] flex items-center justify-center text-[#195799] bg-white shadow-md">
                  <Users2 className="w-6.5 h-6.5 sm:w-7 sm:h-7 stroke-[1.8]" />
                </div>
                <span className="text-[12.5px] sm:text-[14px] font-bold text-[#121212] leading-snug">
                  {badge2}
                </span>
              </div>
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-[#C9A84C] flex items-center justify-center text-[#195799] bg-white shadow-md">
                  <Award className="w-6.5 h-6.5 sm:w-7 sm:h-7 stroke-[1.8]" />
                </div>
                <span className="text-[12.5px] sm:text-[14px] font-bold text-[#121212] leading-snug">
                  {badge3}
                </span>
              </div>
            </div>

            <div className="max-w-md mx-auto">
              <a
                href={buttonLink || 'https://wa.me/919680865791?text=Hello%20Shyambaba%20Wholesale%2C%20I%20want%20to%20visit%20your%20Jaipur%20manufacturing%20unit.'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center py-4 px-6 rounded-xl sm:rounded-2xl bg-[#195799] hover:bg-[#124378] text-white font-bold text-[16px] sm:text-[18px] tracking-wide shadow-md transition-all text-center"
              >
                {buttonText}
              </a>
            </div>
          </div>
        </section>
      ),
    },

    // 8. Video Shopping CTA
    VideoShoppingCTABlock: {
      label: '9. Live Video Call Shopping CTA',
      fields: {
        heading: { type: 'text', label: 'Heading' },
        subheading: { type: 'text', label: 'Subheading' },
        buttonText: { type: 'text', label: 'Button Label (e.g. Book Now →)' },
        buttonLink: { type: 'text', label: 'Button Link / WhatsApp URL' },
      },
      defaultProps: {
        heading: 'Book a Live Video Call',
        subheading: 'See products in real before ordering',
        buttonText: 'Book Now →',
        buttonLink: 'https://wa.me/919680865791?text=Hi%20Shyambaba%20Wholesale,%20I%20would%20like%20to%20Book%20a%20Live%20Video%20Call%20shopping%20session%20now.',
      },
      render: ({ heading, subheading, buttonText, buttonLink }) => (
        <VideoShoppingCTA
          heading={heading}
          subheading={subheading}
          buttonText={buttonText}
          buttonLink={buttonLink}
        />
      ),
    },

    // 9b. Influencer Collaborations (Kaushalya-style video carousel)
    InfluencerCollaborationsBlock: {
      label: '9b. Influencer Collaborations',
      fields: {
        eyebrow: { type: 'text', label: 'Optional Eyebrow (leave empty for heading only)' },
        heading: { type: 'text', label: 'Section Heading' },
        items: {
          type: 'array',
          label: 'Influencer Collaboration Reels / Videos',
          getItemSummary: (item: any, idx?: number) =>
            item?.creatorName || `Collaboration ${(idx ?? 0) + 1}`,
          defaultItemProps: {
            creatorName: 'Influencer Collaboration',
            caption: 'Jaipur Jewellery Showcase',
            reelUrl: 'https://www.instagram.com/shreeshyambabajewellers/reels/',
            videoUrl: '',
          },
          arrayFields: {
            creatorName: { type: 'text', label: 'Influencer / Creator Name' },
            caption: { type: 'text', label: 'Short Subtitle' },
            reelUrl: { type: 'text', label: 'Instagram Reel URL' },
            videoUrl: {
              type: 'custom',
              render: ({ value, onChange }) => (
                <ImageUploadField
                  label="MP4 Video File (optional, for instant autoplay)"
                  mediaType="video"
                  value={value || ''}
                  onChange={onChange}
                />
              ),
            },
          },
        },
      },
      defaultProps: {
        eyebrow: '',
        heading: 'INFLUENCER COLLABORATIONS',
        items: DEFAULT_INFLUENCER_COLLABS,
      },
      render: ({ eyebrow, heading, items }) => (
        <InfluencerCollaborations eyebrow={eyebrow} heading={heading} items={items} />
      ),
    },

    // 10. Customer Testimonials
    TestimonialsBlock: {
      label: '10. Retailer Testimonials',
      fields: {
        heading: { type: 'text', label: 'Heading' },
      },
      defaultProps: {
        heading: 'Trusted by 10,000+ Retailers & Boutiques Worldwide',
      },
      render: ({ heading }) => <Testimonials heading={heading} />,
    },

    // 11. FAQ Accordion
    FAQSectionBlock: {
      label: '11. Wholesale FAQ Section',
      fields: {
        heading: { type: 'text', label: 'Heading' },
      },
      defaultProps: {
        heading: 'Frequently Asked Wholesale Questions',
      },
      render: ({ heading }) => <FAQSection heading={heading} />,
    },

    // 12. Wholesale Lead CTA
    WholesaleLeadCTABlock: {
      label: '12. Wholesale Lead CTA (Bottom Banner)',
      fields: {
        title: { type: 'text', label: 'Headline' },
        description: { type: 'textarea', label: 'Description' },
        button1Text: { type: 'text', label: 'Button 1 Text' },
        button2Text: { type: 'text', label: 'Button 2 Text' },
      },
      defaultProps: {
        title: 'Boost your sales with Shyambaba’s premium brass earrings',
        description:
          'Join thousands of retailers worldwide who trust SHYAMBABA for premium quality & designer brass jewellery.',
        button1Text: 'Shop Wholesale',
        button2Text: 'Contact Us',
      },
      render: ({ title, description, button1Text, button2Text }) => (
        <WholesaleLeadCTA
          title={title}
          description={description}
          button1Text={button1Text}
          button2Text={button2Text}
        />
      ),
    },

    // 13. Footer
    FooterBlock: {
      label: '13. Website Footer',
      fields: {
        companyName: { type: 'text', label: 'Company Name' },
        tagline: { type: 'text', label: 'Tagline' },
      },
      defaultProps: {
        companyName: 'ShyamBaba Wholesale Jewellery',
        tagline: 'Jaipur Factory Direct Brass Jewellery Manufacturer & Exporter',
      },
      render: ({ companyName, tagline }) => (
        <Footer companyName={companyName} tagline={tagline} />
      ),
    },
  },
}

export default puckConfig
