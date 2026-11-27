/**
 * [INPUT]: laperColors from ../../tokens
 * [OUTPUT]: extractDisplayText, generateAvatarData, generateBatchAvatarData, clearAvatarCache, clearAllAvatarCache, AvatarData
 * [POS]: packages/laper-design/src/signature/AvatarGenerator/avatarUtils.ts
 * [PROTOCOL]: Update this header on change.
 */

import { laperColors } from '../../tokens';

const CACHE_KEY = 'laper_avatar_colors_v2';

export interface AvatarData {
  displayText: string;
  colors: [string, string, string];
  svgId: string;
}

export interface AvatarBatchUserInput {
  username?: string | null;
  email?: string | null;
  user_id?: string | null;
}

function getCachedColors(userId: string): [string, string, string] | null {
  if (!userId || typeof localStorage === 'undefined') return null;
  try {
    const cache = localStorage.getItem(CACHE_KEY);
    if (!cache) return null;
    const parsed = JSON.parse(cache) as Record<string, [string, string, string]>;
    return parsed[userId] ?? null;
  } catch {
    return null;
  }
}

function setCachedColors(userId: string, colors: [string, string, string]): void {
  if (!userId || typeof localStorage === 'undefined') return;
  try {
    const cache = localStorage.getItem(CACHE_KEY);
    const parsed: Record<string, [string, string, string]> = cache ? JSON.parse(cache) : {};
    parsed[userId] = colors;
    const entries = Object.entries(parsed);
    if (entries.length > 100) {
      localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(entries.slice(-100))));
    } else {
      localStorage.setItem(CACHE_KEY, JSON.stringify(parsed));
    }
  } catch {
    // Ignore storage quota or SSR access errors
  }
}

function simpleHash(str: string): number {
  if (!str) return 0;
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) + hash + str.charCodeAt(i);
  }
  return Math.abs(hash);
}

function colorDistance(hex1: string, hex2: string): number {
  const r1 = parseInt(hex1.slice(1, 3), 16);
  const g1 = parseInt(hex1.slice(3, 5), 16);
  const b1 = parseInt(hex1.slice(5, 7), 16);
  const r2 = parseInt(hex2.slice(1, 3), 16);
  const g2 = parseInt(hex2.slice(3, 5), 16);
  const b2 = parseInt(hex2.slice(5, 7), 16);
  return Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2);
}

function select3Colors(seed: string): [string, string, string] {
  const hash = simpleHash(seed);
  const colors = laperColors.map((c) => c.hex);

  const index1 = hash % colors.length;
  const color1 = colors[index1]!;

  let maxDist = 0;
  let index2 = (index1 + 11) % colors.length;
  for (let i = 0; i < colors.length; i++) {
    if (i === index1) continue;
    const dist = colorDistance(color1, colors[i]!);
    if (dist > maxDist) {
      maxDist = dist;
      index2 = i;
    }
  }
  const color2 = colors[index2]!;

  let bestIndex = (index1 + 21) % colors.length;
  let bestScore = 0;
  for (let i = 0; i < colors.length; i++) {
    if (i === index1 || i === index2) continue;
    const score = Math.min(colorDistance(color1, colors[i]!), colorDistance(color2, colors[i]!));
    if (score > bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }
  const color3 = colors[bestIndex]!;

  return [color1, color2, color3];
}

function isCJKCharacter(char: string): boolean {
  if (!char) return false;
  const code = char.charCodeAt(0);
  return (
    (code >= 0x4e00 && code <= 0x9fff) ||
    (code >= 0x3040 && code <= 0x309f) ||
    (code >= 0x30a0 && code <= 0x30ff) ||
    (code >= 0xac00 && code <= 0xd7af)
  );
}

export function extractDisplayText(username?: string | null, email?: string | null): string {
  if (username && username.trim()) {
    const trimmed = username.trim();
    const firstChar = trimmed[0]!;
    if (isCJKCharacter(firstChar)) return firstChar;
    return trimmed.slice(0, 2).toUpperCase();
  }
  if (email && email.trim()) {
    return email.trim().slice(0, 2).toUpperCase();
  }
  return 'LA';
}

export function generateAvatarData(
  username?: string | null,
  email?: string | null,
  userId: string | null = null,
): AvatarData {
  const displayText = extractDisplayText(username, email);
  const seed = userId || username || email || 'guest';

  let colors: [string, string, string] | null = null;
  if (userId) {
    colors = getCachedColors(userId);
  }
  if (!colors) {
    colors = select3Colors(seed);
    if (userId) {
      setCachedColors(userId, colors);
    }
  }

  return {
    displayText,
    colors,
    svgId: `avatar-gradient-${userId || simpleHash(seed)}`,
  };
}

export function generateBatchAvatarData(users: AvatarBatchUserInput[]): AvatarData[] {
  return users.map((user) => generateAvatarData(user.username, user.email, user.user_id ?? null));
}

export function clearAvatarCache(userId: string): void {
  if (!userId || typeof localStorage === 'undefined') return;
  try {
    const cache = localStorage.getItem(CACHE_KEY);
    if (!cache) return;
    const parsed = JSON.parse(cache) as Record<string, unknown>;
    delete parsed[userId];
    localStorage.setItem(CACHE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage errors
  }
}

export function clearAllAvatarCache(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {
    // Ignore storage errors
  }
}
