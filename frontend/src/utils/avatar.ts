/**
 * Avanza Progress Platform - Avatar Utility
 * Generates custom DiceBear planet SVG avatars based on user name seed.
 */

export function getPlanetAvatarUrl(name?: string, fallbackSeed = 'Felix'): string {
  const cleanName = (name && name.trim()) ? encodeURIComponent(name.trim()) : fallbackSeed;
  return `https://api.dicebear.com/11.x/planets/svg?seed=${cleanName}`;
}
