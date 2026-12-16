import { NextRequest, NextResponse } from 'next/server'
import {
  EDITOR_SESSION_COOKIE,
  verifyEditorCredentials,
  createEditorSessionToken,
  getEditorSessionFromRequest,
} from '@/lib/editorAuth'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const session = getEditorSessionFromRequest(request)
  return NextResponse.json(
    { authenticated: session.valid, user: session.user },
    {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  )
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const username = typeof body?.username === 'string' ? body.username : ''
    const password = typeof body?.password === 'string' ? body.password : ''

    if (!username.trim() || !password) {
      return NextResponse.json(
        { success: false, error: 'Please enter both username and password.' },
        { status: 400 }
      )
    }

    const result = verifyEditorCredentials(username, password)
    if (!result.valid) {
      return NextResponse.json(
        { success: false, error: 'Invalid username or password.' },
        { status: 401 }
      )
    }

    const token = createEditorSessionToken(result.user)
    const response = NextResponse.json({
      success: true,
      user: result.user,
    })

    response.cookies.set({
      name: EDITOR_SESSION_COOKIE,
      value: token,
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    })

    return response
  } catch {
    return NextResponse.json(
      { success: false, error: 'Unable to process login request.' },
      { status: 400 }
    )
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true })
  response.cookies.set({
    name: EDITOR_SESSION_COOKIE,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
  return response
}
