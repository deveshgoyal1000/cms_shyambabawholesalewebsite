'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Puck, usePuck } from '@measured/puck'
import { Eye, Layers, SlidersHorizontal, Undo2, Redo2, Plus, ChevronLeft } from 'lucide-react'
import { puckConfig } from '@/puck.config'
import { readEditorUrlState, writeEditorUrlState } from '@/lib/editorUrl'

export default function MobilePuckStudio() {
  const { selectedItem, history } = usePuck()
  const [activeTab, setActiveTab] = useState<'preview' | 'sections' | 'edit'>('preview')
  const [showAddBlocks, setShowAddBlocks] = useState(false)
  const prevTabRef = useRef<'preview' | 'sections'>('preview')

  useEffect(() => {
    const syncFromUrl = () => {
      const state = readEditorUrlState()
      if (state.view === 'home') {
        setActiveTab(state.tab || 'preview')
      }
    }
    syncFromUrl()
    window.addEventListener('popstate', syncFromUrl)
    return () => window.removeEventListener('popstate', syncFromUrl)
  }, [])

  const selectTab = (nextTab: 'preview' | 'sections' | 'edit', push = false) => {
    if (nextTab === 'edit' && activeTab !== 'edit') {
      prevTabRef.current = activeTab
    }
    setActiveTab(nextTab)
    writeEditorUrlState({ tab: nextTab }, { push })
  }

  const handleStepBack = () => {
    if (activeTab === 'edit') {
      selectTab(prevTabRef.current || 'preview', false)
    } else if (activeTab === 'sections') {
      selectTab('preview', false)
    }
  }

  const selectedLabel = selectedItem
    ? (puckConfig.components as any)[selectedItem.type]?.label || selectedItem.type
    : 'Page Settings'

  return (
    <div className="sb-mobile-puck w-full max-w-[100vw] h-full flex flex-col bg-[#141416] overflow-hidden">
      <style dangerouslySetInnerHTML={{ __html: `
        .sb-mobile-puck,
        .sb-mobile-puck * {
          box-sizing: border-box;
        }
        .sb-mobile-puck div[class*="_PuckCanvas_"],
        .sb-mobile-puck div[class*="_PuckCanvas-inner_"],
        .sb-mobile-puck div[class*="_PuckCanvas-root_"],
        .sb-mobile-puck [class*="_PuckPreview_"],
        .sb-mobile-puck #preview-frame {
          position: static !important;
          padding: 0 !important;
          margin: 0 !important;
          height: auto !important;
          min-height: 0 !important;
          width: 100% !important;
          max-width: 100% !important;
          border: 0 !important;
          overflow: visible !important;
        }
        .sb-mobile-puck [data-puck-component],
        .sb-mobile-puck video,
        .sb-mobile-puck img {
          touch-action: pan-y !important;
        }
        .sb-mobile-puck iframe {
          position: relative !important;
          z-index: 0 !important;
        }
        .sb-mobile-puck .sb-scroll-reveal {
          opacity: 1 !important;
          transition: none !important;
          transform: none !important;
        }
        .sb-mobile-puck [class*="_ViewportControls_"] {
          display: none !important;
        }
        .sb-mobile-puck .sb-mobile-outline [class*="_Layer-clickable_"] {
          padding-top: 10px !important;
          padding-bottom: 10px !important;
          font-size: 13px !important;
        }
        .sb-mobile-puck .sb-mobile-fields input,
        .sb-mobile-puck .sb-mobile-fields textarea,
        .sb-mobile-puck .sb-mobile-fields select {
          font-size: 16px !important;
        }
      `}} />

      {/* Mobile Sub-bar: Selected Section Indicator + Undo/Redo */}
      <div className="h-10 shrink-0 bg-[#18191d] border-b border-neutral-800 px-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => selectTab('sections')}
          className="flex items-center gap-1.5 min-w-0 text-left text-xs text-neutral-200 font-medium truncate"
        >
          <span className="w-2 h-2 rounded-full bg-[#C9A84C] shrink-0" />
          <span className="truncate">
            {selectedItem ? selectedLabel : 'Tap a section to edit'}
          </span>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => history.back()}
            disabled={!history.hasPast}
            aria-label="Undo"
            className="p-1.5 rounded-md text-neutral-300 hover:bg-neutral-800 disabled:opacity-30 cursor-pointer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => history.forward()}
            disabled={!history.hasFuture}
            aria-label="Redo"
            className="p-1.5 rounded-md text-neutral-300 hover:bg-neutral-800 disabled:opacity-30 cursor-pointer"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div
        className="flex-1 min-h-0 w-full relative overflow-hidden isolate z-0"
        style={{ contain: 'layout paint', clipPath: 'inset(0)' }}
      >
        {/* TAB 1: Live Interactive Preview (native iOS scrollable div, kept mounted to preserve scroll) */}
        <div
          onClickCapture={(e) => {
            const anchor = (e.target as HTMLElement | null)?.closest('a')
            if (!anchor) return
            const href = anchor.getAttribute('href') || ''
            if (!href) return
            if (href.startsWith('/collections/')) {
              e.preventDefault()
              const slug = href.replace('/collections/', '').split('/')[0]?.split('?')[0]
              if (slug && slug !== 'all') {
                window.dispatchEvent(
                  new CustomEvent('sb_open_collection_editor', { detail: { slug } })
                )
              }
              return
            }
            if (href.startsWith('/international/')) {
              e.preventDefault()
              const slug = href.replace('/international/', '').split('/')[0]?.split('?')[0]
              if (slug) {
                window.dispatchEvent(
                  new CustomEvent('sb_open_country_editor', { detail: { slug } })
                )
              }
              return
            }
            if (href.startsWith('/') || href.startsWith('#')) {
              e.preventDefault()
            }
          }}
          className={
            activeTab === 'preview'
              ? 'w-full h-full overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y bg-white'
              : 'hidden'
          }
        >
          <div className="relative w-full pb-20">
            <Puck.Preview />
          </div>
        </div>

        {/* TAB 2: Sections List (1-tap jump into Edit) + Add Component */}
        {activeTab === 'sections' && (
          <div className="w-full h-full overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y bg-white p-3 pb-20 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-2.5 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={handleStepBack}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-semibold shrink-0 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-neutral-900 truncate">Page Sections</h2>
                  <p className="text-[11px] text-neutral-500 truncate">Tap any section to edit it</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddBlocks((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#195799] text-white text-xs font-semibold shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showAddBlocks ? 'Hide Add' : 'Add Block'}</span>
              </button>
            </div>

            {showAddBlocks && (
              <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E5DAC1]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-600 mb-2">
                  Add New Section
                </p>
                <Puck.Components />
              </div>
            )}

            <div
              className="sb-mobile-outline"
              onClick={() => {
                setTimeout(() => selectTab('edit'), 80)
              }}
            >
              <Puck.Outline />
            </div>
          </div>
        )}

        {/* TAB 3: Full-Width Edit Fields */}
        {activeTab === 'edit' && (
          <div className="sb-mobile-fields w-full h-full overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y bg-white p-3 pb-24">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-2.5 mb-3 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={handleStepBack}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-semibold shrink-0 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <div className="min-w-0 pr-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#195799]">
                    Editing Section
                  </p>
                  <h2 className="text-sm font-bold text-neutral-900 truncate">
                    {selectedLabel}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => selectTab('sections')}
                className="px-2.5 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold shrink-0"
              >
                All Sections
              </button>
            </div>

            <Puck.Fields wrapFields />
          </div>
        )}
      </div>

      {/* Bottom 3-Tab Switcher for Mobile Editor */}
      <nav
        aria-label="Mobile Editor Tabs"
        className="relative z-50 shrink-0 w-full bg-[#111215] border-t border-neutral-800 grid grid-cols-3 pb-[env(safe-area-inset-bottom,0px)]"
      >
        <button
          type="button"
          onClick={() => selectTab('preview')}
          className={`h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
            activeTab === 'preview'
              ? 'text-amber-400 bg-white/5'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>Preview</span>
        </button>

        <button
          type="button"
          onClick={() => selectTab('sections')}
          className={`h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
            activeTab === 'sections'
              ? 'text-amber-400 bg-white/5'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Sections</span>
        </button>

        <button
          type="button"
          onClick={() => selectTab('edit')}
          className={`h-14 relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
            activeTab === 'edit'
              ? 'text-amber-400 bg-white/5'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <div className="relative">
            <SlidersHorizontal className="w-4 h-4" />
            {selectedItem && (
              <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-[#195799] ring-1 ring-[#111215]" />
            )}
          </div>
          <span>Edit</span>
        </button>
      </nav>
    </div>
  )
}
