'use client'

import React from 'react'
import { CountryWholesaleInfo } from '@/data/internationalCountries'
import { Video, Check, ArrowUpRight } from 'lucide-react'

interface CountryWholesaleTermsProps {
  country: CountryWholesaleInfo
}

export default function CountryWholesaleTerms({ country }: CountryWholesaleTermsProps) {
  const videoCallMessage = encodeURIComponent(
    `Hi Shree Shyam Baba Jewellers, I am from ${country.shortName}. I WANT TO BOOK A VIDEO CALL for wholesale selection.`
  )
  const videoCallUrl = `https://wa.me/919680865791?text=${videoCallMessage}`
  const catalogueUrl = 'https://wa.me/c/919680865791'

  const fontSans =
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'

  return (
    <div style={{ fontFamily: fontSans }} className="space-y-4 sm:space-y-5 text-[#222222]">
      {/* 01: Wholesale Price Calculation */}
      <section className="bg-white border border-[#E6E0D6] rounded-2xl p-5 sm:p-7 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="flex items-baseline gap-2.5 mb-2.5">
          <span className="text-[12px] font-bold tracking-widest text-[#9A7E2E]">01</span>
          <h2
            style={{ fontFamily: 'Georgia, serif' }}
            className="text-[18px] sm:text-[20px] font-bold text-[#111111] leading-snug"
          >
            Wholesale Price Calculation
          </h2>
        </div>

        <p className="text-[14.5px] sm:text-[15.5px] text-[#3F3F46] leading-[1.65] mb-4">
          Our wholesale pricing follows a transparent multiplier system:
        </p>

        <div className="bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl py-3.5 px-4 text-center">
          <span className="text-[16px] sm:text-[19px] font-bold text-[#195799] tracking-tight">
            Product Code &times; 3.6 = Wholesale Price (INR)
          </span>
        </div>

        <p className="text-[13.5px] sm:text-[14px] text-[#52525B] leading-relaxed mt-3.5">
          The product code shown on each item in our catalogue is used to calculate the final wholesale rate in Indian Rupees (INR).
        </p>
      </section>

      {/* 02: View Our Jewellery Catalogue */}
      <section className="bg-white border border-[#E6E0D6] rounded-2xl p-5 sm:p-7 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="flex items-baseline gap-2.5 mb-2.5">
          <span className="text-[12px] font-bold tracking-widest text-[#9A7E2E]">02</span>
          <h2
            style={{ fontFamily: 'Georgia, serif' }}
            className="text-[18px] sm:text-[20px] font-bold text-[#111111] leading-snug"
          >
            View Our Jewellery Catalogue
          </h2>
        </div>

        <p className="text-[14.5px] sm:text-[15.5px] text-[#3F3F46] leading-[1.65] mb-4">
          Explore our curated designs and latest collections on WhatsApp Catalogue (shared for design reference).
        </p>

        <a
          href={catalogueUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#195799] hover:bg-[#124378] text-white font-semibold text-[14px] sm:text-[15px] transition-colors"
        >
          <span>Open WhatsApp Catalogue</span>
          <ArrowUpRight className="w-4 h-4 text-white/90" />
        </a>
      </section>

      {/* 03: Minimum Order Value */}
      <section className="bg-white border border-[#E6E0D6] rounded-2xl p-5 sm:p-7 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="flex items-baseline gap-2.5 mb-2.5">
          <span className="text-[12px] font-bold tracking-widest text-[#9A7E2E]">03</span>
          <h2
            style={{ fontFamily: 'Georgia, serif' }}
            className="text-[18px] sm:text-[20px] font-bold text-[#111111] leading-snug"
          >
            Minimum Order Value (MOV)
          </h2>
        </div>

        <p className="text-[14.5px] sm:text-[15.5px] text-[#3F3F46] leading-[1.65] mb-4">
          Please ensure your selected order meets the minimum order threshold:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl p-4 flex items-center justify-between sm:flex-col sm:justify-center sm:text-center gap-2">
            <span className="text-[13px] font-medium text-[#52525B] flex items-center gap-2">
              <img
                src="https://flagcdn.com/w40/in.png"
                alt="India"
                className="w-5 h-3.5 rounded-xs object-cover border border-neutral-200"
              />
              <span>Domestic (India)</span>
            </span>
            <span className="text-[18px] sm:text-[20px] font-bold text-[#111111]">
              &#8377;10,000/-
            </span>
          </div>

          <div className="bg-[#F4F8FC] border border-[#195799]/35 rounded-xl p-4 flex items-center justify-between sm:flex-col sm:justify-center sm:text-center gap-2">
            <span className="text-[13px] font-semibold text-[#195799] flex items-center gap-2">
              <img
                src={country.flag}
                alt={country.country}
                className="w-5 h-3.5 rounded-xs object-cover border border-neutral-200"
              />
              <span>International ({country.shortName})</span>
            </span>
            <span className="text-[18px] sm:text-[20px] font-bold text-[#195799]">
              {country.minOrderValue || '₹20,000/-'}
            </span>
          </div>
        </div>
      </section>

      {/* 04: Mix & Match */}
      <section className="bg-white border border-[#E6E0D6] rounded-2xl p-5 sm:p-7 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="flex items-baseline gap-2.5 mb-2.5">
          <span className="text-[12px] font-bold tracking-widest text-[#9A7E2E]">04</span>
          <h2
            style={{ fontFamily: 'Georgia, serif' }}
            className="text-[18px] sm:text-[20px] font-bold text-[#111111] leading-snug"
          >
            Mix &amp; Match — Multiple Designs Allowed
          </h2>
        </div>

        <ul className="space-y-2.5 text-[14.5px] sm:text-[15.5px] text-[#27272A] leading-[1.6]">
          <li className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-[#195799] shrink-0 mt-1 stroke-[2.2]" />
            <span>Select freely across different jewellery categories and styles.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-[#195799] shrink-0 mt-1 stroke-[2.2]" />
            <span>Mix multiple designs in one order with no restriction on assortment.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-[#195799] shrink-0 mt-1 stroke-[2.2]" />
            <span>Curate stock tailored specifically for your boutique or retail store.</span>
          </li>
        </ul>
      </section>

      {/* 05: Product Availability & Order Confirmation (Key Notice) */}
      <section className="bg-white border border-[#E6E0D6] border-l-4 border-l-[#195799] rounded-2xl p-5 sm:p-7 shadow-[0_2px_10px_rgba(25,87,153,0.06)]">
        <div className="flex items-baseline gap-2.5 mb-1">
          <span className="text-[12px] font-bold tracking-widest text-[#195799]">05</span>
          <h2
            style={{ fontFamily: 'Georgia, serif' }}
            className="text-[18px] sm:text-[20px] font-bold text-[#111111] leading-snug"
          >
            Product Availability &amp; Order Confirmation
          </h2>
        </div>

        <p className="text-[12px] font-semibold text-[#195799] uppercase tracking-wider mb-3.5">
          Important Note — Please Read Before Proceeding
        </p>

        <ul className="space-y-2.5 text-[14.5px] sm:text-[15.5px] text-[#27272A] leading-[1.65] mb-5 list-disc pl-5 marker:text-[#C9A84C]">
          <li>
            Our website and catalogue show representative designs only; new collections are added regularly.
          </li>
          <li>
            Not every catalogue design is always in ready stock — final availability is confirmed live by our team.
          </li>
          <li>
            <strong>All wholesale orders are accepted and confirmed exclusively via live video call</strong> (100% Free — no consultation charges).
          </li>
        </ul>

        <a
          href={videoCallUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#195799] hover:bg-[#124378] text-white font-semibold text-[14px] sm:text-[15px] shadow-xs transition-colors"
        >
          <Video className="w-4 h-4 text-white" />
          <span>Book Free Video Call for {country.shortName} &rarr;</span>
        </a>
      </section>

      {/* 06: International Shipping & Delivery */}
      <section className="bg-white border border-[#E6E0D6] rounded-2xl p-5 sm:p-7 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="flex items-baseline gap-2.5 mb-2.5">
          <span className="text-[12px] font-bold tracking-widest text-[#9A7E2E]">06</span>
          <h2
            style={{ fontFamily: 'Georgia, serif' }}
            className="text-[18px] sm:text-[20px] font-bold text-[#111111] leading-snug flex items-center gap-2.5"
          >
            <span>International Shipping &amp; Delivery</span>
            <img
              src={country.flag}
              alt={country.country}
              className="w-5 h-3.5 rounded-xs object-cover border border-neutral-200"
            />
          </h2>
        </div>

        <div className="space-y-3 text-[14.5px] sm:text-[15.5px] text-[#3F3F46] leading-[1.65]">
          <p className="font-medium text-[#111111]">
            Shipping charges depend on total parcel weight, delivery location in {country.country}, and courier partner ({country.courierPartner}).
            {country.deliveryTime ? ` Estimated Delivery: ${country.deliveryTime}.` : ''}
          </p>
          <p>
            Delivery options available: <strong className="text-[#111111]">1. Self Service</strong> or{' '}
            <strong className="text-[#111111]">2. Fast Service</strong>. Final shipping cost is shared right after your live selection is finalized.
          </p>
        </div>
      </section>

      {/* 07: How to Place a Wholesale Order */}
      <section className="bg-white border border-[#E6E0D6] rounded-2xl p-5 sm:p-7 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="flex items-baseline gap-2.5 mb-3">
          <span className="text-[12px] font-bold tracking-widest text-[#9A7E2E]">07</span>
          <h2
            style={{ fontFamily: 'Georgia, serif' }}
            className="text-[18px] sm:text-[20px] font-bold text-[#111111] leading-snug"
          >
            How to Place a Wholesale Order
          </h2>
        </div>

        <ol className="divide-y divide-[#F0ECE4] text-[14.5px] sm:text-[15.5px]">
          {[
            { step: '1', title: 'Browse Catalogue', desc: 'Explore designs on our WhatsApp Catalogue.' },
            { step: '2', title: 'Shortlist Designs', desc: 'Note the product codes you want to inspect.' },
            { step: '3', title: 'Schedule Video Call', desc: 'Message us to book your FREE live video call.' },
            { step: '4', title: 'Live Selection', desc: 'Verify real finish & ready stock directly with our team.' },
            { step: '5', title: 'Finalise & Dispatch', desc: 'Confirm quantities and doorstep courier details.' },
          ].map((item) => (
            <li key={item.step} className="py-3 first:pt-1 last:pb-1 flex items-baseline gap-3">
              <span className="text-[13px] font-bold text-[#195799] w-5 shrink-0">
                {item.step}.
              </span>
              <div className="text-[#27272A] leading-relaxed">
                <strong className="font-semibold text-[#111111]">{item.title}:</strong>{' '}
                <span>{item.desc}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Bottom Inquiry CTA */}
      <section className="bg-white border border-[#E6E0D6] rounded-2xl p-6 sm:p-8 text-center shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <h3
          style={{ fontFamily: 'Georgia, serif' }}
          className="text-[20px] sm:text-[24px] font-bold text-[#111111] leading-snug mb-2"
        >
          Ready to Book Your Wholesale Video Call?
        </h3>
        <p className="text-[14.5px] sm:text-[15.5px] text-[#52525B] max-w-md mx-auto mb-5 leading-relaxed">
          Message us on WhatsApp (<strong className="text-[#111111]">&ldquo;I WANT TO BOOK A VIDEO CALL&rdquo;</strong>) and our Jaipur team will guide you through live stock &amp; shipping to {country.shortName}.
        </p>

        <a
          href={videoCallUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#195799] hover:bg-[#124378] text-white font-semibold text-[14.5px] sm:text-[15.5px] shadow-xs transition-colors"
        >
          <Video className="w-4 h-4 text-white" />
          <span>Book Free Video Consultation &rarr;</span>
        </a>

        <p className="text-[12.5px] text-[#71717A] mt-5 pt-4 border-t border-[#F0ECE4]">
          Shree Shyam Baba Jewellers &bull; Est. 1998 &bull; Johari Bazaar, Jaipur, India
        </p>
      </section>
    </div>
  )
}
