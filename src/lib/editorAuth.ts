import crypto from 'crypto'
import { NextRequest, NextResponse } from 'next/server'

export const EDITOR_SESSION_COOKIE = 'sb_editor_session'
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000 // 7 days

function getAuthSecret(): string {
  return (
    process.env.EDITOR_AUTH_SECRET ||
    process.env.PAYLOAD_SECRET ||
    process.env.BLOB_READ_WRITE_TOKEN ||
    'shyambaba-wholesale-editor-secret-2026'
  )
}

function getExpectedCredentials(): { username: string; password: string } {
  return {
    username: (process.env.EDITOR_USERNAME || 'admin').trim(),
    password: process.env.EDITOR_PASSWORD || 'Shyambaba@2026',
  }
}

function sha256Equal(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest()
  const hashB = crypto.createHash('sha256').update(b).digest()
  return crypto.timingSafeEqual(hashA, hashB)
}

export function verifyEditorCredentials(username: string, password: string): { valid: boolean; user: string } {
  const expected = getExpectedCredentials()
  const normalizedInputUser = username.trim().toLowerCase()
  const normalizedExpectedUser = expected.username.toLowerCase()

  const userOk = sha256Equal(normalizedInputUser, normalizedExpectedUser)
  const passOk = sha256Equal(password, expected.password)

  if (userOk && passOk) {
    return { valid: true, user: expected.username }
  }
  return { valid: false, user: '' }
}

export function createEditorSessionToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      user: username,
      exp: Date.now() + SESSION_DURATION_MS,
    }),
    'utf8'
  ).toString('base64url')

  const sig = crypto.createHmac('sha256', getAuthSecret()).update(payload).digest('hex')
  return `${payload}.${sig}`
}

export function verifyEditorSessionToken(token?: string | null): { valid: boolean; user: string | null } {
  if (!token || !token.includes('.')) {
    return { valid: false, user: null }
  }

  const parts = token.split('.')
  if (parts.length !== 2) {
    return { valid: false, user: null }
  }

  const [payload, sig] = parts
  if (!payload || !sig) {
    return { valid: false, user: null }
  }

  const expectedSig = crypto.createHmac('sha256', getAuthSecret()).update(payload).digest('hex')
  const sigBuf = Buffer.from(sig, 'utf8')
  const expectedBuf = Buffer.from(expectedSig, 'utf8')
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false, user: null }
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) {
      return { valid: false, user: null }
    }
    return { valid: true, user: typeof parsed.user === 'string' ? parsed.user : 'admin' }
  } catch {
    return { valid: false, user: null }
  }
}

export function getEditorSessionFromRequest(request: NextRequest): { valid: boolean; user: string | null } {
  const token = request.cookies.get(EDITOR_SESSION_COOKIE)?.value
  return verifyEditorSessionToken(token)
}

export function unauthorizedEditorResponse() {
  return NextResponse.json(
    { success: false, error: 'Unauthorized. Please log in to the editor.' },
    { status: 401 }
  )
}
