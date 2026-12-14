'use client'

import React from 'react'

export default function FloatingActionButtons() {
  return (
    <>
      <style>{`
        @keyframes sbVideoExpandMobile {
          0%, 38%, 73%, 100% { width: 50px; }
          43%, 68% { width: 220px; }
        }
        @keyframes sbVideoExpandDesktop {
          0%, 38%, 73%, 100% { width: 64px; }
          43%, 68% { width: 225px; }
        }
        @keyframes sbVideoTextFade {
          0%, 38%, 73%, 100% { opacity: 0; transform: translateX(-8px); }
          45%, 66% { opacity: 1; transform: translateX(0); }
        }
        .sb-video-pill {
          width: 50px;
          height: 50px;
          border-radius: 32px;
          animation: sbVideoExpandMobile 9s ease-in-out infinite;
          transition: background-color 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;
        }
        .sb-video-text {
          opacity: 0;
          animation: sbVideoTextFade 9s ease-in-out infinite;
        }
        @media (min-width: 1024px) {
          .sb-video-pill {
            width: 64px;
            height: 64px;
            animation: sbVideoExpandDesktop 9s ease-in-out infinite;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .sb-video-pill,
          .sb-video-text {
            animation: none;
          }
        }
      `}</style>

      {/* Stacked Top (Bottom-Right): WhatsApp Circular Icon */}
      <div className="fixed bottom-[132px] lg:bottom-[103px] right-4 lg:right-5 z-40">
        <a
          href="https://wa.me/919680865791?text=Hi%20Shyambaba%20Wholesale,%20I%20want%20to%20inquire%20about%20wholesale%20jewellery%20catalogue."
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="w-[50px] h-[50px] lg:w-[64px] lg:h-[64px] rounded-full bg-[#195799] hover:bg-[#103b6a] hover:-translate-y-0.5 active:scale-95 text-white flex items-center justify-center ring-1 ring-white/25 shadow-[0_5px_16px_rgba(0,0,0,0.22)] hover:shadow-[0_8px_22px_rgba(0,0,0,0.3)] transition-all duration-200 select-none"
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          <svg
            className="w-[24px] h-[24px] lg:w-[34px] lg:h-[34px]"
            viewBox="0 0 32 32"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              fill="#ffffff"
              d="M16.01 3.2C8.94 3.2 3.2 8.94 3.2 16c0 2.26.59 4.39 1.72 6.28L3.1 28.9l6.75-1.77A12.72 12.72 0 0 0 16 28.8c7.06 0 12.8-5.74 12.8-12.8S23.07 3.2 16.01 3.2Zm0 23.3c-1.97 0-3.9-.53-5.59-1.54l-.4-.24-4.01 1.05 1.07-3.91-.26-.4A10.63 10.63 0 0 1 5.39 16c0-5.86 4.76-10.62 10.62-10.62S26.63 10.14 26.63 16s-4.76 10.5-10.62 10.5Z"
            />
            <path
              fill="#ffffff"
              d="M21.37 18.47c-.29-.15-1.7-.84-1.96-.94-.26-.1-.45-.15-.64.15-.19.29-.74.94-.9 1.13-.16.19-.33.21-.62.07-.29-.15-1.21-.45-2.3-1.42-.85-.76-1.42-1.69-1.59-1.98-.16-.29-.02-.45.13-.6.13-.13.29-.33.43-.49.15-.16.19-.28.29-.47.1-.19.05-.35-.02-.49-.07-.15-.64-1.54-.88-2.11-.23-.55-.47-.48-.64-.49h-.55c-.19 0-.49.07-.75.35-.26.29-1 .98-1 2.39s1.03 2.77 1.17 2.96c.15.19 2.02 3.09 4.9 4.33.69.3 1.23.48 1.65.61.69.22 1.31.19 1.81.12.55-.08 1.7-.69 1.94-1.36.24-.67.24-1.25.17-1.36-.07-.12-.26-.19-.55-.34Z"
            />
          </svg>
        </a>
      </div>

      {/* Stacked Bottom (Bottom-Right): Auto-Expanding Book Video Call Pill */}
      <div className="fixed bottom-[72px] lg:bottom-[28px] right-4 lg:right-5 z-40">
        <a
          href="https://wa.me/919680865791?text=Hi%20Shyambaba%20Wholesale,%20I%20would%20like%20to%20Book%20a%20Video%20Call%20shopping%20session."
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Book Video Call"
          className="sb-video-pill overflow-hidden bg-[#195799] hover:bg-[#103b6a] hover:-translate-y-0.5 active:scale-95 text-white flex items-center ring-1 ring-white/25 shadow-[0_5px_16px_rgba(0,0,0,0.22)] hover:shadow-[0_8px_22px_rgba(0,0,0,0.3)] select-none no-underline"
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          <span className="w-[50px] h-[50px] lg:w-[64px] lg:h-[64px] flex items-center justify-center shrink-0">
            <svg
              className="w-[24px] h-[24px] lg:w-[30px] lg:h-[30px]"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect
                x="3"
                y="5"
                width="13"
                height="14"
                rx="2"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M16 10L21 7V17L16 14V10Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </span>

          <span className="sb-video-text flex flex-col justify-center pr-4 lg:pr-5 whitespace-nowrap text-left leading-tight">
            <span className="text-[9px] lg:text-[10px] font-semibold uppercase tracking-[0.5px] text-[#F4D984]">
              LIVE AVAILABLE
            </span>
            <span
              style={{ fontFamily: 'Georgia, serif' }}
              className="text-[14.5px] lg:text-[16px] font-semibold text-white"
            >
              Book Video Call
            </span>
          </span>
        </a>
      </div>
    </>
  )
}
