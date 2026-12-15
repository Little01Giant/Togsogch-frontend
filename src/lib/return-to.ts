/** Нэвтрэхийн өмнөх хуудсыг (Google-ийн redirect-ээр дамжуулан, зөвхөн энэ табд) санаж, нэвтэрсний дараа буцаана. */
const KEY = 'return-to';

/** Зөвхөн өөрийн сайтын зам (open-redirect-ээс хамгаална); нэвтрэх/callback хуудас руу буцаахгүй. */
export function safePath(p: unknown): string | null {
  return typeof p === 'string' && /^\/(?![/\\])/.test(p) && !/^\/(login|auth)(\/|\?|#|$)/.test(p) ? p : null;
}

export function saveReturnTo(p: string | null | undefined) {
  const s = safePath(p);
  try { if (s) sessionStorage.setItem(KEY, s); } catch { /* хадгалж чадаагүй бол нүүр хуудас руу очно */ }
}

/** Одоогийн хуудсыг (нэвтрэх хуудас биш бол) буцах хаяг болгон хадгална. */
export function rememberCurrentPage() {
  if (typeof window === 'undefined') return;
  saveReturnTo(window.location.pathname + window.location.search);
}

/** `/login?next=…` хаягаас ирсэн буцах замыг хадгална. */
export function rememberNextParam() {
  if (typeof window === 'undefined') return;
  saveReturnTo(new URLSearchParams(window.location.search).get('next'));
}

/** Хадгалсан замыг нэг удаа уншиж устгана. */
export function takeReturnTo(): string | null {
  try {
    const v = safePath(sessionStorage.getItem(KEY));
    sessionStorage.removeItem(KEY);
    return v;
  } catch { return null; }
}
