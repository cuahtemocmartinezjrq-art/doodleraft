import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_WORKSHEET_TEMPLATES,
  getTotalVariationCount,
} from './worksheetGenerator.ts';

test('Worksheet library contains exactly 30 unique authored templates without inflation', () => {
  assert.equal(ALL_WORKSHEET_TEMPLATES.length, 30);
  const ids = new Set(ALL_WORKSHEET_TEMPLATES.map((t) => t.id));
  assert.equal(ids.size, 30);
  const totalVariations = getTotalVariationCount();
  assert.ok(totalVariations > 100 && totalVariations < 500, `Expected realistic variation count, got ${totalVariations}`);
});

test('Every template differentiates stimuli count between beginner and challenge', () => {
  for (const tpl of ALL_WORKSHEET_TEMPLATES) {
    const v = tpl.variants[0].value;
    const beg = tpl.render({ level: 'beginner', language: 'en', variant: v, paper: 'letter', inkFriendly: false });
    const std = tpl.render({ level: 'standard', language: 'en', variant: v, paper: 'letter', inkFriendly: false });
    const chg = tpl.render({ level: 'challenge', language: 'en', variant: v, paper: 'letter', inkFriendly: false });
    assert.ok(
      beg.stimuliCount < chg.stimuliCount,
      `${tpl.id}: beginner (${beg.stimuliCount}) must be less than challenge (${chg.stimuliCount})`
    );
    assert.ok(
      beg.stimuliCount <= std.stimuliCount && std.stimuliCount <= chg.stimuliCount,
      `${tpl.id}: stimuliCount should increase monotonically`
    );
  }
});

test('Templates with answer keys generate distinct answerKeySvg', () => {
  const withKeys = ALL_WORKSHEET_TEMPLATES.filter((t) => t.hasAnswerKey);
  assert.ok(withKeys.length >= 10, 'Expected at least 10 templates with answer keys');
  for (const tpl of withKeys) {
    const res = tpl.render({
      level: 'standard',
      language: 'en',
      variant: tpl.variants[0].value,
      paper: 'letter',
      inkFriendly: false,
      showAnswerKey: true,
    });
    assert.ok(res.answerKeySvg && res.answerKeySvg.includes('Answer Key'), `${tpl.id} missing Answer Key SVG`);
    assert.notEqual(res.svg, res.answerKeySvg, `${tpl.id} answerKeySvg should differ from blank worksheet`);
  }
});

test('Print layouts support US Letter (612x792) and A4 (595x842) plus Ink-Friendly & ES localization', () => {
  const sample = ALL_WORKSHEET_TEMPLATES[0];
  const letter = sample.render({ level: 'standard', language: 'en', variant: sample.variants[0].value, paper: 'letter', inkFriendly: false });
  const a4 = sample.render({ level: 'standard', language: 'es', variant: sample.variants[0].value, paper: 'a4', inkFriendly: true });
  assert.ok(letter.svg.includes('viewBox="0 0 612 792"'));
  assert.ok(a4.svg.includes('viewBox="0 0 595 842"'));
  assert.ok(a4.svg.includes('NOMBRE:'), 'Spanish worksheet should localize NAME label');
  assert.ok(a4.svg.includes('#222222'), 'Ink-friendly mode should use dark monochrome stroke');
});

test('All four disciplines (OT, SLP, ABA, PT) are represented with physical observation disclaimers', () => {
  const discs = new Set(ALL_WORKSHEET_TEMPLATES.map((t) => t.discipline));
  assert.deepEqual(discs, new Set(['OT', 'SLP', 'ABA', 'PT']));
  const phys = ALL_WORKSHEET_TEMPLATES.filter((t) => t.physicalObservationOnly);
  assert.ok(phys.length >= 5, 'Expected physical observation disclaimers for motor/cutting/grasp sheets');
});

test('River maze is solvable, money search matches, and beginner scissors has no polygons', () => {
  const maze = ALL_WORKSHEET_TEMPLATES.find((t) => t.id === 'river-maze')!;
  const mazeBeg = maze.render({ level: 'beginner', language: 'en', variant: 'corridor', paper: 'letter', inkFriendly: false, showAnswerKey: true });
  assert.ok(mazeBeg.answerKeySvg?.includes('<polyline points='), 'Maze answer key must contain solved BFS polyline');

  const moneyMatches = ALL_WORKSHEET_TEMPLATES.filter(
    (t) => t.functionalGoal.toLowerCase().includes('money') || t.skillCategory.toLowerCase().includes('money')
  );
  assert.ok(moneyMatches.length >= 1, 'Search for "money" must return at least 1 worksheet');

  const scissors = ALL_WORKSHEET_TEMPLATES.find((t) => t.id === 'scissor-shapes')!;
  const scBeg = scissors.render({ level: 'beginner', language: 'en', variant: 'lines', paper: 'letter', inkFriendly: false });
  assert.equal(scBeg.stimuliCount, 3);
  assert.ok(!scBeg.svg.includes('<polygon'), 'Beginner scissor sheet must not include geometric shapes');
});
