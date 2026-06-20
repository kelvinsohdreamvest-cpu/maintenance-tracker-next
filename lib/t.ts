import { cookies } from 'next/headers';
import { translate, type Lang } from './i18n';

// Server helper: reads the `lang` cookie and returns a translate fn + current lang.
export async function getT() {
  const c = await cookies();
  const lang: Lang = c.get('lang')?.value === 'en' ? 'en' : 'zh';
  return { lang, t: (key: string) => translate(key, lang) };
}
