import { NextRequest, NextResponse } from 'next/server';

// Sets the language cookie and redirects back. Linked from the nav / login page.
export async function GET(req: NextRequest, ctx: { params: Promise<{ lang: string }> }) {
  const { lang } = await ctx.params;
  const value = lang === 'en' ? 'en' : 'zh';
  const back = req.headers.get('referer') || new URL('/', req.url).toString();
  const res = NextResponse.redirect(back);
  res.cookies.set('lang', value, { path: '/', maxAge: 60 * 60 * 24 * 365 });
  return res;
}
