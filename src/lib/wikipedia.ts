import type { WikiSummary } from '../types';

export async function fetchWikiSummary(slug: string): Promise<WikiSummary | null> {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`
    );
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export function googleEarthUrl(lat: number, lng: number): string {
  return `https://earth.google.com/web/@${lat},${lng},1000a,500d,35y,0h,45t,0r`;
}
