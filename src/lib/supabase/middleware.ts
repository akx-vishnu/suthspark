import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey || supabaseUrl === 'your-project-url' || supabaseUrl.includes('placeholder')) {
    // Supabase credentials not set yet; pass through so the user can access the app and setup instructions
    return supabaseResponse;
  }

  const supabase = createServerClient(
    supabaseUrl,
    supabaseKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Public routes that don't need auth
  const isApi = request.nextUrl.pathname.startsWith('/api');
  const publicPaths = ['/', '/login', '/onboarding', '/auth/callback'];
  const isPublic = isApi || publicPaths.some(path =>
    request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith('/onboarding')
  );

  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  // If logged in and on splash page, redirect to discover or onboarding
  if (user && request.nextUrl.pathname === '/') {
    // Check if user has a profile (completed onboarding)
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, is_verified')
      .eq('id', user.id)
      .single();

    const url = request.nextUrl.clone();
    if (!profile) {
      url.pathname = '/onboarding';
    } else if (!profile.is_verified) {
      url.pathname = '/pending';
    } else {
      url.pathname = '/discover';
    }
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
