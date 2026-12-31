/* Centralized Character & Activity Registry
 * Single source of truth connecting every game, world location, and activity title
 * to its canonical DoodleRaft character and validated catalog entry. */

import type { CharacterId } from './characters.ts';
import { GAME_CATALOG, type GameCatalogEntry } from './gameCatalog.ts';

export const GAME_CHARACTER_MAP: Record<string, CharacterId> = {
  'dress-up': 'daisy',
  'little-river-market': 'willow',
  'morning-routine': 'toby',
  'rainbow-cove': 'finn',
  'river-rescue': 'pip',
  kitchen: 'willow',
  'treasure-sort': 'willow',
  'friendship-island': 'benny',
  'trail-builder': 'pip',
  'safety-town': 'toby',
  'speech-safari': 'luna',
  'memory-lagoon': 'willow',
  builder: 'finn',
  laundry: 'toby',
  'raft-route': 'ollie',
};

export function getCharacterForGame(gameId?: string | null): CharacterId {
  if (!gameId) return 'ollie';
  return GAME_CHARACTER_MAP[gameId] ?? GAME_CATALOG.find((g) => g.id === gameId)?.mascot ?? 'ollie';
}

export function getCharacterForActivity(title: string, gameId?: string | null): CharacterId {
  if (gameId && GAME_CHARACTER_MAP[gameId]) {
    return GAME_CHARACTER_MAP[gameId];
  }
  const t = title.toLowerCase();
  if (t.includes('dress') || t.includes('dino') || t.includes('fastener')) return 'daisy';
  if (t.includes('market') || t.includes('money') || t.includes('coin') || t.includes('kitchen') || t.includes('snack') || t.includes('memory')) return 'willow';
  if (t.includes('morning') || t.includes('routine') || t.includes('laundry') || t.includes('safety')) return 'toby';
  if (t.includes('rainbow') || t.includes('color') || t.includes('art') || t.includes('builder') || t.includes('tracing')) return 'finn';
  if (t.includes('rescue') || t.includes('scan') || t.includes('sort') || t.includes('trail')) return 'pip';
  if (t.includes('speech') || t.includes('safari') || t.includes('language') || t.includes('wh')) return 'luna';
  if (t.includes('friend') || t.includes('emotion') || t.includes('calm') || t.includes('social')) return 'benny';
  return 'ollie';
}

export function getGameEntry(gameId: string): GameCatalogEntry | undefined {
  return GAME_CATALOG.find((g) => g.id === gameId);
}
