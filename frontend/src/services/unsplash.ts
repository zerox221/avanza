/**
 * Unsplash API Integration for Proofly Pro Tracker Cover Images
 * Uses VITE_UNSPLASH_ACCESS_KEY from .env
 */

export interface UnsplashPhoto {
  id: string;
  width: number;
  height: number;
  description: string | null;
  alt_description: string | null;
  urls: {
    raw: string;
    full: string;
    regular: string;
    small: string;
    thumb: string;
  };
  user: {
    name: string;
    username: string;
  };
}

// Curated high-resolution covers as fallback
const FALLBACK_CATEGORY_COVERS: Record<string, string[]> = {
  health: [
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=1000&auto=format&fit=crop&q=80',
  ],
  fitness: [
    'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=1000&auto=format&fit=crop&q=80',
  ],
  learning: [
    'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1000&auto=format&fit=crop&q=80',
  ],
  coding: [
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1000&auto=format&fit=crop&q=80',
  ],
  growth: [
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=1000&auto=format&fit=crop&q=80',
  ],
  custom: [
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1511447333015-45b65e60f6d5?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1000&auto=format&fit=crop&q=80',
  ],
};

export function getFallbackCovers(query: string): string[] {
  const q = query.toLowerCase().trim();
  for (const [cat, list] of Object.entries(FALLBACK_CATEGORY_COVERS)) {
    if (q.includes(cat) || cat.includes(q)) {
      return list;
    }
  }
  return FALLBACK_CATEGORY_COVERS.growth;
}

export async function searchUnsplashPhotos(query: string, perPage = 12): Promise<{
  photos: string[];
  isLiveUnsplash: boolean;
}> {
  const accessKey = (
    import.meta.env.VITE_UNSPLASH_ACCESS_KEY ||
    'MN0tHivpVLK4rRnnM8V8UaZmj-29v_Ebzmp2tgefUIo'
  ).trim();

  if (!accessKey) {
    return {
      photos: getFallbackCovers(query),
      isLiveUnsplash: false,
    };
  }

  try {
    const res = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=${perPage}&orientation=landscape`,
      {
        headers: {
          Authorization: `Client-ID ${accessKey}`,
          'Accept-Version': 'v1',
        },
      }
    );

    if (!res.ok) {
      console.warn(`Unsplash API responded with status ${res.status}`);
      return {
        photos: getFallbackCovers(query),
        isLiveUnsplash: false,
      };
    }

    const data = await res.json();
    if (data.results && Array.isArray(data.results) && data.results.length > 0) {
      const photos = data.results.map((p: UnsplashPhoto) => p.urls.regular || p.urls.small);
      return {
        photos,
        isLiveUnsplash: true,
      };
    }

    return {
      photos: getFallbackCovers(query),
      isLiveUnsplash: false,
    };
  } catch (err) {
    console.error('Error fetching Unsplash photos:', err);
    return {
      photos: getFallbackCovers(query),
      isLiveUnsplash: false,
    };
  }
}
