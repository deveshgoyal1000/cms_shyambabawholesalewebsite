export type EditorView = 'home' | 'collection' | 'country'
export type EditorTab = 'preview' | 'sections' | 'edit'

export interface EditorUrlState {
  view: EditorView
  country?: string
  collection?: string
  sub?: string
  gallery?: boolean | 'direct'
  tab?: EditorTab
}

export interface WriteEditorUrlOptions {
  push?: boolean
  replaceView?: boolean
}

const VALID_VIEWS = new Set<string>(['home', 'collection', 'country'])
const VALID_TABS = new Set<string>(['preview', 'sections', 'edit'])

export function readEditorUrlState(): EditorUrlState {
  if (typeof window === 'undefined') {
    return { view: 'home' }
  }

  const params = new URLSearchParams(window.location.search)
  const rawView = params.get('view') || 'home'
  const view: EditorView = VALID_VIEWS.has(rawView) ? (rawView as EditorView) : 'home'

  const rawTab = params.get('tab') || ''
  const tab: EditorTab | undefined = VALID_TABS.has(rawTab) ? (rawTab as EditorTab) : undefined

  const rawGallery = params.get('gallery')
  const gallery: boolean | 'direct' =
    rawGallery === 'direct' ? 'direct' : rawGallery === '1'

  return {
    view,
    country: params.get('country') || undefined,
    collection: params.get('collection') || undefined,
    sub: params.get('sub') || undefined,
    gallery,
    tab,
  }
}

export function canGoBackInCms(): boolean {
  if (typeof window === 'undefined') return false
  return Boolean(window.history.state && window.history.state.sbCmsDepth > 0)
}

export function writeEditorUrlState(
  next: Partial<EditorUrlState>,
  options: WriteEditorUrlOptions | boolean = false
): void {
  if (typeof window === 'undefined') return

  const opts: WriteEditorUrlOptions =
    typeof options === 'boolean' ? { replaceView: options } : options

  const url = new URL(window.location.href)
  const params = opts.replaceView ? new URLSearchParams() : new URLSearchParams(url.search)

  if (next.view !== undefined) {
    if (next.view === 'home') {
      params.set('view', 'home')
      params.delete('country')
      params.delete('collection')
      params.delete('sub')
      params.delete('gallery')
    } else if (next.view === 'country') {
      params.set('view', 'country')
      params.delete('collection')
      params.delete('sub')
      params.delete('gallery')
    } else if (next.view === 'collection') {
      params.set('view', 'collection')
      params.delete('country')
    }
  }

  if ('country' in next) {
    if (next.country) params.set('country', next.country)
    else params.delete('country')
  }

  if ('collection' in next) {
    if (next.collection) params.set('collection', next.collection)
    else params.delete('collection')
  }

  if ('sub' in next) {
    if (next.sub) params.set('sub', next.sub)
    else params.delete('sub')
  }

  if ('gallery' in next) {
    if (next.gallery === 'direct') params.set('gallery', 'direct')
    else if (next.gallery) params.set('gallery', '1')
    else params.delete('gallery')
  }

  if ('tab' in next) {
    if (next.tab && VALID_TABS.has(next.tab)) params.set('tab', next.tab)
    else params.delete('tab')
  }

  const nextSearch = params.toString()
  const nextUrl = `${url.pathname}${nextSearch ? `?${nextSearch}` : ''}${url.hash}`
  const currentUrl = `${url.pathname}${url.search}${url.hash}`
  if (currentUrl !== nextUrl) {
    const currentDepth =
      typeof window.history.state?.sbCmsDepth === 'number' ? window.history.state.sbCmsDepth : 0
    if (opts.push) {
      window.history.pushState({ sbCms: true, sbCmsDepth: currentDepth + 1 }, '', nextUrl)
    } else {
      window.history.replaceState({ sbCms: true, sbCmsDepth: currentDepth }, '', nextUrl)
    }
  }
}
