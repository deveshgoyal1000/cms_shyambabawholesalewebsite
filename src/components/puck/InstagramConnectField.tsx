'use client'

import React, { useState, useEffect } from 'react'
import { usePuck } from '@measured/puck'
import { Check, Plus, RefreshCw, Unlink, KeyRound, Link2, Loader2 } from 'lucide-react'

function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

export default function InstagramConnectField() {
  const { appState, dispatch } = usePuck()

  const contentList = Array.isArray(appState.data?.content) ? appState.data.content : []
  const galleryIdx = contentList.findIndex((b: any) => b.type === 'GallerySectionBlock')
  const galleryBlock = galleryIdx >= 0 ? contentList[galleryIdx] : null
  const currentIgUrl = galleryBlock?.props?.instagramUrl || 'https://www.instagram.com/shreeshyambabajewellers/'
  const currentSortBy = galleryBlock?.props?.sortBy || 'recent'

  const parsedHandleMatch = currentIgUrl.match(/instagram\.com\/([^/?#]+)/i)
  const initialHandle = parsedHandleMatch?.[1] || 'shreeshyambabajewellers'

  const [connected, setConnected] = useState(true)
  const [handleInput, setHandleInput] = useState(initialHandle)
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [savingHandle, setSavingHandle] = useState(false)

  // Quick add Instagram URL / Type (Instagram-only, no external platforms)
  const [quickType, setQuickType] = useState<'reel' | 'post' | 'carousel' | 'video'>('reel')
  const [quickUrl, setQuickUrl] = useState('')
  const [quickTitle, setQuickTitle] = useState('')
  const [addingItem, setAddingItem] = useState(false)

  const handleSortChange = (nextSort: string) => {
    updateGalleryProps((props) => ({
      ...props,
      sortBy: nextSort,
    }))
    setStatusMsg({ type: 'ok', text: `Sorted Instagram feed by ${nextSort.replace('_', ' ')}` })
  }

  // Optional Meta Graph API Token Sync
  const [showTokenSync, setShowTokenSync] = useState(false)
  const [accessToken, setAccessToken] = useState('')
  const [syncingToken, setSyncingToken] = useState(false)

  useEffect(() => {
    fetch('/api/instagram')
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.config) {
          setConnected(Boolean(json.config.connected))
          if (json.config.handle) setHandleInput(json.config.handle)
        }
      })
      .catch(() => {})
  }, [])

  const updateGalleryProps = (updater: (props: Record<string, any>) => Record<string, any>) => {
    dispatch({
      type: 'setData',
      data: (prev: any) => {
        const list = Array.isArray(prev.content) ? [...prev.content] : []
        const idx = list.findIndex((b: any) => b.type === 'GallerySectionBlock')
        if (idx === -1) return prev
        const block = list[idx]
        list[idx] = {
          ...block,
          props: updater(block.props || {}),
        }
        return { ...prev, content: list }
      },
    })
  }

  const handleConnectAccount = async () => {
    const clean = handleInput.trim().replace(/^@/, '')
    if (!clean) return
    setSavingHandle(true)
    setStatusMsg(null)

    try {
      const res = await fetch('/api/instagram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'connect', handle: clean }),
      })
      const json = await res.json()
      if (!json.success) {
        setStatusMsg({ type: 'err', text: json.error || 'Could not connect Instagram' })
        return
      }

      const finalHandle = json.config.handle
      const finalUrl = json.config.profileUrl
      setConnected(true)
      setHandleInput(finalHandle)

      updateGalleryProps((props) => ({
        ...props,
        instagramUrl: finalUrl,
        ctaText: `Follow @${finalHandle} →`,
      }))

      setStatusMsg({ type: 'ok', text: `Connected @${finalHandle}` })
    } catch {
      setStatusMsg({ type: 'err', text: 'Failed to save connection' })
    } finally {
      setSavingHandle(false)
    }
  }

  const handleDisconnect = async () => {
    await fetch('/api/instagram', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'disconnect' }),
    })
    setConnected(false)
    setStatusMsg({ type: 'ok', text: 'Instagram disconnected' })
  }

  const handleQuickAdd = async () => {
    if (!quickUrl.trim()) {
      setStatusMsg({ type: 'err', text: 'Paste an Instagram Reel or Post URL' })
      return
    }
    setAddingItem(true)
    setStatusMsg(null)
    try {
      const res = await fetch('/api/instagram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'lookupUrl',
          url: quickUrl.trim(),
          title: quickTitle.trim(),
          postType: quickType,
        }),
      })
      const json = await res.json()
      if (!json.success || !json.item) {
        setStatusMsg({ type: 'err', text: json.error || 'Invalid URL' })
        return
      }

      updateGalleryProps((props) => {
        const existing = Array.isArray(props.items) ? props.items : []
        return {
          ...props,
          items: [...existing, json.item],
        }
      })

      setQuickUrl('')
      setQuickTitle('')
      setStatusMsg({ type: 'ok', text: `Added ${json.item.postType.toUpperCase()} card to section` })
    } catch {
      setStatusMsg({ type: 'err', text: 'Error adding item' })
    } finally {
      setAddingItem(false)
    }
  }

  const handleTokenSync = async () => {
    setSyncingToken(true)
    setStatusMsg(null)
    try {
      const res = await fetch('/api/instagram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sync', accessToken: accessToken.trim() }),
      })
      const json = await res.json()
      if (!json.success || !Array.isArray(json.fetchedItems)) {
        setStatusMsg({ type: 'err', text: json.error || 'Sync failed' })
        return
      }

      if (json.fetchedItems.length > 0) {
        updateGalleryProps((props) => ({
          ...props,
          items: json.fetchedItems.slice(0, 6),
        }))
        setStatusMsg({
          type: 'ok',
          text: `Imported ${Math.min(6, json.fetchedItems.length)} live Instagram posts & reels`,
        })
      } else {
        setStatusMsg({ type: 'err', text: 'No media items found on this Instagram account' })
      }
    } catch {
      setStatusMsg({ type: 'err', text: 'Sync request failed' })
    } finally {
      setSyncingToken(false)
    }
  }

  return (
    <div className="space-y-3 p-3.5 rounded-xl bg-white border border-neutral-200 my-2 shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#195799] text-white flex items-center justify-center shrink-0">
            <InstagramIcon className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-neutral-900 uppercase tracking-wider leading-tight">
              Connect Instagram
            </p>
            <p className="text-[10px] text-neutral-500">
              {connected ? `Linked: @${handleInput}` : 'Not connected'}
            </p>
          </div>
        </div>
        {connected && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
            <Check className="w-2.5 h-2.5" />
            <span>Active</span>
          </span>
        )}
      </div>

      {/* Handle Connect */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-semibold text-neutral-700">
          Instagram Username / Profile URL
        </label>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={handleInput}
            onChange={(e) => setHandleInput(e.target.value)}
            placeholder="shreeshyambabajewellers"
            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-neutral-300 text-xs text-neutral-900 bg-neutral-50 focus:bg-white focus:border-[#195799] outline-none"
          />
          <button
            type="button"
            onClick={handleConnectAccount}
            disabled={savingHandle}
            className="px-3 py-1.5 rounded-lg bg-[#195799] hover:bg-[#124378] text-white text-xs font-semibold shrink-0 flex items-center gap-1 cursor-pointer disabled:opacity-60"
          >
            {savingHandle ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
            <span>{connected ? 'Update' : 'Connect'}</span>
          </button>
        </div>
      </div>

      {/* Sort Instagram Posts */}
      <div className="pt-2.5 border-t border-neutral-100 space-y-1.5">
        <label className="block text-[11px] font-bold text-neutral-800">
          Sort Instagram Posts By
        </label>
        <select
          value={currentSortBy}
          onChange={(e) => handleSortChange(e.target.value)}
          className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 text-xs text-neutral-900 bg-neutral-50 focus:bg-white focus:border-[#195799] outline-none"
        >
          <option value="recent">Most Recent (Newest First)</option>
          <option value="most_viewed">Highest Views</option>
          <option value="most_liked">Most Liked</option>
          <option value="most_commented">Most Commented</option>
          <option value="reels_first">Reels First</option>
          <option value="custom">Manual Order</option>
        </select>
      </div>

      {/* Quick Add Instagram Reel / Post */}
      <div className="pt-2.5 border-t border-neutral-100 space-y-2">
        <p className="text-[11px] font-bold text-neutral-800 flex items-center gap-1">
          <Link2 className="w-3 h-3 text-[#195799]" />
          <span>Add Instagram Post / Reel</span>
        </p>

        <div className="grid grid-cols-2 gap-1.5">
          <select
            value={quickType}
            onChange={(e) => setQuickType(e.target.value as any)}
            className="px-2 py-1.5 rounded-lg border border-neutral-300 text-xs text-neutral-900 bg-neutral-50 focus:bg-white outline-none"
          >
            <option value="reel">Instagram Reel</option>
            <option value="post">Instagram Post</option>
            <option value="carousel">Instagram Carousel</option>
            <option value="video">Instagram Video</option>
          </select>

          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Card Title (optional)"
            className="px-2 py-1.5 rounded-lg border border-neutral-300 text-xs text-neutral-900 bg-neutral-50 focus:bg-white outline-none"
          />
        </div>

        <div className="flex gap-1.5">
          <input
            type="text"
            value={quickUrl}
            onChange={(e) => setQuickUrl(e.target.value)}
            placeholder="Paste Instagram Reel / Post URL..."
            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-neutral-300 text-xs text-neutral-900 bg-neutral-50 focus:bg-white outline-none"
          />
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={addingItem}
            className="px-2.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold shrink-0 flex items-center gap-1 cursor-pointer disabled:opacity-60"
          >
            {addingItem ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Optional Token Sync Toggle */}
      <div className="pt-2 border-t border-neutral-100">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowTokenSync((v) => !v)}
            className="text-[11px] font-semibold text-[#195799] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <KeyRound className="w-3 h-3" />
            <span>{showTokenSync ? 'Hide Auto-Sync Token' : 'Auto-Sync via Meta Access Token'}</span>
          </button>
          {connected && (
            <button
              type="button"
              onClick={handleDisconnect}
              className="text-[10px] text-neutral-400 hover:text-red-600 flex items-center gap-0.5 cursor-pointer"
            >
              <Unlink className="w-2.5 h-2.5" />
              <span>Disconnect</span>
            </button>
          )}
        </div>

        {showTokenSync && (
          <div className="mt-2 space-y-1.5">
            <input
              type="password"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              placeholder="Paste Meta Instagram Graph API Token..."
              className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 text-xs text-neutral-900 bg-neutral-50 focus:bg-white outline-none"
            />
            <button
              type="button"
              onClick={handleTokenSync}
              disabled={syncingToken}
              className="w-full py-1.5 px-3 rounded-lg bg-[#195799] hover:bg-[#124378] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {syncingToken ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              <span>Fetch Latest Reels &amp; Posts</span>
            </button>
          </div>
        )}
      </div>

      {statusMsg && (
        <p
          className={`text-[11px] font-medium px-2.5 py-1.5 rounded-lg ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {statusMsg.text}
        </p>
      )}
    </div>
  )
}
