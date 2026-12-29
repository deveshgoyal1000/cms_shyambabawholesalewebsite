'use client'

import React, { useState } from 'react'
import { Plus, Minus, MessageCircle } from 'lucide-react'
import ScrollReveal from '@/components/ScrollReveal'
import { DEFAULT_FAQS, type FAQItem } from '@/data/testimonialsAndFaqs'

export type { FAQItem }

export interface FAQSectionProps {
  heading?: string
  faqs?: FAQItem[]
}

export default function FAQSection({ heading, faqs }: FAQSectionProps = {}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const displayFaqs = faqs && faqs.length > 0 ? faqs : DEFAULT_FAQS

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx)
  }

  return (
    <section id="faq" className="py-10 md:py-16 bg-[#FAF8F5]">
      <div className="max-w-2xl mx-auto px-3.5 sm:px-6">
        {/* Section Heading & Subtitle */}
        <ScrollReveal direction="up" distance={20} duration={650}>
          <div className="text-center mb-6 sm:mb-9">
            <h2
              style={{ fontFamily: 'Georgia, serif' }}
              className="text-[26px] sm:text-[34px] md:text-[42px] font-normal text-[#121212] tracking-[0.5px] leading-tight"
            >
              {heading || 'Frequently Asked Questions'}
            </h2>

            {/* Gold Accent Divider Bar */}
            <div className="w-[60px] sm:w-[80px] h-[2px] bg-[#C9A84C] mx-auto my-2.5 sm:my-3.5"></div>

            <p
              style={{
                fontFamily:
                  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              }}
              className="text-[13px] sm:text-[14px] text-[#2C2C2C] font-normal"
            >
              Everything You Need to Know About Ordering Wholesale
            </p>
          </div>
        </ScrollReveal>

        {/* Accordion List with ScrollReveal */}
        <ScrollReveal direction="up" distance={24} delay={100} duration={650}>
          <div className="space-y-3">
            {displayFaqs.map((faq, idx) => (
              <div
                key={`${faq.question}-${idx}`}
                className="bg-white rounded-xl border border-neutral-200/90 overflow-hidden shadow-[0_2px_6px_rgba(0,0,0,0.02)] transition-colors duration-200 hover:border-[#C9A84C]/60"
              >
                <button
                  onClick={() => toggle(idx)}
                  className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-3 font-semibold text-xs sm:text-sm text-neutral-900 focus:outline-none"
                  style={{ WebkitTapHighlightColor: 'transparent' }}
                  aria-expanded={openIndex === idx}
                >
                  <span className="leading-snug">{faq.question}</span>
                  <div className="w-6 h-6 rounded-full bg-[#FAF5E8] flex items-center justify-center text-[#195799] flex-shrink-0 transition-transform duration-200">
                    {openIndex === idx ? (
                      <Minus className="w-3.5 h-3.5" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                  </div>
                </button>

                {openIndex === idx && (
                  <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0 text-xs sm:text-sm text-neutral-600 leading-relaxed border-t border-neutral-100 bg-neutral-50/50 whitespace-pre-line">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Bottom WhatsApp Contact Strip */}
          <div className="mt-8 text-center bg-white rounded-2xl p-6 border border-neutral-200 shadow-xs">
            <h3
              style={{ fontFamily: 'Georgia, serif' }}
              className="text-base sm:text-lg font-bold text-neutral-900 mb-1"
            >
              Still Have Questions?
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 mb-4">
              Our Jaipur factory wholesale team is available on WhatsApp daily (10 AM - 8 PM IST).
            </p>
            <a
              href="https://wa.me/919680865791?text=Hello%20Shyambaba%20Wholesale%2C%20I%20have%20a%20question%20regarding%20wholesale%20orders."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 py-3 px-6 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs sm:text-sm tracking-wide shadow-md transition-all active:scale-95"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Ask on WhatsApp</span>
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
