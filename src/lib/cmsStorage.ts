import { neon, type NeonQueryFunction } from '@neondatabase/serverless'

let _schemaPromise: Promise<void> | null = null

export function hasCmsDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL)
}

function getSql() {
  const conn = process.env.DATABASE_URL || process.env.POSTGRES_URL
  if (!conn) return null
  return neon(conn)
}

async function ensureSchema(): Promise<NeonQueryFunction<false, false> | null> {
  const sql = getSql()
  if (!sql) return null

  if (!_schemaPromise) {
    _schemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS cms_kv (
          key TEXT PRIMARY KEY,
          value JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await sql`
        CREATE TABLE IF NOT EXISTS cms_media (
          id TEXT PRIMARY KEY,
          filename TEXT NOT NULL,
          content_type TEXT NOT NULL,
          data BYTEA NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
    })().catch((err) => {
      _schemaPromise = null
      throw err
    })
  }

  await _schemaPromise
  return sql
}

export async function readCmsJson<T = unknown>(key: string): Promise<T | null> {
  try {
    const sql = await ensureSchema()
    if (!sql) return null
    const rows = await sql`SELECT value FROM cms_kv WHERE key = ${key} LIMIT 1`
    if (rows && rows.length > 0 && rows[0]?.value !== undefined) {
      return rows[0].value as T
    }
    return null
  } catch (err) {
    console.warn(`readCmsJson(${key}) error:`, err)
    return null
  }
}

export async function writeCmsJson(key: string, value: unknown): Promise<boolean> {
  const sql = await ensureSchema()
  if (!sql) return false
  const jsonPayload = JSON.stringify(value)
  await sql`
    INSERT INTO cms_kv (key, value, updated_at)
    VALUES (${key}, ${jsonPayload}::jsonb, NOW())
    ON CONFLICT (key) DO UPDATE SET
      value = EXCLUDED.value,
      updated_at = NOW()
  `
  return true
}

export async function saveCmsMedia(
  id: string,
  filename: string,
  contentType: string,
  buffer: Buffer
): Promise<boolean> {
  const sql = await ensureSchema()
  if (!sql) return false
  const hexData = `\\x${buffer.toString('hex')}`
  await sql`
    INSERT INTO cms_media (id, filename, content_type, data)
    VALUES (${id}, ${filename}, ${contentType}, ${hexData}::bytea)
    ON CONFLICT (id) DO UPDATE SET
      filename = EXCLUDED.filename,
      content_type = EXCLUDED.content_type,
      data = EXCLUDED.data
  `
  return true
}

export async function readCmsMedia(
  id: string
): Promise<{ filename: string; contentType: string; data: Buffer } | null> {
  try {
    const sql = await ensureSchema()
    if (!sql) return null
    const rows = await sql`
      SELECT filename, content_type, encode(data, 'base64') AS base64_data
      FROM cms_media
      WHERE id = ${id}
      LIMIT 1
    `
    if (!rows || rows.length === 0) return null
    const row = rows[0] as { filename: string; content_type: string; base64_data: string }
    return {
      filename: row.filename,
      contentType: row.content_type || 'application/octet-stream',
      data: Buffer.from(row.base64_data, 'base64'),
    }
  } catch (err) {
    console.warn(`readCmsMedia(${id}) error:`, err)
    return null
  }
}

export function extractCmsMediaId(url?: string | null): string | null {
  if (!url || typeof url !== 'string') return null
  const m = url.match(/\/api\/media\/([^?#]+)/)
  if (!m?.[1]) return null
  try {
    return decodeURIComponent(m[1]).trim() || null
  } catch {
    return m[1].trim() || null
  }
}

export function collectCatalogMediaIds(catalog: any[]): Set<string> {
  const used = new Set<string>()
  if (!Array.isArray(catalog)) return used

  const addUrl = (u?: string) => {
    const id = extractCmsMediaId(u)
    if (id) used.add(id)
  }

  for (const cat of catalog) {
    addUrl(cat?.coverImage)
    if (Array.isArray(cat?.images)) {
      for (const img of cat.images) addUrl(img?.src)
    }
    if (Array.isArray(cat?.subcategories)) {
      for (const sub of cat.subcategories) {
        addUrl(sub?.coverImage)
        if (Array.isArray(sub?.images)) {
          for (const img of sub.images) addUrl(img?.src)
        }
      }
    }
  }
  return used
}

export async function cleanupOrphanedCmsMedia(
  candidateUrls: (string | undefined | null)[],
  remainingCatalog: any[]
): Promise<number> {
  try {
    if (!Array.isArray(candidateUrls) || candidateUrls.length === 0) return 0
    const sql = await ensureSchema()
    if (!sql) return 0

    const usedIds = collectCatalogMediaIds(remainingCatalog)
    const toDelete = Array.from(
      new Set(
        candidateUrls
          .map((u) => extractCmsMediaId(u))
          .filter((id): id is string => Boolean(id && !usedIds.has(id)))
      )
    )
    if (toDelete.length === 0) return 0

    for (const mediaId of toDelete) {
      await sql`DELETE FROM cms_media WHERE id = ${mediaId}`
    }
    return toDelete.length
  } catch (err) {
    console.warn('cleanupOrphanedCmsMedia warning:', err)
    return 0
  }
}
