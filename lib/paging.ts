// Shared table pagination: parse ?page / ?perPage and build the Supabase range.
export const PER_PAGE_OPTIONS = [10, 20, 50, 100];
export const PER_PAGE_DEFAULT = 20;

export function parsePaging(sp: { page?: string; perPage?: string }) {
  let perPage = parseInt(sp.perPage || '', 10);
  if (!PER_PAGE_OPTIONS.includes(perPage)) perPage = PER_PAGE_DEFAULT;
  let page = parseInt(sp.page || '', 10);
  if (!Number.isFinite(page) || page < 1) page = 1;
  const from = (page - 1) * perPage;
  return { page, perPage, from, to: from + perPage - 1 };
}

export type PagerLabels = { perPage: string; of: string; prev: string; next: string };

export function pagerLabels(t: (k: string) => string): PagerLabels {
  return { perPage: t('per_page'), of: t('page_of'), prev: t('page_prev'), next: t('page_next') };
}
