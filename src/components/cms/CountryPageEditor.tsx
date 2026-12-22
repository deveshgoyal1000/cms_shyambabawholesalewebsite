'use client'

import React, { useState, useEffect, useRef } from 'react'
import {
  ChevronLeft,
  ExternalLink,
  Save,
  Check,
  Loader2,
  Globe,
  Eye,
  Layers,
  SlidersHorizontal,
  ArrowRight,
} from 'lucide-react'
import CountryWholesaleTerms from '@/components/CountryWholesaleTerms'
import { CountryWholesaleInfo, getCountryBySlug } from '@/data/internationalCountries'
import { fetchWithRetry, parseApiResponse } from '@/lib/clientUpload'
import { readEditorUrlState, writeEditorUrlState } from '@/lib/editorUrl'

interface CountryPageEditorProps {
  countrySlug: string
  onBackToHome: () => void
  onCountryChange?: (slug: string) => void
  onOpenLiveSite?: (path: string) => void
}

const SUPPORTED_COUNTRIES = [
  { slug: 'united-states', name: 'United States (USA)' },
  { slug: 'united-kingdom', name: 'United Kingdom (UK)' },
  { slug: 'canada', name: 'Canada' },
  { slug: 'dubai', name: 'UAE (Dubai)' },
  { slug: 'australia', name: 'Australia' },
]

