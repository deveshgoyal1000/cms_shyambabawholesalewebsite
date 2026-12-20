'use client'

import React, { useEffect, useRef, useState } from 'react'

interface ScrollRevealProps {
  children: React.ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'down' | 'left' | 'right' | 'none'
  distance?: number
  duration?: number
  threshold?: number
  rootMargin?: string
}

export default function ScrollReveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  distance = 22,
  duration = 850,
  threshold = 0.15,
  rootMargin = '0px 0px -75px 0px',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Immediately reveal inside CMS mobile preview or when user prefers reduced motion
    if (
      el.closest('.sb-mobile-puck') ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      setIsVisible(true)
      return
    }

    // Immediately reveal if already near/inside viewport or inside CMS editor
    const rect = el.getBoundingClientRect()
    const isNearViewport = rect.top < window.innerHeight + 120 && rect.bottom > -120
    if (isNearViewport) {
      const timer = setTimeout(() => {
        setIsVisible(true)
      }, delay || 20)
      return () => clearTimeout(timer)
    }

    // Trigger reliably as the user scrolls near it
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.unobserve(el)
        }
      },
      {
        threshold: Math.min(threshold, 0.05),
        rootMargin: '120px 0px 120px 0px',
      }
    )

    observer.observe(el)

    return () => observer.disconnect()
  }, [delay, threshold, rootMargin])

  return (
    <div
      ref={ref}
      className={`sb-scroll-reveal ${className}`.trim()}
      style={{
        opacity: isVisible ? 1 : 0,
        transition: `opacity ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
        willChange: 'opacity',
      }}
    >
      {children}
    </div>
  )
}
