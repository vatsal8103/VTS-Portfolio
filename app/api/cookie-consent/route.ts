import { NextRequest, NextResponse } from 'next/server';

// This API can be used to:
// 1. Store consent server-side (for GDPR compliance)
// 2. Read consent for server-side rendering
// 3. Sync consent across subdomains

export async function GET(request: NextRequest) {
  // Read consent from cookie (set by client)
  const consentCookie = request.cookies.get('cookie-consent');

  if (!consentCookie) {
    return NextResponse.json({
      necessary: true,
      analytics: false,
      marketing: false,
      hasConsent: false,
    });
  }

  try {
    const consent = JSON.parse(consentCookie.value);
    return NextResponse.json({
      ...consent,
      hasConsent: true,
    });
  } catch {
    return NextResponse.json({
      necessary: true,
      analytics: false,
      marketing: false,
      hasConsent: false,
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { necessary, analytics, marketing } = body;

    // Validate input
    if (typeof necessary !== 'boolean' || typeof analytics !== 'boolean' || typeof marketing !== 'boolean') {
      return NextResponse.json(
        { success: false, message: 'Invalid consent data' },
        { status: 400 }
      );
    }

    // Necessary is always true
    const consent = {
      necessary: true,
      analytics,
      marketing,
      timestamp: Date.now(),
    };

    // Set cookie with proper options
    const response = NextResponse.json({ success: true });

    response.cookies.set('cookie-consent', JSON.stringify(consent), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 365 * 24 * 60 * 60, // 1 year
      path: '/',
    });

    return response;
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to process consent' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const response = NextResponse.json({ success: true });
  response.cookies.set('cookie-consent', '', {
    path: '/',
    maxAge: 0,
  });
  return response;
}