export default function CountryPageEditor({
  countrySlug,
  onBackToHome,
  onCountryChange,
}: CountryPageEditorProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>(countrySlug)
  const [countryData, setCountryData] = useState<CountryWholesaleInfo>(() =>
    getCountryBySlug(countrySlug)
  )
  const [loading, setLoading] = useState<boolean>(false)
  const [saving, setSaving] = useState<boolean>(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [mobileTab, setMobileTab] = useState<'preview' | 'sections' | 'edit'>('preview')
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    JSON.stringify(getCountryBySlug(countrySlug))
  )
  const prevTabRef = useRef<'preview' | 'sections'>('preview')
  const requestSeqRef = useRef(0)

  useEffect(() => {
    const syncFromUrl = () => {
      const state = readEditorUrlState()
      if (state.view === 'country') {
        if (state.country && state.country !== selectedSlug) {
          setSelectedSlug(state.country)
          fetchCountry(state.country)
        }
        setMobileTab(state.tab || 'preview')
      }
    }
    syncFromUrl()
    window.addEventListener('popstate', syncFromUrl)
    return () => window.removeEventListener('popstate', syncFromUrl)
  }, [])

  const selectMobileTab = (nextTab: 'preview' | 'sections' | 'edit', push = false) => {
    if (nextTab === 'edit' && mobileTab !== 'edit') {
      prevTabRef.current = mobileTab
    }
    setMobileTab(nextTab)
    writeEditorUrlState({ tab: nextTab }, { push })
  }

  const handleClosestBack = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 768 && mobileTab !== 'preview') {
      selectMobileTab(mobileTab === 'edit' ? prevTabRef.current : 'preview', false)
      return
    }
    onBackToHome()
  }

  // Update country when countrySlug prop changes
  useEffect(() => {
    setSelectedSlug(countrySlug)
    fetchCountry(countrySlug)
  }, [countrySlug])

  const fetchCountry = async (slug: string) => {
    const seq = ++requestSeqRef.current
    setLoading(true)
    try {
      const res = await fetchWithRetry(`/api/editor/country?slug=${encodeURIComponent(slug)}`)
      const json = await parseApiResponse(res)
      if (seq !== requestSeqRef.current) return
      const nextData =
        res.ok && json.success && json.country ? json.country : getCountryBySlug(slug)
      setCountryData(nextData)
      setSavedSnapshot(JSON.stringify(nextData))
    } catch {
      if (seq !== requestSeqRef.current) return
      const fallback = getCountryBySlug(slug)
      setCountryData(fallback)
      setSavedSnapshot(JSON.stringify(fallback))
    } finally {
      if (seq === requestSeqRef.current) setLoading(false)
    }
  }

  const handleSelectCountry = (slug: string) => {
    setSelectedSlug(slug)
    writeEditorUrlState({ view: 'country', country: slug }, { push: true })
    onCountryChange?.(slug)
    fetchCountry(slug)
  }

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  const handleFieldChange = (field: keyof CountryWholesaleInfo, value: string) => {
    setCountryData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSaveCountry = async () => {
    setSaving(true)
    try {
      const res = await fetchWithRetry('/api/editor/country', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: selectedSlug,
          overrides: countryData,
        }),
      })
      const json = await parseApiResponse(res)
      if (res.ok && json.success) {
        setSavedSnapshot(JSON.stringify(countryData))
        showToast(`Saved & published live for ${countryData.country}!`)
      } else {
        showToast('Error saving: ' + (json.error || `Server error (${res.status})`))
      }
    } catch (e: any) {
      showToast('Error saving country settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="w-full h-full flex flex-col bg-[#FAF8F5] select-none overflow-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-16 right-4 sm:right-6 z-50 bg-[#111827] text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xl border border-neutral-700 flex items-center gap-2 animate-fade-in">
          <Check className="w-4 h-4 text-[#195799]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Country Editor Sub-Header */}
      <div className="h-12 sm:h-13 bg-white border-b border-neutral-200 px-2.5 sm:px-6 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={handleClosestBack}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="sm:hidden">Back</span>
            <span className="hidden sm:inline">Back</span>
          </button>

          {/* Country Tabs (Desktop) */}
          <div className="hidden md:flex items-center gap-1 bg-neutral-100 p-1 rounded-lg">
            {SUPPORTED_COUNTRIES.map((item) => (
              <button
                key={item.slug}
                onClick={() => handleSelectCountry(item.slug)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  selectedSlug === item.slug
                    ? 'bg-white text-[#195799] shadow-xs font-semibold'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          {/* Country Selector (Mobile) */}
          <div className="md:hidden min-w-0">
            <select
              value={selectedSlug}
              onChange={(e) => handleSelectCountry(e.target.value)}
              className="px-2 py-1.5 rounded-lg border border-neutral-300 bg-white text-base md:text-xs font-semibold text-neutral-800 max-w-[140px] truncate"
            >
              {SUPPORTED_COUNTRIES.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <a
            href={`https://shyambabawholesalewebsite.vercel.app/international/${selectedSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-lg border border-neutral-300 hover:bg-neutral-50 text-neutral-700 text-xs font-medium transition-colors"
            title="Preview Live Country Page"
          >
            <span className="hidden sm:inline">Preview Live Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={handleSaveCountry}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg bg-[#195799] hover:bg-[#124378] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span className="sm:hidden">Save</span>
            <span className="hidden sm:inline">Save Country Page</span>
          </button>
        </div>
      </div>

      {/* Main Workspace: Preview / Mobile Sections / Edit */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden relative isolate z-0">
        {/* Live Country Page Preview */}
        <div
          className={`relative flex-1 overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y p-3.5 sm:p-8 bg-[#FAF8F5] ${
            mobileTab === 'preview' ? 'block' : 'hidden md:block'
          }`}
        >
          <div className="max-w-2xl mx-auto pb-16 md:pb-0">
            {/* 1. Clean Minimal Country Header Card */}
            <div className="bg-white border border-[#E6E0D6] rounded-2xl p-5 sm:p-8 mb-5 text-center shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
              <div className="inline-flex items-center justify-center gap-2 mb-3.5 px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#E6E0D6]">
                <img
                  src={countryData.flag}
                  alt={countryData.country}
                  className="w-5 h-3.5 rounded-xs object-cover border border-neutral-200"
                />
                <span className="text-[12px] font-semibold text-[#3F3F46] tracking-wide uppercase">
                  {countryData.shortName || countryData.country} &bull; Direct Factory Export
                </span>
              </div>

              <h1
                style={{ fontFamily: 'Georgia, serif' }}
                className="text-[22px] sm:text-[32px] font-bold text-[#111111] tracking-tight leading-tight"
              >
                Wholesale Jewellery for {countryData.country}
              </h1>

              <div className="w-12 h-[2px] bg-[#C9A84C] mx-auto my-3.5 rounded-full" />

              <p className="text-[14px] sm:text-[16px] text-[#3F3F46] max-w-lg mx-auto leading-[1.65]">
                {countryData.overviewText || `Direct Jaipur manufacturing supply (est. 1998) to boutiques, retailers & resellers across ${countryData.country}.`}
              </p>
            </div>

            {/* 2. Official Country Wholesale Terms Preview */}
            <CountryWholesaleTerms country={countryData} />
          </div>
        </div>

        {/* Mobile-Only Sections Tab */}
        {mobileTab === 'sections' && (
          <div className="md:hidden flex-1 overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y bg-white p-3.5 pb-16 space-y-5">
            <div>
              <h2 className="text-sm font-bold text-neutral-900">Countries &amp; Sections</h2>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                Choose a country or tap any section below to edit
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                Select Country Page
              </p>
              <div className="grid grid-cols-1 gap-2">
                {SUPPORTED_COUNTRIES.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => {
                      handleSelectCountry(item.slug)
                      selectMobileTab('edit')
                    }}
                    className={`w-full px-3.5 py-3 rounded-xl border text-left flex items-center justify-between text-xs font-semibold transition-colors ${
                      selectedSlug === item.slug
                        ? 'border-[#195799] bg-[#195799]/5 text-[#195799]'
                        : 'border-neutral-200 bg-[#FAF8F5] text-neutral-800'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Globe className="w-4 h-4 shrink-0" />
                      <span>{item.name}</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-70" />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-neutral-200">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                Editable Sections ({countryData.country})
              </p>
              {['Country Identity & Flag', 'Terms & Order Value', 'Overview Description'].map(
                (sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => selectMobileTab('edit')}
                    className="w-full px-3.5 py-3 rounded-xl border border-neutral-200 bg-white text-left flex items-center justify-between text-xs font-semibold text-neutral-800"
                  >
                    <span>{sec}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#195799]" />
                  </button>
                )
              )}
            </div>
          </div>
        )}

        {/* Right: Clean Minimal Inspector Panel (Full-width Edit tab on Mobile) */}
        <aside
          className={`w-full md:w-80 lg:w-96 bg-white md:border-l border-neutral-200 overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y p-4 sm:p-5 pb-20 md:pb-6 shrink-0 space-y-5 shadow-xs ${
            mobileTab === 'edit' ? 'flex-1 md:flex-initial block' : 'hidden md:block'
          }`}
        >
          <div>
            <h3
              style={{ fontFamily: 'Georgia, serif' }}
              className="text-base font-bold text-neutral-900 tracking-tight"
            >
              Country Page Settings
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Edit values below. Changes update the preview on the left in real-time.
            </p>
          </div>

          {/* Section: Country Identity */}
          <div className="space-y-3 pt-2 border-t border-neutral-200">
            <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider">
              Country Identity
            </label>

            <div>
              <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                Country Display Name
              </label>
              <input
                type="text"
                value={countryData.country}
                onChange={(e) => handleFieldChange('country', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-base md:text-xs focus:ring-1 focus:ring-[#195799] focus:border-[#195799] bg-neutral-50 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                Short Name / Code (e.g. USA, UK)
              </label>
              <input
                type="text"
                value={countryData.shortName}
                onChange={(e) => handleFieldChange('shortName', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-base md:text-xs focus:ring-1 focus:ring-[#195799] focus:border-[#195799] bg-neutral-50 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                Flag Image URL
              </label>
              <input
                type="text"
                value={countryData.flag}
                onChange={(e) => handleFieldChange('flag', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-base md:text-xs focus:ring-1 focus:ring-[#195799] focus:border-[#195799] bg-neutral-50 focus:bg-white"
              />
            </div>
          </div>

          {/* Section: Terms & Order Value */}
          <div className="space-y-3 pt-4 border-t border-neutral-200">
            <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider">
              Terms &amp; Order Value
            </label>

            <div>
              <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                Minimum Order Value (MOV)
              </label>
              <input
                type="text"
                value={countryData.minOrderValue}
                onChange={(e) => handleFieldChange('minOrderValue', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-base md:text-xs focus:ring-1 focus:ring-[#195799] focus:border-[#195799] bg-neutral-50 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                Delivery Time
              </label>
              <input
                type="text"
                value={countryData.deliveryTime}
                onChange={(e) => handleFieldChange('deliveryTime', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-base md:text-xs focus:ring-1 focus:ring-[#195799] focus:border-[#195799] bg-neutral-50 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                Courier Partner
              </label>
              <input
                type="text"
                value={countryData.courierPartner}
                onChange={(e) => handleFieldChange('courierPartner', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-base md:text-xs focus:ring-1 focus:ring-[#195799] focus:border-[#195799] bg-neutral-50 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                Currency Label
              </label>
              <input
                type="text"
                value={countryData.currency}
                onChange={(e) => handleFieldChange('currency', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-base md:text-xs focus:ring-1 focus:ring-[#195799] focus:border-[#195799] bg-neutral-50 focus:bg-white"
              />
            </div>
          </div>

          {/* Section: Video Showcase */}
          {/* Section: Overview Text */}
          <div className="space-y-3 pt-4 border-t border-neutral-200">
            <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider">
              Overview &amp; Client Description
            </label>

            <textarea
              rows={4}
              value={countryData.overviewText}
              onChange={(e) => handleFieldChange('overviewText', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-base md:text-xs focus:ring-1 focus:ring-[#195799] focus:border-[#195799] bg-neutral-50 focus:bg-white leading-relaxed"
            />
          </div>

          {/* Save Button */}
          <div className="pt-4 border-t border-neutral-200 space-y-2">
            {JSON.stringify(countryData) !== savedSnapshot && (
              <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 text-center">
                Unsaved changes — tap Save below to update live site
              </p>
            )}
            <button
              type="button"
              onClick={handleSaveCountry}
              disabled={saving}
              className="w-full py-2.5 px-4 rounded-lg bg-[#195799] hover:bg-[#124378] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Save &amp; Update Country</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile Bottom 3-Tab Switcher matching Home Page Mobile Studio */}
      <nav
        aria-label="Mobile Country Editor Tabs"
        className="md:hidden relative z-50 shrink-0 w-full bg-[#111215] border-t border-neutral-800 grid grid-cols-3 pb-[env(safe-area-inset-bottom,0px)]"
      >
        <button
          type="button"
          onClick={() => selectMobileTab('preview')}
          className={`h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
            mobileTab === 'preview' ? 'text-amber-400 bg-white/5' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>Preview</span>
        </button>

        <button
          type="button"
          onClick={() => selectMobileTab('sections')}
          className={`h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
            mobileTab === 'sections' ? 'text-amber-400 bg-white/5' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Sections</span>
        </button>

        <button
          type="button"
          onClick={() => selectMobileTab('edit')}
          className={`h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
            mobileTab === 'edit' ? 'text-amber-400 bg-white/5' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Edit</span>
        </button>
      </nav>
    </div>
  )
}
