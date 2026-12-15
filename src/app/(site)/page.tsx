import HomeClient, { type HomeInitial } from '@/features/home/home-client';

/** Нүүр хуудсыг сервер талд бэлдэж (60 сек ISR) эхний харагдацыг өгөгдөлтэй хүргэнэ. Backend унасан бол хоосон өгч, хөтөч өөрөө татна. */
export const revalidate = 60;

const API = process.env.API_URL || 'http://localhost:4100';

async function load<T>(path: string): Promise<T | undefined> {
  try {
    const res = await fetch(`${API}/api/v1${path}`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) });
    return res.ok ? ((await res.json()) as T) : undefined;
  } catch { return undefined; }
}

export default async function HomePage() {
  const [featured, assessments, countries] = await Promise.all([
    load<HomeInitial['featured']>('/universities/featured'),
    load<HomeInitial['assessments']>('/assessments'),
    load<HomeInitial['countries']>('/countries?pageSize=100'),
  ]);
  return <HomeClient initial={{ featured, assessments, countries }} />;
}
