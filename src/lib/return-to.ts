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
  const next = safePath(new URLSearchParams(window.location.search).get('next'));
  if (next) return saveReturnTo(next);
  // Тусгай холбоосгүйгээр /login руу орсон ч (ямар ч товч) өмнөх хуудас нь манай сайтынх бол түүн рүү буцна
  try {
    let stored: string | null = null;
    try { stored = sessionStorage.getItem(KEY); } catch { /* ignore */ }
    if (stored || !document.referrer) return;
    const ref = new URL(document.referrer);
    if (ref.origin === window.location.origin) saveReturnTo(ref.pathname + ref.search);
  } catch { /* буруу referrer */ }
}

/** Хадгалсан замыг нэг удаа уншиж устгана. */
export function takeReturnTo(): string | null {
  try {
    const v = safePath(sessionStorage.getItem(KEY));
    sessionStorage.removeItem(KEY);
    return v;
  } catch { return null; }
}
