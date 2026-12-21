import type { Viewport } from 'next'
import React from 'react'

export const viewport: Viewport = {
  themeColor: '#195799',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
}

export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return children
}
