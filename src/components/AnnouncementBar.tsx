'use client'

import React from 'react'

export interface AnnouncementBarProps {
  highlight?: string
  subtext?: string
  phoneNumber?: string
}

export default function AnnouncementBar({
  highlight = "We Don't Source",
  subtext = 'We Are Manufacture',
}: AnnouncementBarProps = {}) {
  const leftText = highlight?.trim() || "We Don't Source"
  const rightText = subtext?.trim() || 'We Are Manufacture'

  return (
    <div
      className="relative bg-[#195799] border-b-2 border-[#C9A84C] text-white select-none w-full shadow-sm"
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
      }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3.5 flex items-center justify-center text-center">
        <p
          style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[15px] xs:text-[16px] sm:text-[18px] md:text-[20px] leading-snug tracking-wide"
        >
          <span className="font-semibold text-white">{leftText}</span>
          <span className="text-[#F4D06F] font-bold" aria-hidden="true">
            ·
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#C9A84C] text-[#111111] font-bold shadow-xs">
            {rightText}
          </span>
        </p>
      </div>
    </div>
  )
}
