import React from 'react'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import FloatingActionButtons from '@/components/FloatingActionButtons'
import CountryWholesaleTerms from '@/components/CountryWholesaleTerms'
import {
  internationalCountries,
  getCountryBySlug,
} from '@/data/internationalCountries'

interface PageProps {
  params: Promise<{
    country: string
  }>
}

export async function generateStaticParams() {
  return Object.keys(internationalCountries).map((slug) => ({
    country: slug,
  }))
}

export async function generateMetadata({ params }: PageProps) {
  const resolvedParams = await params
  const country = getCountryBySlug(resolvedParams.country)

  return {
    title: `Wholesale Jewellery Supply for ${country.country} | Shyambaba Wholesale Jaipur`,
    description: `Direct Jaipur manufacturer supply for ${country.country} retailers. Minimum order ${country.minOrderValue}, live video call inspection, and doorstep delivery in ${country.deliveryTime}.`,
  }
}

export default async function CountryWholesalePage({ params }: PageProps) {
  const resolvedParams = await params
  const country = getCountryBySlug(resolvedParams.country)

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Header />

      <main className="flex-1 py-6 sm:py-10">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 space-y-5">
          {/* Subtle back link */}
          <div>
            <Link
              href="/#international"
              className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[#52525B] hover:text-[#195799] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
          </div>

          {/* Clean, Minimal Country Header Card */}
          <div className="bg-white border border-[#E6E0D6] rounded-2xl p-6 sm:p-8 text-center shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
            <div className="inline-flex items-center justify-center gap-2 mb-3.5 px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#E6E0D6]">
              <img
                src={country.flag}
                alt={`${country.country} Flag`}
                className="w-5 h-3.5 rounded-xs object-cover border border-neutral-200"
              />
              <span className="text-[12px] font-semibold text-[#3F3F46] tracking-wide uppercase">
                {country.shortName || country.country} &bull; Direct Factory Export
              </span>
            </div>

            <h1
              style={{ fontFamily: 'Georgia, serif' }}
              className="text-[24px] sm:text-[32px] font-bold text-[#111111] tracking-tight leading-tight"
            >
              Wholesale Jewellery for {country.country}
            </h1>

            <div className="w-12 h-[2px] bg-[#C9A84C] mx-auto my-3.5 rounded-full" />

            <p className="text-[14.5px] sm:text-[16px] text-[#3F3F46] max-w-lg mx-auto leading-[1.65]">
              Direct Jaipur manufacturing supply (est. 1998) to boutiques, retailers &amp; resellers across {country.country}.
            </p>

            <p className="mt-3 text-[13px] font-medium text-[#195799]">
              Please read <strong>Point 05</strong> below before booking your order.
            </p>
          </div>

          {/* Minimal Readable Wholesale Terms */}
          <CountryWholesaleTerms country={country} />
        </div>
      </main>

      <Footer />
      <FloatingActionButtons />
    </div>
  )
}
