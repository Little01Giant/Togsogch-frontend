/** Сургуулийн лого/зураг хадгалагддаг CDN. `next.config.mjs`-ийн `images.remotePatterns`-той ижил байх ёстой. */
export const IMAGE_HOST = 'pub-759be024af9c4f4ea184f2104de889eb.r2.dev';

export const isOptimizable = (src?: string | null) => {
  if (!src) return false;
  try { return new URL(src).hostname === IMAGE_HOST; } catch { return false; }
};

/** Дэлгэцийн өргөнд тааруулсан хэмжээ: утас 480px, компьютер 720px (next.config-ийн `deviceSizes`). */
export const COVER_SIZES = '(max-width: 767px) 480px, 720px';
