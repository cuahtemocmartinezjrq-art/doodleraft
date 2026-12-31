import test from 'node:test';
import assert from 'node:assert/strict';
import { GAME_CATALOG, WORLD_LOCATIONS } from './gameCatalog.ts';
import { GAME_CHARACTER_MAP, getCharacterForActivity, getCharacterForGame } from './activityRegistry.ts';

test('All 15 games exist in catalog and map to a canonical character in registry', () => {
  assert.equal(GAME_CATALOG.length, 15);
  for (const g of GAME_CATALOG) {
    assert.ok(GAME_CHARACTER_MAP[g.id], `Missing registry mapping for ${g.id}`);
    assert.equal(getCharacterForGame(g.id), g.mascot, `Mascot mismatch for ${g.id}`);
  }
});

test('Dress-Up Adventure is assigned to Daisy the Dinosaur, never Ollie', () => {
  assert.equal(getCharacterForGame('dress-up'), 'daisy');
  assert.equal(getCharacterForActivity('Dress-Up Adventure', 'dress-up'), 'daisy');
  const village = WORLD_LOCATIONS.find((w) => w.id === 'village');
  assert.equal(village?.mascot, 'daisy');
});
