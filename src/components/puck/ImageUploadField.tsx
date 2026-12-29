'use client'

import React, { useState } from 'react'
import { Upload, Check, Loader2, Image as ImageIcon } from 'lucide-react'
import { prepareImageForUpload, parseApiResponse, fetchWithRetry } from '@/lib/clientUpload'

interface ImageUploadFieldProps {
  value: string
  onChange: (value: string) => void
  label?: string
  mediaType?: 'image' | 'video'
}

export default function ImageUploadField({
  value,
  onChange,
  label = 'Image',
  mediaType = 'image',
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setUploadError(null)
    setUploadSuccess(false)

    if (mediaType === 'video' && file.size > 4.2 * 1024 * 1024) {
      setUploadError(
        `Video is ${(file.size / (1024 * 1024)).toFixed(1)} MB. Direct CMS upload supports up to 4.2 MB; for larger videos paste an HTTPS MP4 URL below.`
      )
      return
    }

    setUploading(true)
    try {
      const prepared = mediaType === 'image' ? await prepareImageForUpload(file) : file
      const formData = new FormData()
      formData.append('file', prepared)

      const res = await fetchWithRetry('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const json = await parseApiResponse(res)
      if (res.ok && json.success && json.url) {
        onChange(json.url)
        setUploadSuccess(true)
        setTimeout(() => setUploadSuccess(false), 3000)
      } else {
        setUploadError(json.error || 'Failed to upload file')
      }
    } catch (err: any) {
      console.error('Upload error:', err)
      setUploadError(err?.message || 'Error uploading file')
    } finally {
      setUploading(false)
    }
  }

  const videoPreviewSrc =
    value && !value.includes('#') && !value.startsWith('blob:') && !value.startsWith('data:')
      ? `${value}#t=0.001`
      : value

  return (
    <div className="space-y-2 py-1">
      {label && <label className="block text-xs font-semibold text-neutral-700">{label}</label>}

      {/* Preview Thumbnail */}
      {value ? (
        <div className="relative w-full h-24 rounded-lg overflow-hidden border border-neutral-200 bg-neutral-100 flex items-center justify-center">
          {mediaType === 'video' ? (
            <video
              src={videoPreviewSrc}
              muted
              playsInline
              preload="metadata"
              className="w-full h-full object-contain bg-black"
            />
          ) : (
            <img src={value} alt="Preview" className="w-full h-full object-contain" />
          )}
        </div>
      ) : (
        <div className="w-full h-16 rounded-lg border border-dashed border-neutral-300 bg-neutral-50 flex items-center justify-center text-neutral-500 text-xs gap-1.5">
          <ImageIcon className="w-4 h-4" />
          <span>{mediaType === 'video' ? 'No video uploaded' : 'No image selected'}</span>
        </div>
      )}

      {/* File Upload Button */}
      <div className="flex gap-2 items-center">
        <label className="flex-1 cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#195799] hover:bg-[#124378] text-white text-xs font-semibold transition-all">
          {uploading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Uploading...</span>
            </>
          ) : uploadSuccess ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-300" />
              <span>Uploaded!</span>
            </>
          ) : (
            <>
              <Upload className="w-3.5 h-3.5" />
              <span>Upload from Device</span>
            </>
          )}
          <input
            type="file"
            accept={mediaType === 'video' ? 'video/mp4,video/webm,video/quicktime,video/*' : 'image/*'}
            className="hidden"
            disabled={uploading}
            onChange={handleFileChange}
          />
        </label>
      </div>

      {uploadError && (
        <p className="text-[11px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
          {uploadError}
        </p>
      )}

      {/* Direct URL input fallback */}
      <input
        type="text"
        value={value || ''}
        placeholder={mediaType === 'video' ? '/videos/reel.mp4 or https://' : '/images/example.jpg or https://'}
        onChange={(e) => {
          setUploadError(null)
          onChange(e.target.value)
        }}
        className="w-full text-base sm:text-xs px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-300 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-[#195799] focus:bg-white"
      />
    </div>
  )
}
